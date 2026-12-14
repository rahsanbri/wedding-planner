"use client";

import React from "react";
import { Church, Camera, Flower2, Heart, Eye, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import { eventProgress } from "@/lib/selectors";

interface EventCardsProps {
  onSelectEvent: (id: string) => void;
  onOpenQuickView?: (id: string) => void;
  selectedEventId?: string;
}

export const eventCardData = [
  {
    id: "gereja",
    title: "Gereja",
    shortLabel: "Pemberkatan",
    icon: Church,
    barColor: "bg-[var(--bronze)]",
    iconBg: "bg-[var(--champagne-soft)] text-[var(--bronze)]",
  },
  {
    id: "prewedding",
    title: "Pre-Wedding",
    shortLabel: "Dokumentasi",
    icon: Camera,
    barColor: "bg-[var(--sage)]",
    iconBg: "bg-[var(--sage-soft)] text-[var(--sage-ink)]",
  },
  {
    id: "midodareni",
    title: "Midodareni",
    shortLabel: "Adat Jawa",
    icon: Flower2,
    barColor: "bg-[var(--rose-taupe)]",
    iconBg: "bg-[var(--rose-taupe-soft)] text-[var(--rose-taupe-ink)]",
  },
  {
    id: "resepsi",
    title: "Resepsi Pernikahan",
    shortLabel: "Perayaan",
    icon: Heart,
    barColor: "bg-[var(--espresso)]",
    iconBg: "bg-[var(--bg-subtle)] text-[var(--espresso)]",
  },
];

export function EventCardsGrid({
  onSelectEvent,
  onOpenQuickView,
  selectedEventId,
}: EventCardsProps) {
  const { data } = useWeddingData();

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-serif text-[19px] sm:text-[21px] font-semibold text-[var(--ink-primary)] tracking-tight">
          Rangkaian Acara Utama
        </h2>
        <span className="text-[11px] font-medium text-[var(--ink-muted)]">
          4 pilar utama pernikahan
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3">
        {eventCardData.map((card) => {
          const Icon = card.icon;
          const isSelected = selectedEventId === card.id;
          const tasks = data.eventTasks[card.id] ?? [];
          const completed = tasks.filter((t) => t.completed).length;
          const progress = eventProgress(tasks);
          const meta = data.eventMetas?.[card.id];
          const displayTitle = meta?.title || card.title;
          const scheduleText = meta?.targetDate
            ? `${meta.targetDate}${meta.time ? ` • ${meta.time}` : ""}`
            : card.shortLabel;

          return (
            <div
              key={card.id}
              className={cn(
                "editorial-card editorial-card-interactive relative p-3.5 flex flex-col justify-between gap-3 group select-none",
                isSelected && "ring-2 ring-[var(--bronze)] border-transparent",
              )}
            >
              <button
                type="button"
                onClick={() => onSelectEvent(card.id)}
                aria-label={`Buka detail ${displayTitle}`}
                aria-pressed={isSelected}
                className="absolute inset-0 rounded-[var(--radius-lg)] cursor-pointer"
              />

              {/* Top Row: Compact Icon + Title + Quick View */}
              <div className="relative z-10 pointer-events-none flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                      card.iconBg,
                    )}
                  >
                    <Icon className="w-4 h-4 stroke-[1.8]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[13.5px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--bronze)] transition-colors leading-snug line-clamp-1">
                      {displayTitle}
                    </h3>
                    <p className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                      {scheduleText}
                    </p>
                  </div>
                </div>

                {onOpenQuickView && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpenQuickView(card.id);
                    }}
                    aria-label={`Ringkasan cepat ${displayTitle}`}
                    title="Ringkasan cepat"
                    className="pointer-events-auto relative z-20 w-8 h-8 rounded-lg bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:border-[var(--champagne)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Bottom Row: Slim Progress Bar + Task Count */}
              <div className="relative z-10 pointer-events-none space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="num text-[11px] text-[var(--ink-secondary)]">
                    {tasks.length > 0
                      ? `${completed}/${tasks.length} tugas selesai`
                      : "Belum ada tugas"}
                  </span>
                  <span className="num text-[12px] font-semibold text-[var(--ink-primary)] flex items-center gap-0.5">
                    {progress}%
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)] group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </div>
                <div className="w-full bg-[var(--bg-subtle)] rounded-full h-1.5 overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all duration-500", card.barColor)}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
