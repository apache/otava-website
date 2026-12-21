# Apache Otava Website

This project is a website for Apache Otava (incubating).

This website was built using [Docusaurus](https://docusaurus.io/) version of [apache-website-template](https://github.com/apache/apache-website-template/tree/docusaurus).

## Installation

Run `pnpm install` to install all dependencies.

Note: Make sure you have installed [pnpm](https://pnpm.io) before running the command.

## Dev server

Run `pnpm start` for a dev server. Navigate to [http://localhost:3000/](http://localhost:3000/). The application will
automatically reload if you change any of the source files.

## Build

Run pnpm build to build the project.

## Pre-commit

This repository includes a `.pre-commit-config.yaml` that checks for undeclared `package.json` dependencies, runs TypeScript typechecking, and runs `docusaurus build` before commits:

```bash
pre-commit install
```

You can also run all hooks manually without installing the git hook:

```bash
pre-commit run --all-files
```
