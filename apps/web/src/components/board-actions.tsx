"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { asset } from "../lib";
import { IconButton } from "./action-button";
import {
  CheckIcon,
  ClockIcon,
  CloseIcon,
  CopyIcon,
  GitHubIcon,
  InfoIcon,
  RssIcon,
} from "./icons";
import { Popover } from "./popover";
import { ThemeToggle } from "./theme-toggle";
import { Tooltip } from "./tooltip";
import styles from "./board-actions.module.css";

const repository = "https://github.com/liuminxin45/ai-engineering-radar";

export function BoardActions({
  generatedAt,
  snapshotTime,
}: {
  generatedAt: string;
  snapshotTime: string;
}) {
  const [origin, setOrigin] = useState("");
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");
  const headingId = useId();
  const rssTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOrigin(location.origin);
  }, []);

  async function copy(kind: string, path: string) {
    setCopied("");
    setError("");
    try {
      await navigator.clipboard.writeText(
        new URL(asset(path), location.origin).href,
      );
      setCopied(kind);
    } catch {
      setError("无法自动复制，请选中链接手动复制。");
    }
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    setCopied("");
    setError("");
  }

  return (
    <>
      <ThemeToggle />

      <Tooltip content="订阅 RSS / Atom">
        <IconButton
          ref={rssTriggerRef}
          aria-label="ATOM/RSS"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => handleOpenChange(!open)}
        >
          <RssIcon />
        </IconButton>
      </Tooltip>

      <Popover
        open={open}
        onOpenChange={handleOpenChange}
        anchorRef={rssTriggerRef}
        className={styles.subscription}
        align="end"
        sideOffset={8}
        collisionPadding={12}
        aria-labelledby={headingId}
      >
        <div className={styles.heading}>
          <h2 id={headingId}>订阅整个项目</h2>
          <Tooltip content="关闭">
            <IconButton
              aria-label="关闭订阅窗口"
              onClick={() => {
                handleOpenChange(false);
                rssTriggerRef.current?.focus();
              }}
            >
              <CloseIcon />
            </IconButton>
          </Tooltip>
        </div>
        <p className={styles.description}>
          复制链接到阅读器，持续追踪新文章。
        </p>
        {[
          ["RSS", "/feed.xml"],
          ["ATOM", "/feed.atom"],
        ].map(([kind, path]) => (
          <div className={styles.feed} key={kind}>
            <div className={styles.feedRow}>
              <div className={styles.feedMeta}>
                <span className={styles.feedKind}>{kind}</span>
                <a href={asset(path)} className={styles.feedUrl}>
                  {origin ? new URL(asset(path), origin).href : asset(path)}
                </a>
              </div>
              <Tooltip
                content={copied === kind ? "已复制" : `复制 ${kind} 链接`}
              >
                <IconButton
                  aria-label={`复制 ${kind} 链接`}
                  className={copied === kind ? styles.copiedButton : ""}
                  onClick={() => void copy(kind, path)}
                >
                  {copied === kind ? <CheckIcon /> : <CopyIcon />}
                </IconButton>
              </Tooltip>
            </div>
          </div>
        ))}
        <p className={styles.status} role="status" aria-live="polite">
          {error || (copied ? `${copied} 链接已复制` : "")}
        </p>
      </Popover>

      <Tooltip content={`数据更新于 ${snapshotTime}`}>
        <IconButton
          aria-label={`数据更新于 ${snapshotTime}`}
          className={styles.syncButton}
        >
          <ClockIcon />
          <time dateTime={generatedAt} className="sr-only">
            {snapshotTime}
          </time>
        </IconButton>
      </Tooltip>

      <Tooltip content="关于">
        <Link
          className="icon-action"
          href="/about/"
          prefetch={false}
          aria-label="关于本项目"
        >
          <InfoIcon />
        </Link>
      </Tooltip>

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
    </>
  );
}
