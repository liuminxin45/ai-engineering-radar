"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

const EXIT_DURATION = 140;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

export function Popover({
  open,
  onOpenChange,
  anchorRef,
  align = "end",
  sideOffset = 8,
  collisionPadding = 12,
  className = "",
  "aria-labelledby": ariaLabelledBy,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anchorRef: RefObject<HTMLElement | null>;
  align?: "start" | "end";
  sideOffset?: number;
  collisionPadding?: number;
  className?: string;
  "aria-labelledby"?: string;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [portal, setPortal] = useState<Element | null>(null);
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const [side, setSide] = useState<"bottom" | "top">("bottom");
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const closeTimer = useRef<number | undefined>(undefined);
  const frameId = useRef<number | undefined>(undefined);

  useEffect(() => {
    setPortal(document.querySelector(".radar-ui") || document.body);
    return () => {
      if (closeTimer.current !== undefined) clearTimeout(closeTimer.current);
      if (frameId.current !== undefined) cancelAnimationFrame(frameId.current);
    };
  }, []);

  useEffect(() => {
    if (closeTimer.current !== undefined) {
      clearTimeout(closeTimer.current);
      closeTimer.current = undefined;
    }
    if (frameId.current !== undefined) {
      cancelAnimationFrame(frameId.current);
      frameId.current = undefined;
    }

    if (open) {
      setMounted(true);
      return;
    }

    setVisible(false);
    if (!mounted) return;
    if (prefersReducedMotion()) {
      setMounted(false);
      return;
    }
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = undefined;
      setMounted(false);
    }, EXIT_DURATION);
  }, [open, mounted]);

  useLayoutEffect(() => {
    if (!open || !mounted) return;
    const updatePosition = () => {
      const anchor = anchorRef.current;
      const panel = panelRef.current;
      if (!anchor || !panel) return;
      const rect = anchor.getBoundingClientRect();
      const boxWidth = panel.offsetWidth;
      const boxHeight = panel.offsetHeight;
      const rawLeft = align === "end" ? rect.right - boxWidth : rect.left;
      const left = Math.max(
        collisionPadding,
        Math.min(rawLeft, innerWidth - boxWidth - collisionPadding),
      );
      let actualSide: "bottom" | "top" = "bottom";
      let top = rect.bottom + sideOffset;
      if (top + boxHeight > innerHeight - collisionPadding) {
        const above = rect.top - boxHeight - sideOffset;
        if (above >= collisionPadding) {
          top = above;
          actualSide = "top";
        }
      }
      setSide(actualSide);
      setPosition({ top, left });
    };
    updatePosition();
    if (prefersReducedMotion()) {
      setVisible(true);
    } else {
      frameId.current = requestAnimationFrame(() => {
        frameId.current = undefined;
        setVisible(true);
      });
    }
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      if (frameId.current !== undefined) {
        cancelAnimationFrame(frameId.current);
        frameId.current = undefined;
      }
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, mounted, anchorRef, align, sideOffset, collisionPadding]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onOpenChange(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onOpenChange(false);
      anchorRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange, anchorRef]);

  if (!mounted || !portal) return null;

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby={ariaLabelledBy}
      className={`radar-popover ${className}`.trim()}
      data-visible={visible ? "true" : "false"}
      data-align={align}
      data-side={side}
      style={{
        position: "fixed",
        top: position.top,
        left: position.left,
        zIndex: 60,
      }}
    >
      {children}
    </div>,
    portal,
  );
}
