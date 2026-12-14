"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Phone,
} from "lucide-react";
import { Vendor } from "@/data/supportingData";
import { cn, createId } from "@/lib/utils";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import { formatRupiah } from "@/lib/selectors";
import {
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui/Primitives";

interface VendorsPageProps {
  onBack: () => void;
  initialShowAddForm?: boolean;
}

type VendorSortField =
  | "name"
  | "category"
  | "contactPerson"
  | "totalContract"
  | "paymentProgress";
type SortOrder = "asc" | "desc";

const VENDOR_CATEGORIES: Vendor["category"][] = [
  "Venue",
  "Katering",
  "Dekorasi",
  "Dokumentasi",
  "Busana & MUA",
  "Entertainment & Music",
  "Wedding Organizer",
];

export function VendorsPage({
  onBack,
  initialShowAddForm = false,
}: VendorsPageProps) {
  const { data, setVendors } = useWeddingData();
  const vendors = data.vendors;
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(initialShowAddForm);

  const [sortField, setSortField] = useState<VendorSortField>("category");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<Vendor["category"]>("Dekorasi");
  const [newPic, setNewPic] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newContract, setNewContract] = useState<number | "">("");
  const [newProgress, setNewProgress] = useState<number>(50);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPic, setEditPic] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editContract, setEditContract] = useState<number>(0);
  const [editProgress, setEditProgress] = useState<number>(0);

  const totalContractAll = vendors.reduce((acc, c) => acc + c.totalContract, 0);
  const signedCount = vendors.filter((v) => v.contractStatus === "signed").length;
  const signedPercent =
    vendors.length > 0 ? Math.round((signedCount / vendors.length) * 100) : 0;
  const avgPaymentProgress =
    vendors.length > 0
      ? Math.round(
          vendors.reduce((acc, c) => acc + c.paymentProgress, 0) / vendors.length,
        )
      : 0;

  const handleSort = (field: VendorSortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newVendor: Vendor = {
      id: createId("vendor"),
      name: newName.trim(),
      category: newCategory,
      contactPerson: newPic.trim() || "PIC Vendor",
      phone: newPhone.trim() || "-",
      email: newEmail.trim() || "-",
      contractStatus: "signed",
      paymentProgress: Number(newProgress || 0),
      totalContract: Number(newContract || 0),
    };

    setVendors((prev) => [newVendor, ...prev]);
    setNewName("");
    setNewPic("");
    setNewPhone("");
    setNewEmail("");
    setNewContract("");
    setShowAddForm(false);
  };

  const handleStartEdit = (v: Vendor) => {
    setEditingId(v.id);
    setEditName(v.name);
    setEditPic(v.contactPerson);
    setEditPhone(v.phone);
    setEditContract(v.totalContract);
    setEditProgress(v.paymentProgress);
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    setVendors((prev) =>
      prev.map((v) =>
        v.id === id
          ? {
              ...v,
              name: editName.trim() || v.name,
              contactPerson: editPic.trim() || v.contactPerson,
              phone: editPhone.trim() || v.phone,
              totalContract: Number(editContract),
              paymentProgress: Number(editProgress),
            }
          : v,
      ),
    );
    setEditingId(null);
  };

  const handleDeleteVendor = (id: string) => {
    if (confirm("Hapus data vendor ini?")) {
      setVendors((prev) => prev.filter((v) => v.id !== id));
    }
  };

  const filteredAndSortedVendors = [...vendors]
    .filter((v) => {
      const q = searchQuery.toLowerCase();
      return (
        v.name.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.contactPerson.toLowerCase().includes(q)
      );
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

  const renderSortIcon = (field: VendorSortField) => {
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
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        eyebrow="Direktori Mitra"
        title="Vendor Database"
        subtitle="Kelola kontak PIC, nilai kontrak, dan progres pembayaran seluruh mitra pernikahan."
        onBack={onBack}
        actions={
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] text-xs font-semibold hover:bg-[#493B33] cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Vendor</span>
          </button>
        }
      />

      {/* 3 Compact Vendor KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="editorial-card p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Total Mitra
          </span>
          <p className="num font-serif text-2xl font-semibold text-[var(--ink-primary)] mt-1">
            {vendors.length} Mitra
          </p>
          <p className="num text-[11px] text-[var(--sage-ink)] font-medium mt-0.5">
            {signedPercent}% kontrak terverifikasi
          </p>
        </div>

        <div className="editorial-card p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Akumulasi Kontrak
          </span>
          <p className="num font-serif text-2xl font-semibold text-[var(--ink-primary)] mt-1">
            {formatRupiah(totalContractAll)}
          </p>
          <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
            Total komitmen vendor
          </p>
        </div>

        <div className="editorial-card p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Rata-rata Pelunasan
          </span>
          <p className="num font-serif text-2xl font-semibold text-[var(--sage-ink)] mt-1">
            {avgPaymentProgress}%
          </p>
          <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
            Progres DP &amp; termin vendor
          </p>
        </div>
      </div>

      {/* Add Vendor Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddVendor}
          className="editorial-card p-4 sm:p-5 bg-[var(--bg-surface-warm)] space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
              Tambah Vendor Baru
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
              placeholder="Nama perusahaan / vendor"
              className="field-input sm:col-span-2"
              required
              autoFocus
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as Vendor["category"])}
              aria-label="Kategori vendor"
              className="field-input"
            >
              {VENDOR_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={newPic}
              onChange={(e) => setNewPic(e.target.value)}
              placeholder="Nama PIC"
              className="field-input"
            />
            <input
              type="text"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="No. Telepon / WA"
              className="field-input"
            />
            <input
              type="number"
              value={newContract}
              onChange={(e) => setNewContract(e.target.value ? Number(e.target.value) : "")}
              placeholder="Nilai kontrak (Rp)"
              className="field-input num"
            />
            <input
              type="number"
              min={0}
              max={100}
              value={newProgress}
              onChange={(e) => setNewProgress(Number(e.target.value))}
              placeholder="Pelunasan (%)"
              className="field-input num"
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
              Simpan Vendor
            </button>
          </div>
        </form>
      )}

      {/* Main Directory */}
      <div className="editorial-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[var(--border-subtle)]">
          <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
            Direktori Mitra ({filteredAndSortedVendors.length})
          </h2>

          <div className="relative sm:w-64">
            <Search
              className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari vendor, kategori, PIC..."
              aria-label="Cari vendor"
              className="field-input pl-9"
            />
          </div>
        </div>

        {filteredAndSortedVendors.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title={
              vendors.length === 0
                ? "Belum ada vendor terdaftar"
                : "Vendor tidak ditemukan"
            }
            description={
              vendors.length === 0
                ? "Simpan kontak vendor katering, dekorasi, MUA, dokumentasi, dan WO agar koordinasi lebih cepat."
                : "Coba ubah kata kunci pencarian Anda."
            }
            actionLabel={vendors.length === 0 ? "Tambah Vendor Pertama" : undefined}
            onAction={vendors.length === 0 ? () => setShowAddForm(true) : undefined}
          />
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-default)] text-[var(--ink-muted)] text-[10.5px] uppercase font-semibold tracking-wider select-none">
                    <th onClick={() => handleSort("name")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">Vendor {renderSortIcon("name")}</span>
                    </th>
                    <th onClick={() => handleSort("category")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">Kategori {renderSortIcon("category")}</span>
                    </th>
                    <th onClick={() => handleSort("contactPerson")} className="py-2.5 px-3 cursor-pointer group">
                      <span className="inline-flex items-center">PIC &amp; Kontak {renderSortIcon("contactPerson")}</span>
                    </th>
                    <th onClick={() => handleSort("totalContract")} className="py-2.5 px-3 text-right cursor-pointer group">
                      <span className="inline-flex items-center justify-end">Kontrak {renderSortIcon("totalContract")}</span>
                    </th>
                    <th onClick={() => handleSort("paymentProgress")} className="py-2.5 px-3 text-center cursor-pointer group">
                      <span className="inline-flex items-center justify-center">Pelunasan {renderSortIcon("paymentProgress")}</span>
                    </th>
                    <th className="py-2.5 px-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredAndSortedVendors.map((vendor) => {
                    const isEditing = editingId === vendor.id;
                    if (isEditing) {
                      return (
                        <tr key={vendor.id} className="bg-[var(--bg-surface-warm)]">
                          <td className="py-2.5 px-3">
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="field-input min-h-[34px] py-1"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <StatusBadge>{vendor.category}</StatusBadge>
                          </td>
                          <td className="py-2.5 px-3 space-y-1">
                            <input
                              type="text"
                              value={editPic}
                              onChange={(e) => setEditPic(e.target.value)}
                              className="field-input min-h-[32px] py-1"
                            />
                            <input
                              type="text"
                              value={editPhone}
                              onChange={(e) => setEditPhone(e.target.value)}
                              className="field-input min-h-[32px] py-1"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              value={editContract}
                              onChange={(e) => setEditContract(Number(e.target.value))}
                              className="field-input min-h-[34px] py-1 text-right num w-28 ml-auto"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={editProgress}
                              onChange={(e) => setEditProgress(Number(e.target.value))}
                              className="field-input min-h-[34px] py-1 text-center num w-16 mx-auto"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => handleSaveEdit(vendor.id, e)}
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
                      <tr key={vendor.id} className="hover:bg-[var(--bg-surface-warm)] transition-colors">
                        <td className="py-3 px-3">
                          <p className="font-semibold text-[var(--ink-primary)]">{vendor.name}</p>
                          {vendor.email && vendor.email !== "-" && (
                            <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">{vendor.email}</p>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge>{vendor.category}</StatusBadge>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-medium text-[var(--ink-primary)]">{vendor.contactPerson}</p>
                          {vendor.phone && vendor.phone !== "-" && (
                            <p className="num text-[11px] text-[var(--bronze)] mt-0.5">{vendor.phone}</p>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right num font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                          {formatRupiah(vendor.totalContract)}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex flex-col items-center gap-1">
                            <span className="num font-semibold text-[11px] text-[var(--sage-ink)]">
                              {vendor.paymentProgress}%
                            </span>
                            <div className="w-20 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  vendor.paymentProgress === 100
                                    ? "bg-[var(--sage)]"
                                    : "bg-[var(--bronze)]",
                                )}
                                style={{ width: `${vendor.paymentProgress}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(vendor)}
                              className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
                              aria-label={`Edit ${vendor.name}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteVendor(vendor.id)}
                              className="w-8 h-8 rounded-lg bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)] flex items-center justify-center cursor-pointer"
                              aria-label={`Hapus ${vendor.name}`}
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

            {/* Mobile Directory Cards */}
            <div className="md:hidden space-y-2.5">
              {filteredAndSortedVendors.map((vendor) => {
                const isEditing = editingId === vendor.id;
                if (isEditing) {
                  return (
                    <form
                      key={vendor.id}
                      onSubmit={(e) => handleSaveEdit(vendor.id, e)}
                      className="p-3.5 rounded-xl border border-[var(--bronze)] bg-[var(--bg-surface-warm)] space-y-2.5"
                    >
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Nama vendor"
                        className="field-input"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editPic}
                          onChange={(e) => setEditPic(e.target.value)}
                          aria-label="Nama PIC"
                          className="field-input"
                        />
                        <input
                          type="text"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          aria-label="Telepon"
                          className="field-input"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          value={editContract}
                          onChange={(e) => setEditContract(Number(e.target.value))}
                          aria-label="Nilai kontrak"
                          className="field-input num"
                        />
                        <input
                          type="number"
                          value={editProgress}
                          onChange={(e) => setEditProgress(Number(e.target.value))}
                          aria-label="Persentase pelunasan"
                          className="field-input num"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-[38px] px-3.5 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="min-h-[38px] px-3.5 rounded-lg bg-[var(--sage-ink)] text-white text-xs font-semibold"
                        >
                          Simpan
                        </button>
                      </div>
                    </form>
                  );
                }

                return (
                  <div
                    key={vendor.id}
                    className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-warm)] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[var(--ink-primary)]">
                          {vendor.name}
                        </p>
                        <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                          PIC: {vendor.contactPerson}
                        </p>
                      </div>
                      <StatusBadge>{vendor.category}</StatusBadge>
                    </div>

                    {vendor.phone && vendor.phone !== "-" && (
                      <div className="flex items-center gap-1.5 text-xs text-[var(--bronze)] num">
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{vendor.phone}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                          Kontrak
                        </p>
                        <p className="num font-semibold text-[var(--ink-primary)]">
                          {formatRupiah(vendor.totalContract)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="num font-semibold text-[var(--sage-ink)]">
                          {vendor.paymentProgress}% Lunas
                        </p>
                        <div className="w-20 h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden mt-1">
                          <div
                            className="h-full rounded-full bg-[var(--sage)]"
                            style={{ width: `${vendor.paymentProgress}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(vendor)}
                        className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs font-semibold text-[var(--ink-secondary)]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteVendor(vendor.id)}
                        className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-lg bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)] text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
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
