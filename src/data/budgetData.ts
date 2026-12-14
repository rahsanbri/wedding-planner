export const BUDGET_CATEGORIES = [
  "Lamaran",
  "Pre-Wedding",
  "Midodareni",
  "Gereja",
  "Resepsi",
] as const;

export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number];

export const BUDGET_SUBCATEGORIES = [
  "Dekorasi & Venue",
  "Katering & FnB",
  "Busana & MUA",
  "Dokumentasi",
  "Acara Utama",
  "Hiburan & Musik",
  "Undangan & Souvenir",
  "Seserahan & Cincin",
  "Lain-lain",
] as const;

export type BudgetSubCategory = (typeof BUDGET_SUBCATEGORIES)[number];

export interface BudgetItem {
  id: string;
  category: BudgetCategory;
  subCategory?: BudgetSubCategory;
  title: string;
  vendorName: string;
  estimatedBudget: number;
  actualPaid: number;
  paymentStatus: "lunas" | "dp" | "belum_bayar";
  notes?: string;
}

const MAIN_CATEGORY_SET = new Set<string>(BUDGET_CATEGORIES);
const SUB_CATEGORY_SET = new Set<string>(BUDGET_SUBCATEGORIES);

export function normalizeBudgetItem(
  item: Omit<Partial<BudgetItem>, "category" | "subCategory"> & {
    category?: string;
    subCategory?: string;
  },
): BudgetItem {
  const rawCategory = String(item.category || "");
  const rawSubCategory = item.subCategory ? String(item.subCategory) : "";

  let category: BudgetCategory = "Resepsi";
  let subCategory: BudgetSubCategory = "Lain-lain";

  if (MAIN_CATEGORY_SET.has(rawCategory)) {
    category = rawCategory as BudgetCategory;
    if (SUB_CATEGORY_SET.has(rawSubCategory)) {
      subCategory = rawSubCategory as BudgetSubCategory;
    } else if (category === "Pre-Wedding") {
      subCategory = "Dokumentasi";
    } else if (category === "Lamaran" || category === "Midodareni" || category === "Gereja") {
      subCategory = "Acara Utama";
    }
  } else {
    // Legacy migration: old category held sub-category names like "Busana & MUA", "Katering & FnB", etc.
    category = "Resepsi";
    subCategory = SUB_CATEGORY_SET.has(rawCategory)
      ? (rawCategory as BudgetSubCategory)
      : SUB_CATEGORY_SET.has(rawSubCategory)
        ? (rawSubCategory as BudgetSubCategory)
        : "Lain-lain";
  }

  return {
    id: String(item.id || ""),
    category,
    subCategory,
    title: String(item.title || ""),
    vendorName: String(item.vendorName || ""),
    estimatedBudget: Number(item.estimatedBudget || 0),
    actualPaid: Number(item.actualPaid || 0),
    paymentStatus:
      item.paymentStatus === "lunas" ||
      item.paymentStatus === "dp" ||
      item.paymentStatus === "belum_bayar"
        ? item.paymentStatus
        : "belum_bayar",
    notes: item.notes,
  };
}

export const initialBudgetItems: BudgetItem[] = [
  {
    id: "b1",
    category: "Gereja",
    subCategory: "Acara Utama",
    title: "Administrasi Kanonik & Persembahan Gereja",
    vendorName: "Sekretariat Paroki Katedral",
    estimatedBudget: 15000000,
    actualPaid: 15000000,
    paymentStatus: "lunas",
    notes: "Termasuk paduan suara & organis liturgi",
  },
  {
    id: "b2",
    category: "Midodareni",
    subCategory: "Acara Utama",
    title: "MC Adat & Pranata Cara Midodareni",
    vendorName: "Sanggar Suryo Budoyo",
    estimatedBudget: 8000000,
    actualPaid: 8000000,
    paymentStatus: "lunas",
    notes: "Termasuk pemain gamelan live 1 set",
  },
  {
    id: "b3",
    category: "Resepsi",
    subCategory: "Acara Utama",
    title: "Wedding Organizer (12 Crew All-Day)",
    vendorName: "Kencana Wedding Organizer",
    estimatedBudget: 35000000,
    actualPaid: 20000000,
    paymentStatus: "dp",
    notes: "Pelunasan sisa Rp 15 Jt saat H-3",
  },
  {
    id: "b4",
    category: "Resepsi",
    subCategory: "Dekorasi & Venue",
    title: "Sewa Grand Ballroom Hotel Mulia",
    vendorName: "Hotel Mulia Senayan",
    estimatedBudget: 90000000,
    actualPaid: 90000000,
    paymentStatus: "lunas",
    notes: "Termasuk pemakaian 5 jam & 2 bridal suites",
  },
  {
    id: "b5",
    category: "Resepsi",
    subCategory: "Dekorasi & Venue",
    title: "Dekorasi Pelaminan & Lighting Ambience",
    vendorName: "Lotus Floral & Décor",
    estimatedBudget: 55000000,
    actualPaid: 30000000,
    paymentStatus: "dp",
    notes: "Fresh flower import warna Ivory & Champagne",
  },
  {
    id: "b6",
    category: "Pre-Wedding",
    subCategory: "Dokumentasi",
    title: "Paket Pre-Wedding Bromo & Studio",
    vendorName: "Lensa Cerita Photography",
    estimatedBudget: 22000000,
    actualPaid: 22000000,
    paymentStatus: "lunas",
    notes: "30 foto cetak + 2 canvas 60x90cm",
  },
  {
    id: "b7",
    category: "Resepsi",
    subCategory: "Dokumentasi",
    title: "Dokumentasi Hari H (Foto, Video & Drone)",
    vendorName: "CinemaVows Production",
    estimatedBudget: 28000000,
    actualPaid: 15000000,
    paymentStatus: "dp",
    notes: "Same day edit video 3-5 menit",
  },
  {
    id: "b8",
    category: "Resepsi",
    subCategory: "Katering & FnB",
    title: "Buffet Utama 800 Pax + 8 Stall Pilihan",
    vendorName: "Mulia Culinary Catering",
    estimatedBudget: 65000000,
    actualPaid: 50000000,
    paymentStatus: "dp",
    notes: "Final menu lock saat test food",
  },
  {
    id: "b9",
    category: "Resepsi",
    subCategory: "Busana & MUA",
    title: "Bridal Gown, Tuxedo & MUA Hari-H",
    vendorName: "Atelier Bridal & Jessica MUA",
    estimatedBudget: 32000000,
    actualPaid: 32000000,
    paymentStatus: "lunas",
    notes: "Termasuk makeup 2 ibu & 4 bridesmaid",
  },
];
