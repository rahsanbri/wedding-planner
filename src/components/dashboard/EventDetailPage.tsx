"use client";

import React, { useState, useRef } from "react";
import {
  Clock,
  MapPin,
  Phone,
  User,
  CheckCircle2,
  Circle,
  FileText,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Check,
  X,
  CircleDot,
  ChevronRight,
  CheckSquare,
  CalendarRange,
} from "lucide-react";
import {
  EventDetailData,
  WeddingTask,
  WeddingDocument,
} from "@/data/weddingEvents";
import { cn, createId } from "@/lib/utils";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import { eventProgress } from "@/lib/selectors";
import {
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui/Primitives";

interface EventDetailPageProps {
  event: EventDetailData;
  onBack: () => void;
}

type EventDetailTab = "checklist" | "timeline" | "documents";

export function EventDetailPage({ event, onBack }: EventDetailPageProps) {
  const { data, setEventTasks, setEventDocuments } = useWeddingData();
  const [activeTab, setActiveTab] = useState<EventDetailTab>("checklist");

  const taskList = data.eventTasks[event.id] ?? [];
  const [taskFilter, setTaskFilter] = useState<"all" | "active" | "completed">("all");
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("Persiapan");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [newTaskPic, setNewTaskPic] = useState("Lead Planner");

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskCategory, setEditTaskCategory] = useState("");
  const [editTaskDueDate, setEditTaskDueDate] = useState("");
  const [editTaskPic, setEditTaskPic] = useState("");

  const subTimelineMilestones = data.timeline.filter((item) => {
    if (event.id === "gereja") return item.pillar === "Gereja";
    if (event.id === "prewedding") return item.pillar === "Pre-Wedding";
    if (event.id === "midodareni") return item.pillar === "Midodareni";
    if (event.id === "resepsi") return item.pillar === "Resepsi";
    return true;
  });

  const [expandedTimelineId, setExpandedTimelineId] = useState<string | null>(
    subTimelineMilestones[0]?.id || null,
  );

  const docList = data.eventDocuments[event.id] ?? [];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleToggleTask = (taskId: string) => {
    setEventTasks(event.id, (prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const handleStartEditTask = (task: WeddingTask, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTaskId(task.id);
    setEditTaskTitle(task.title);
    setEditTaskCategory(task.category);
    setEditTaskDueDate(task.dueDate);
    setEditTaskPic(task.pic);
  };

  const handleSaveEditTask = (taskId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!editTaskTitle.trim()) return;
    setEventTasks(event.id, (prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              title: editTaskTitle.trim(),
              category: editTaskCategory.trim() || task.category,
              dueDate: editTaskDueDate.trim() || task.dueDate,
              pic: editTaskPic.trim() || task.pic,
            }
          : task,
      ),
    );
    setEditingTaskId(null);
  };

  const handleDeleteTask = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Hapus to-do item ini?")) {
      setEventTasks(event.id, (prev) => prev.filter((task) => task.id !== taskId));
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: WeddingTask = {
      id: createId("task"),
      title: newTaskTitle.trim(),
      category: newTaskCategory.trim() || "Persiapan",
      completed: false,
      dueDate: newTaskDueDate.trim() || "Menyesuaikan",
      pic: newTaskPic.trim() || "Lead Planner",
      priority: "medium",
    };
    setEventTasks(event.id, (prev) => [newTask, ...prev]);
    setNewTaskTitle("");
    setNewTaskDueDate("");
    setShowAddTask(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const newDoc: WeddingDocument = {
      id: createId("doc"),
      name: file.name,
      type: file.type.split("/")[1]?.toUpperCase() || "FILE",
      status: "verified",
      uploadedDate: "Hari ini",
    };
    setEventDocuments(event.id, (prev) => [newDoc, ...prev]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDeleteDocument = (docId: string) => {
    if (confirm("Hapus berkas ini?")) {
      setEventDocuments(event.id, (prev) => prev.filter((doc) => doc.id !== docId));
    }
  };

  const completedCount = taskList.filter((t) => t.completed).length;
  const progressPercent = eventProgress(taskList);

  const filteredTasks = taskList.filter((t) => {
    if (taskFilter === "active") return !t.completed;
    if (taskFilter === "completed") return t.completed;
    return true;
  });

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        eyebrow={event.category}
        title={event.title}
        subtitle={event.description}
        onBack={onBack}
        actions={
          <StatusBadge tone={progressPercent === 100 ? "success" : "accent"} dot>
            Progres {progressPercent}%
          </StatusBadge>
        }
      />

      {/* Editorial Metadata Strip + Progress */}
      <div className="editorial-card p-4 space-y-3 bg-[var(--bg-surface-warm)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 text-xs">
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <Clock className="w-4 h-4 text-[var(--bronze)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Jadwal
              </p>
              <p className="font-medium text-[var(--ink-primary)] truncate">
                {event.targetDate}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <MapPin className="w-4 h-4 text-[var(--bronze)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Lokasi
              </p>
              <p className="font-medium text-[var(--ink-primary)] truncate">
                {event.location}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <User className="w-4 h-4 text-[var(--bronze)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Penanggung Jawab
              </p>
              <p className="font-medium text-[var(--ink-primary)] truncate">
                {event.picName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <Phone className="w-4 h-4 text-[var(--bronze)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Kontak PIC
              </p>
              <p className="num font-medium text-[var(--ink-primary)] truncate">
                {event.picPhone}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--sage)] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="num text-xs font-semibold text-[var(--ink-secondary)] whitespace-nowrap">
            {completedCount}/{taskList.length} tugas selesai
          </span>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div
        className="flex items-center gap-1 border-b border-[var(--border-subtle)] overflow-x-auto custom-scrollbar"
        role="tablist"
        aria-label="Bagian detail acara"
      >
        {(
          [
            { id: "checklist", label: `Checklist (${taskList.length})` },
            { id: "timeline", label: `Timeline (${subTimelineMilestones.length})` },
            { id: "documents", label: `Dokumen (${docList.length})` },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3.5 py-2.5 text-xs sm:text-[13px] font-semibold transition-colors relative whitespace-nowrap cursor-pointer",
                isActive
                  ? "text-[var(--ink-primary)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]",
              )}
            >
              {tab.label}
              {isActive && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--bronze)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: CHECKLIST */}
      {activeTab === "checklist" && (
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-lg border border-[var(--border-subtle)] w-fit">
              {(
                [
                  { id: "all", label: `Semua (${taskList.length})` },
                  { id: "active", label: `Aktif (${taskList.length - completedCount})` },
                  { id: "completed", label: `Selesai (${completedCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTaskFilter(f.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer",
                    taskFilter === f.id
                      ? "bg-[var(--espresso)] text-[var(--bg-canvas)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAddTask((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] transition-colors w-fit cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah To-Do</span>
            </button>
          </div>

          {showAddTask && (
            <form
              onSubmit={handleAddTask}
              className="editorial-card p-4 space-y-3 bg-[var(--bg-surface-warm)]"
            >
              <h4 className="text-xs font-semibold text-[var(--ink-primary)]">
                Tambah Tugas Baru
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Judul pekerjaan..."
                  aria-label="Judul to-do baru"
                  className="field-input md:col-span-2"
                  autoFocus
                  required
                />
                <input
                  type="text"
                  value={newTaskCategory}
                  onChange={(e) => setNewTaskCategory(e.target.value)}
                  placeholder="Kategori (cth: Administrasi)"
                  aria-label="Kategori to-do baru"
                  className="field-input"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newTaskDueDate}
                  onChange={(e) => setNewTaskDueDate(e.target.value)}
                  placeholder="Target waktu (cth: 10 Jan 2027 / H-30)"
                  aria-label="Target tanggal to-do baru"
                  className="field-input"
                />
                <input
                  type="text"
                  value={newTaskPic}
                  onChange={(e) => setNewTaskPic(e.target.value)}
                  placeholder="Penanggung jawab (PIC)"
                  aria-label="PIC to-do baru"
                  className="field-input"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTask(false)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
                >
                  Simpan Tugas
                </button>
              </div>
            </form>
          )}

          {filteredTasks.length === 0 ? (
            <EmptyState
              icon={CheckSquare}
              title="Belum ada tugas di daftar ini"
              description={`Catat kebutuhan persiapan ${event.title} agar progres dapat dipantau bersama tim.`}
              actionLabel="Tambah Tugas Pertama"
              onAction={() => setShowAddTask(true)}
            />
          ) : (
            <div className="space-y-2">
              {filteredTasks.map((task) => {
                const isEditing = editingTaskId === task.id;
                return (
                  <div
                    key={task.id}
                    onClick={() => !isEditing && handleToggleTask(task.id)}
                    className={cn(
                      "editorial-card p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer transition-colors",
                      task.completed && "bg-[var(--bg-surface-warm)] opacity-75",
                    )}
                  >
                    {isEditing ? (
                      <form
                        onSubmit={(e) => handleSaveEditTask(task.id, e)}
                        className="flex-1 w-full space-y-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                          <input
                            type="text"
                            value={editTaskTitle}
                            onChange={(e) => setEditTaskTitle(e.target.value)}
                            aria-label="Edit judul to-do"
                            className="field-input"
                            autoFocus
                          />
                          <input
                            type="text"
                            value={editTaskCategory}
                            onChange={(e) => setEditTaskCategory(e.target.value)}
                            aria-label="Edit kategori to-do"
                            className="field-input"
                          />
                          <input
                            type="text"
                            value={editTaskDueDate}
                            onChange={(e) => setEditTaskDueDate(e.target.value)}
                            aria-label="Edit target tanggal to-do"
                            className="field-input"
                          />
                          <input
                            type="text"
                            value={editTaskPic}
                            onChange={(e) => setEditTaskPic(e.target.value)}
                            aria-label="Edit PIC to-do"
                            className="field-input"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingTaskId(null)}
                            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-semibold cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[var(--sage-ink)] text-white text-xs font-semibold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Simpan
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <button
                            type="button"
                            className="mt-0.5 shrink-0 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleTask(task.id);
                            }}
                            aria-label={
                              task.completed
                                ? `Tandai ${task.title} belum selesai`
                                : `Tandai ${task.title} selesai`
                            }
                            aria-pressed={task.completed}
                          >
                            {task.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-[var(--sage-ink)]" />
                            ) : (
                              <Circle className="w-5 h-5 text-[var(--bronze)]" />
                            )}
                          </button>
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                "text-[13px] font-semibold leading-snug",
                                task.completed
                                  ? "line-through text-[var(--ink-muted)]"
                                  : "text-[var(--ink-primary)]",
                              )}
                            >
                              {task.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-[var(--ink-muted)]">
                              <StatusBadge>{task.category}</StatusBadge>
                              <span>Target: {task.dueDate}</span>
                              <span>• PIC: {task.pic}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 self-end md:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={(e) => handleStartEditTask(task, e)}
                            className="w-9 h-9 rounded-lg bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
                            aria-label={`Edit ${task.title}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteTask(task.id, e)}
                            className="w-9 h-9 rounded-lg bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)] flex items-center justify-center cursor-pointer"
                            aria-label={`Hapus ${task.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TIMELINE */}
      {activeTab === "timeline" && (
        <div className="editorial-card p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
                Tahapan {event.title}
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Milestone khusus pilar ini dari persiapan awal hingga Hari-H.
              </p>
            </div>
            <StatusBadge>{subTimelineMilestones.length} Tahapan</StatusBadge>
          </div>

          {subTimelineMilestones.length === 0 ? (
            <EmptyState
              icon={CalendarRange}
              title="Belum ada milestone terjadwal"
              description="Tambahkan agenda timeline melalui menu Timeline & Rundown untuk melihat jadwal khusus acara ini."
            />
          ) : (
            <div className="relative pl-6 space-y-3.5">
              <div
                className="absolute left-[11px] top-3 bottom-3 w-px bg-[var(--champagne)]"
                aria-hidden="true"
              />
              {subTimelineMilestones.map((item) => {
                const isExpanded = expandedTimelineId === item.id;
                return (
                  <div key={item.id} className="relative">
                    <span
                      className={cn(
                        "absolute -left-6 top-3.5 w-6 h-6 rounded-full flex items-center justify-center border-2 border-[var(--bg-surface)]",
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

                    <div
                      onClick={() => setExpandedTimelineId(isExpanded ? null : item.id)}
                      className={cn(
                        "p-4 rounded-xl border transition-colors cursor-pointer bg-[var(--bg-surface-warm)]",
                        isExpanded
                          ? "border-[var(--bronze)] bg-[var(--bg-surface)]"
                          : "border-[var(--border-subtle)] hover:border-[var(--champagne)]",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge>{item.phaseName}</StatusBadge>
                          <span className="text-xs font-semibold text-[var(--bronze)]">
                            {item.dateFormatted}
                          </span>
                        </div>
                        <ChevronRight
                          className={cn(
                            "w-4 h-4 text-[var(--ink-muted)] transition-transform",
                            isExpanded && "rotate-90 text-[var(--bronze)]",
                          )}
                          aria-hidden="true"
                        />
                      </div>
                      <h4 className="text-sm font-semibold text-[var(--ink-primary)] mt-2">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                        {item.description}
                      </p>
                      <p className="text-[11px] text-[var(--ink-muted)] mt-2">
                        {item.location} • PIC: <strong className="text-[var(--ink-primary)]">{item.pic}</strong>
                      </p>

                      {isExpanded && item.keyActions.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] space-y-1.5">
                          {item.keyActions.map((act, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs text-[var(--ink-primary)]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--sage-ink)] shrink-0" />
                              <span>{act}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DOCUMENTS */}
      {activeTab === "documents" && (
        <div className="editorial-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
                Kelengkapan Berkas &amp; Legalitas
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Catat arsip PDF, surat izin, atau referensi gambar acara.
              </p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.docx,.doc,.jpg,.png,.xlsx"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
              aria-label="Upload berkas acara"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upload Berkas</span>
            </button>
          </div>

          {docList.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Belum ada berkas tersimpan"
              description="Unggah daftar dokumen persyaratan, surat paroki, atau kontrak agar mudah dicari saat dibutuhkan."
              actionLabel="Upload Berkas Pertama"
              onAction={() => fileInputRef.current?.click()}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {docList.map((doc) => (
                <div
                  key={doc.id}
                  className="p-3.5 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[var(--champagne-soft)] text-[var(--bronze)] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                        {doc.name}
                      </h4>
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        {doc.type} {doc.uploadedDate ? `• ${doc.uploadedDate}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge
                      tone={
                        doc.status === "verified"
                          ? "success"
                          : doc.status === "pending"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {doc.status}
                    </StatusBadge>
                    <button
                      type="button"
                      onClick={() => handleDeleteDocument(doc.id)}
                      className="w-9 h-9 rounded-lg bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)] flex items-center justify-center cursor-pointer"
                      aria-label={`Hapus ${doc.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
