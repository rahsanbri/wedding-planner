"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Minimal bespoke interlocking rings emblem for Wedding Planner A&M */
export function AmRingsLogo({
  className = "w-8 h-6",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 54 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="21" r="12.5" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="34" cy="17" r="12.5" stroke="currentColor" strokeWidth="2.2" opacity="0.82" />
      <path d="M20 5.5L22.5 8L20 10.5L17.5 8L20 5.5Z" fill="currentColor" />
    </svg>
  );
}

export type StatusTone = "neutral" | "success" | "warning" | "danger" | "accent";

const statusToneClasses: Record<StatusTone, { wrap: string; dot: string }> = {
  neutral: {
    wrap: "bg-[var(--bg-subtle)] text-[var(--ink-secondary)] border-[var(--border-subtle)]",
    dot: "bg-[var(--ink-muted)]",
  },
  success: {
    wrap: "bg-[var(--status-success-bg)] text-[var(--status-success-ink)] border-[var(--status-success-border)]",
    dot: "bg-[var(--sage)]",
  },
  warning: {
    wrap: "bg-[var(--status-warning-bg)] text-[var(--status-warning-ink)] border-[var(--status-warning-border)]",
    dot: "bg-[#B88234]",
  },
  danger: {
    wrap: "bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)] border-[var(--status-danger-border)]",
    dot: "bg-[#B4464F]",
  },
  accent: {
    wrap: "bg-[var(--rose-taupe-soft)] text-[var(--rose-taupe-ink)] border-[var(--border-champagne)]",
    dot: "bg-[var(--rose-taupe)]",
  },
};

export function StatusBadge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: React.ReactNode;
  tone?: StatusTone;
  dot?: boolean;
  className?: string;
}) {
  const styles = statusToneClasses[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold tracking-tight whitespace-nowrap",
        styles.wrap,
        className,
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", styles.dot)} aria-hidden="true" />}
      {children}
    </span>
  );
}

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  actions?: React.ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  onBack,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex items-center sm:items-end justify-between gap-2 sm:gap-3 pb-2.5 sm:pb-3.5 border-b border-[var(--border-subtle)]">
      <div className="flex items-center sm:items-start gap-2 sm:gap-3 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke beranda"
            className="sm:mt-0.5 inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--champagne)] transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <p className="hidden sm:block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--bronze)]">
              {eyebrow}
            </p>
          )}
          <h1 className="font-serif text-[20px] sm:text-[28px] font-semibold text-[var(--ink-primary)] leading-tight tracking-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden sm:block text-[13px] text-[var(--ink-secondary)] mt-0.5 leading-snug">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
}

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="py-6 sm:py-10 px-4 sm:px-5 text-center rounded-xl border border-dashed border-[var(--border-champagne)] bg-[var(--bg-surface-warm)]">
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--bg-subtle)] text-[var(--bronze)] flex items-center justify-center mx-auto mb-2.5 sm:mb-3">
        <Icon className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" aria-hidden="true" />
      </div>
      <h3 className="font-serif text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
        {title}
      </h3>
      <p className="text-xs sm:text-[12.5px] text-[var(--ink-secondary)] max-w-sm mx-auto mt-1 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-3.5 sm:mt-4 inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
