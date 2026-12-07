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

const HOVER_OPEN_DELAY = 380;
const WARMUP_OPEN_DELAY = 80;
const WARMUP_WINDOW = 300;
const EXIT_DURATION = 120;

let lastClosedAt = 0;
let activeDismiss: (() => void) | null = null;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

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
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, side });
  const triggerEl = useRef<HTMLElement | null>(null);
  const tipEl = useRef<HTMLSpanElement | null>(null);
  const [portal, setPortal] = useState<Element | null>(null);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const frameId = useRef<number | undefined>(undefined);

  const clearTimers = useCallback(() => {
    if (openTimer.current !== undefined) {
      clearTimeout(openTimer.current);
      openTimer.current = undefined;
    }
    if (closeTimer.current !== undefined) {
      clearTimeout(closeTimer.current);
      closeTimer.current = undefined;
    }
    if (frameId.current !== undefined) {
      cancelAnimationFrame(frameId.current);
      frameId.current = undefined;
    }
  }, []);

  const dismissImmediate = useCallback(() => {
    clearTimers();
    if (activeDismiss === dismissImmediate) activeDismiss = null;
    setVisible(false);
    setMounted(false);
  }, [clearTimers]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (activeDismiss === dismissImmediate) activeDismiss = null;
    };
  }, [clearTimers, dismissImmediate]);

  const resolvePortal = useCallback((el: HTMLElement | null) => {
    setPortal(
      el?.closest("dialog") ||
        document.querySelector(".radar-ui") ||
        document.body,
    );
  }, []);

  const revealVisible = useCallback(() => {
    if (prefersReducedMotion()) {
      setVisible(true);
      return;
    }
    frameId.current = requestAnimationFrame(() => {
      frameId.current = undefined;
      setVisible(true);
    });
  }, []);

  const activate = useCallback(() => {
    if (activeDismiss && activeDismiss !== dismissImmediate) {
      activeDismiss();
    }
    activeDismiss = dismissImmediate;
    setMounted(true);
  }, [dismissImmediate]);

  const openNow = useCallback(() => {
    clearTimers();
    if (mounted) {
      activeDismiss = dismissImmediate;
      revealVisible();
      return;
    }
    activate();
  }, [activate, clearTimers, dismissImmediate, mounted, revealVisible]);

  const scheduleHoverOpen = useCallback(() => {
    clearTimers();
    if (mounted) {
      activeDismiss = dismissImmediate;
      revealVisible();
      return;
    }
    const warm = Date.now() - lastClosedAt < WARMUP_WINDOW;
    const delay = warm ? WARMUP_OPEN_DELAY : HOVER_OPEN_DELAY;
    openTimer.current = window.setTimeout(() => {
      openTimer.current = undefined;
      activate();
    }, delay);
  }, [activate, clearTimers, dismissImmediate, mounted, revealVisible]);

  const hide = useCallback(
    (immediate = false) => {
      clearTimers();
      if (!mounted) return;
      lastClosedAt = Date.now();
      setVisible(false);
      if (immediate || prefersReducedMotion()) {
        if (activeDismiss === dismissImmediate) activeDismiss = null;
        setMounted(false);
        return;
      }
      closeTimer.current = window.setTimeout(() => {
        closeTimer.current = undefined;
        if (activeDismiss === dismissImmediate) activeDismiss = null;
        setMounted(false);
      }, EXIT_DURATION);
    },
    [clearTimers, dismissImmediate, mounted],
  );

  useEffect(() => {
    if (!mounted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide(true);
    };
    const onScrollOrResize = () => hide(true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [mounted, hide]);

  useLayoutEffect(() => {
    if (!mounted) {
      setVisible(false);
      return;
    }
    if (!triggerEl.current || !tipEl.current) return;
    const anchor = triggerEl.current.getBoundingClientRect();
    const tipWidth = tipEl.current.offsetWidth;
    const tipHeight = tipEl.current.offsetHeight;
    const gap = 8;
    const margin = 8;

    let actualSide = side;
    let top =
      side === "bottom" ? anchor.bottom + gap : anchor.top - tipHeight - gap;

    if (side === "bottom" && top + tipHeight > innerHeight - margin) {
      const flipped = anchor.top - tipHeight - gap;
      if (flipped >= margin) {
        actualSide = "top";
        top = flipped;
      }
    } else if (side === "top" && top < margin) {
      const flipped = anchor.bottom + gap;
      if (flipped + tipHeight <= innerHeight - margin) {
        actualSide = "bottom";
        top = flipped;
      }
    }

    const centeredLeft = anchor.left + anchor.width / 2 - tipWidth / 2;
    let minLeft = margin;
    let maxLeft = innerWidth - tipWidth - margin;

    const dialog = portal instanceof HTMLDialogElement ? portal : null;
    const dialogRect = dialog ? dialog.getBoundingClientRect() : null;
    if (dialogRect) {
      minLeft = Math.max(minLeft, dialogRect.left + margin);
      maxLeft = Math.min(maxLeft, dialogRect.right - tipWidth - margin);
    }

    const viewportLeft = Math.max(minLeft, Math.min(centeredLeft, maxLeft));
    const hasTransform =
      portal instanceof HTMLElement &&
      getComputedStyle(portal).transform !== "none";
    const cbRect = hasTransform ? portal.getBoundingClientRect() : null;
    const left = cbRect ? viewportLeft - cbRect.left : viewportLeft;
    const finalTop = cbRect ? top - cbRect.top : top;

    setCoords({ top: finalTop, left, side: actualSide });
    revealVisible();
  }, [mounted, side, content, shortcut, portal, revealVisible]);

  const childProps: TriggerProps =
    children && typeof children === "object" && "props" in children && children.props
      ? children.props
      : {};
  const existingDescribedBy = childProps["aria-describedby"];
  const describedBy =
    mounted && visible
      ? [existingDescribedBy, id].filter(Boolean).join(" ")
      : existingDescribedBy;

  const trigger = cloneElement(children, {
    "aria-describedby": describedBy,
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      childProps.onPointerEnter?.(event);
      if (event.pointerType === "touch") return;
      triggerEl.current = event.currentTarget;
      resolvePortal(event.currentTarget);
      scheduleHoverOpen();
    },
    onPointerLeave: (event: PointerEvent<HTMLElement>) => {
      childProps.onPointerLeave?.(event);
      hide(false);
    },
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      childProps.onPointerDown?.(event);
      hide(true);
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
      openNow();
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      childProps.onBlur?.(event);
      hide(false);
    },
  });

  return (
    <>
      {trigger}
      {mounted &&
        portal &&
        createPortal(
          <span
            ref={tipEl}
            id={id}
            role="tooltip"
            className={styles.tooltip}
            data-side={coords.side}
            data-visible={visible ? "true" : "false"}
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
