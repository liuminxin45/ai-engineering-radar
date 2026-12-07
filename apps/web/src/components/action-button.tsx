"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";

type ActionProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title">;
type ButtonProps = ActionProps & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "secondary",
      size = "md",
      type = "button",
      className = "",
      ...props
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={`radar-btn radar-btn--${variant} radar-btn--${size} ${className}`.trim()}
        {...props}
      />
    );
  },
);

export const IconButton = forwardRef<HTMLButtonElement, ActionProps>(
  function IconButton({ type = "button", className = "", ...props }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={`icon-action ${className}`.trim()}
        {...props}
      />
    );
  },
);
