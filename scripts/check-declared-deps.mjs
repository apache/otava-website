/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

import fs from 'node:fs';
import path from 'node:path';
import { builtinModules } from 'node:module';

const rootDir = process.cwd();
const pkg = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'),
);

const declaredDeps = new Set([
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.devDependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
  ...Object.keys(pkg.optionalDependencies ?? {}),
]);

const builtins = new Set([
  ...builtinModules,
  ...builtinModules.map((m) => `node:${m}`),
]);

const virtualPrefixes = [
  '@theme/',
  '@theme-original/',
  '@theme-init/',
  '@site/',
  '@generated/',
];

const sourceExts = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);

function walk(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(fullPath));
    } else if (sourceExts.has(path.extname(entry.name))) {
      results.push(fullPath);
    }
  }
  return results;
}

function getPackageName(specifier) {
  if (specifier.startsWith('@')) {
    const [scope, name] = specifier.split('/');
    return name ? `${scope}/${name}` : specifier;
  }
  return specifier.split('/')[0];
}

function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

function extractRuntimeImports(code) {
  const cleaned = stripComments(code);
  const imports = [];

  // Match `import ... from 'pkg'` and `export ... from 'pkg'`, skipping `import type` / `export type`.
  const fromRe = /\b(?:import|export)\s+(?!type\b)(?:[\w$*\s,]|\{[^}]*\})+\bfrom\s*['"]([^'"]+)['"]/g;
  for (const match of cleaned.matchAll(fromRe)) {
    imports.push(match[1]);
  }

  // Match side-effect `import 'pkg'`.
  const sideEffectRe = /\bimport\s*['"]([^'"]+)['"]/g;
  for (const match of cleaned.matchAll(sideEffectRe)) {
    imports.push(match[1]);
  }

  // Match `require('pkg')` and `require.resolve('pkg')`.
  const requireRe = /\brequire(?:\.resolve)?\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const match of cleaned.matchAll(requireRe)) {
    imports.push(match[1]);
  }

  return imports;
}

const filesToCheck = [
  ...walk(path.join(rootDir, 'src')),
  ...['docusaurus.config.ts', 'babel.config.js']
    .map((f) => path.join(rootDir, f))
    .filter((f) => fs.existsSync(f)),
];

const errors = [];

for (const file of filesToCheck) {
  const content = fs.readFileSync(file, 'utf8');
  const relPath = path.relative(rootDir, file);
  for (const specifier of extractRuntimeImports(content)) {
    if (
      specifier.startsWith('.') ||
      specifier.startsWith('/') ||
      builtins.has(specifier) ||
      virtualPrefixes.some((p) => specifier.startsWith(p))
    ) {
      continue;
    }

    const pkgName = getPackageName(specifier);
    if (declaredDeps.has(pkgName)) {
      continue;
    }

    // Only flag packages that resolve to an actual npm package in node_modules,
    // avoiding false positives on Docusaurus virtual aliases (e.g. @docusaurus/Link).
    const pkgJsonPath = path.join(rootDir, 'node_modules', pkgName, 'package.json');
    if (fs.existsSync(pkgJsonPath)) {
      errors.push(
        `${relPath}: imports "${pkgName}" (from "${specifier}"), which is not declared in package.json`,
      );
    }
  }
}

if (errors.length > 0) {
  console.error(
    'Undeclared dependency imports found (these will fail under strict package managers like pnpm in CI):',
  );
  for (const err of new Set(errors)) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}
