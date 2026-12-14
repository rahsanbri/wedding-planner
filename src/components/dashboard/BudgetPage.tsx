"use client";

import React, { useState } from "react";
import {
  Wallet,
  TrendingUp,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  AlertCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
} from "lucide-react";
import {
  BUDGET_CATEGORIES,
  BUDGET_SUBCATEGORIES,
  BudgetItem,
  BudgetSubCategory,
} from "@/data/budgetData";
import { cn, createId } from "@/lib/utils";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import {
  budgetStatusBreakdown,
  budgetSummary,
  categoryBreakdown,
  formatCompactRupiah,
  formatRupiah,
} from "@/lib/selectors";
import { budgetToCsv } from "@/lib/csv";
import { downloadFile } from "@/lib/download";
import {
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui/Primitives";
import type { StatusTone } from "@/components/ui/Primitives";

interface BudgetPageProps {
  onBack: () => void;
  initialShowAddForm?: boolean;
}

type SortField =
  | "title"
  | "category"
  | "subCategory"
  | "vendorName"
  | "estimatedBudget"
  | "actualPaid"
  | "paymentStatus";
type SortOrder = "asc" | "desc";

const statusMeta: Record<
  BudgetItem["paymentStatus"],
  { label: string; shortLabel: string; tone: StatusTone }
> = {
  lunas: { label: "Lunas", shortLabel: "Lunas", tone: "success" },
  dp: { label: "DP / Uang Muka", shortLabel: "DP Terbayar", tone: "warning" },
  belum_bayar: { label: "Belum Bayar", shortLabel: "Belum Bayar", tone: "danger" },
};

export function BudgetPage({
  onBack,
  initialShowAddForm = false,
}: BudgetPageProps) {
  const { data, setBudgetItems } = useWeddingData();
  const items = data.budgetItems;
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterSubCategory, setFilterSubCategory] = useState<string>("all");
  const [showAddForm, setShowAddForm] = useState(initialShowAddForm);

  const [sortField, setSortField] = useState<SortField>("category");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  // Add Item State
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<BudgetItem["category"]>("Resepsi");
  const [newSubCategory, setNewSubCategory] =
    useState<BudgetSubCategory>("Dekorasi & Venue");
  const [newVendor, setNewVendor] = useState("");
  const [newEstimate, setNewEstimate] = useState<number | "">("");
  const [newPaid, setNewPaid] = useState<number | "">("");
  const [newStatus, setNewStatus] = useState<BudgetItem["paymentStatus"]>("dp");
  const [newNotes, setNewNotes] = useState("");

  // Edit Item State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState<BudgetItem["category"]>("Resepsi");
  const [editSubCategory, setEditSubCategory] =
    useState<BudgetSubCategory>("Dekorasi & Venue");
  const [editVendor, setEditVendor] = useState("");
  const [editEstimate, setEditEstimate] = useState<number>(0);
  const [editPaid, setEditPaid] = useState<number>(0);
  const [editStatus, setEditStatus] = useState<BudgetItem["paymentStatus"]>("dp");

  const {
    totalEstimated,
    totalPaid,
    remaining: remainingDue,
    percentPaid: percentagePaid,
  } = budgetSummary(items);
  const categoryTotals = categoryBreakdown(items);
  const statusTotals = budgetStatusBreakdown(items);

  const handleExportCsv = () => {
    downloadFile("budget-wedding.csv", budgetToCsv(items), "text/csv;charset=utf-8");
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newEstimate) return;

    const newItem: BudgetItem = {
      id: createId("b"),
      title: newTitle.trim(),
      category: newCategory,
      subCategory: newSubCategory,
      vendorName: newVendor.trim() || "Belum ditentukan",
      estimatedBudget: Number(newEstimate),
      actualPaid: Number(newPaid || 0),
      paymentStatus:
        Number(newPaid || 0) >= Number(newEstimate) ? "lunas" : newStatus,
      notes: newNotes.trim() || undefined,
    };

    setBudgetItems((prev) => [newItem, ...prev]);
    setNewTitle("");
    setNewVendor("");
    setNewEstimate("");
    setNewPaid("");
    setNewNotes("");
    setShowAddForm(false);
  };

  const handleStartEdit = (item: BudgetItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditSubCategory(item.subCategory ?? "Lain-lain");
    setEditVendor(item.vendorName);
    setEditEstimate(item.estimatedBudget);
    setEditPaid(item.actualPaid);
    setEditStatus(item.paymentStatus);
  };

  const handleSaveEdit = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    setBudgetItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title: editTitle.trim() || item.title,
              category: editCategory,
              subCategory: editSubCategory,
              vendorName: editVendor.trim() || item.vendorName,
              estimatedBudget: Number(editEstimate),
              actualPaid: Number(editPaid),
              paymentStatus:
                Number(editPaid) >= Number(editEstimate) ? "lunas" : editStatus,
            }
          : item,
      ),
    );
    setEditingId(null);
  };

  const handleDeleteItem = (id: string) => {
    if (confirm("Hapus pos anggaran ini?")) {
      setBudgetItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const sortedAndFilteredItems = [...items]
    .filter((item) => {
      const matchMain =
        filterCategory === "all" || item.category === filterCategory;
      const matchSub =
        filterSubCategory === "all" ||
        (item.subCategory ?? "Lain-lain") === filterSubCategory;
      return matchMain && matchSub;
    })
    .sort((a, b) => {
      const valA =
        sortField === "subCategory" ? (a.subCategory ?? "Lain-lain") : a[sortField];
      const valB =
        sortField === "subCategory" ? (b.subCategory ?? "Lain-lain") : b[sortField];
      if (typeof valA === "string") {
        const res = valA.localeCompare(valB as string);
        return sortOrder === "asc" ? res : -res;
      }
      return sortOrder === "asc"
        ? (valA as number) - (valB as number)
        : (valB as number) - (valA as number);
    });

  const renderSortIcon = (field: SortField) => {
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
        eyebrow="Manajemen Keuangan"
        title="Budget Tracker"
        subtitle="Kelola alokasi 5 kategori utama (Lamaran, Pre-Wedding, Midodareni, Gereja, Resepsi) beserta sub-kategorinya."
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
              <span className="hidden sm:inline">Tambah Pos</span>
            </button>
          </>
        }
      />

      {/* MOBILE: Single Compact Financial Summary Card */}
      <div className="sm:hidden editorial-card overflow-hidden">
        <div className="p-3.5 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Total Estimasi • {items.length} pos
              </p>
              <p className="num font-serif text-[22px] font-semibold text-[var(--ink-primary)] leading-tight mt-0.5">
                {formatRupiah(totalEstimated)}
              </p>
            </div>
            <span className="num text-xs font-semibold text-[var(--sage-ink)]">
              {percentagePaid}% lunas
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--sage)]"
              style={{ width: `${percentagePaid}%` }}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] bg-[var(--bg-surface-warm)]/60">
          <div className="px-3.5 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              Terbayar
            </p>
            <p className="num text-[13px] font-semibold text-[var(--sage-ink)] mt-0.5">
              {formatCompactRupiah(totalPaid)}
            </p>
          </div>
          <div className="px-3.5 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
              Sisa Tagihan
            </p>
            <p className="num text-[13px] font-semibold text-[var(--bronze)] mt-0.5">
              {formatCompactRupiah(remainingDue)}
            </p>
          </div>
        </div>
      </div>

      {/* TABLET & DESKTOP: Financial KPI Summary Row */}
      <div className="hidden sm:grid sm:grid-cols-3 gap-3">
        <div className="editorial-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Total Estimasi
            </span>
            <Wallet className="w-4 h-4 text-[var(--bronze)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-2xl font-semibold text-[var(--ink-primary)] mt-1.5">
            {formatRupiah(totalEstimated)}
          </p>
          <p className="num text-[11.5px] text-[var(--ink-muted)] mt-1">
            {items.length} pos alokasi anggaran
          </p>
        </div>

        <div className="editorial-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Telah Terbayar
            </span>
            <TrendingUp className="w-4 h-4 text-[var(--sage-ink)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-2xl font-semibold text-[var(--sage-ink)] mt-1.5">
            {formatRupiah(totalPaid)}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--sage)]"
                style={{ width: `${percentagePaid}%` }}
              />
            </div>
            <span className="num text-[11px] font-semibold text-[var(--sage-ink)]">
              {percentagePaid}%
            </span>
          </div>
        </div>

        <div className="editorial-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Sisa Tagihan
            </span>
            <AlertCircle className="w-4 h-4 text-[var(--rose-taupe-ink)]" aria-hidden="true" />
          </div>
          <p className="num font-serif text-2xl font-semibold text-[var(--bronze)] mt-1.5">
            {formatRupiah(remainingDue)}
          </p>
          <p className="text-[11.5px] text-[var(--ink-muted)] mt-1">
            Target pelunasan H-7 sebelum acara
          </p>
        </div>
      </div>

      {/* MOBILE: Horizontal 5 Main Categories Filter Strip */}
      <div
        className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-0.5"
        role="tablist"
        aria-label="Filter kategori utama anggaran"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filterCategory === "all"}
          onClick={() => setFilterCategory("all")}
          className={cn(
            "min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer",
            filterCategory === "all"
              ? "bg-[var(--espresso)] text-[var(--bg-canvas)] border-[var(--espresso)]"
              : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-subtle)]",
          )}
        >
          Semua ({items.length})
        </button>
        {BUDGET_CATEGORIES.map((mainCat) => {
          const catCount = items.filter((i) => i.category === mainCat).length;
          const isSelected = filterCategory === mainCat;
          return (
            <button
              key={mainCat}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setFilterCategory(isSelected ? "all" : mainCat)}
              className={cn(
                "min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer",
                isSelected
                  ? "bg-[var(--espresso)] text-[var(--bg-canvas)] border-[var(--espresso)]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-subtle)]",
              )}
            >
              {mainCat}
              {catCount > 0 ? ` (${catCount})` : ""}
            </button>
          );
        })}
      </div>

      {/* TABLET & DESKTOP: 5 Main Categories Overview Strip */}
      <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {BUDGET_CATEGORIES.map((mainCat) => {
          const catItems = items.filter((i) => i.category === mainCat);
          const catEst = catItems.reduce((s, i) => s + i.estimatedBudget, 0);
          const isSelected = filterCategory === mainCat;
          return (
            <button
              key={mainCat}
              type="button"
              onClick={() =>
                setFilterCategory(isSelected ? "all" : mainCat)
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
                  "text-[11px] font-semibold uppercase tracking-wider truncate",
                  isSelected ? "text-[var(--champagne)]" : "text-[var(--bronze)]",
                )}
              >
                {mainCat}
              </p>
              <p className="num font-serif text-lg font-semibold mt-0.5 truncate">
                {formatCompactRupiah(catEst)}
              </p>
              <p
                className={cn(
                  "num text-[10.5px]",
                  isSelected
                    ? "text-[var(--bg-canvas)]/75"
                    : "text-[var(--ink-muted)]",
                )}
              >
                {catItems.length} pos
              </p>
            </button>
          );
        })}
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddItem}
          className="editorial-card p-4 sm:p-5 bg-[var(--bg-surface-warm)] space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
              Tambah Pos Anggaran Baru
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Nama pengeluaran (contoh: Kebaya & MUA)"
              className="field-input sm:col-span-2"
              required
              autoFocus
            />
            <select
              value={newCategory}
              onChange={(e) =>
                setNewCategory(e.target.value as BudgetItem["category"])
              }
              aria-label="Kategori utama"
              className="field-input"
            >
              {BUDGET_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  Acara: {category}
                </option>
              ))}
            </select>
            <select
              value={newSubCategory}
              onChange={(e) =>
                setNewSubCategory(e.target.value as BudgetSubCategory)
              }
              aria-label="Sub-kategori"
              className="field-input"
            >
              {BUDGET_SUBCATEGORIES.map((sub) => (
                <option key={sub} value={sub}>
                  Sub: {sub}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={newVendor}
              onChange={(e) => setNewVendor(e.target.value)}
              placeholder="Vendor / PIC"
              className="field-input"
            />
            <input
              type="number"
              value={newEstimate}
              onChange={(e) =>
                setNewEstimate(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="Estimasi total (Rp)"
              className="field-input num"
              required
            />
            <input
              type="number"
              value={newPaid}
              onChange={(e) =>
                setNewPaid(e.target.value ? Number(e.target.value) : "")
              }
              placeholder="Telah dibayar (Rp)"
              className="field-input num"
            />
            <select
              value={newStatus}
              onChange={(e) =>
                setNewStatus(e.target.value as BudgetItem["paymentStatus"])
              }
              aria-label="Status pembayaran"
              className="field-input"
            >
              <option value="dp">Status: DP / Uang Muka</option>
              <option value="lunas">Status: Lunas</option>
              <option value="belum_bayar">Status: Belum Bayar</option>
            </select>
          </div>
          <input
            type="text"
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
            placeholder="Catatan tambahan (opsional)"
            className="field-input"
          />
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
              Simpan Pos Anggaran
            </button>
          </div>
        </form>
      )}

      {/* Analytics Row: Main Category Breakdown + Payment Status (tablet/desktop) */}
      {items.length > 0 && (
        <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
          <div className="editorial-card p-4 sm:p-5 lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
                Realisasi per Kategori Utama
              </h2>
              <span className="num text-[11px] font-semibold text-[var(--ink-muted)]">
                {categoryTotals.length} kategori aktif
              </span>
            </div>
            <div className="space-y-2.5">
              {categoryTotals.map((category) => {
                const percent =
                  category.estimated > 0
                    ? Math.round((category.paid / category.estimated) * 100)
                    : 0;
                return (
                  <div key={category.category} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[var(--ink-primary)] truncate">
                        {category.category}
                      </span>
                      <span className="num text-[var(--ink-secondary)] shrink-0">
                        {formatCompactRupiah(category.paid)} / {formatRupiah(category.estimated)}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--bronze)] rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="editorial-card p-4 sm:p-5 lg:col-span-5 space-y-2.5">
            <h2 className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
              Status Pembayaran
            </h2>
            {statusTotals.map((status) => {
              const meta = statusMeta[status.status];
              return (
                <div
                  key={status.status}
                  className="p-3 rounded-xl bg-[var(--bg-surface-warm)] border border-[var(--border-subtle)] flex items-center justify-between gap-3"
                >
                  <div>
                    <StatusBadge tone={meta.tone} dot>
                      {meta.label}
                    </StatusBadge>
                    <p className="num text-[11px] text-[var(--ink-muted)] mt-1">
                      {status.count} pos anggaran
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="num text-xs font-semibold text-[var(--ink-primary)]">
                      {formatRupiah(status.estimated)}
                    </p>
                    <p className="num text-[11px] text-[var(--ink-muted)]">
                      Terbayar {formatCompactRupiah(status.paid)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Budget Ledger */}
      <div className="editorial-card p-3.5 sm:p-5 space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-[var(--border-subtle)]">
          <h2 className="font-serif text-[17px] sm:text-lg font-semibold text-[var(--ink-primary)] truncate">
            Rincian Pos <span className="num">({sortedAndFilteredItems.length})</span>
          </h2>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              aria-label="Filter kategori utama"
              className="hidden md:block field-input w-auto"
            >
              <option value="all">Semua Kategori Utama</option>
              {BUDGET_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={filterSubCategory}
              onChange={(e) => setFilterSubCategory(e.target.value)}
              aria-label="Filter sub-kategori"
              className="field-input w-auto max-w-[165px] sm:max-w-none min-h-[34px] sm:min-h-[38px] text-xs"
            >
              <option value="all">Semua Sub</option>
              {BUDGET_SUBCATEGORIES.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        </div>

        {sortedAndFilteredItems.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title={
              items.length === 0
                ? "Belum ada pos anggaran"
                : "Tidak ada pos di filter ini"
            }
            description={
              items.length === 0
                ? "Tambahkan pos biaya berdasarkan 5 kategori utama (Lamaran, Pre-Wedding, Midodareni, Gereja, Resepsi) dan sub-kategorinya."
                : "Ubah filter kategori utama atau sub-kategori untuk melihat pos anggaran lainnya."
            }
            actionLabel="Tambah Pos Pertama"
            onAction={() => setShowAddForm(true)}
          />
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-default)] text-[var(--ink-muted)] text-[10.5px] uppercase font-semibold tracking-wider select-none">
                    <th
                      onClick={() => handleSort("title")}
                      className="py-2.5 px-3 cursor-pointer hover:text-[var(--ink-primary)] group"
                    >
                      <span className="inline-flex items-center">
                        Pos Pengeluaran {renderSortIcon("title")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("category")}
                      className="py-2.5 px-3 cursor-pointer hover:text-[var(--ink-primary)] group"
                    >
                      <span className="inline-flex items-center">
                        Kategori Utama {renderSortIcon("category")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("subCategory")}
                      className="py-2.5 px-3 cursor-pointer hover:text-[var(--ink-primary)] group"
                    >
                      <span className="inline-flex items-center">
                        Sub-Kategori {renderSortIcon("subCategory")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("vendorName")}
                      className="py-2.5 px-3 cursor-pointer hover:text-[var(--ink-primary)] group"
                    >
                      <span className="inline-flex items-center">
                        Vendor / PIC {renderSortIcon("vendorName")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("estimatedBudget")}
                      className="py-2.5 px-3 text-right cursor-pointer hover:text-[var(--ink-primary)] group"
                    >
                      <span className="inline-flex items-center justify-end">
                        Estimasi {renderSortIcon("estimatedBudget")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("actualPaid")}
                      className="py-2.5 px-3 text-right cursor-pointer hover:text-[var(--ink-primary)] group"
                    >
                      <span className="inline-flex items-center justify-end">
                        Terbayar {renderSortIcon("actualPaid")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("paymentStatus")}
                      className="py-2.5 px-3 text-center cursor-pointer hover:text-[var(--ink-primary)] group"
                    >
                      <span className="inline-flex items-center justify-center">
                        Status {renderSortIcon("paymentStatus")}
                      </span>
                    </th>
                    <th className="py-2.5 px-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {sortedAndFilteredItems.map((item) => {
                    const isEditing = editingId === item.id;
                    if (isEditing) {
                      return (
                        <tr key={item.id} className="bg-[var(--bg-surface-warm)]">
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
                              value={editCategory}
                              onChange={(e) =>
                                setEditCategory(e.target.value as BudgetItem["category"])
                              }
                              aria-label="Edit kategori utama"
                              className="field-input min-h-[34px] py-1"
                            >
                              {BUDGET_CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              value={editSubCategory}
                              onChange={(e) =>
                                setEditSubCategory(e.target.value as BudgetSubCategory)
                              }
                              aria-label="Edit sub-kategori"
                              className="field-input min-h-[34px] py-1"
                            >
                              {BUDGET_SUBCATEGORIES.map((sub) => (
                                <option key={sub} value={sub}>
                                  {sub}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="text"
                              value={editVendor}
                              onChange={(e) => setEditVendor(e.target.value)}
                              aria-label="Edit vendor atau PIC"
                              className="field-input min-h-[34px] py-1"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              value={editEstimate}
                              onChange={(e) => setEditEstimate(Number(e.target.value))}
                              className="field-input min-h-[34px] py-1 text-right num w-28 ml-auto"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              value={editPaid}
                              onChange={(e) => setEditPaid(Number(e.target.value))}
                              className="field-input min-h-[34px] py-1 text-right num w-28 ml-auto"
                            />
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <select
                              value={editStatus}
                              onChange={(e) =>
                                setEditStatus(e.target.value as BudgetItem["paymentStatus"])
                              }
                              className="field-input min-h-[34px] py-1"
                            >
                              <option value="lunas">Lunas</option>
                              <option value="dp">DP</option>
                              <option value="belum_bayar">Belum Bayar</option>
                            </select>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => handleSaveEdit(item.id, e)}
                                className="w-8 h-8 rounded-lg bg-[var(--sage-ink)] text-white flex items-center justify-center cursor-pointer"
                                aria-label="Simpan perubahan"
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

                    const meta = statusMeta[item.paymentStatus];
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[var(--bg-surface-warm)] transition-colors"
                      >
                        <td className="py-3 px-3">
                          <p className="font-semibold text-[var(--ink-primary)]">
                            {item.title}
                          </p>
                          {item.notes && item.notes !== "-" && (
                            <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                              {item.notes}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge tone="accent">{item.category}</StatusBadge>
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge>{item.subCategory ?? "Lain-lain"}</StatusBadge>
                        </td>
                        <td className="py-3 px-3 text-[var(--ink-secondary)]">
                          {item.vendorName}
                        </td>
                        <td className="py-3 px-3 text-right num font-semibold text-[var(--ink-primary)] whitespace-nowrap">
                          {formatRupiah(item.estimatedBudget)}
                        </td>
                        <td className="py-3 px-3 text-right num font-semibold text-[var(--sage-ink)] whitespace-nowrap">
                          {formatRupiah(item.actualPaid)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <StatusBadge tone={meta.tone} dot>
                            {meta.shortLabel}
                          </StatusBadge>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(item)}
                              className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-center cursor-pointer"
                              aria-label={`Edit ${item.title}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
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

            {/* Mobile Compact Hairline Ledger List */}
            <div className="md:hidden divide-y divide-[var(--border-subtle)]">
              {sortedAndFilteredItems.map((item) => {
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
                        aria-label="Judul pos anggaran"
                        className="field-input"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={editCategory}
                          onChange={(e) =>
                            setEditCategory(e.target.value as BudgetItem["category"])
                          }
                          aria-label="Kategori utama"
                          className="field-input"
                        >
                          {BUDGET_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <select
                          value={editSubCategory}
                          onChange={(e) =>
                            setEditSubCategory(e.target.value as BudgetSubCategory)
                          }
                          aria-label="Sub-kategori"
                          className="field-input"
                        >
                          {BUDGET_SUBCATEGORIES.map((sub) => (
                            <option key={sub} value={sub}>
                              {sub}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        value={editVendor}
                        onChange={(e) => setEditVendor(e.target.value)}
                        placeholder="Vendor / PIC"
                        aria-label="Vendor atau PIC"
                        className="field-input"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          value={editEstimate}
                          onChange={(e) => setEditEstimate(Number(e.target.value))}
                          aria-label="Target estimasi"
                          className="field-input num"
                        />
                        <input
                          type="number"
                          value={editPaid}
                          onChange={(e) => setEditPaid(Number(e.target.value))}
                          aria-label="Telah terbayar"
                          className="field-input num"
                        />
                      </div>
                      <select
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(e.target.value as BudgetItem["paymentStatus"])
                        }
                        aria-label="Status pembayaran"
                        className="field-input"
                      >
                        <option value="lunas">Lunas</option>
                        <option value="dp">DP</option>
                        <option value="belum_bayar">Belum Bayar</option>
                      </select>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-[36px] px-3 rounded-lg bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-semibold"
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

                const meta = statusMeta[item.paymentStatus];
                return (
                  <div
                    key={item.id}
                    className="py-2.5 first:pt-0 last:pb-0 space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] font-semibold text-[var(--ink-primary)] leading-snug min-w-0 truncate">
                        {item.title}
                      </p>
                      <p className="num text-[13px] font-semibold text-[var(--ink-primary)] whitespace-nowrap shrink-0">
                        {formatCompactRupiah(item.estimatedBudget)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] text-[var(--ink-muted)]">
                        <span className="font-medium text-[var(--bronze)]">{item.category}</span>
                        <span>•</span>
                        <span className="truncate">{item.subCategory ?? "Lain-lain"}</span>
                        <span>•</span>
                        <span className="num text-[var(--sage-ink)]">
                          Bayar {formatCompactRupiah(item.actualPaid)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <StatusBadge tone={meta.tone} dot className="px-2 py-0 text-[10px]">
                          {meta.shortLabel}
                        </StatusBadge>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="w-8 h-8 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] flex items-center justify-center cursor-pointer"
                          aria-label={`Edit ${item.title}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="w-8 h-8 rounded-lg text-[var(--status-danger-ink)] hover:bg-[var(--status-danger-bg)] flex items-center justify-center cursor-pointer"
                          aria-label={`Hapus ${item.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
