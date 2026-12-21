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

import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
} from '@docusaurus/theme-common';
import Layout from '@theme/Layout';
import BlogListPaginator from '@theme/BlogListPaginator';
import SearchMetadata from '@theme/SearchMetadata';
import BlogListPageStructuredData from '@theme/BlogListPage/StructuredData';
import type { Props } from '@theme/BlogListPage';
import styles from './styles.module.css';

function BlogListPageMetadata(props: Props): ReactNode {
  const { metadata } = props;
  const {
    siteConfig: { title: siteTitle },
  } = useDocusaurusContext();
  const { blogDescription, blogTitle, permalink } = metadata;
  const isBlogOnlyMode = permalink === '/';
  const title = isBlogOnlyMode ? siteTitle : blogTitle;
  return (
    <>
      <PageMetadata title={title} description={blogDescription} />
      <SearchMetadata tag="blog_posts_list" />
    </>
  );
}

function BlogListPageContent(props: Props): ReactNode {
  const { metadata, items } = props;

  return (
    <Layout>
      <main className={styles.blogIndexContainer}>
        <header className={styles.blogIndexHeader}>
          <h1 className={styles.blogIndexTitle}>Blog</h1>
          <p className={styles.blogIndexSubtitle}>
            News, engineering stories, and updates from Apache Otava.
          </p>
        </header>

        <div className={styles.postGrid}>
          {items.map(({ content: BlogPostContent }) => {
            const {
              permalink,
              title,
              description,
              date,
              readingTime,
              authors,
            } = BlogPostContent.metadata;
            const image = BlogPostContent.frontMatter.image as
              | string
              | undefined;
            const formattedDate = new Date(date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <Link
                key={permalink}
                to={permalink}
                className={styles.postCard}
              >
                {image && (
                  <div className={styles.postImageWrap}>
                    <img
                      src={image}
                      alt={title}
                      className={styles.postImage}
                      loading="lazy"
                    />
                  </div>
                )}
                <div className={styles.postBody}>
                  <div className={styles.postMeta}>
                    <time dateTime={date}>{formattedDate}</time>
                    {readingTime !== undefined && (
                      <>
                        <span>·</span>
                        <span>{Math.ceil(readingTime)} min read</span>
                      </>
                    )}
                  </div>
                  <h2 className={styles.postTitle}>{title}</h2>
                  {description && (
                    <p className={styles.postDescription}>{description}</p>
                  )}
                  {authors.length > 0 && (
                    <div className={styles.postAuthors}>
                      {authors.map((author, idx) => (
                        <React.Fragment key={author.name ?? idx}>
                          {author.imageURL && (
                            <img
                              src={author.imageURL}
                              alt={author.name ?? ''}
                              className={styles.authorAvatar}
                            />
                          )}
                          {author.name && (
                            <span className={styles.authorName}>
                              {author.name}
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        <BlogListPaginator metadata={metadata} />
      </main>
    </Layout>
  );
}

export default function BlogListPage(props: Props): ReactNode {
  return (
    <HtmlClassNameProvider
      className={clsx(
        ThemeClassNames.wrapper.blogPages,
        ThemeClassNames.page.blogListPage,
      )}
    >
      <BlogListPageMetadata {...props} />
      <BlogListPageStructuredData {...props} />
      <BlogListPageContent {...props} />
    </HtmlClassNameProvider>
  );
}
