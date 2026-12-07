"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { IconButton } from "./action-button";
import { CloseIcon } from "./icons";
import { Tooltip } from "./tooltip";
import tooltipStyles from "./tooltip.module.css";

type Heading = { id: string; level: number; text: string };
type Image = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  trigger: HTMLImageElement;
};
type CopyTipState = {
  text: string;
  top: number;
  left: number;
  visible: boolean;
};

const CODE_TIP_HOVER_DELAY = 380;
const CODE_TIP_EXIT_MS = 120;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

const copySvg =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4.5a2 2 0 0 1-2-2V4.5a2 2 0 0 1 2-2H13a2 2 0 0 1 2 2V5"/></svg>';
const checkSvg =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>';

function Lightbox({ image, onClose }: { image: Image; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.showModal();
    return () => {
      document.body.style.overflow = previous;
      image.trigger.focus({ preventScroll: true });
    };
  }, [image]);
  return (
    <dialog
      ref={dialog}
      className="image-lightbox"
      aria-label={image.alt || "图片预览"}
      onKeyDown={(event) => {
        if (event.key === "Tab") {
          event.preventDefault();
          event.currentTarget
            .querySelector<HTMLButtonElement>("button")
            ?.focus();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <Tooltip content="关闭预览" shortcut="Esc">
        <IconButton
          className="image-lightbox-close"
          aria-label="关闭图片预览"
          onClick={onClose}
          autoFocus
        >
          <CloseIcon size={20} />
        </IconButton>
      </Tooltip>
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setStatus("ready")}
        onError={() => setStatus("error")}
      />
      {status !== "ready" && (
        <p
          className="image-lightbox-status"
          role={status === "error" ? "alert" : "status"}
        >
          {status === "error"
            ? "图片暂时无法加载，可在原文中查看。"
            : "正在加载大图…"}
        </p>
      )}
    </dialog>
  );
}

export function ArticleReading({
  headings,
  children,
}: {
  headings: Heading[];
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [portal, setPortal] = useState<Element | null>(null);
  const [active, setActive] = useState(headings[0]?.id || "");
  const [image, setImage] = useState<Image | null>(null);
  const [copyTip, setCopyTip] = useState<CopyTipState | null>(null);

  useEffect(() => {
    setPortal(document.querySelector(".radar-ui") || document.body);
    let frame: number | undefined;
    const update = () => {
      const distance = document.documentElement.scrollHeight - innerHeight;
      const progress =
        distance > 0 ? Math.max(0, Math.min(1, scrollY / distance)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
      const elements = headings
        .map((heading) => document.getElementById(heading.id))
        .filter((node): node is HTMLElement => Boolean(node));
      if (!elements.length) return;
      const readingLine = Math.min(112, innerHeight * 0.25);
      let current = elements[0].id;
      for (const element of elements) {
        if (element.getBoundingClientRect().top > readingLine + 1) break;
        current = element.id;
      }
      if (
        scrollY > 0 &&
        scrollY + innerHeight >= document.documentElement.scrollHeight - 64
      )
        current = elements.at(-1)!.id;
      setActive(current);
    };
    const schedule = () => {
      if (frame !== undefined) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        update();
      });
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    for (const event of ["scroll", "resize", "hashchange", "popstate"])
      window.addEventListener(event, schedule, { passive: true });
    if (location.hash) {
      try {
        document
          .getElementById(decodeURIComponent(location.hash.slice(1)))
          ?.scrollIntoView({ block: "start" });
      } catch {
        /* Malformed fragments are ignored. */
      }
    }
    schedule();
    return () => {
      observer.disconnect();
      for (const event of ["scroll", "resize", "hashchange", "popstate"])
        window.removeEventListener(event, schedule);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [headings]);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const cleanups: Array<() => void> = [];
    const pres = Array.from(
      container.querySelectorAll<HTMLPreElement>(".markdown-body pre"),
    );

    let openTimer: number | undefined;
    let closeTimer: number | undefined;
    let frameId: number | undefined;

    const clearTipTimers = () => {
      if (openTimer !== undefined) {
        clearTimeout(openTimer);
        openTimer = undefined;
      }
      if (closeTimer !== undefined) {
        clearTimeout(closeTimer);
        closeTimer = undefined;
      }
      if (frameId !== undefined) {
        cancelAnimationFrame(frameId);
        frameId = undefined;
      }
    };

    const showTipFor = (button: HTMLButtonElement, text: string) => {
      clearTipTimers();
      const rect = button.getBoundingClientRect();
      const left = Math.max(
        48,
        Math.min(rect.left + rect.width / 2, innerWidth - 60),
      );
      const top = rect.bottom + 8;
      if (prefersReducedMotion()) {
        setCopyTip({ text, top, left, visible: true });
        return;
      }
      setCopyTip((current) =>
        current?.visible
          ? { text, top, left, visible: true }
          : { text, top, left, visible: false },
      );
      frameId = requestAnimationFrame(() => {
        frameId = undefined;
        setCopyTip((current) => (current ? { ...current, visible: true } : null));
      });
    };

    const hideTip = (immediate = false) => {
      clearTipTimers();
      if (immediate || prefersReducedMotion()) {
        setCopyTip(null);
        return;
      }
      setCopyTip((current) =>
        current ? { ...current, visible: false } : null,
      );
      closeTimer = window.setTimeout(() => {
        closeTimer = undefined;
        setCopyTip(null);
      }, CODE_TIP_EXIT_MS);
    };

    for (const pre of pres) {
      if (pre.parentElement?.classList.contains("code-block-wrap")) continue;
      const wrap = document.createElement("div");
      wrap.className = "code-block-wrap";
      pre.parentNode?.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "icon-action code-copy-btn";
      btn.setAttribute("aria-label", "复制代码");
      btn.innerHTML = copySvg;
      wrap.appendChild(btn);

      let resetTimer: number | undefined;
      let copied = false;

      const onEnter = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        clearTipTimers();
        openTimer = window.setTimeout(() => {
          openTimer = undefined;
          showTipFor(btn, copied ? "已复制" : "复制代码");
        }, CODE_TIP_HOVER_DELAY);
      };
      const onLeave = () => hideTip(false);
      const onPointerDown = () => clearTipTimers();
      const onFocus = () => {
        try {
          if (!btn.matches(":focus-visible")) return;
        } catch {
          /* Ignore unsupported selector. */
        }
        showTipFor(btn, copied ? "已复制" : "复制代码");
      };
      const onBlur = () => hideTip(false);
      const onClick = async () => {
        const text =
          pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
          btn.innerHTML = checkSvg;
          btn.dataset.copied = "true";
          btn.setAttribute("aria-label", "已复制代码");
          showTipFor(btn, "已复制");
          if (resetTimer) clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            copied = false;
            btn.innerHTML = copySvg;
            delete btn.dataset.copied;
            btn.setAttribute("aria-label", "复制代码");
            setCopyTip((current) =>
              current ? { ...current, text: "复制代码" } : null,
            );
          }, 1800);
        } catch {
          showTipFor(btn, "复制失败");
        }
      };

      btn.addEventListener("pointerenter", onEnter);
      btn.addEventListener("pointerleave", onLeave);
      btn.addEventListener("pointerdown", onPointerDown);
      btn.addEventListener("focus", onFocus);
      btn.addEventListener("blur", onBlur);
      btn.addEventListener("click", onClick);

      cleanups.push(() => {
        if (resetTimer) clearTimeout(resetTimer);
        btn.removeEventListener("pointerenter", onEnter);
        btn.removeEventListener("pointerleave", onLeave);
        btn.removeEventListener("pointerdown", onPointerDown);
        btn.removeEventListener("focus", onFocus);
        btn.removeEventListener("blur", onBlur);
        btn.removeEventListener("click", onClick);
        wrap.replaceWith(pre);
      });
    }

    const clearOnScroll = () => hideTip(true);
    window.addEventListener("scroll", clearOnScroll, { passive: true });
    return () => {
      clearTipTimers();
      window.removeEventListener("scroll", clearOnScroll);
      setCopyTip(null);
      for (const cleanup of cleanups) cleanup();
    };
  }, []);

  const links = headings.map((heading) => (
    <a
      key={heading.id}
      href={`#${heading.id}`}
      className={heading.level === 3 ? "is-subheading" : ""}
      aria-current={active === heading.id ? "location" : undefined}
    >
      {heading.text}
    </a>
  ));

  function open(target: EventTarget | null) {
    if (
      !(target instanceof HTMLImageElement) ||
      !root.current?.contains(target)
    )
      return false;
    setImage({
      src: target.currentSrc || target.src,
      alt: target.alt,
      width: target.naturalWidth || undefined,
      height: target.naturalHeight || undefined,
      trigger: target,
    });
    return true;
  }

  return (
    <>
      {portal &&
        createPortal(
          <div className="reading-progress" aria-hidden="true">
            <span ref={bar} />
          </div>,
          portal,
        )}
      {portal &&
        copyTip &&
        createPortal(
          <span
            role="tooltip"
            className={tooltipStyles.tooltip}
            data-side="bottom"
            data-visible={copyTip.visible ? "true" : "false"}
            style={{
              top: copyTip.top,
              left: copyTip.left,
              translate: "-50% 0",
            }}
          >
            {copyTip.text}
          </span>,
          portal,
        )}
      <div className="record-reading-layout">
        <div
          className="record-reading-main"
          ref={root}
          onClick={(event) => {
            if (open(event.target)) event.preventDefault();
          }}
          onKeyDown={(event) => {
            if (
              (event.key === "Enter" || event.key === " ") &&
              open(event.target)
            )
              event.preventDefault();
          }}
        >
          {headings.length > 0 && (
            <details className="article-toc-mobile">
              <summary>文章目录</summary>
              <nav aria-label="文章目录">{links}</nav>
            </details>
          )}
          {children}
        </div>
        {headings.length > 0 && (
          <aside className="article-toc">
            <nav aria-label="文章目录">{links}</nav>
          </aside>
        )}
      </div>
      {image && (
        <Lightbox
          key={image.src}
          image={image}
          onClose={() => setImage(null)}
        />
      )}
    </>
  );
}
