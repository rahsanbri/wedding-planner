"use client";

import React, { useRef, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Church,
  Clock,
  Cloud,
  Database,
  Download,
  Flower2,
  Heart,
  Key,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
  Target,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import {
  budgetSummary,
  checklistSummary,
  formatCompactRupiah,
  formatWeddingDate,
  guestSummary,
} from "@/lib/selectors";
import {
  defaultEventMetas,
  weddingSettings,
  WEDDING_STORAGE_KEY,
} from "@/lib/weddingStorage";
import type { EventMeta } from "@/lib/weddingStorage";
import { downloadFile } from "@/lib/download";
import { parseImportedWeddingData } from "@/lib/import";
import { cn } from "@/lib/utils";
import { PageHeader, StatusBadge } from "@/components/ui/Primitives";

interface SettingsPageProps {
  onBack: () => void;
}

interface EventMetaEditorProps {
  eventId: string;
  initialMeta: EventMeta;
  onSave: (eventId: string, meta: EventMeta) => void;
  selectedEventId: string;
  onSelectEventId: (id: string) => void;
}

function EventMetaEditor({
  eventId,
  initialMeta,
  onSave,
  selectedEventId,
  onSelectEventId,
}: EventMetaEditorProps) {
  const [form, setForm] = useState<EventMeta>(initialMeta);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave(eventId, form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <form onSubmit={handleSubmit} className="editorial-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[var(--border-subtle)]">
        <div>
          <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
            Detail 4 Rangkaian Acara Utama
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            Atur judul, tanggal, lokasi, dan penanggung jawab tiap acara.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] overflow-x-auto">
          {[
            { id: "gereja", label: "Gereja", icon: Church },
            { id: "prewedding", label: "Pre-Wed", icon: Camera },
            { id: "midodareni", label: "Midodareni", icon: Flower2 },
            { id: "resepsi", label: "Resepsi", icon: Heart },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = selectedEventId === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectEventId(tab.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer",
                  isSelected
                    ? "bg-[var(--espresso)] text-[var(--bg-canvas)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
                )}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="space-y-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
            Judul Acara
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            className="field-input"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
            Tanggal Pelaksanaan
          </label>
          <input
            type="text"
            value={form.targetDate}
            onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
            required
            className="field-input"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
            Waktu Acara
          </label>
          <input
            type="text"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            required
            className="field-input"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
            Lokasi / Tempat
          </label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            required
            className="field-input"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
            Nama PIC
          </label>
          <input
            type="text"
            value={form.picName}
            onChange={(e) => setForm({ ...form, picName: e.target.value })}
            required
            className="field-input"
          />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
            Kontak / WhatsApp PIC
          </label>
          <input
            type="text"
            value={form.picPhone}
            onChange={(e) => setForm({ ...form, picPhone: e.target.value })}
            className="field-input"
          />
        </div>

        <div className="space-y-1 md:col-span-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
            Deskripsi Singkat
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
            className="field-input"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-[11px] text-[var(--ink-muted)]">
          Perubahan langsung tampil pada beranda dan halaman detail acara.
        </p>
        <div className="flex items-center gap-2.5">
          {saved && (
            <span className="text-xs font-semibold text-[var(--sage-ink)] inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Tersimpan
            </span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Simpan Detail Acara</span>
          </button>
        </div>
      </div>
    </form>
  );
}

export function SettingsPage({ onBack }: SettingsPageProps) {
  const {
    data,
    setSettings,
    replaceData,
    resetData,
    isCloudConnected,
    cloudSyncStatus,
    cloudError,
    hasPendingLocalChanges,
    syncWithCloud,
    pushLocalToCloud,
    updateEventMeta,
  } = useWeddingData();

  const [syncingManual, setSyncingManual] = useState(false);
  const [pushingLocal, setPushingLocal] = useState(false);
  const [targetDateInput, setTargetDateInput] = useState(
    data.settings.targetDate.slice(0, 10),
  );
  const [guestTargetInput, setGuestTargetInput] = useState(
    String(data.settings.guestTarget),
  );
  const [accessKeyInput, setAccessKeyInput] = useState(
    data.settings.accessKey || "AM2027",
  );
  const [saved, setSaved] = useState(false);
  const [selectedMetaEventId, setSelectedMetaEventId] = useState<string>("gereja");
  const [importStatus, setImportStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [resetting, setResetting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const budget = budgetSummary(data.budgetItems);
  const guests = guestSummary(data.guests);
  const checklist = checklistSummary(data.checklist);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const guestTarget = Number(guestTargetInput);
    if (!targetDateInput || !Number.isFinite(guestTarget) || guestTarget <= 0) {
      return;
    }
    const targetDate = `${targetDateInput}T00:00:00+07:00`;
    setSettings({
      targetDate,
      targetDateLabel: formatWeddingDate(targetDate),
      guestTarget: Math.round(guestTarget),
      accessKey: accessKeyInput.trim() || "AM2027",
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const handleExport = () => {
    downloadFile(
      "wedding-planner-backup.json",
      JSON.stringify(data, null, 2),
      "application/json",
    );
  };

  const handleClearData = async () => {
    if (
      !confirm(
        "Apakah Anda yakin ingin MENGOSONGKAN semua data (tamu, anggaran, vendor, checklist) baik di perangkat ini maupun di Supabase Cloud?",
      )
    ) {
      return;
    }

    try {
      setResetting(true);
      await resetData("empty");
      setTargetDateInput(weddingSettings.targetDate.slice(0, 10));
      setGuestTargetInput(String(weddingSettings.guestTarget));
      setAccessKeyInput(weddingSettings.accessKey || "AM2027");
      setSaved(false);
      setImportStatus({
        type: "success",
        message: "Semua data berhasil dikosongkan dan siap diisi ulang.",
      });
    } catch (e) {
      console.error(e);
      setImportStatus({
        type: "error",
        message: "Gagal mengosongkan data. Silakan coba kembali.",
      });
    } finally {
      setResetting(false);
    }
  };

  const handleSeedDemoData = async () => {
    if (
      !confirm(
        "Muat ulang data contoh (template demo)? Data saat ini akan diganti dengan data referensi.",
      )
    ) {
      return;
    }

    try {
      setResetting(true);
      await resetData("demo");
      setTargetDateInput(weddingSettings.targetDate.slice(0, 10));
      setGuestTargetInput(String(weddingSettings.guestTarget));
      setAccessKeyInput(weddingSettings.accessKey || "AM2027");
      setSaved(false);
      setImportStatus({
        type: "success",
        message: "Data contoh berhasil dimuat kembali.",
      });
    } catch (e) {
      console.error(e);
      setImportStatus({
        type: "error",
        message: "Gagal memuat data contoh.",
      });
    } finally {
      setResetting(false);
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    let raw: string;
    try {
      raw = await file.text();
    } catch {
      setImportStatus({ type: "error", message: "Gagal membaca file." });
      return;
    }

    const result = parseImportedWeddingData(raw);
    if ("error" in result) {
      setImportStatus({ type: "error", message: result.error });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (
      !confirm(
        "Impor data ini? Data yang tersimpan saat ini akan diganti dengan isi file.",
      )
    ) {
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const cloudSynced = await replaceData(result.data);
    setTargetDateInput(result.data.settings.targetDate.slice(0, 10));
    setGuestTargetInput(String(result.data.settings.guestTarget));
    setAccessKeyInput(result.data.settings.accessKey || "AM2027");
    setImportStatus({
      type: cloudSynced ? "success" : "error",
      message: cloudSynced
        ? `Data berhasil diimpor & disinkronkan: ${result.data.guests.length} tamu, ${result.data.budgetItems.length} pos anggaran, ${result.data.timeline.length} agenda.`
        : `Data diimpor di browser (${result.data.budgetItems.length} pos anggaran), namun gagal diunggah ke Supabase.`,
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const activeMeta =
    data.eventMetas?.[selectedMetaEventId] ||
    defaultEventMetas[selectedMetaEventId];

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        eyebrow="Preferensi Ruang Kerja"
        title="Pengaturan Pernikahan"
        subtitle="Kelola target tanggal Hari H, kuota tamu, kode akses, sinkronisasi cloud, dan cadangan data."
        onBack={onBack}
      />

      {/* Core Wedding Preferences + Live Data Snapshot */}
      <form onSubmit={handleSave} className="editorial-card p-4 sm:p-5 space-y-4">
        <div className="pb-3 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
              Target Utama &amp; Akses Tim
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Dipakai pada hitung mundur, persentase RSVP, dan gerbang masuk A&amp;M.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <StatusBadge>{formatCompactRupiah(budget.totalEstimated)}</StatusBadge>
            <StatusBadge>{guests.totalInvitations} Pax</StatusBadge>
            <StatusBadge>{checklist.completed}/{checklist.total} Tugas</StatusBadge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="space-y-1">
            <label
              htmlFor="setting-date"
              className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1"
            >
              <Calendar className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
              Tanggal Hari H
            </label>
            <input
              id="setting-date"
              type="date"
              value={targetDateInput}
              onChange={(e) => setTargetDateInput(e.target.value)}
              required
              className="field-input num"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="setting-guest-target"
              className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1"
            >
              <Target className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
              Target Tamu (Pax)
            </label>
            <input
              id="setting-guest-target"
              type="number"
              min={1}
              value={guestTargetInput}
              onChange={(e) => setGuestTargetInput(e.target.value)}
              required
              className="field-input num"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="setting-access-key"
              className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)] flex items-center gap-1"
            >
              <Key className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
              Kode Akses Pernikahan
            </label>
            <input
              id="setting-access-key"
              type="text"
              value={accessKeyInput}
              onChange={(e) => setAccessKeyInput(e.target.value)}
              required
              className="field-input font-mono tracking-wider"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          {saved && (
            <span className="text-xs font-semibold text-[var(--sage-ink)] inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Pengaturan tersimpan
            </span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Simpan Preferensi</span>
          </button>
        </div>
      </form>

      {/* 4 Main Event Metadata Editor */}
      {activeMeta && (
        <EventMetaEditor
          key={selectedMetaEventId}
          eventId={selectedMetaEventId}
          initialMeta={activeMeta}
          onSave={(id, meta) => updateEventMeta(id, meta)}
          selectedEventId={selectedMetaEventId}
          onSelectEventId={setSelectedMetaEventId}
        />
      )}

      {/* Supabase Cloud Sync */}
      <div className="editorial-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
                Sinkronisasi Cloud Supabase
              </h2>
              <StatusBadge
                tone={
                  !isCloudConnected
                    ? "warning"
                    : cloudSyncStatus === "error"
                      ? "danger"
                      : hasPendingLocalChanges
                        ? "warning"
                        : "success"
                }
                dot
              >
                {!isCloudConnected
                  ? "Mode Lokal"
                  : cloudSyncStatus === "error"
                    ? "Koneksi Terputus"
                    : hasPendingLocalChanges
                      ? "Menunggu Upload"
                      : "Terkoneksi Real-Time"}
              </StatusBadge>
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Perubahan di HP, tablet, dan laptop mempelai serta tim WO tersinkronisasi otomatis.
            </p>
          </div>

          {isCloudConnected && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={pushingLocal || cloudSyncStatus === "syncing"}
                onClick={async () => {
                  setPushingLocal(true);
                  const ok = await pushLocalToCloud();
                  setImportStatus({
                    type: ok ? "success" : "error",
                    message: ok
                      ? "Data lokal berhasil diunggah ke Supabase Cloud."
                      : "Gagal mengunggah data lokal ke Supabase.",
                  });
                  setTimeout(() => setPushingLocal(false), 500);
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{pushingLocal ? "Mengunggah..." : "Upload Lokal"}</span>
              </button>

              <button
                type="button"
                disabled={syncingManual || cloudSyncStatus === "syncing"}
                onClick={async () => {
                  setSyncingManual(true);
                  await syncWithCloud();
                  setTimeout(() => setSyncingManual(false), 600);
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg bg-[var(--champagne-soft)] text-[var(--espresso)] border border-[var(--border-champagne)] text-xs font-semibold hover:brightness-95 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={cn(
                    "w-3.5 h-3.5",
                    (syncingManual || cloudSyncStatus === "syncing") && "animate-spin",
                  )}
                  aria-hidden="true"
                />
                <span>Sinkronkan</span>
              </button>
            </div>
          )}
        </div>

        {cloudSyncStatus === "error" && cloudError && (
          <div className="p-3.5 rounded-xl bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] text-xs text-[var(--status-danger-ink)] flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Sinkronisasi Supabase Bermasalah</p>
              <p className="text-[11.5px] mt-0.5">{cloudError}</p>
            </div>
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)] flex items-start gap-3 text-xs">
          <span className="w-8 h-8 rounded-lg bg-[var(--champagne-soft)] text-[var(--bronze)] flex items-center justify-center shrink-0 mt-0.5">
            <Cloud className="w-4 h-4" aria-hidden="true" />
          </span>
          <p className="text-[var(--ink-secondary)] leading-relaxed">
            {!isCloudConnected
              ? "Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di environment untuk mengaktifkan sinkronisasi cloud multi-perangkat."
              : "Database Supabase aktif. Setiap pembaruan anggaran, checklist, tamu, atau vendor otomatis tersinkron ke seluruh perangkat terhubung."}
          </p>
        </div>
      </div>

      {/* Backup, Import & Reset */}
      <div className="editorial-card p-4 sm:p-5 space-y-4">
        <div className="pb-3 border-b border-[var(--border-subtle)]">
          <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
            Cadangan &amp; Manajemen Data
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            Ekspor arsip JSON, pulihkan cadangan, atau reset ruang kerja.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)] hover:border-[var(--champagne)] text-left cursor-pointer transition-colors"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--champagne-soft)] text-[var(--bronze)] flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-[var(--ink-primary)]">
                Export JSON
              </span>
              <span className="block text-[11px] text-[var(--ink-muted)] truncate">
                Unduh cadangan penuh
              </span>
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            className="hidden"
            aria-label="Pilih file backup JSON"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)] hover:border-[var(--champagne)] text-left cursor-pointer transition-colors"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--bg-subtle)] text-[var(--ink-primary)] flex items-center justify-center shrink-0">
              <Upload className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-[var(--ink-primary)]">
                Import JSON
              </span>
              <span className="block text-[11px] text-[var(--ink-muted)] truncate">
                Pulihkan dari arsip
              </span>
            </span>
          </button>

          <button
            type="button"
            disabled={resetting}
            onClick={handleSeedDemoData}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)] hover:border-[var(--champagne)] text-left cursor-pointer disabled:opacity-50 transition-colors"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--bg-subtle)] text-[var(--bronze)] flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-[var(--ink-primary)]">
                Muat Template Demo
              </span>
              <span className="block text-[11px] text-[var(--ink-muted)] truncate">
                Isi contoh referensi awal
              </span>
            </span>
          </button>

          <button
            type="button"
            disabled={resetting}
            onClick={handleClearData}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] hover:brightness-95 text-left cursor-pointer disabled:opacity-50 transition-colors"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] text-[var(--status-danger-ink)] flex items-center justify-center shrink-0">
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-[var(--status-danger-ink)]">
                {resetting ? "Mengosongkan..." : "Kosongkan Data"}
              </span>
              <span className="block text-[11px] text-[var(--status-danger-ink)]/80 truncate">
                Reset seluruh modul ke nol
              </span>
            </span>
          </button>
        </div>

        {importStatus && (
          <div
            role="status"
            className={cn(
              "flex items-start gap-2 p-3 rounded-xl border text-xs",
              importStatus.type === "success"
                ? "bg-[var(--status-success-bg)] border-[var(--status-success-border)] text-[var(--status-success-ink)]"
                : "bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--status-danger-ink)]",
            )}
          >
            {importStatus.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{importStatus.message}</span>
          </div>
        )}

        <p className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            Kunci penyimpanan lokal:{" "}
            <code className="font-mono text-[var(--ink-secondary)]">
              {WEDDING_STORAGE_KEY}
            </code>
          </span>
        </p>
      </div>
    </div>
  );
}
