import { describe, expect, it } from "vitest";
import {
  BUDGET_CATEGORIES,
  BUDGET_SUBCATEGORIES,
  normalizeBudgetItem,
} from "../data/budgetData";
import type { BudgetItem } from "../data/budgetData";
import { mapBudgetItemFromDb, mapBudgetItemToDb } from "./supabaseSync";

const LEGACY_DB_ALLOWED_CATEGORIES = new Set([
  "Lamaran",
  "Pre-Wedding",
  "Midodareni",
  "Acara Utama",
  "Dekorasi & Venue",
  "Dokumentasi",
  "Busana & MUA",
  "Katering & FnB",
  "Lain-lain",
]);

describe("budget main category + sub-category normalization & Supabase round-trip", () => {
  it("preserves all 5 main categories, sub-categories, and user notes while keeping DB category constraint-safe", () => {
    for (const mainCategory of BUDGET_CATEGORIES) {
      for (const subCategory of BUDGET_SUBCATEGORIES) {
        const item: BudgetItem = {
          id: `b-${mainCategory}-${subCategory}`,
          category: mainCategory,
          subCategory,
          title: `Pos ${mainCategory}`,
          vendorName: "Vendor Test",
          estimatedBudget: 5_000_000,
          actualPaid: 1_000_000,
          paymentStatus: "dp",
          notes: "DP tahap 1",
        };

        const dbRow = mapBudgetItemToDb(item);
        expect(LEGACY_DB_ALLOWED_CATEGORIES.has(dbRow.category)).toBe(true);

        const restored = mapBudgetItemFromDb(dbRow);
        expect(restored).toEqual(item);
      }
    }
  });

  it("handles items without notes cleanly on round-trip", () => {
    const item: BudgetItem = {
      id: "b-empty-notes",
      category: "Gereja",
      subCategory: "Busana & MUA",
      title: "Kebaya Pemberkatan",
      vendorName: "Atelier",
      estimatedBudget: 8_000_000,
      actualPaid: 0,
      paymentStatus: "belum_bayar",
    };

    const restored = mapBudgetItemFromDb(mapBudgetItemToDb(item));
    expect(restored.category).toBe("Gereja");
    expect(restored.subCategory).toBe("Busana & MUA");
    expect(restored.notes).toBeUndefined();
  });

  it("normalizes legacy budget items whose old category was a sub-category", () => {
    const legacy = normalizeBudgetItem({
      id: "b-legacy",
      category: "Katering & FnB",
      title: "Buffet 600 Pax",
      vendorName: "Katering A",
      estimatedBudget: 22_500_000,
      actualPaid: 0,
      paymentStatus: "belum_bayar",
    });

    expect(legacy.category).toBe("Resepsi");
    expect(legacy.subCategory).toBe("Katering & FnB");
  });
});
