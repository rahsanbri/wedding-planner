"use client";

import React, { useEffect } from "react";
import { X, Clock, CheckCircle2, FileText, ChevronRight } from "lucide-react";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import { eventProgress } from "@/lib/selectors";

interface DetailDrawerProps {
  eventId: string | null;
  onClose: () => void;
  onOpenEvent?: (eventId: string) => void;
}

const eventDetailsMap: Record<
  string,
  {
    title: string;
    category: string;
    date: string;
    note: string;
    items: string[];
  }
> = {
  gereja: {
    title: "Gereja (Pemberkatan / Nikah)",
    category: "Administrasi & Sakramen",
    date: "Minggu, 16 Mei 2027 • 09.00 WIB",
    note: "Penyelidikan kanonik & kursus persiapan perkawinan.",
    items: [
      "Penyelidikan Kanonik dengan Pastor Paroki",
      "Sertifikat Kursus Persiapan Perkawinan (KPP)",
      "Buku Panduan Misa & Paduan Suara",
      "Pencatatan Sipil & Saksi Nikah Resmi",
    ],
  },
  prewedding: {
    title: "Pre-Wedding",
    category: "Konsep & Dokumentasi Visual",
    date: "Februari 2027 • Outdoor & Studio",
    note: "Moodboard kostum & jadwal fotografer.",
    items: [
      "Fitting Gaun Bridal & Jas Groom",
      "Sesi Pemotretan Outdoor & Studio",
      "Pemilihan Foto Master Retouch",
      "Cetak Display Galeri Resepsi",
    ],
  },
  midodareni: {
    title: "Midodareni",
    category: "Malam Adat Jawa",
    date: "Sabtu, 15 Mei 2027 • 18.30 WIB",
    note: "Persiapan adat, seserahan, dan koordinasi keluarga.",
    items: [
      "Persiapan Kembar Mayang & Tirto Wening",
      "Katering Tradisional & Tumpeng",
      "Busana Adat Beskap & Kebaya",
      "Pranata Cara (MC Adat Jawa)",
    ],
  },
  resepsi: {
    title: "Resepsi Pernikahan",
    category: "Operasional & Perayaan",
    date: "Minggu, 16 Mei 2027 • 19.00 WIB",
    note: "Koordinasi vendor, katering, dan tamu undangan.",
    items: [
      "Layout Dekorasi & Lighting Pelaminan",
      "Konfirmasi Menu Buffet & Stall",
      "Briefing Seluruh Vendor & Tim WO",
      "Gladi Resik Hari-H",
    ],
  },
};

export function DetailDrawer({
  eventId,
  onClose,
  onOpenEvent,
}: DetailDrawerProps) {
  const { data } = useWeddingData();

  useEffect(() => {
    if (!eventId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [eventId, onClose]);

  if (!eventId) return null;

  const baseEvent = eventDetailsMap[eventId] || {
    title: "Rincian Acara",
    category: "Rangkaian Pernikahan",
    date: "16 Mei 2027",
    note: "Ringkasan jadwal dan tugas acara.",
    items: [],
  };

  const meta = data.eventMetas?.[eventId];
  const event = {
    ...baseEvent,
    title: meta?.title || baseEvent.title,
    date: meta
      ? [meta.targetDate, meta.time, meta.location].filter(Boolean).join(" • ")
      : baseEvent.date,
    note: meta?.description || baseEvent.note,
  };

  const eventTasks = data.eventTasks[eventId] ?? [];
  const progress = eventProgress(eventTasks);
  const completedCount = eventTasks.filter((t) => t.completed).length;

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#362B25]/35 backdrop-blur-[2px] z-50 transition-opacity print:hidden"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Ringkasan ${event.title}`}
        className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 z-50 w-full sm:max-w-md max-h-[88dvh] sm:max-h-none rounded-t-2xl sm:rounded-t-none bg-[var(--bg-canvas)] border-t sm:border-t-0 sm:border-l border-[var(--border-default)] shadow-[var(--shadow-md)] flex flex-col print:hidden"
      >
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 bg-[var(--bg-sidebar)] rounded-t-2xl sm:rounded-t-none">
          <div className="min-w-0">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--bronze)]">
              {event.category}
            </span>
            <h3 className="font-serif text-xl font-semibold text-[var(--ink-primary)] truncate">
              {event.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel ringkasan"
            className="w-10 h-10 rounded-lg bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-[var(--border-default)] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar pb-safe">
          <div className="editorial-card p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                Tingkat Kesiapan
              </span>
              <span className="num font-serif text-lg font-semibold text-[var(--bronze)]">
                {progress}%
              </span>
            </div>
            <div className="w-full bg-[var(--bg-subtle)] rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-[var(--sage)] rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              {event.note}
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
              Jadwal &amp; Lokasi
            </h4>
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--ink-primary)]">
              <Clock className="w-4 h-4 text-[var(--bronze)] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-snug">{event.date}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                Daftar Tugas ({completedCount}/{eventTasks.length})
              </h4>
            </div>
            {eventTasks.length === 0 ? (
              <p className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-champagne)] text-xs text-[var(--ink-muted)]">
                Belum ada tugas tercatat untuk acara ini. Buka halaman detail untuk menambahkan tugas pertama.
              </p>
            ) : (
              <div className="space-y-2">
                {eventTasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2
                        className={
                          task.completed
                            ? "w-4 h-4 text-[var(--sage)] shrink-0"
                            : "w-4 h-4 text-[var(--champagne)] shrink-0"
                        }
                        aria-hidden="true"
                      />
                      <span
                        className={
                          task.completed
                            ? "line-through text-[var(--ink-muted)] truncate"
                            : "text-[var(--ink-primary)] font-medium truncate"
                        }
                      >
                        {task.title}
                      </span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] pb-safe">
          <button
            type="button"
            onClick={() => {
              if (eventId && onOpenEvent) onOpenEvent(eventId);
            }}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[var(--espresso)] text-[var(--bg-canvas)] font-semibold text-xs hover:bg-[#493B33] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Buka Halaman Lengkap</span>
          </button>
        </div>
      </div>
    </>
  );
}
