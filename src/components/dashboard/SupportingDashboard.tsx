"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import {
  budgetSummary,
  categoryBreakdown,
  checklistSummary,
  formatCompactRupiah,
  formatRupiah,
  guestSummary,
} from "@/lib/selectors";
import { buildNotifications } from "@/lib/notifications";
import { eventsDatabase } from "@/data/weddingEvents";
import type { BudgetItem } from "@/data/budgetData";
import { StatusBadge } from "@/components/ui/Primitives";

interface SupportingDashboardProps {
  onDetailClick?: (section: string) => void;
}

const categoryColors: Record<BudgetItem["category"], string> = {
  Lamaran: "#B99587",
  "Pre-Wedding": "#879682",
  Midodareni: "#C2A178",
  Gereja: "#8C5E3C",
  Resepsi: "#362B25",
};

export function SupportingDashboard({ onDetailClick }: SupportingDashboardProps) {
  const { data } = useWeddingData();
  const [mode, setMode] = useState<"modul" | "ringkasan">("modul");
  const [mobileTab, setMobileTab] = useState<"prioritas" | "anggaran" | "jadwal">(
    "prioritas",
  );

  const stats = useMemo(() => {
    const budget = budgetSummary(data.budgetItems);
    const guests = guestSummary(data.guests);
    const checklist = checklistSummary(data.checklist);
    const breakdown = categoryBreakdown(data.budgetItems);
    const nextMilestone = data.timeline.find((m) => m.status !== "completed");
    const upcomingTimeline = data.timeline
      .filter((m) => m.status !== "completed")
      .slice(0, 4);
    const priorityAlerts = buildNotifications(data, 4);
    const totalContract = data.vendors.reduce((sum, v) => sum + v.totalContract, 0);
    const averageVendorProgress =
      data.vendors.length > 0
        ? Math.round(
            data.vendors.reduce((sum, v) => sum + v.paymentProgress, 0) /
              data.vendors.length,
          )
        : 0;

    return {
      budget,
      guests,
      checklist,
      breakdown,
      nextMilestone,
      upcomingTimeline,
      priorityAlerts,
      totalContract,
      averageVendorProgress,
    };
  }, [data]);

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - stats.budget.percentPaid / 100);

  const topCategories = stats.breakdown.slice(0, 4);
  const otherCategories = stats.breakdown.slice(4);
  const otherTotal = otherCategories.reduce((sum, item) => sum + item.estimated, 0);

  const rundownHighlights = [0, 1, 2, 3]
    .map((index) => eventsDatabase.resepsi.rundown[index])
    .filter(Boolean);

  const rsvpTotal = Math.max(1, stats.guests.totalInvitations);
  const confirmedPct = Math.round((stats.guests.confirmed / rsvpTotal) * 100);
  const pendingPct = Math.round((stats.guests.pending / rsvpTotal) * 100);
  const declinedPct = Math.round((stats.guests.declined / rsvpTotal) * 100);

  return (
    <div className="space-y-2.5 sm:space-y-3 select-none">
      {/* Section Header + Mode Switcher (desktop) / Tab Switcher (mobile) */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-serif text-[19px] sm:text-[21px] font-semibold text-[var(--ink-primary)] tracking-tight">
          <span className="lg:hidden">Fokus Hari Ini</span>
          <span className="hidden lg:inline">Pusat Kendali &amp; Insight</span>
        </h2>

        {/* Mobile focused tabs (< lg) */}
        <div
          className="inline-flex lg:hidden items-center bg-[var(--bg-subtle)] p-0.5 rounded-lg border border-[var(--border-subtle)]"
          role="tablist"
          aria-label="Fokus informasi mobile"
        >
          {(
            [
              { id: "prioritas", label: "Prioritas" },
              { id: "anggaran", label: "Anggaran" },
              { id: "jadwal", label: "Hari-H" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mobileTab === tab.id}
              onClick={() => setMobileTab(tab.id)}
              className={cn(
                "min-h-[34px] px-2.5 py-1 rounded-md text-[11.5px] font-semibold transition-colors cursor-pointer",
                mobileTab === tab.id
                  ? "bg-[var(--espresso)] text-[var(--bg-canvas)]"
                  : "text-[var(--ink-secondary)]",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Desktop Komando / Ringkasan toggle (>= lg) */}
        <div
          className="hidden lg:inline-flex items-center bg-[var(--bg-subtle)] p-0.5 rounded-lg border border-[var(--border-subtle)]"
          role="group"
          aria-label="Mode tampilan dashboard"
        >
          <button
            type="button"
            onClick={() => setMode("modul")}
            aria-pressed={mode === "modul"}
            className={cn(
              "px-3 py-1 rounded-md text-[11.5px] font-semibold transition-colors cursor-pointer",
              mode === "modul"
                ? "bg-[var(--espresso)] text-[var(--bg-canvas)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
            )}
          >
            Komando
          </button>
          <button
            type="button"
            onClick={() => setMode("ringkasan")}
            aria-pressed={mode === "ringkasan"}
            className={cn(
              "px-3 py-1 rounded-md text-[11.5px] font-semibold transition-colors cursor-pointer",
              mode === "ringkasan"
                ? "bg-[var(--espresso)] text-[var(--bg-canvas)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
            )}
          >
            Ringkasan
          </button>
        </div>
      </div>

      {/* ASYMMETRIC EDITORIAL COMMAND GRID (7 + 5 columns on desktop, single focused tab on mobile) */}
      <div
        className={cn(
          "grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start",
          mode === "ringkasan" && "lg:hidden",
        )}
      >
        {/* LEFT 7 COLS: Budget Breakdown + Prioritas Terdekat */}
        <div
          className={cn(
            "lg:col-span-7 space-y-3 sm:space-y-4",
            mobileTab === "jadwal" && "hidden lg:block",
          )}
        >
          {/* WIDGET 1: Budget Allocation & Payment Status */}
          <div
            className={cn(
              "editorial-card p-4 sm:p-5",
              mobileTab !== "anggaran" && "hidden lg:block",
            )}
          >
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[var(--champagne-soft)] text-[var(--bronze)] flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[13.5px] font-semibold text-[var(--ink-primary)] truncate">
                    Alokasi &amp; Realisasi Anggaran
                  </h3>
                  <p className="num text-[11px] text-[var(--ink-muted)] truncate">
                    Total {formatRupiah(stats.budget.totalEstimated)} • {data.budgetItems.length} pos
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDetailClick?.("budget")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--bronze)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Kelola</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {stats.breakdown.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)] py-4 text-center">
                Belum ada pos anggaran tercatat.
              </p>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {/* Refined Thin-Stroke Donut Chart */}
                <div className="relative w-24 h-24 shrink-0 flex items-center justify-center mx-auto sm:mx-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 76 76" aria-hidden="true">
                    <circle
                      cx="38"
                      cy="38"
                      r={radius}
                      stroke="var(--bg-subtle)"
                      strokeWidth="6.5"
                      fill="transparent"
                    />
                    <circle
                      cx="38"
                      cy="38"
                      r={radius}
                      stroke="var(--sage)"
                      strokeWidth="6.5"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="num font-serif text-xl font-semibold text-[var(--ink-primary)] leading-none">
                      {stats.budget.percentPaid}%
                    </span>
                    <span className="text-[10px] text-[var(--ink-muted)] mt-0.5">
                      Terbayar
                    </span>
                  </div>
                </div>

                {/* Category List (no clipping on tablet/mobile) */}
                <div className="flex-1 min-w-0 space-y-2 text-xs">
                  {topCategories.map((item) => {
                    const share =
                      stats.budget.totalEstimated > 0
                        ? Math.round((item.estimated / stats.budget.totalEstimated) * 100)
                        : 0;
                    return (
                      <div key={item.category} className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: categoryColors[item.category] }}
                              aria-hidden="true"
                            />
                            <span className="text-[var(--ink-secondary)] font-medium truncate">
                              {item.category}
                            </span>
                          </span>
                          <span className="num font-semibold text-[var(--ink-primary)] whitespace-nowrap shrink-0">
                            {formatRupiah(item.estimated)}
                          </span>
                        </div>
                        <div className="h-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${share}%`,
                              backgroundColor: categoryColors[item.category],
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {otherTotal > 0 && (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)] text-[11.5px]">
                      <span className="text-[var(--ink-muted)] truncate">
                        Lainnya ({otherCategories.length} kategori)
                      </span>
                      <span className="num font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
                        {formatRupiah(otherTotal)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* WIDGET 2: Prioritas & Tindak Lanjut (Actionable Real Alerts) */}
          <div
            className={cn(
              "editorial-card p-4 sm:p-5",
              mobileTab !== "prioritas" && "hidden lg:block",
            )}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[var(--rose-taupe-soft)] text-[var(--rose-taupe-ink)] flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[13.5px] font-semibold text-[var(--ink-primary)] truncate">
                    Prioritas &amp; Tindak Lanjut
                  </h3>
                  <p className="hidden sm:block text-[11px] text-[var(--ink-muted)]">
                    Item mendesak dari anggaran, checklist, dan RSVP
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDetailClick?.("checklist")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--bronze)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Checklist</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {stats.priorityAlerts.length === 0 ? (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-xs text-[var(--status-success-ink)]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tidak ada item mendesak. Seluruh agenda utama terkendali.</span>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {stats.priorityAlerts.map((alert) => (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => onDetailClick?.(alert.view)}
                    className="w-full py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-left hover:opacity-80 transition-opacity cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-[var(--ink-primary)] truncate group-hover:text-[var(--bronze)] transition-colors">
                        {alert.description}
                      </p>
                      <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                        {alert.title}
                      </p>
                    </div>
                    <StatusBadge
                      tone={
                        alert.tone === "urgent"
                          ? "danger"
                          : alert.tone === "warning"
                            ? "warning"
                            : "success"
                      }
                      dot
                    >
                      {alert.tone === "urgent"
                        ? "Segera"
                        : alert.tone === "warning"
                          ? "Perhatian"
                          : "Berjalan"}
                    </StatusBadge>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 5 COLS: Status Tamu (desktop) + Timeline/Rundown Hari-H */}
        <div
          className={cn(
            "lg:col-span-5 space-y-3 sm:space-y-4",
            mobileTab !== "jadwal" && "hidden lg:block",
          )}
        >
          {/* WIDGET 3: Status Tamu & RSVP (desktop only; mobile already sees Tamu in 2x2 KPI) */}
          <div className="hidden lg:block editorial-card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[var(--sage-soft)] text-[var(--sage-ink)] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
                  Status Konfirmasi Tamu
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onDetailClick?.("guests")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--bronze)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Detail</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <p className="num font-serif text-[26px] font-semibold text-[var(--ink-primary)] leading-none">
                {stats.guests.confirmed}{" "}
                <span className="text-sm font-sans font-normal text-[var(--ink-muted)]">
                  / {data.settings.guestTarget} pax
                </span>
              </p>
              <span className="num text-xs font-semibold text-[var(--sage-ink)]">
                {stats.guests.percentConfirmed}% Hadir
              </span>
            </div>

            {/* Clean Segmented RSVP Bar */}
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden flex my-3">
              {confirmedPct > 0 && (
                <div
                  className="h-full bg-[var(--sage)]"
                  style={{ width: `${confirmedPct}%` }}
                />
              )}
              {pendingPct > 0 && (
                <div
                  className="h-full bg-[var(--champagne)]"
                  style={{ width: `${pendingPct}%` }}
                />
              )}
              {declinedPct > 0 && (
                <div
                  className="h-full bg-[var(--rose-taupe)]"
                  style={{ width: `${declinedPct}%` }}
                />
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="p-2 rounded-lg bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]">
                <p className="num text-sm font-semibold text-[var(--sage-ink)]">
                  {stats.guests.confirmed}
                </p>
                <p className="text-[10.5px] text-[var(--ink-muted)]">Hadir</p>
              </div>
              <div className="p-2 rounded-lg bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]">
                <p className="num text-sm font-semibold text-[var(--bronze)]">
                  {stats.guests.pending}
                </p>
                <p className="text-[10.5px] text-[var(--ink-muted)]">Menunggu</p>
              </div>
              <div className="p-2 rounded-lg bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]">
                <p className="num text-sm font-semibold text-[var(--rose-taupe-ink)]">
                  {stats.guests.declined}
                </p>
                <p className="text-[10.5px] text-[var(--ink-muted)]">Berhalangan</p>
              </div>
            </div>
          </div>

          {/* WIDGET 4: Agenda Terdekat / Susunan Hari-H */}
          <div className="editorial-card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] text-[var(--espresso)] flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[13.5px] font-semibold text-[var(--ink-primary)] truncate">
                    {stats.upcomingTimeline.length > 0
                      ? "Agenda Timeline Terdekat"
                      : "Susunan Hari-H Resepsi"}
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)] truncate">
                    {stats.upcomingTimeline.length > 0
                      ? `${stats.upcomingTimeline.length} milestone aktif`
                      : "Referensi jadwal resepsi utama"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDetailClick?.("rundown")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--bronze)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Semua</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative pl-4 space-y-3">
              <div
                className="absolute left-[5px] top-1.5 bottom-1.5 w-px bg-[var(--champagne)]"
                aria-hidden="true"
              />

              {stats.upcomingTimeline.length > 0
                ? stats.upcomingTimeline.map((milestone) => (
                    <div
                      key={milestone.id}
                      className="relative flex items-start justify-between gap-2 text-xs"
                    >
                      <span
                        className={cn(
                          "absolute -left-4 top-1.5 w-2.5 h-2.5 rounded-full border-2 bg-[var(--bg-surface)]",
                          milestone.status === "in_progress"
                            ? "border-[var(--bronze)]"
                            : "border-[var(--champagne)]",
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--ink-primary)] leading-snug">
                          {milestone.title}
                        </p>
                        <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                          {milestone.dateFormatted} • {milestone.pillar}
                        </p>
                      </div>
                    </div>
                  ))
                : rundownHighlights.map((item) => (
                    <div
                      key={item.time}
                      className="relative flex items-start gap-2.5 text-xs"
                    >
                      <span
                        className="absolute -left-4 top-1.5 w-2.5 h-2.5 rounded-full border-2 border-[var(--bronze)] bg-[var(--bg-surface)]"
                        aria-hidden="true"
                      />
                      <span className="num font-semibold text-[var(--bronze)] w-11 shrink-0">
                        {item.time.split(" - ")[0]}
                      </span>
                      <span className="text-[var(--ink-primary)] leading-snug">
                        {item.activity}
                      </span>
                    </div>
                  ))}
            </div>
          </div>
        </div>
      </div>

      {/* RINGKASAN EKSEKUTIF MODE (desktop only) */}
      {mode === "ringkasan" && (
        <div className="hidden lg:block editorial-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <div>
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Ringkasan Eksekutif Perencanaan
              </h3>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                Rekap langsung anggaran, tamu, checklist, dan kontrak vendor.
              </p>
            </div>
            <StatusBadge tone="success" dot>
              Data Aktual
            </StatusBadge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Anggaran
              </p>
              <p className="num font-serif text-xl font-semibold text-[var(--ink-primary)] mt-1">
                {formatRupiah(stats.budget.totalEstimated)}
              </p>
              <p className="num text-[11px] text-[var(--sage-ink)] font-medium mt-1">
                {stats.budget.percentPaid}% terbayar • sisa {formatCompactRupiah(stats.budget.remaining)}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Tamu
              </p>
              <p className="num font-serif text-xl font-semibold text-[var(--ink-primary)] mt-1">
                {stats.guests.confirmed} / {data.settings.guestTarget} pax
              </p>
              <p className="num text-[11px] text-[var(--ink-secondary)] mt-1">
                {stats.guests.pending} pax menunggu konfirmasi
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Master Checklist
              </p>
              <p className="num font-serif text-xl font-semibold text-[var(--ink-primary)] mt-1">
                {stats.checklist.percent}%
              </p>
              <p className="num text-[11px] text-[var(--ink-secondary)] mt-1">
                {stats.checklist.completed} dari {stats.checklist.total} item selesai
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Mitra Vendor
              </p>
              <p className="num font-serif text-xl font-semibold text-[var(--ink-primary)] mt-1">
                {data.vendors.length} mitra
              </p>
              <p className="num text-[11px] text-[var(--ink-secondary)] mt-1">
                {formatCompactRupiah(stats.totalContract)} • rata-rata {stats.averageVendorProgress}%
              </p>
            </div>
          </div>

          {stats.nextMilestone && (
            <div className="p-3.5 rounded-xl bg-[var(--champagne-soft)]/50 border border-[var(--border-champagne)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--bronze)]">
                  Agenda Berikutnya
                </p>
                <p className="text-xs font-semibold text-[var(--ink-primary)] mt-0.5">
                  {stats.nextMilestone.title}
                </p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {stats.nextMilestone.dateFormatted} • {stats.nextMilestone.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDetailClick?.("rundown")}
                className="text-xs font-semibold text-[var(--bronze)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 cursor-pointer w-fit"
              >
                <span>Buka Timeline</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {[
              { id: "budget", label: "Buka Budget" },
              { id: "guests", label: "Buka Tamu" },
              { id: "checklist", label: "Buka Checklist" },
              { id: "rundown", label: "Buka Timeline" },
              { id: "report", label: "Cetak Laporan" },
            ].map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onDetailClick?.(link.id)}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-semibold hover:bg-[var(--champagne-soft)] transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
