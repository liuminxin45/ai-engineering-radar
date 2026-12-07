"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useRadarTheme } from "./site-ui-provider";
import { IconButton } from "./action-button";
import { MoonIcon, SunIcon } from "./icons";
import { Tooltip } from "./tooltip";

function clearTransition() {
  const root = document.documentElement;
  delete root.dataset.themeTransition;
  for (const property of ["x", "y", "radius"])
    root.style.removeProperty(`--theme-transition-${property}`);
}

export function ThemeToggle() {
  const { theme, setTheme } = useRadarTheme();
  const [systemDark, setSystemDark] = useState(false);
  const icon = useRef<SVGSVGElement>(null);
  const previousDark = useRef<boolean | null>(null);
  const transition = useRef<ViewTransition | null>(null);
  const transitioning = useRef(false);
  const dark = theme === "dark" || (theme === "system" && systemDark);

  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const previous = previousDark.current;
    previousDark.current = dark;
    if (
      previous === null ||
      previous === dark ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !icon.current?.animate
    )
      return;
    const animation = icon.current.animate(
      [
        { opacity: 0, transform: `rotate(${dark ? -16 : 16}deg) scale(.88)` },
        { opacity: 1, transform: "rotate(0deg) scale(1)" },
      ],
      { duration: 340, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    return () => animation.cancel();
  }, [dark]);

  useEffect(
    () => () => {
      transition.current?.skipTransition();
      clearTransition();
    },
    [],
  );

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    if (transitioning.current) return;
    const next = dark ? "light" : "dark";
    let applied = false;
    const apply = () => {
      if (applied) return;
      applied = true;
      // The new snapshot must capture React's updated theme and icon together.
      flushSync(() => setTheme(next));
    };
    if (
      typeof document.startViewTransition !== "function" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      apply();
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    const root = document.documentElement;
    root.style.setProperty("--theme-transition-x", `${x}px`);
    root.style.setProperty("--theme-transition-y", `${y}px`);
    root.style.setProperty("--theme-transition-radius", `${radius}px`);
    root.dataset.themeTransition = "true";
    transitioning.current = true;
    const finish = () => {
      apply();
      transition.current = null;
      transitioning.current = false;
      clearTransition();
    };
    try {
      transition.current = document.startViewTransition(apply);
      void transition.current.finished.then(finish, finish);
    } catch {
      finish();
    }
  }

  const label = dark ? "切换到浅色外观" : "切换到深色外观";
  return (
    <Tooltip content={label}>
      <IconButton aria-label={label} onClick={toggleTheme}>
        {dark ? (
          <SunIcon ref={icon} key="sun" />
        ) : (
          <MoonIcon ref={icon} key="moon" />
        )}
      </IconButton>
    </Tooltip>
  );
}
