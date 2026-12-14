"use client";

import React, { useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
} from "lucide-react";
import { Guest } from "@/data/supportingData";
import { cn, createId } from "@/lib/utils";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import { guestCategoryBreakdown, guestSummary } from "@/lib/selectors";
import { guestsToCsv } from "@/lib/csv";
import { downloadFile } from "@/lib/download";
import {
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui/Primitives";

interface GuestsPageProps {
  onBack: () => void;
  initialShowAddForm?: boolean;
}

type GuestSortField =
  | "name"
  | "category"
  | "tableNumber"
  | "invitationCount"
  | "rsvpStatus";
type SortOrder = "asc" | "desc";

export function GuestsPage({
  onBack,
  initialShowAddForm = false,
}: GuestsPageProps) {
  const { data, setGuests } = useWeddingData();
  const guests = data.guests;
  const [filterRsvp, setFilterRsvp] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(initialShowAddForm);

  const [sortField, setSortField] = useState<GuestSortField>("category");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<Guest["category"]>("VIP");
  const [newCount, setNewCount] = useState<number>(2);
  const [newTable, setNewTable] = useState("Table-01");
  const [newRsvp, setNewRsvp] = useState<Guest["rsvpStatus"]>("hadir");
  const [newAttendance, setNewAttendance] =
    useState<Guest["attendanceEvent"]>("Semua Acara");
  const [newPhone, setNewPhone] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<Guest["category"]>("VIP");
  const [editTable, setEditTable] = useState("");
  const [editCount, setEditCount] = useState<number>(2);
  const [editRsvp, setEditRsvp] = useState<Guest["rsvpStatus"]>("hadir");

  const {
    totalEntries,
    totalInvitations,
    confirmed: totalConfirmed,
    declined: totalDeclined,
    pending: totalPending,
    percentConfirmed,
  } = guestSummary(guests);
  const categoryTotals = guestCategoryBreakdown(guests);

  const handleExportCsv = () => {
    downloadFile("tamu-wedding.csv", guestsToCsv(guests), "text/csv;charset=utf-8");
  };

  const handleSort = (field: GuestSortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newGuest: Guest = {
      id: createId("guest"),
      name: newName.trim(),
      category: newCategory,
      invitationCount: Number(newCount || 1),
      tableNumber: newTable.trim() || "Unassigned",
      rsvpStatus: newRsvp,
      attendanceEvent: newAttendance,
      phone: newPhone.trim() || "-",
    };

    setGuests((prev) => [newGuest, ...prev]);
    setNewName("");
    setNewPhone("");
    setShowAddForm(false);
  };

  const handleStartEdit = (g: Guest) => {
    setEditingId(g.id);
    setEditName(g.name);
    setEditCategory(g.category);
    setEditTable(g.tableNumber);
    setEditCount(g.invitationCount);
    setEditRsvp(g.rsvpStatus);
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    setGuests((prev) =>
      prev.map((g) =>
        g.id === id
          ? {
              ...g,
              name: editName.trim() || g.name,
              category: editCategory,
              tableNumber: editTable.trim() || g.tableNumber,
              invitationCount: Number(editCount),
              rsvpStatus: editRsvp,
            }
          : g,
      ),
    );
    setEditingId(null);
  };

  const handleDeleteGuest = (id: string) => {
    if (confirm("Hapus data tamu ini?")) {
      setGuests((prev) => prev.filter((g) => g.id !== id));
    }
  };

  const filteredAndSortedGuests = [...guests]
    .filter((g) => {
      const matchRsvp = filterRsvp === "all" || g.rsvpStatus === filterRsvp;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        g.name.toLowerCase().includes(q) ||
        g.tableNumber.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q);
      return matchRsvp && matchSearch;
    })
    .sort((a, b) => {
      const valA: string | number = a[sortField];
      const valB: string | number = b[sortField];
      if (typeof valA === "string") {
        const res = valA.localeCompare(valB as string);
        return sortOrder === "asc" ? res : -res;
      }
      return sortOrder === "asc"
        ? (valA as number) - (valB as number)
        : (valB as number) - (valA as number);
    });

  const renderSortIcon = (field: GuestSortField) => {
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
        eyebrow="Undangan & RSVP"
        title="Daftar Tamu"
        subtitle={`Target ${data.settings.guestTarget} pax • kelola kursi, kategori tamu, dan status konfirmasi.`}
        onBack={onBack}
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              aria-label="Export CSV"
              className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:min-h-[40px] sm:px-3.5 sm:py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--champagne)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-[40px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span className="sm:hidden">Tambah</span>
              <span className="hidden sm:inline">Tambah Tamu</span>
            </button>
          </>
        }
      />

      {/* MOBILE: Single Compact 4-Column RSVP Strip */}
      <div className="sm:hidden editorial-card grid grid-cols-4 divide-x divide-[var(--border-subtle)] text-center overflow-hidden">
        <div className="py-2.5 px-1.5">
          <p className="num font-serif text-lg font-semibold text-[var(--ink-primary)] leading-none">
            {totalInvitations}
          </p>
          <p className="text-[10px] text-[var(--ink-muted)] mt-1">Pax</p>
        </div>
        <div className="py-2.5 px-1.5">
          <p className="num font-serif text-lg font-semibold text-[var(--sage-ink)] leading-none">
            {totalConfirmed}
          </p>
          <p className="text-[10px] text-[var(--ink-muted)] mt-1">Hadir</p>
        </div>
        <div className="py-2.5 px-1.5">
          <p className="num font-serif text-lg font-semibold text-[var(--status-warning-ink)] leading-none">
            {totalPending}
          </p>
          <p className="text-[10px] text-[var(--ink-muted)] mt-1">Tunggu</p>
        </div>
        <div className="py-2.5 px-1.5">
          <p className="num font-serif text-lg font-semibold text-[var(--status-danger-ink)] leading-none">
            {totalDeclined}
          </p>
          <p className="text-[10px] text-[var(--ink-muted)] mt-1">Batal</p>
        </div>
      </div>

      {/* TABLET & DESKTOP: 4 Compact KPI Tiles */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="editorial-card p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Undangan
            </span>
            <Users className="w-4 h-4 text-[var(--bronze)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-2xl font-semibold text-[var(--ink-primary)] mt-1">
            {totalEntries} <span className="text-xs font-sans font-normal text-[var(--ink-muted)]">entri</span>
          </p>
          <p className="num text-[11px] text-[var(--ink-muted)] mt-0.5">
            {totalInvitations} pax terdata
          </p>
        </div>

        <div className="editorial-card p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Hadir
            </span>
            <UserCheck className="w-4 h-4 text-[var(--sage-ink)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-2xl font-semibold text-[var(--sage-ink)] mt-1">
            {totalConfirmed} <span className="text-xs font-sans font-normal">pax</span>
          </p>
          <p className="num text-[11px] text-[var(--sage-ink)] font-medium mt-0.5">
            {percentConfirmed}% konfirmasi
          </p>
        </div>

        <div className="editorial-card p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Menunggu
            </span>
            <Clock className="w-4 h-4 text-[var(--status-warning-ink)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-2xl font-semibold text-[var(--status-warning-ink)] mt-1">
            {totalPending} <span className="text-xs font-sans font-normal">pax</span>
          </p>
          <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">Follow-up H-14</p>
        </div>

        <div className="editorial-card p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Berhalangan
            </span>
            <UserX className="w-4 h-4 text-[var(--status-danger-ink)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-2xl font-semibold text-[var(--status-danger-ink)] mt-1">
            {totalDeclined} <span className="text-xs font-sans font-normal">pax</span>
          </p>
          <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">Tidak dapat hadir</p>
        </div>
      </div>

      {/* Add Guest Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddGuest}
          className="editorial-card p-4 sm:p-5 bg-[var(--bg-surface-warm)] space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
              Tambah Tamu Undangan Baru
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nama lengkap tamu / keluarga"
              className="field-input sm:col-span-2"
              required
              autoFocus
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as Guest["category"])}
              aria-label="Kategori tamu"
              className="field-input"
            >
              <option value="VIP">VIP</option>
              <option value="Keluarga Inti">Keluarga Inti</option>
              <option value="Sahabat & Teman">Sahabat &amp; Teman</option>
              <option value="Rekan Kerja">Rekan Kerja</option>
            </select>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
            <input
              type="number"
              min={1}
              value={newCount}
              onChange={(e) => setNewCount(Number(e.target.value))}
              placeholder="Jumlah pax"
              aria-label="Jumlah pax"
              className="field-input num"
            />
            <input
              type="text"
              value={newTable}
              onChange={(e) => setNewTable(e.target.value)}
              placeholder="No. Meja"
              aria-label="Nomor meja"
              className="field-input"
            />
            <select
              value={newRsvp}
              onChange={(e) => setNewRsvp(e.target.value as Guest["rsvpStatus"])}
              aria-label="Status RSVP"
              className="field-input"
            >
              <option value="hadir">Hadir</option>
              <option value="menunggu">Menunggu</option>
              <option value="tidak_hadir">Tidak Hadir</option>
            </select>
            <select
              value={newAttendance}
              onChange={(e) =>
                setNewAttendance(e.target.value as Guest["attendanceEvent"])
              }
              aria-label="Acara kehadiran"
              className="field-input"
            >
              <option value="Semua Acara">Semua Acara</option>
              <option value="Gereja Saja">Gereja Saja</option>
              <option value="Resepsi Saja">Resepsi Saja</option>
            </select>
            <input
              type="text"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="No. WA / Telepon"
              aria-label="Nomor telepon tamu"
              className="field-input col-span-2 lg:col-span-1"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
            >
              Simpan Tamu
            </button>
          </div>
        </form>
      )}

      {/* Category Breakdown Strip (tablet/desktop only when guests exist) */}
      {guests.length > 0 && (
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {categoryTotals.map((cat) => (
            <div
              key={cat.category}
              className="editorial-card p-3 bg-[var(--bg-surface-warm)] flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <p className="font-semibold text-[var(--ink-primary)] truncate">
                  {cat.category}
                </p>
                <p className="num text-[11px] text-[var(--ink-muted)]">
                  {cat.entries} entri • {cat.confirmed} hadir
                </p>
              </div>
              <span className="num font-serif text-lg font-semibold text-[var(--bronze)] shrink-0">
                {cat.pax}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Main Guest Directory */}
      <div className="editorial-card p-3.5 sm:p-5 space-y-3 sm:space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-[var(--border-subtle)]">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, meja, atau kategori..."
              aria-label="Cari tamu"
              className="field-input pl-9 min-h-[36px] sm:min-h-[38px]"
            />
          </div>

          <div className="inline-flex items-center gap-0.5 sm:gap-1 bg-[var(--bg-subtle)] p-0.5 sm:p-1 rounded-lg border border-[var(--border-subtle)] overflow-x-auto">
            {[
              { id: "all", label: "Semua" },
              { id: "hadir", label: "Hadir" },
              { id: "menunggu", label: "Menunggu" },
              { id: "tidak_hadir", label: "Batal" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterRsvp(tab.id)}
                className={cn(
                  "flex-1 md:flex-none min-h-[32px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer",
                  filterRsvp === tab.id
                    ? "bg-[var(--espresso)] text-[var(--bg-canvas)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredAndSortedGuests.length === 0 ? (
          <EmptyState
            icon={Users}
            title={
              guests.length === 0
                ? "Daftar tamu masih kosong"
                : "Tidak ada tamu yang cocok dengan filter"
            }
            description={
              guests.length === 0
                ? "Mulai masukkan nama keluarga, VIP, sahabat, dan rekan kerja untuk memantau kursi dan RSVP."
                : "Ubah kata kunci pencarian atau pilih status RSVP lainnya."
            }
            actionLabel={guests.length === 0 ? "Tambah Tamu Pertama" : undefined}
            onAction={guests.length === 0 ? () => setShowAddForm(true) : undefined}
          />
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-default)] text-[var(--ink-muted)] text-[10.5px] uppercase font-semibold tracking-wider select-none">
                    <th onClick={() => handleSort("name")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">Nama Tamu {renderSortIcon("name")}</span>
                    </th>
                    <th onClick={() => handleSort("category")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">Kategori {renderSortIcon("category")}</span>
                    </th>
                    <th onClick={() => handleSort("tableNumber")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">Meja {renderSortIcon("tableNumber")}</span>
                    </th>
                    <th onClick={() => handleSort("invitationCount")} className="py-2.5 px-3 text-center cursor-pointer group">
                      <span className="inline-flex items-center justify-center">Pax {renderSortIcon("invitationCount")}</span>
                    </th>
                    <th onClick={() => handleSort("rsvpStatus")} className="py-2.5 px-3 text-center cursor-pointer group">
                      <span className="inline-flex items-center justify-center">RSVP {renderSortIcon("rsvpStatus")}</span>
                    </th>
                    <th className="py-2.5 px-3">Kehadiran</th>
                    <th className="py-2.5 px-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredAndSortedGuests.map((guest) => {
                    const isEditing = editingId === guest.id;
                    if (isEditing) {
                      return (
                        <tr key={guest.id} className="bg-[var(--bg-surface-warm)]">
                          <td className="py-2.5 px-3">
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="field-input min-h-[34px] py-1"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value as Guest["category"])}
                              className="field-input min-h-[34px] py-1"
                            >
                              <option value="VIP">VIP</option>
                              <option value="Keluarga Inti">Keluarga Inti</option>
                              <option value="Sahabat & Teman">Sahabat &amp; Teman</option>
                              <option value="Rekan Kerja">Rekan Kerja</option>
                            </select>
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="text"
                              value={editTable}
                              onChange={(e) => setEditTable(e.target.value)}
                              className="field-input min-h-[34px] py-1 w-24"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <input
                              type="number"
                              value={editCount}
                              onChange={(e) => setEditCount(Number(e.target.value))}
                              className="field-input min-h-[34px] py-1 w-16 text-center num mx-auto"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <select
                              value={editRsvp}
                              onChange={(e) => setEditRsvp(e.target.value as Guest["rsvpStatus"])}
                              className="field-input min-h-[34px] py-1"
                            >
                              <option value="hadir">Hadir</option>
                              <option value="menunggu">Menunggu</option>
                              <option value="tidak_hadir">Tidak Hadir</option>
                            </select>
                          </td>
                          <td className="py-2.5 px-3 text-[var(--ink-muted)]">{guest.attendanceEvent}</td>
                          <td className="py-2.5 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => handleSaveEdit(guest.id, e)}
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
                      <tr key={guest.id} className="hover:bg-[var(--bg-surface-warm)] transition-colors">
                        <td className="py-3 px-3">
                          <p className="font-semibold text-[var(--ink-primary)]">{guest.name}</p>
                          {guest.phone && guest.phone !== "-" && (
                            <p className="num text-[11px] text-[var(--ink-muted)] mt-0.5">{guest.phone}</p>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge>{guest.category}</StatusBadge>
                        </td>
                        <td className="py-3 px-3 num font-medium text-[var(--ink-primary)]">
                          {guest.tableNumber}
                        </td>
                        <td className="py-3 px-3 text-center num font-semibold text-[var(--ink-primary)]">
                          {guest.invitationCount}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <StatusBadge
                            tone={
                              guest.rsvpStatus === "hadir"
                                ? "success"
                                : guest.rsvpStatus === "menunggu"
                                  ? "warning"
                                  : "danger"
                            }
                            dot
                          >
                            {guest.rsvpStatus === "hadir"
                              ? "Hadir"
                              : guest.rsvpStatus === "menunggu"
                                ? "Menunggu"
                                : "Tidak Hadir"}
                          </StatusBadge>
                        </td>
                        <td className="py-3 px-3 text-[var(--ink-secondary)]">
                          {guest.attendanceEvent}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(guest)}
                              className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
                              aria-label={`Edit ${guest.name}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteGuest(guest.id)}
                              className="w-8 h-8 rounded-lg bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)] flex items-center justify-center cursor-pointer"
                              aria-label={`Hapus ${guest.name}`}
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

            {/* Mobile Compact Hairline Guest List */}
            <div className="md:hidden divide-y divide-[var(--border-subtle)]">
              {filteredAndSortedGuests.map((guest) => {
                const isEditing = editingId === guest.id;
                if (isEditing) {
                  return (
                    <form
                      key={guest.id}
                      onSubmit={(e) => handleSaveEdit(guest.id, e)}
                      className="my-2 p-3 rounded-xl border border-[var(--bronze)] bg-[var(--bg-surface-warm)] space-y-2.5"
                    >
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Nama tamu"
                        className="field-input"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value as Guest["category"])}
                          aria-label="Kategori tamu"
                          className="field-input"
                        >
                          <option value="VIP">VIP</option>
                          <option value="Keluarga Inti">Keluarga Inti</option>
                          <option value="Sahabat & Teman">Sahabat &amp; Teman</option>
                          <option value="Rekan Kerja">Rekan Kerja</option>
                        </select>
                        <input
                          type="text"
                          value={editTable}
                          onChange={(e) => setEditTable(e.target.value)}
                          aria-label="Nomor meja"
                          className="field-input"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          value={editCount}
                          onChange={(e) => setEditCount(Number(e.target.value))}
                          aria-label="Jumlah pax"
                          className="field-input num"
                        />
                        <select
                          value={editRsvp}
                          onChange={(e) => setEditRsvp(e.target.value as Guest["rsvpStatus"])}
                          aria-label="Status RSVP"
                          className="field-input"
                        >
                          <option value="hadir">Hadir</option>
                          <option value="menunggu">Menunggu</option>
                          <option value="tidak_hadir">Tidak Hadir</option>
                        </select>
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
                    key={guest.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <p className="text-[13px] font-semibold text-[var(--ink-primary)] truncate">
                          {guest.name}
                        </p>
                        <StatusBadge
                          tone={
                            guest.rsvpStatus === "hadir"
                              ? "success"
                              : guest.rsvpStatus === "menunggu"
                                ? "warning"
                                : "danger"
                          }
                          dot
                          className="px-2 py-0 text-[10px] shrink-0"
                        >
                          {guest.rsvpStatus === "hadir"
                            ? "Hadir"
                            : guest.rsvpStatus === "menunggu"
                              ? "Tunggu"
                              : "Batal"}
                        </StatusBadge>
                      </div>
                      <p className="num text-[11px] text-[var(--ink-muted)] mt-0.5 truncate">
                        {guest.category} • {guest.tableNumber} • {guest.invitationCount} pax
                      </p>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0 -mr-1">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(guest)}
                        className="w-8 h-8 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] flex items-center justify-center cursor-pointer"
                        aria-label={`Edit ${guest.name}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGuest(guest.id)}
                        className="w-8 h-8 rounded-lg text-[var(--status-danger-ink)] hover:bg-[var(--status-danger-bg)] flex items-center justify-center cursor-pointer"
                        aria-label={`Hapus ${guest.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
