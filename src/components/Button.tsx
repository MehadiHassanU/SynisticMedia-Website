import type { ButtonHTMLAttributes, CSSProperties, MouseEventHandler, ReactNode } from "react";
import { Link } from "react-router-dom";
import { cx } from "../lib/format";
import { Magnetic } from "./Motion";

type Variant = "primary" | "secondary" | "ghost" | "on-blue";

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "onClick"> {
  children: ReactNode;
  /** Shared across <button>/<a> outcomes so link-variant handlers fire. */
  onClick?: MouseEventHandler<HTMLElement>;
  variant?: Variant;
  /** Router navigation — renders a single <a> (fixes D6 nested interactive). */
  to?: string;
  /** Plain anchor. External URLs get target=_blank + rel noopener noreferrer. */
  href?: string;
  type?: "button" | "submit" | "reset";
  className?: string;
  style?: CSSProperties;
  magnetic?: boolean;
}

const variantClass: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  "on-blue": "btn-on-blue",
};

export default function Button({
  children,
  variant = "primary",
  to,
  href,
  type = "button",
  className,
  magnetic = false,
  ...props
}: ButtonProps) {
  const classes = cx("btn", variantClass[variant], className);

  const { onClick, style, "aria-label": ariaLabel, ...buttonOnlyProps } = props;
  let el: ReactNode;
  if (to) {
    el = (
      <Link to={to} className={classes} style={style} onClick={onClick} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  } else if (href) {
    const external = /^https?:\/\//i.test(href);
    el = (
      <a
        href={href}
        className={classes}
        style={style}
        onClick={onClick}
        aria-label={ariaLabel}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  } else {
    el = (
      <button
        type={type}
        className={classes}
        onClick={onClick}
        style={style}
        aria-label={ariaLabel}
        {...buttonOnlyProps}
      >
        {children}
      </button>
    );
  }

  return magnetic ? <Magnetic>{el}</Magnetic> : <>{el}</>;
}
