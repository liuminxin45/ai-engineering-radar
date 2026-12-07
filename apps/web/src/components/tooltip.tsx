"use client";

import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactElement,
} from "react";
import { createPortal } from "react-dom";
import styles from "./tooltip.module.css";

type TriggerProps = {
  onPointerEnter?: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (event: PointerEvent<HTMLElement>) => void;
  onPointerDown?: (event: PointerEvent<HTMLElement>) => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  "aria-describedby"?: string;
};

export function Tooltip({
  content,
  shortcut,
  side = "bottom",
  children,
}: {
  content: string;
  shortcut?: string;
  side?: "bottom" | "top";
  children: ReactElement<TriggerProps>;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [positioned, setPositioned] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, side });
  const triggerEl = useRef<HTMLElement | null>(null);
  const tipEl = useRef<HTMLSpanElement | null>(null);
  const [portal, setPortal] = useState<Element | null>(null);

  const resolvePortal = useCallback((el: HTMLElement | null) => {
    setPortal(
      el?.closest("dialog") ||
        document.querySelector(".radar-ui") ||
        document.body,
    );
  }, []);

  const hide = useCallback(() => {
    setOpen(false);
    setPositioned(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    const onScrollOrResize = () => hide();
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [open, hide]);

  useLayoutEffect(() => {
    if (!open || !triggerEl.current || !tipEl.current) return;
    const anchor = triggerEl.current.getBoundingClientRect();
    const tip = tipEl.current.getBoundingClientRect();
    const gap = 8;
    const margin = 8;

    let actualSide = side;
    let top =
      side === "bottom" ? anchor.bottom + gap : anchor.top - tip.height - gap;

    if (side === "bottom" && top + tip.height > innerHeight - margin) {
      const flipped = anchor.top - tip.height - gap;
      if (flipped >= margin) {
        actualSide = "top";
        top = flipped;
      }
    } else if (side === "top" && top < margin) {
      const flipped = anchor.bottom + gap;
      if (flipped + tip.height <= innerHeight - margin) {
        actualSide = "bottom";
        top = flipped;
      }
    }

    const centeredLeft = anchor.left + anchor.width / 2 - tip.width / 2;
    let minLeft = margin;
    let maxLeft = innerWidth - tip.width - margin;

    const dialog = portal instanceof HTMLDialogElement ? portal : null;
    const dialogRect = dialog ? dialog.getBoundingClientRect() : null;
    if (dialogRect) {
      minLeft = Math.max(minLeft, dialogRect.left + margin);
      maxLeft = Math.min(maxLeft, dialogRect.right - tip.width - margin);
    }

    const viewportLeft = Math.max(minLeft, Math.min(centeredLeft, maxLeft));
    const hasTransform =
      portal instanceof HTMLElement &&
      getComputedStyle(portal).transform !== "none";
    const cbRect = hasTransform ? portal.getBoundingClientRect() : null;
    const left = cbRect ? viewportLeft - cbRect.left : viewportLeft;
    const finalTop = cbRect ? top - cbRect.top : top;

    setCoords({ top: finalTop, left, side: actualSide });
    setPositioned(true);
  }, [open, side, content, shortcut, portal]);

  const childProps: TriggerProps =
    children && typeof children === "object" && "props" in children && children.props
      ? children.props
      : {};
  const existingDescribedBy = childProps["aria-describedby"];
  const describedBy = open
    ? [existingDescribedBy, id].filter(Boolean).join(" ")
    : existingDescribedBy;

  const trigger = cloneElement(children, {
    "aria-describedby": describedBy,
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      childProps.onPointerEnter?.(event);
      if (event.pointerType === "touch") return;
      triggerEl.current = event.currentTarget;
      resolvePortal(event.currentTarget);
      setOpen(true);
    },
    onPointerLeave: (event: PointerEvent<HTMLElement>) => {
      childProps.onPointerLeave?.(event);
      hide();
    },
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      childProps.onPointerDown?.(event);
      hide();
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      childProps.onFocus?.(event);
      try {
        if (!event.currentTarget.matches(":focus-visible")) return;
      } catch {
        /* Fallback: show on focus if :focus-visible selector unsupported. */
      }
      triggerEl.current = event.currentTarget;
      resolvePortal(event.currentTarget);
      setOpen(true);
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      childProps.onBlur?.(event);
      hide();
    },
  });

  return (
    <>
      {trigger}
      {open &&
        portal &&
        createPortal(
          <span
            ref={tipEl}
            id={id}
            role="tooltip"
            className={styles.tooltip}
            data-side={coords.side}
            data-visible={positioned ? "true" : "false"}
            style={{ top: coords.top, left: coords.left }}
          >
            <span>{content}</span>
            {shortcut && <kbd className={styles.shortcut}>{shortcut}</kbd>}
          </span>,
          portal,
        )}
    </>
  );
}
