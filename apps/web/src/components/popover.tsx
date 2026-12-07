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
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPortal(document.querySelector(".radar-ui") || document.body);
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setReady(false);
      return;
    }
    const updatePosition = () => {
      const anchor = anchorRef.current;
      const panel = panelRef.current;
      if (!anchor || !panel) return;
      const rect = anchor.getBoundingClientRect();
      const box = panel.getBoundingClientRect();
      const rawLeft =
        align === "end" ? rect.right - box.width : rect.left;
      const left = Math.max(
        collisionPadding,
        Math.min(rawLeft, innerWidth - box.width - collisionPadding),
      );
      let top = rect.bottom + sideOffset;
      if (top + box.height > innerHeight - collisionPadding) {
        const above = rect.top - box.height - sideOffset;
        if (above >= collisionPadding) top = above;
      }
      setPosition({ top, left });
      setReady(true);
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, anchorRef, align, sideOffset, collisionPadding]);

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

  if (!open || !portal) return null;

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby={ariaLabelledBy}
      className={className}
      style={{
        position: "fixed",
        top: position.top,
        left: position.left,
        zIndex: 60,
        opacity: ready ? 1 : 0,
      }}
    >
      {children}
    </div>,
    portal,
  );
}
