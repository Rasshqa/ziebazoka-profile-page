import { AlertCircle, ArrowRight, Inbox, RefreshCw } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
  action,
}: SectionHeaderProps) {
  const isCentered = align === "center";
  return (
    <div
      className={
        isCentered
          ? "mx-auto mb-10 max-w-2xl text-center"
          : "mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      }
    >
      <div className={isCentered ? "" : "max-w-2xl"}>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">
          {eyebrow}
        </p>
        <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-base text-text-muted">{description}</p>
        ) : null}
      </div>
      {action && !isCentered ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

interface SectionSkeletonProps {
  cards?: number;
  columns?: 2 | 3;
}

export function SectionSkeleton({
  cards = 3,
  columns = 3,
}: SectionSkeletonProps) {
  const gridClass =
    columns === 2
      ? "grid grid-cols-1 gap-6 md:grid-cols-2"
      : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div
      role="status"
      aria-label="Memuat konten"
      className="animate-pulse space-y-6"
    >
      <div className="space-y-3">
        <div className="h-3 w-28 rounded-full bg-border" />
        <div className="h-7 w-64 rounded-lg bg-border" />
        <div className="h-4 w-full max-w-lg rounded-lg bg-surface" />
      </div>
      <div className={gridClass}>
        {Array.from({ length: cards }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-border bg-background p-6"
          >
            <div className="mb-4 h-4 w-24 rounded-full bg-surface" />
            <div className="mb-2 h-5 w-3/4 rounded-lg bg-border" />
            <div className="h-4 w-full rounded-lg bg-surface" />
            <div className="mt-2 h-4 w-2/3 rounded-lg bg-surface" />
          </div>
        ))}
      </div>
      <span className="sr-only">Memuat konten halaman...</span>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  external?: boolean;
  icon?: ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  external = false,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background text-primary">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="text-lg font-bold text-primary">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-text-muted">{description}</p>
      {actionLabel && actionHref ? (
        external ? (
          <a
            href={actionHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            {actionLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : (
          <Link
            href={actionHref}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            {actionLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )
      ) : null}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Terjadi Kendala Saat Memuat Data",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-error/25 bg-error/5 px-6 py-10 text-center"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-error/10 text-error">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-primary">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-text-muted">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Coba Lagi
        </button>
      ) : null}
    </div>
  );
}
