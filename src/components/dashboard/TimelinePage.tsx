"use client";

import React, { useState } from "react";
import {
  MapPin,
  User,
  CheckCircle2,
  Layers,
  Church,
  Camera,
  Flower2,
  Heart,
  ChevronRight,
  CircleDot,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  CalendarRange,
} from "lucide-react";
import { TimelineMilestone } from "@/data/timelineRoadmapData";
import { cn, createId } from "@/lib/utils";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import { formatWeddingDate } from "@/lib/selectors";
import {
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui/Primitives";

interface TimelinePageProps {
  onBack: () => void;
  initialShowAddForm?: boolean;
}

type TimelineTab = "master" | "gereja" | "prewedding" | "midodareni" | "resepsi";

const phaseList: {
  id: TimelineMilestone["phaseId"];
  name: string;
  timeframe: string;
}[] = [
  { id: "h-6m", name: "H - 6 Bulan", timeframe: "Nov - Des 2026" },
  { id: "h-3m", name: "H - 3 Bulan", timeframe: "Jan - Feb 2027" },
  { id: "h-1m", name: "H - 1 Bulan", timeframe: "April 2027" },
  { id: "h-1w", name: "H - 1 Minggu", timeframe: "9 - 14 Mei 2027" },
  { id: "h-day", name: "Hari - H", timeframe: "15 - 16 Mei 2027" },
];

const pillarTabs = [
  { id: "master" as const, name: "Semua Pilar", icon: Layers },
  { id: "gereja" as const, name: "Gereja", icon: Church },
  { id: "prewedding" as const, name: "Pre-Wedding", icon: Camera },
  { id: "midodareni" as const, name: "Midodareni", icon: Flower2 },
  { id: "resepsi" as const, name: "Resepsi", icon: Heart },
];

export function TimelinePage({
  onBack,
  initialShowAddForm = false,
}: TimelinePageProps) {
  const { data, setTimeline } = useWeddingData();
  const [activeTab, setActiveTab] = useState<TimelineTab>("master");
  const [selectedPhaseFilter, setSelectedPhaseFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(
    data.timeline[0]?.id ?? null,
  );

  const milestoneList = data.timeline;

  const [showAddForm, setShowAddForm] = useState(initialShowAddForm);
  const [newTitle, setNewTitle] = useState("");
  const [newPhaseId, setNewPhaseId] =
    useState<TimelineMilestone["phaseId"]>("h-1m");
  const [newPillar, setNewPillar] =
    useState<TimelineMilestone["pillar"]>("Resepsi");
  const [newDate, setNewDate] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newPic, setNewPic] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newActions, setNewActions] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editPic, setEditPic] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editStatus, setEditStatus] =
    useState<TimelineMilestone["status"]>("upcoming");

  const tabFilteredMilestones = milestoneList.filter((item) => {
    if (activeTab === "master") return true;
    if (activeTab === "gereja") return item.pillar === "Gereja";
    if (activeTab === "prewedding") return item.pillar === "Pre-Wedding";
    if (activeTab === "midodareni") return item.pillar === "Midodareni";
    if (activeTab === "resepsi") return item.pillar === "Resepsi";
    return true;
  });

  const displayMilestones = tabFilteredMilestones.filter((item) => {
    if (selectedPhaseFilter === "all") return true;
    return item.phaseId === selectedPhaseFilter;
  });

  const handleDeleteMilestone = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Hapus agenda timeline ini?")) {
      setTimeline((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const handleStartEdit = (m: TimelineMilestone, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(m.id);
    setEditTitle(m.title);
    setEditDate(m.dateFormatted);
    setEditLocation(m.location);
    setEditPic(m.pic);
    setEditDesc(m.description);
    setEditStatus(m.status);
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    setTimeline((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              title: editTitle.trim() || m.title,
              dateFormatted: editDate.trim() || m.dateFormatted,
              location: editLocation.trim() || m.location,
              pic: editPic.trim() || m.pic,
              description: editDesc.trim() || m.description,
              status: editStatus,
            }
          : m,
      ),
    );
    setEditingId(null);
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate.trim()) return;

    const matchedPhase = phaseList.find((p) => p.id === newPhaseId);
    const actionsArray = newActions
      .split("\n")
      .map((a) => a.trim())
      .filter((a) => a.length > 0);

    const newMilestone: TimelineMilestone = {
      id: createId("tm"),
      phaseId: newPhaseId,
      phaseName: matchedPhase?.name || "Fase Kustom",
      timeframe: matchedPhase?.timeframe || "2027",
      title: newTitle.trim(),
      pillar: newPillar,
      dateFormatted: newDate.trim(),
      description: newDesc.trim() || "Rencana agenda persiapan.",
      location: newLocation.trim() || "Area Acara",
      pic: newPic.trim() || "Lead WO",
      status: "upcoming",
      keyActions:
        actionsArray.length > 0
          ? actionsArray
          : ["Koordinasi pelaksanaan agenda"],
    };

    setTimeline([newMilestone, ...milestoneList]);
    setNewTitle("");
    setNewDate("");
    setNewLocation("");
    setNewPic("");
    setNewDesc("");
    setNewActions("");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        eyebrow="Roadmap & Rundown"
        title="Timeline Pernikahan"
        subtitle={`Target Hari H: ${formatWeddingDate(data.settings.targetDate)} • jadwal terpadu lintas pilar acara.`}
        onBack={onBack}
        actions={
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Agenda</span>
          </button>
        }
      />

      {/* Responsive 5-Phase Summary Grid (never clipped horizontally!) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {phaseList.map((phase) => {
          const count = tabFilteredMilestones.filter(
            (m) => m.phaseId === phase.id,
          ).length;
          const isSelected = selectedPhaseFilter === phase.id;
          return (
            <button
              key={phase.id}
              type="button"
              onClick={() =>
                setSelectedPhaseFilter(isSelected ? "all" : phase.id)
              }
              className={cn(
                "editorial-card p-3 text-left transition-colors cursor-pointer",
                isSelected
                  ? "bg-[var(--espresso)] text-[var(--bg-canvas)] border-[var(--espresso)]"
                  : "hover:border-[var(--champagne)]",
              )}
            >
              <p
                className={cn(
                  "text-[10.5px] font-semibold uppercase tracking-wider",
                  isSelected ? "text-[var(--champagne)]" : "text-[var(--bronze)]",
                )}
              >
                {phase.name}
              </p>
              <p className="num font-serif text-xl font-semibold mt-0.5">
                {count} Agenda
              </p>
              <p
                className={cn(
                  "text-[11px] truncate",
                  isSelected ? "text-[var(--bg-canvas)]/75" : "text-[var(--ink-muted)]",
                )}
              >
                {phase.timeframe}
              </p>
            </button>
          );
        })}
      </div>

      {/* Add Milestone Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddMilestone}
          className="editorial-card p-4 sm:p-5 bg-[var(--bg-surface-warm)] space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
              Tambah Agenda Timeline Baru
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label="Tutup form"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Judul agenda (contoh: Technical Meeting Vendor)"
              className="field-input md:col-span-2"
              required
              autoFocus
            />
            <input
              type="text"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              placeholder="Tanggal & jam (cth: 10 Mei 2027 • 14.00)"
              className="field-input"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <select
              value={newPhaseId}
              onChange={(e) =>
                setNewPhaseId(e.target.value as TimelineMilestone["phaseId"])
              }
              aria-label="Fase timeline"
              className="field-input"
            >
              {phaseList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.timeframe})
                </option>
              ))}
            </select>
            <select
              value={newPillar}
              onChange={(e) =>
                setNewPillar(e.target.value as TimelineMilestone["pillar"])
              }
              aria-label="Pilar acara"
              className="field-input"
            >
              <option value="Gereja">Gereja</option>
              <option value="Pre-Wedding">Pre-Wedding</option>
              <option value="Midodareni">Midodareni</option>
              <option value="Resepsi">Resepsi</option>
              <option value="Umum">Umum</option>
            </select>
            <input
              type="text"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder="Lokasi"
              className="field-input"
            />
            <input
              type="text"
              value={newPic}
              onChange={(e) => setNewPic(e.target.value)}
              placeholder="PIC"
              className="field-input"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Deskripsi singkat agenda..."
              className="field-input"
            />
            <textarea
              rows={2}
              value={newActions}
              onChange={(e) => setNewActions(e.target.value)}
              placeholder="Tindakan inti (satu per baris)..."
              className="field-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[38px] px-3.5 rounded-lg text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[38px] px-4 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
            >
              Simpan Agenda
            </button>
          </div>
        </form>
      )}

      {/* Pillar Filter Tabs + Timeline Spine */}
      <div className="editorial-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-lg border border-[var(--border-subtle)] overflow-x-auto max-w-full">
            {pillarTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer",
                    isActive
                      ? "bg-[var(--espresso)] text-[var(--bg-canvas)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
                  )}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>

          {selectedPhaseFilter !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedPhaseFilter("all")}
              className="text-xs font-semibold text-[var(--bronze)] hover:underline cursor-pointer"
            >
              Tampilkan semua fase
            </button>
          )}
        </div>

        {displayMilestones.length === 0 ? (
          <EmptyState
            icon={CalendarRange}
            title="Belum ada agenda di timeline ini"
            description="Tambahkan jadwal technical meeting, fitting, gladi resik, atau rundown Hari-H agar seluruh tim selaras."
            actionLabel="Tambah Agenda Pertama"
            onAction={() => setShowAddForm(true)}
          />
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-3.5">
            <div
              className="absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-px bg-[var(--champagne)]"
              aria-hidden="true"
            />

            {displayMilestones.map((item) => {
              const isExpanded = expandedId === item.id;
              const isEditing = editingId === item.id;

              return (
                <div key={item.id} className="relative">
                  <span
                    className={cn(
                      "absolute -left-6 sm:-left-8 top-3.5 w-6 h-6 rounded-full flex items-center justify-center border-2 border-[var(--bg-surface)]",
                      item.status === "completed"
                        ? "bg-[var(--sage)] text-white"
                        : item.status === "in_progress"
                          ? "bg-[var(--bronze)] text-white"
                          : "bg-[var(--bg-subtle)] text-[var(--bronze)]",
                    )}
                    aria-hidden="true"
                  >
                    {item.status === "completed" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <CircleDot className="w-3.5 h-3.5" />
                    )}
                  </span>

                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleSaveEdit(item.id, e)}
                      className="p-4 rounded-xl border border-[var(--bronze)] bg-[var(--bg-surface-warm)] space-y-2.5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="field-input"
                          placeholder="Judul agenda"
                        />
                        <input
                          type="text"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="field-input"
                          placeholder="Tanggal"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                          className="field-input"
                          placeholder="Lokasi"
                        />
                        <input
                          type="text"
                          value={editPic}
                          onChange={(e) => setEditPic(e.target.value)}
                          className="field-input"
                          placeholder="PIC"
                        />
                        <select
                          value={editStatus}
                          onChange={(e) =>
                            setEditStatus(
                              e.target.value as TimelineMilestone["status"],
                            )
                          }
                          className="field-input"
                        >
                          <option value="upcoming">Akan Datang</option>
                          <option value="in_progress">Sedang Berjalan</option>
                          <option value="completed">Selesai</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="field-input"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-[36px] px-3 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 min-h-[36px] px-3.5 rounded-lg bg-[var(--sage-ink)] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Simpan
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className={cn(
                        "p-4 rounded-xl border transition-colors cursor-pointer bg-[var(--bg-surface-warm)]",
                        isExpanded
                          ? "border-[var(--bronze)] bg-[var(--bg-surface)]"
                          : "border-[var(--border-subtle)] hover:border-[var(--champagne)]",
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge>{item.phaseName}</StatusBadge>
                          <StatusBadge tone="accent">{item.pillar}</StatusBadge>
                          <span className="text-xs font-semibold text-[var(--bronze)]">
                            {item.dateFormatted}
                          </span>
                        </div>
                        <div
                          className="flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={(e) => handleStartEdit(item, e)}
                            className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
                            aria-label={`Edit ${item.title}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteMilestone(item.id, e)}
                            className="w-8 h-8 rounded-lg bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)] flex items-center justify-center cursor-pointer"
                            aria-label={`Hapus ${item.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <ChevronRight
                            className={cn(
                              "w-4 h-4 text-[var(--ink-muted)] transition-transform ml-1",
                              isExpanded && "rotate-90 text-[var(--bronze)]",
                            )}
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      <h3 className="text-sm font-semibold text-[var(--ink-primary)] mt-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--ink-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
                          {item.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
                          PIC: <strong className="text-[var(--ink-primary)]">{item.pic}</strong>
                        </span>
                      </div>

                      {isExpanded && item.keyActions.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] space-y-1.5">
                          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                            Tindakan Inti
                          </p>
                          {item.keyActions.map((act, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 text-xs text-[var(--ink-primary)]"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--sage-ink)] shrink-0" />
                              <span>{act}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
