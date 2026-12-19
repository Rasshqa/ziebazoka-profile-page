"use client";

import { Calendar, ChevronDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { PublicPeriodSummary } from "@/lib/repositories/public-repository";

interface PeriodSelectorProps {
  periods: PublicPeriodSummary[];
  defaultPeriodId: string | null;
  compact?: boolean;
  transparent?: boolean;
}

export function PeriodSelector({
  periods,
  defaultPeriodId,
  compact = false,
  transparent = false,
}: PeriodSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (periods.length === 0) return null;

  const defaultPeriod =
    periods.find((p) => p.id === defaultPeriodId) ?? periods[0];
  const requestedSlug = searchParams.get("periode")?.toLowerCase();
  const activePeriod =
    periods.find((p) => p.slug.toLowerCase() === requestedSlug) ??
    defaultPeriod;

  function handleChange(nextSlug: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextSlug === defaultPeriod.slug) {
      params.delete("periode");
    } else {
      params.set("periode", nextSlug);
    }
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div className="relative inline-flex items-center">
      <Calendar
        aria-hidden="true"
        className={`pointer-events-none absolute left-2.5 h-3.5 w-3.5 ${
          transparent ? "text-white/80" : "text-text-muted"
        }`}
      />
      <label
        htmlFor={compact ? "period-select-mobile" : "period-select"}
        className="sr-only"
      >
        Pilih periode kepengurusan
      </label>
      <select
        id={compact ? "period-select-mobile" : "period-select"}
        value={activePeriod.slug}
        onChange={(e) => handleChange(e.target.value)}
        className={`appearance-none whitespace-nowrap rounded-lg border pl-8 pr-8 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
          transparent
            ? "border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
            : "border-border bg-surface text-primary hover:border-primary/40"
        } ${compact ? "w-full py-2.5 text-sm" : "py-1.5 text-xs"}`}
      >
        {periods.map((period) => {
          const isDefault = period.id === defaultPeriod.id;
          return (
            <option
              key={period.id}
              value={period.slug}
              className="bg-background text-primary"
            >
              {period.label}
              {isDefault ? " (Aktif)" : ""}
            </option>
          );
        })}
      </select>
      <ChevronDown
        aria-hidden="true"
        className={`pointer-events-none absolute right-2.5 h-3.5 w-3.5 ${
          transparent ? "text-white/80" : "text-text-muted"
        }`}
      />
    </div>
  );
}
