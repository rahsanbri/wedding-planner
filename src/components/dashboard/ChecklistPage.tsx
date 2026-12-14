"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  List,
  LayoutGrid,
  CheckSquare,
} from "lucide-react";
import { MasterChecklistItem } from "@/data/checklistAndMoodboardData";
import { cn, createId } from "@/lib/utils";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import { checklistSummary, groupChecklistByPhase } from "@/lib/selectors";
import {
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui/Primitives";

interface ChecklistPageProps {
  onBack: () => void;
  initialShowAddForm?: boolean;
}

type ChecklistSortField =
  | "title"
  | "phase"
  | "pillar"
  | "dueDate"
  | "priority"
  | "completed";
type SortOrder = "asc" | "desc";

const kanbanPhases: {
  id: MasterChecklistItem["phase"];
  label: string;
  short: string;
}[] = [
  { id: "H-180 s/d H-120", label: "H-180 s/d H-120", short: "Fondasi Awal" },
  { id: "H-90 s/d H-60", label: "H-90 s/d H-60", short: "Konsep & Vendor" },
  { id: "H-30 s/d H-14", label: "H-30 s/d H-14", short: "Detailing" },
  { id: "H-7 s/d Hari-H", label: "H-7 s/d Hari-H", short: "Eksekusi Akhir" },
];

export function ChecklistPage({
  onBack,
  initialShowAddForm = false,
}: ChecklistPageProps) {
  const { data, setChecklist } = useWeddingData();
  const items = data.checklist;
  const [selectedPhase, setSelectedPhase] = useState<string>("all");
  const [selectedPillar, setSelectedPillar] = useState<string>("all");
  const [showAddForm, setShowAddForm] = useState(initialShowAddForm);
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [showAllMobile, setShowAllMobile] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverPhase, setDragOverPhase] = useState<
    MasterChecklistItem["phase"] | null
  >(null);

  const [sortField, setSortField] = useState<ChecklistSortField>("phase");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const [newTitle, setNewTitle] = useState("");
  const [newPhase, setNewPhase] =
    useState<MasterChecklistItem["phase"]>("H-90 s/d H-60");
  const [newPillar, setNewPillar] =
    useState<MasterChecklistItem["pillar"]>("Resepsi");
  const [newPic, setNewPic] = useState("Lead WO");
  const [newPriority, setNewPriority] =
    useState<MasterChecklistItem["priority"]>("high");
  const [newDueDate, setNewDueDate] = useState("Oktober 2026");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPhase, setEditPhase] =
    useState<MasterChecklistItem["phase"]>("H-90 s/d H-60");
  const [editPillar, setEditPillar] =
    useState<MasterChecklistItem["pillar"]>("Resepsi");
  const [editPic, setEditPic] = useState("");
  const [editDueDate, setEditDueDate] = useState("");

  const {
    total: totalTasks,
    completed: completedTasks,
    percent: progressPercent,
  } = checklistSummary(items);

  const handleToggle = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  const handleSort = (field: ChecklistSortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newItem: MasterChecklistItem = {
      id: createId("mc"),
      title: newTitle.trim(),
      phase: newPhase,
      pillar: newPillar,
      pic: newPic.trim() || "Lead Planner",
      completed: false,
      priority: newPriority,
      dueDate: newDueDate.trim() || "Menyesuaikan",
    };

    setChecklist((prev) => [newItem, ...prev]);
    setNewTitle("");
    setShowAddForm(false);
  };

  const handleStartEdit = (item: MasterChecklistItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditPhase(item.phase);
    setEditPillar(item.pillar);
    setEditPic(item.pic);
    setEditDueDate(item.dueDate);
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title: editTitle.trim() || item.title,
              phase: editPhase,
              pillar: editPillar,
              pic: editPic.trim() || item.pic,
              dueDate: editDueDate.trim() || item.dueDate,
            }
          : item,
      ),
    );
    setEditingId(null);
  };

  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Hapus item checklist ini?")) {
      setChecklist((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleMovePhase = (id: string, phase: MasterChecklistItem["phase"]) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, phase } : item)),
    );
  };

  const filteredAndSortedItems = [...items]
    .filter((item) => {
      const matchPhase = selectedPhase === "all" || item.phase === selectedPhase;
      const matchPillar =
        selectedPillar === "all" || item.pillar === selectedPillar;
      return matchPhase && matchPillar;
    })
    .sort((a, b) => {
      const valA: string | boolean = a[sortField];
      const valB: string | boolean = b[sortField];
      if (typeof valA === "boolean") {
        return sortOrder === "asc"
          ? valA === valB
            ? 0
            : valA
              ? -1
              : 1
          : valA === valB
            ? 0
            : valA
              ? 1
              : -1;
      }
      if (typeof valA === "string") {
        const res = valA.localeCompare(valB as string);
        return sortOrder === "asc" ? res : -res;
      }
      return 0;
    });

  const groupedItems = groupChecklistByPhase(filteredAndSortedItems);

  const renderSortIcon = (field: ChecklistSortField) => {
    if (sortField !== field) {
      return (
        <ArrowUpDown className="w-3 h-3 text-[var(--ink-muted)] ml-1 opacity-60 group-hover:opacity-100" />
      );
    }
    return sortOrder === "asc" ? (
      <ArrowUp className="w-3 h-3 text-[var(--bronze)] ml-1" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[var(--bronze)] ml-1" />
    );
  };

  return (
    <div className="space-y-3 sm:space-y-5">
      <PageHeader
        eyebrow="Manajemen Tugas"
        title="Master Checklist"
        subtitle="Pantau seluruh to-do list lintas fase dari H-180 hingga malam resepsi."
        onBack={onBack}
        actions={
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-[40px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="sm:hidden">Tambah</span>
            <span className="hidden sm:inline">Tambah Tugas</span>
          </button>
        }
      />

      {/* MOBILE: Compact Progress + Horizontal Phase Filter Pills */}
      <div className="md:hidden space-y-2.5">
        <div className="editorial-card px-3.5 py-3 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="num font-serif text-xl font-semibold text-[var(--ink-primary)] leading-none">
              {progressPercent}%{" "}
              <span className="text-xs font-sans font-normal text-[var(--ink-secondary)]">
                selesai
              </span>
            </span>
            <span className="num text-xs font-medium text-[var(--ink-muted)]">
              {completedTasks}/{totalTasks} tugas
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--sage)] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          role="tablist"
          aria-label="Filter fase checklist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedPhase === "all"}
            onClick={() => {
              setSelectedPhase("all");
              setShowAllMobile(false);
            }}
            className={cn(
              "min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer",
              selectedPhase === "all"
                ? "bg-[var(--espresso)] text-[var(--bg-canvas)] border-[var(--espresso)]"
                : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-subtle)]",
            )}
          >
            Semua ({totalTasks})
          </button>
          {kanbanPhases.map((phase) => {
            const phaseAll = items.filter((i) => i.phase === phase.id);
            const done = phaseAll.filter((i) => i.completed).length;
            const isSelected = selectedPhase === phase.id;
            return (
              <button
                key={phase.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedPhase(isSelected ? "all" : phase.id);
                  setShowAllMobile(false);
                }}
                className={cn(
                  "min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer",
                  isSelected
                    ? "bg-[var(--espresso)] text-[var(--bg-canvas)] border-[var(--espresso)]"
                    : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-subtle)]",
                )}
              >
                {phase.short}{" "}
                <span className="num opacity-75">
                  ({done}/{phaseAll.length})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TABLET & DESKTOP: Compact Phase Readiness Strip */}
      <div className="hidden md:block editorial-card p-4 bg-[var(--bg-surface-warm)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="num font-serif text-2xl font-semibold text-[var(--ink-primary)]">
              {progressPercent}%
            </span>
            <span className="text-xs text-[var(--ink-secondary)]">
              <strong className="num text-[var(--ink-primary)]">
                {completedTasks}/{totalTasks}
              </strong>{" "}
              tugas selesai
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full lg:w-auto">
            {kanbanPhases.map((phase) => {
              const phaseAll = items.filter((i) => i.phase === phase.id);
              const done = phaseAll.filter((i) => i.completed).length;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() =>
                    setSelectedPhase(selectedPhase === phase.id ? "all" : phase.id)
                  }
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer",
                    selectedPhase === phase.id
                      ? "bg-[var(--espresso)] text-[var(--bg-canvas)] border-[var(--espresso)]"
                      : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--champagne)]",
                  )}
                >
                  <p className="text-[10.5px] font-semibold truncate">{phase.short}</p>
                  <p
                    className={cn(
                      "num text-[10px]",
                      selectedPhase === phase.id
                        ? "text-[var(--champagne)]"
                        : "text-[var(--ink-muted)]",
                    )}
                  >
                    {done}/{phaseAll.length} selesai
                  </p>
                </button>
              );
            })}
          </div>
        </div>
        <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--sage)] transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddItem}
          className="editorial-card p-4 sm:p-5 bg-[var(--bg-surface-warm)] space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
              Tambah Item Checklist Baru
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
              placeholder="Deskripsi tugas (contoh: Finalisasi seating VIP)"
              className="field-input md:col-span-2"
              required
              autoFocus
            />
            <select
              value={newPhase}
              onChange={(e) =>
                setNewPhase(e.target.value as MasterChecklistItem["phase"])
              }
              aria-label="Fase waktu"
              className="field-input"
            >
              {kanbanPhases.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <select
              value={newPillar}
              onChange={(e) =>
                setNewPillar(e.target.value as MasterChecklistItem["pillar"])
              }
              aria-label="Pilar acara"
              className="field-input"
            >
              <option value="Umum">Umum</option>
              <option value="Gereja">Gereja</option>
              <option value="Pre-Wedding">Pre-Wedding</option>
              <option value="Midodareni">Midodareni</option>
              <option value="Resepsi">Resepsi</option>
            </select>
            <input
              type="text"
              value={newPic}
              onChange={(e) => setNewPic(e.target.value)}
              placeholder="Penanggung jawab (PIC)"
              className="field-input"
            />
            <input
              type="text"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              placeholder="Batas waktu"
              className="field-input"
            />
            <select
              value={newPriority}
              onChange={(e) =>
                setNewPriority(e.target.value as MasterChecklistItem["priority"])
              }
              aria-label="Prioritas"
              className="field-input"
            >
              <option value="high">Prioritas: Tinggi</option>
              <option value="medium">Prioritas: Sedang</option>
              <option value="low">Prioritas: Rendah</option>
            </select>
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
              Simpan Tugas
            </button>
          </div>
        </form>
      )}

      {/* Main Checklist Workspace */}
      <div className="editorial-card p-3.5 sm:p-5 space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-[var(--border-subtle)]">
          <div className="flex flex-1 md:flex-none items-center justify-between md:justify-start gap-2 min-w-0">
            <span className="md:hidden text-xs font-semibold text-[var(--ink-primary)] whitespace-nowrap">
              <span className="num">{filteredAndSortedItems.length}</span> tugas
            </span>

            <select
              value={selectedPhase}
              onChange={(e) => setSelectedPhase(e.target.value)}
              aria-label="Filter fase waktu"
              className="hidden md:block field-input w-auto"
            >
              <option value="all">Semua Fase Waktu</option>
              {kanbanPhases.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            <select
              value={selectedPillar}
              onChange={(e) => {
                setSelectedPillar(e.target.value);
                setShowAllMobile(false);
              }}
              aria-label="Filter pilar acara"
              className="field-input w-auto min-h-[34px] sm:min-h-[38px] text-xs"
            >
              <option value="all">Semua Pilar</option>
              <option value="Umum">Umum</option>
              <option value="Gereja">Gereja</option>
              <option value="Pre-Wedding">Pre-Wedding</option>
              <option value="Midodareni">Midodareni</option>
              <option value="Resepsi">Resepsi</option>
            </select>
          </div>

          <div
            className="hidden md:inline-flex items-center bg-[var(--bg-subtle)] p-1 rounded-lg border border-[var(--border-subtle)] w-fit"
            role="group"
            aria-label="Mode tampilan checklist"
          >
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer",
                viewMode === "table"
                  ? "bg-[var(--espresso)] text-[var(--bg-canvas)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
              )}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tabel</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              aria-pressed={viewMode === "kanban"}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer",
                viewMode === "kanban"
                  ? "bg-[var(--espresso)] text-[var(--bg-canvas)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kanban</span>
            </button>
          </div>
        </div>

        {filteredAndSortedItems.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="Tidak ada tugas di filter ini"
            description="Tambahkan item checklist baru atau reset filter untuk melihat seluruh daftar tugas."
            actionLabel="Tambah Tugas Baru"
            onAction={() => setShowAddForm(true)}
          />
        ) : viewMode === "table" ? (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-default)] text-[var(--ink-muted)] text-[10.5px] uppercase font-semibold tracking-wider select-none">
                    <th onClick={() => handleSort("completed")} className="py-2.5 px-2.5 w-14 text-center cursor-pointer group">
                      <span className="inline-flex items-center">Status</span>
                    </th>
                    <th onClick={() => handleSort("title")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">Deskripsi Tugas {renderSortIcon("title")}</span>
                    </th>
                    <th onClick={() => handleSort("phase")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">Fase {renderSortIcon("phase")}</span>
                    </th>
                    <th onClick={() => handleSort("pillar")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">Pilar {renderSortIcon("pillar")}</span>
                    </th>
                    <th className="py-2.5 px-3">PIC</th>
                    <th onClick={() => handleSort("dueDate")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">Batas Waktu {renderSortIcon("dueDate")}</span>
                    </th>
                    <th className="py-2.5 px-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredAndSortedItems.map((item) => {
                    const isEditing = editingId === item.id;
                    if (isEditing) {
                      return (
                        <tr key={item.id} className="bg-[var(--bg-surface-warm)]">
                          <td className="py-2.5 px-2.5 text-center">—</td>
                          <td className="py-2.5 px-3">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="field-input min-h-[34px] py-1"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              value={editPhase}
                              onChange={(e) =>
                                setEditPhase(e.target.value as MasterChecklistItem["phase"])
                              }
                              className="field-input min-h-[34px] py-1"
                            >
                              {kanbanPhases.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              value={editPillar}
                              onChange={(e) =>
                                setEditPillar(e.target.value as MasterChecklistItem["pillar"])
                              }
                              className="field-input min-h-[34px] py-1"
                            >
                              <option value="Umum">Umum</option>
                              <option value="Gereja">Gereja</option>
                              <option value="Pre-Wedding">Pre-Wedding</option>
                              <option value="Midodareni">Midodareni</option>
                              <option value="Resepsi">Resepsi</option>
                            </select>
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="text"
                              value={editPic}
                              onChange={(e) => setEditPic(e.target.value)}
                              className="field-input min-h-[34px] py-1 w-28"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="text"
                              value={editDueDate}
                              onChange={(e) => setEditDueDate(e.target.value)}
                              className="field-input min-h-[34px] py-1 w-28"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => handleSaveEdit(item.id, e)}
                                className="w-8 h-8 rounded-lg bg-[var(--sage-ink)] text-white flex items-center justify-center cursor-pointer"
                                aria-label="Simpan"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
                                aria-label="Batal"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr
                        key={item.id}
                        onClick={() => handleToggle(item.id)}
                        className={cn(
                          "hover:bg-[var(--bg-surface-warm)] transition-colors cursor-pointer",
                          item.completed && "opacity-70",
                        )}
                      >
                        <td className="py-3 px-2.5 text-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggle(item.id);
                            }}
                            aria-label={
                              item.completed
                                ? `Tandai ${item.title} belum selesai`
                                : `Tandai ${item.title} selesai`
                            }
                            aria-pressed={item.completed}
                            className="inline-flex items-center justify-center cursor-pointer"
                          >
                            {item.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-[var(--sage-ink)]" />
                            ) : (
                              <Circle className="w-5 h-5 text-[var(--bronze)]" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-3">
                          <p
                            className={cn(
                              "font-semibold leading-snug",
                              item.completed
                                ? "line-through text-[var(--ink-muted)]"
                                : "text-[var(--ink-primary)]",
                            )}
                          >
                            {item.title}
                          </p>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <StatusBadge>{item.phase}</StatusBadge>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <StatusBadge tone="accent">{item.pillar}</StatusBadge>
                        </td>
                        <td className="py-3 px-3 text-[var(--ink-secondary)]">
                          {item.pic}
                        </td>
                        <td className="py-3 px-3 text-[var(--ink-secondary)] whitespace-nowrap">
                          {item.dueDate}
                        </td>
                        <td
                          className="py-3 px-3 text-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => handleStartEdit(item, e)}
                              className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
                              aria-label={`Edit ${item.title}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteItem(item.id, e)}
                              className="w-8 h-8 rounded-lg bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)] flex items-center justify-center cursor-pointer"
                              aria-label={`Hapus ${item.title}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Compact Hairline Task List */}
            <div className="md:hidden">
              <div className="divide-y divide-[var(--border-subtle)]">
                {(showAllMobile
                  ? filteredAndSortedItems
                  : filteredAndSortedItems.slice(0, 8)
                ).map((item) => {
                  const isEditing = editingId === item.id;
                  if (isEditing) {
                    return (
                      <form
                        key={item.id}
                        onSubmit={(e) => handleSaveEdit(item.id, e)}
                        className="my-2 p-3 rounded-xl border border-[var(--bronze)] bg-[var(--bg-surface-warm)] space-y-2.5"
                      >
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          aria-label="Edit judul tugas"
                          className="field-input"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={editPhase}
                            onChange={(e) =>
                              setEditPhase(e.target.value as MasterChecklistItem["phase"])
                            }
                            className="field-input"
                          >
                            {kanbanPhases.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                          <select
                            value={editPillar}
                            onChange={(e) =>
                              setEditPillar(e.target.value as MasterChecklistItem["pillar"])
                            }
                            className="field-input"
                          >
                            <option value="Umum">Umum</option>
                            <option value="Gereja">Gereja</option>
                            <option value="Pre-Wedding">Pre-Wedding</option>
                            <option value="Midodareni">Midodareni</option>
                            <option value="Resepsi">Resepsi</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editPic}
                            onChange={(e) => setEditPic(e.target.value)}
                            placeholder="PIC"
                            className="field-input"
                          />
                          <input
                            type="text"
                            value={editDueDate}
                            onChange={(e) => setEditDueDate(e.target.value)}
                            placeholder="Batas waktu"
                            className="field-input"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="min-h-[36px] px-3 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="min-h-[36px] px-3 rounded-lg bg-[var(--sage-ink)] text-white text-xs font-semibold"
                          >
                            Simpan
                          </button>
                        </div>
                      </form>
                    );
                  }

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5",
                        item.completed && "opacity-65",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggle(item.id)}
                        aria-label={
                          item.completed
                            ? `Tandai ${item.title} belum selesai`
                            : `Tandai ${item.title} selesai`
                        }
                        aria-pressed={item.completed}
                        className="mt-0.5 shrink-0 cursor-pointer"
                      >
                        {item.completed ? (
                          <CheckCircle2 className="w-[18px] h-[18px] text-[var(--sage-ink)]" />
                        ) : (
                          <Circle className="w-[18px] h-[18px] text-[var(--bronze)]" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggle(item.id)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <p
                          className={cn(
                            "text-[13px] font-medium leading-snug",
                            item.completed
                              ? "line-through text-[var(--ink-muted)]"
                              : "text-[var(--ink-primary)]",
                          )}
                        >
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 truncate">
                          <span className="font-medium text-[var(--bronze)]">{item.pillar}</span>
                          {" • "}
                          {item.pic}
                          {" • "}
                          {item.dueDate}
                        </p>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0 -mr-1">
                        <button
                          type="button"
                          onClick={(e) => handleStartEdit(item, e)}
                          className="w-8 h-8 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] flex items-center justify-center cursor-pointer"
                          aria-label={`Edit ${item.title}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteItem(item.id, e)}
                          className="w-8 h-8 rounded-lg text-[var(--status-danger-ink)] hover:bg-[var(--status-danger-bg)] flex items-center justify-center cursor-pointer"
                          aria-label={`Hapus ${item.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredAndSortedItems.length > 8 && (
                <div className="pt-3 mt-1 border-t border-[var(--border-subtle)] text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllMobile((v) => !v)}
                    className="inline-flex items-center justify-center min-h-[36px] px-4 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--champagne-soft)] transition-colors cursor-pointer"
                  >
                    {showAllMobile
                      ? "Ringkas daftar"
                      : `Lihat semua (${filteredAndSortedItems.length} tugas)`}
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Kanban View with Drag-and-Drop + Accessible Phase Select */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {kanbanPhases.map((phase) => {
              const phaseItems = groupedItems[phase.id];
              const done = phaseItems.filter((i) => i.completed).length;

              return (
                <div
                  key={phase.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    setDragOverPhase(phase.id);
                  }}
                  onDragLeave={() => {
                    setDragOverPhase((curr) => (curr === phase.id ? null : curr));
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData("text/plain") || draggingId;
                    if (id) handleMovePhase(id, phase.id);
                    setDraggingId(null);
                    setDragOverPhase(null);
                  }}
                  className={cn(
                    "rounded-xl border p-3 space-y-2.5 transition-colors",
                    dragOverPhase === phase.id
                      ? "border-[var(--bronze)] bg-[var(--champagne-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]",
                  )}
                >
                  <div className="flex items-start justify-between gap-2 pb-1 border-b border-[var(--border-subtle)]">
                    <div>
                      <p className="text-xs font-semibold text-[var(--ink-primary)]">
                        {phase.short}
                      </p>
                      <p className="text-[10.5px] text-[var(--ink-muted)]">
                        {phase.label}
                      </p>
                    </div>
                    <StatusBadge>
                      {done}/{phaseItems.length}
                    </StatusBadge>
                  </div>

                  <div className="space-y-2 min-h-[80px]">
                    {phaseItems.length === 0 ? (
                      <p className="text-[11px] text-[var(--ink-muted)] text-center py-6">
                        Tidak ada tugas
                      </p>
                    ) : (
                      phaseItems.map((item) => (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", item.id);
                            e.dataTransfer.effectAllowed = "move";
                            setDraggingId(item.id);
                          }}
                          onDragEnd={() => {
                            setDraggingId(null);
                            setDragOverPhase(null);
                          }}
                          className={cn(
                            "rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-2 cursor-grab active:cursor-grabbing",
                            draggingId === item.id && "opacity-50",
                          )}
                        >
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggle(item.id)}
                              aria-label={
                                item.completed
                                  ? `Tandai ${item.title} belum selesai`
                                  : `Tandai ${item.title} selesai`
                              }
                              aria-pressed={item.completed}
                              className="shrink-0 mt-0.5 cursor-pointer"
                            >
                              {item.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-[var(--sage-ink)]" />
                              ) : (
                                <Circle className="w-4 h-4 text-[var(--bronze)]" />
                              )}
                            </button>
                            <p
                              className={cn(
                                "text-[11.5px] font-semibold leading-snug",
                                item.completed
                                  ? "line-through text-[var(--ink-muted)]"
                                  : "text-[var(--ink-primary)]",
                              )}
                            >
                              {item.title}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-1 text-[10.5px] text-[var(--ink-muted)]">
                            <span>{item.pillar}</span>
                            <span>{item.dueDate}</span>
                          </div>

                          <select
                            value={item.phase}
                            onChange={(e) =>
                              handleMovePhase(
                                item.id,
                                e.target.value as MasterChecklistItem["phase"],
                              )
                            }
                            aria-label={`Pindah fase ${item.title}`}
                            className="field-input min-h-[32px] py-1 text-[11px]"
                          >
                            {kanbanPhases.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
