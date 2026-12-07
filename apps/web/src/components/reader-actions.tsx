"use client";

import { BrandMark } from "./brand-mark";
import { ExternalLinkIcon } from "./icons";
import { ThemeToggle } from "./theme-toggle";
import { Tooltip } from "./tooltip";
import { base } from "../lib";

export function ReaderActions({ originalUrl }: { originalUrl: string }) {
  return (
    <header className="reader-actions">
      <div className="reader-actions-inner">
        <Tooltip content="返回看板">
          <a
            className="brand reader-brand"
            href={`${base}/`}
            aria-label="返回 AI Engineering Radar 看板"
          >
            <BrandMark className="radar-mark" />
            <span className="reader-brand-text">
              AI Engineering <strong>Radar</strong>
            </span>
          </a>
        </Tooltip>
        <div className="reader-utilities">
          <ThemeToggle />
          <Tooltip content="阅读原文">
            <a
              className="icon-action"
              href={originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="阅读原文"
            >
              <ExternalLinkIcon />
            </a>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
