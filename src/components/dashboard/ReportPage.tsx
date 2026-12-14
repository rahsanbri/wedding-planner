"use client";

import React from "react";
import {
  Briefcase,
  CheckSquare,
  Download,
  Printer,
  Users,
  Wallet,
} from "lucide-react";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import {
  budgetSummary,
  categoryBreakdown,
  checklistSummary,
  formatCompactRupiah,
  formatRupiah,
  formatWeddingDate,
  groupChecklistByPhase,
  guestSummary,
} from "@/lib/selectors";
import { downloadFile } from "@/lib/download";
import { PageHeader, StatusBadge } from "@/components/ui/Primitives";

interface ReportPageProps {
  onBack: () => void;
}

const phaseOrder = [
  "H-180 s/d H-120",
  "H-90 s/d H-60",
  "H-30 s/d H-14",
  "H-7 s/d Hari-H",
] as const;

export function ReportPage({ onBack }: ReportPageProps) {
  const { data } = useWeddingData();
  const budget = budgetSummary(data.budgetItems);
  const categories = categoryBreakdown(data.budgetItems);
  const guests = guestSummary(data.guests);
  const checklist = checklistSummary(data.checklist);
  const groupedChecklist = groupChecklistByPhase(data.checklist);
  const totalContract = data.vendors.reduce((sum, v) => sum + v.totalContract, 0);
  const averageVendorProgress =
    data.vendors.length > 0
      ? Math.round(
          data.vendors.reduce((sum, v) => sum + v.paymentProgress, 0) /
            data.vendors.length,
        )
      : 0;

  const upcomingTimeline = data.timeline
    .filter((m) => m.status !== "completed")
    .slice(0, 8);

  const handlePrint = () => window.print();

  const handleExportJson = () => {
    downloadFile(
      "wedding-planner-backup.json",
      JSON.stringify(data, null, 2),
      "application/json",
    );
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="print:hidden">
        <PageHeader
          eyebrow="Dokumentasi & Cadangan"
          title="Laporan & Export"
          subtitle={`Target Hari H: ${formatWeddingDate(data.settings.targetDate)} • Target tamu: ${data.settings.guestTarget} pax`}
          onBack={onBack}
          actions={
            <>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cetak PDF</span>
              </button>
            </>
          }
        />
      </div>

      {/* Print-only title */}
      <div className="hidden print:block pb-4 border-b border-[#d6cfc7]">
        <p className="text-xs uppercase tracking-widest text-[#736358]">
          Wedding Planner A&amp;M
        </p>
        <h1 className="font-serif text-2xl font-bold text-[#111]">
          Ringkasan Laporan Persiapan Pernikahan
        </h1>
        <p className="text-xs text-[#555] mt-1">
          Hari H: {formatWeddingDate(data.settings.targetDate)} • Target Tamu:{" "}
          {data.settings.guestTarget} pax
        </p>
      </div>

      {/* 4 KPI Summary Row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="editorial-card p-4 print:break-inside-avoid">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Anggaran
            </span>
            <Wallet className="w-4 h-4 text-[var(--bronze)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-xl font-semibold text-[var(--ink-primary)] mt-1.5">
            {formatRupiah(budget.totalEstimated)}
          </p>
          <p className="num text-[11px] text-[var(--ink-muted)] mt-1">
            {budget.percentPaid}% lunas • sisa {formatCompactRupiah(budget.remaining)}
          </p>
        </div>

        <div className="editorial-card p-4 print:break-inside-avoid">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Tamu
            </span>
            <Users className="w-4 h-4 text-[var(--sage-ink)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-xl font-semibold text-[var(--ink-primary)] mt-1.5">
            {guests.confirmed} / {data.settings.guestTarget}
          </p>
          <p className="num text-[11px] text-[var(--ink-muted)] mt-1">
            {guests.totalInvitations} terdata • {guests.pending} menunggu
          </p>
        </div>

        <div className="editorial-card p-4 print:break-inside-avoid">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Checklist
            </span>
            <CheckSquare className="w-4 h-4 text-[var(--rose-taupe-ink)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-xl font-semibold text-[var(--ink-primary)] mt-1.5">
            {checklist.percent}%
          </p>
          <p className="num text-[11px] text-[var(--ink-muted)] mt-1">
            {checklist.completed} dari {checklist.total} selesai
          </p>
        </div>

        <div className="editorial-card p-4 print:break-inside-avoid">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Vendor
            </span>
            <Briefcase className="w-4 h-4 text-[var(--bronze)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-xl font-semibold text-[var(--ink-primary)] mt-1.5">
            {data.vendors.length} mitra
          </p>
          <p className="num text-[11px] text-[var(--ink-muted)] mt-1">
            {formatCompactRupiah(totalContract)} • {averageVendorProgress}% lunas
          </p>
        </div>
      </div>

      {/* Report Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Budget by Category */}
        <div className="editorial-card p-4 sm:p-5 print:break-inside-avoid">
          <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)] mb-3">
            Anggaran per Kategori
          </h2>
          {categories.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)] py-4">
              Belum ada pos anggaran tercatat.
            </p>
          ) : (
            <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-default)] text-[var(--ink-muted)] text-[10.5px] uppercase tracking-wider">
                    <th className="py-2 pr-3">Kategori</th>
                    <th className="py-2 px-3 text-right">Estimasi</th>
                    <th className="py-2 px-3 text-right">Terbayar</th>
                    <th className="py-2 pl-3 text-right">Sisa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {categories.map((cat) => (
                    <tr key={cat.category}>
                      <td className="py-2.5 pr-3 font-semibold text-[var(--ink-primary)]">
                        {cat.category}
                      </td>
                      <td className="py-2.5 px-3 text-right num">
                        {formatRupiah(cat.estimated)}
                      </td>
                      <td className="py-2.5 px-3 text-right num text-[var(--sage-ink)]">
                        {formatRupiah(cat.paid)}
                      </td>
                      <td className="py-2.5 pl-3 text-right num text-[var(--bronze)]">
                        {formatRupiah(cat.estimated - cat.paid)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* RSVP Summary */}
        <div className="editorial-card p-4 sm:p-5 print:break-inside-avoid space-y-3">
          <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
            Ringkasan RSVP
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-[var(--status-success-bg)] border border-[var(--status-success-border)] text-center">
              <p className="num font-serif text-2xl font-semibold text-[var(--status-success-ink)]">
                {guests.confirmed}
              </p>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--status-success-ink)]">
                Hadir
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] text-center">
              <p className="num font-serif text-2xl font-semibold text-[var(--status-warning-ink)]">
                {guests.pending}
              </p>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--status-warning-ink)]">
                Menunggu
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] text-center">
              <p className="num font-serif text-2xl font-semibold text-[var(--status-danger-ink)]">
                {guests.declined}
              </p>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--status-danger-ink)]">
                Berhalangan
              </p>
            </div>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            Total {guests.totalEntries} entri undangan ({guests.totalInvitations} pax). Tingkat konfirmasi hadir {guests.percentConfirmed}%.
          </p>
        </div>

        {/* Checklist per Phase */}
        <div className="editorial-card p-4 sm:p-5 print:break-inside-avoid">
          <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)] mb-3">
            Checklist per Fase
          </h2>
          <div className="space-y-2.5">
            {phaseOrder.map((phase) => {
              const items = groupedChecklist[phase];
              const done = items.filter((i) => i.completed).length;
              const percent =
                items.length > 0 ? Math.round((done / items.length) * 100) : 0;
              return (
                <div
                  key={phase}
                  className="p-3 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {phase}
                    </span>
                    <span className="num text-[var(--ink-muted)]">
                      {done}/{items.length} ({percent}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full bg-[var(--sage)] rounded-full"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Vendors */}
        <div className="editorial-card p-4 sm:p-5 print:break-inside-avoid">
          <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)] mb-3">
            Vendor &amp; Pembayaran
          </h2>
          {data.vendors.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)] py-4">
              Belum ada mitra vendor terdaftar.
            </p>
          ) : (
            <div className="space-y-2">
              {data.vendors.map((vendor) => (
                <div
                  key={vendor.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                      {vendor.name}
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      {vendor.category} • {vendor.contactPerson}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="num text-xs font-semibold text-[var(--ink-primary)]">
                      {formatRupiah(vendor.totalContract)}
                    </p>
                    <p className="num text-[11px] text-[var(--sage-ink)] font-medium">
                      {vendor.paymentProgress}% lunas
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Timeline */}
      <div className="editorial-card p-4 sm:p-5 print:break-inside-avoid">
        <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)] mb-3">
          Agenda Timeline Mendatang
        </h2>
        {upcomingTimeline.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)] py-2">
            Belum ada agenda timeline aktif yang terjadwal.
          </p>
        ) : (
          <div className="space-y-2">
            {upcomingTimeline.map((milestone) => (
              <div
                key={milestone.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 p-3 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                    {milestone.title}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {milestone.dateFormatted} • {milestone.pillar} • {milestone.location}
                  </p>
                </div>
                <StatusBadge>{milestone.phaseName}</StatusBadge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
