"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";
import { BoardIcon, GitHubIcon } from "./icons";
import { ThemeToggle } from "./theme-toggle";
import { Tooltip } from "./tooltip";

const repository = "https://github.com/liuminxin45/ai-engineering-radar";

export function DocumentFrame({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <header className="doc-header">
        <div className="doc-header-inner">
          <Tooltip content="返回看板">
            <Link className="brand" prefetch={false} href="/">
              <BrandMark className="radar-mark" />
              <span>
                AI Engineering <strong>Radar</strong>
              </span>
            </Link>
          </Tooltip>
          <nav className="doc-utilities" aria-label="页面工具">
            <Tooltip content="文章看板">
              <Link
                className="icon-action"
                prefetch={false}
                href="/"
                aria-label="文章看板"
              >
                <BoardIcon />
              </Link>
            </Tooltip>
            <ThemeToggle />
            <Tooltip content="GitHub 仓库">
              <a
                className="icon-action"
                href={repository}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub 项目"
              >
                <GitHubIcon />
              </a>
            </Tooltip>
          </nav>
        </div>
      </header>
      <main id="main" className="doc-main">
        {children}
      </main>
      <footer className="doc-footer">
        <p>
          文章版权归原作者 ·{" "}
          <a href={`${repository}/blob/main/CONTRIBUTING.md`}>
            提交 PR 适配新来源
          </a>
        </p>
      </footer>
    </div>
  );
}
