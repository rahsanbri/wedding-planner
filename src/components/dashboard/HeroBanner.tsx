"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  CheckSquare,
  Users,
  Wallet,
} from "lucide-react";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import {
  budgetSummary,
  checklistSummary,
  countdownDays,
  formatCompactRupiah,
  formatRupiah,
  formatWeddingDate,
  guestSummary,
} from "@/lib/selectors";

interface HeroBannerProps {
  onNavigate?: (view: string) => void;
  onViewGuestDetail?: () => void;
}

export function HeroBanner({ onNavigate, onViewGuestDetail }: HeroBannerProps) {
  const { data } = useWeddingData();
  const targetDate = data.settings.targetDate;
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDaysLeft(countdownDays(targetDate, new Date()));
    }, 0);
    return () => clearTimeout(timer);
  }, [targetDate]);

  const metrics = useMemo(() => {
    const budget = budgetSummary(data.budgetItems);
    const guests = guestSummary(data.guests);
    const checklist = checklistSummary(data.checklist);

    const eventTaskList = Object.values(data.eventTasks).flat();
    const totalTasks = checklist.total + eventTaskList.length;
    const completedTasks =
      checklist.completed + eventTaskList.filter((t) => t.completed).length;
    const overallPercent =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const nextMilestone = data.timeline.find((m) => m.status !== "completed");

    return {
      budget,
      guests,
      checklist,
      totalTasks,
      completedTasks,
      overallPercent,
      nextMilestone,
    };
  }, [data]);

  const navigate = (view: string) => {
    if (view === "guests" && !onNavigate && onViewGuestDetail) {
      onViewGuestDetail();
      return;
    }
    onNavigate?.(view);
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Primary Editorial Overview Banner — Calm & Minimal on Mobile, Layered Glass on Tablet/Desktop */}
      <section
        aria-label="Ringkasan Pernikahan A&M"
        className="relative rounded-2xl overflow-hidden border border-[var(--border-champagne)] bg-[#F5EFE6] shadow-[var(--shadow-sm)]"
      >
        {/* Clean bespoke botanical sunlit background */}
        <div
          className="absolute inset-0 bg-cover bg-right bg-no-repeat opacity-55 md:opacity-85 pointer-events-none"
          style={{ backgroundImage: `url('/editorial-botanical-hero.webp')` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#F8F5EF] via-[#F8F5EF]/92 md:via-[#F8F5EF]/88 to-[#F8F5EF]/50 md:to-[#F8F5EF]/20 pointer-events-none"
          aria-hidden="true"
        />

        {/* MOBILE COMPACT HEADER (< md): Zero nested boxes, instant scannability */}
        <div className="relative z-10 p-4 md:hidden space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--bronze)]">
                {formatWeddingDate(targetDate)}
              </p>
              <h1 className="font-serif text-[26px] font-semibold text-[var(--ink-primary)] leading-[1.12] tracking-tight mt-0.5">
                Hari Bahagia A&amp;M
              </h1>
            </div>

            <div className="text-right shrink-0">
              <p className="num font-serif text-[28px] font-semibold text-[var(--ink-primary)] leading-none">
                {daysLeft ?? "—"}
              </p>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--bronze)] mt-0.5">
                Hari lagi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex-1 h-1.5 rounded-full bg-[#362B25]/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--sage)] transition-all duration-500"
                style={{ width: `${metrics.overallPercent}%` }}
              />
            </div>
            <span className="num text-[11px] font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
              {metrics.overallPercent}% siap ({metrics.completedTasks}/{metrics.totalTasks})
            </span>
          </div>
        </div>

        {/* TABLET & DESKTOP EDITORIAL BANNER (>= md) */}
        <div className="relative z-10 hidden md:flex md:items-center justify-between gap-4 px-6 py-5">
          <div className="min-w-0 max-w-xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--bronze)]">
              <span>Our Wedding • A &amp; M</span>
              <span className="text-[var(--champagne)]" aria-hidden="true">•</span>
              <span className="text-[var(--ink-secondary)] tracking-[0.06em] normal-case font-medium">
                {formatWeddingDate(targetDate)}
              </span>
            </div>

            <h1 className="font-serif text-[30px] lg:text-[34px] font-semibold text-[var(--ink-primary)] leading-[1.12] tracking-tight mt-1">
              Hari Bahagia A&amp;M
            </h1>

            <div className="mt-2.5 flex items-center gap-3 max-w-md">
              <div className="flex-1 h-1.5 rounded-full bg-[#362B25]/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--sage)] transition-all duration-500"
                  style={{ width: `${metrics.overallPercent}%` }}
                />
              </div>
              <span className="num text-[11.5px] font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
                {metrics.completedTasks}/{metrics.totalTasks} tugas ({metrics.overallPercent}%)
              </span>
            </div>
          </div>

          <div className="flex items-stretch gap-3 shrink-0">
            <div className="glass-card rounded-xl px-4 py-3 flex flex-col justify-center min-w-[144px]">
              <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                <Calendar className="w-3.5 h-3.5 text-[var(--bronze)] shrink-0" aria-hidden="true" />
                <span>Hitung Mundur</span>
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="num font-serif text-[30px] font-semibold text-[var(--ink-primary)] leading-none">
                  {daysLeft ?? "—"}
                </span>
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  Hari lagi
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("checklist")}
              className="glass-card rounded-xl px-4 py-3 flex flex-col justify-center text-left min-w-[154px] hover:border-[var(--bronze)] transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                <span>Kesiapan</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-[var(--bronze)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="num font-serif text-[30px] font-semibold text-[var(--sage-ink)] leading-none">
                  {metrics.overallPercent}%
                </span>
                <span className="text-[11px] font-medium text-[var(--ink-secondary)] truncate">
                  Selesai
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* MOBILE: Single Calm 2x2 Summary Card (zero card clutter, zero truncated copy) */}
      <section aria-label="Ringkasan Metrik Mobile" className="md:hidden">
        <div className="editorial-card grid grid-cols-2 divide-x divide-y divide-[var(--border-subtle)] overflow-hidden">
          <button
            type="button"
            onClick={() => navigate("budget")}
            className="p-3.5 text-left active:bg-[var(--bg-surface-warm)] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              <span>Anggaran</span>
              <Wallet className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
            </div>
            <p className="num font-serif text-[21px] font-semibold text-[var(--ink-primary)] leading-tight mt-1">
              {formatCompactRupiah(metrics.budget.totalEstimated)}
            </p>
            <p className="num text-[11px] text-[var(--sage-ink)] font-medium mt-0.5">
              {metrics.budget.percentPaid}% terbayar
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate("guests")}
            className="p-3.5 text-left active:bg-[var(--bg-surface-warm)] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              <span>Tamu</span>
              <Users className="w-3.5 h-3.5 text-[var(--sage-ink)]" aria-hidden="true" />
            </div>
            <p className="num font-serif text-[21px] font-semibold text-[var(--ink-primary)] leading-tight mt-1">
              {metrics.guests.confirmed}
              <span className="ml-1 text-xs font-sans font-normal text-[var(--ink-muted)]">
                / {data.settings.guestTarget}
              </span>
            </p>
            <p className="num text-[11px] text-[var(--ink-muted)] mt-0.5">
              {metrics.guests.percentConfirmed}% hadir
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate("checklist")}
            className="p-3.5 text-left active:bg-[var(--bg-surface-warm)] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              <span>Checklist</span>
              <CheckSquare className="w-3.5 h-3.5 text-[var(--rose-taupe-ink)]" aria-hidden="true" />
            </div>
            <p className="num font-serif text-[21px] font-semibold text-[var(--ink-primary)] leading-tight mt-1">
              {metrics.checklist.completed}
              <span className="ml-1 text-xs font-sans font-normal text-[var(--ink-muted)]">
                / {metrics.checklist.total}
              </span>
            </p>
            <p className="num text-[11px] text-[var(--ink-muted)] mt-0.5">
              {metrics.checklist.total - metrics.checklist.completed} tersisa
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate(data.vendors.length > 0 ? "vendors" : "rundown")}
            className="p-3.5 text-left active:bg-[var(--bg-surface-warm)] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              <span>Vendor</span>
              <Briefcase className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
            </div>
            <p className="num font-serif text-[21px] font-semibold text-[var(--ink-primary)] leading-tight mt-1">
              {data.vendors.length}
              <span className="ml-1 text-xs font-sans font-normal text-[var(--ink-muted)]">
                mitra
              </span>
            </p>
            <p className="num text-[11px] text-[var(--ink-muted)] mt-0.5">
              {data.timeline.length} agenda
            </p>
          </button>
        </div>
      </section>

      {/* TABLET & DESKTOP: 4 Distinct High-Signal KPI Cards */}
      <section aria-label="Metrik Utama Pernikahan" className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => navigate("budget")}
          className="editorial-card editorial-card-interactive p-3.5 text-left flex flex-col justify-between cursor-pointer group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Anggaran
            </span>
            <Wallet className="w-4 h-4 text-[var(--bronze)] shrink-0" aria-hidden="true" />
          </div>
          <p
            className="num font-serif text-[23px] font-semibold text-[var(--ink-primary)] leading-tight mt-1.5 truncate"
            title={formatRupiah(metrics.budget.totalEstimated)}
          >
            {formatCompactRupiah(metrics.budget.totalEstimated)}
          </p>
          <div className="mt-2 space-y-1">
            <div className="h-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--sage)]"
                style={{ width: `${metrics.budget.percentPaid}%` }}
              />
            </div>
            <p className="num text-[11px] text-[var(--ink-secondary)] truncate">
              <span className="font-semibold text-[var(--sage-ink)]">
                {metrics.budget.percentPaid}% lunas
              </span>
              {" • "}sisa {formatCompactRupiah(metrics.budget.remaining)}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate("guests")}
          className="editorial-card editorial-card-interactive p-3.5 text-left flex flex-col justify-between cursor-pointer group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Tamu &amp; RSVP
            </span>
            <Users className="w-4 h-4 text-[var(--sage-ink)] shrink-0" aria-hidden="true" />
          </div>
          <p className="num font-serif text-[23px] font-semibold text-[var(--ink-primary)] leading-tight mt-1.5">
            {metrics.guests.confirmed}{" "}
            <span className="text-sm font-sans font-normal text-[var(--ink-muted)]">
              / {data.settings.guestTarget} pax
            </span>
          </p>
          <p className="num text-[11px] text-[var(--ink-secondary)] mt-2 truncate">
            {metrics.guests.totalInvitations > 0
              ? `${metrics.guests.percentConfirmed}% hadir • ${metrics.guests.pending} menunggu`
              : `Target ${data.settings.guestTarget} pax • belum terdata`}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate("checklist")}
          className="editorial-card editorial-card-interactive p-3.5 text-left flex flex-col justify-between cursor-pointer group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Checklist
            </span>
            <CheckSquare className="w-4 h-4 text-[var(--rose-taupe-ink)] shrink-0" aria-hidden="true" />
          </div>
          <p className="num font-serif text-[23px] font-semibold text-[var(--ink-primary)] leading-tight mt-1.5">
            {metrics.checklist.completed}{" "}
            <span className="text-sm font-sans font-normal text-[var(--ink-muted)]">
              / {metrics.checklist.total} tugas
            </span>
          </p>
          <div className="mt-2 space-y-1">
            <div className="h-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--rose-taupe)]"
                style={{ width: `${metrics.checklist.percent}%` }}
              />
            </div>
            <p className="num text-[11px] text-[var(--ink-secondary)] truncate">
              {metrics.checklist.total - metrics.checklist.completed} tugas tersisa
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate(data.vendors.length > 0 ? "vendors" : "rundown")}
          className="editorial-card editorial-card-interactive p-3.5 text-left flex flex-col justify-between cursor-pointer group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Vendor &amp; Agenda
            </span>
            <Briefcase className="w-4 h-4 text-[var(--bronze)] shrink-0" aria-hidden="true" />
          </div>
          <p className="num font-serif text-[23px] font-semibold text-[var(--ink-primary)] leading-tight mt-1.5">
            {data.vendors.length}{" "}
            <span className="text-sm font-sans font-normal text-[var(--ink-muted)]">
              mitra
            </span>
            <span className="mx-1.5 text-[var(--champagne)]">·</span>
            {data.timeline.length}{" "}
            <span className="text-sm font-sans font-normal text-[var(--ink-muted)]">
              agenda
            </span>
          </p>
          <p className="text-[11px] text-[var(--ink-secondary)] mt-2 truncate">
            {metrics.nextMilestone
              ? `Berikutnya: ${metrics.nextMilestone.title}`
              : "Kelola mitra & jadwal timeline"}
          </p>
        </button>
      </section>
    </div>
  );
}
