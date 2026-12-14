import { supabase, isSupabaseConfigured } from "./supabase";
import { Guest, Vendor } from "../data/supportingData";
import { BudgetItem, normalizeBudgetItem } from "../data/budgetData";
import { MasterChecklistItem } from "../data/checklistAndMoodboardData";
import { TimelineMilestone } from "../data/timelineRoadmapData";
import { WeddingTask, WeddingDocument } from "../data/weddingEvents";
import { EventMeta, WeddingData, WeddingSettings } from "./weddingStorage";
import { RealtimeChannel } from "@supabase/supabase-js";

export interface CloudAppMeta {
  eventTasks: Record<string, WeddingTask[]>;
  eventDocuments: Record<string, WeddingDocument[]>;
  eventMetas?: Record<string, EventMeta>;
}

// ==========================================
// MAPPERS: DB (snake_case) <-> APP (camelCase)
// ==========================================

export const mapGuestFromDb = (row: Record<string, unknown>): Guest => ({
  id: String(row.id || ""),
  name: String(row.name || ""),
  category: (row.category as Guest["category"]) || "Sahabat & Teman",
  invitationCount: Number(row.invitation_count || 1),
  tableNumber: String(row.table_number || ""),
  rsvpStatus: (row.rsvp_status as Guest["rsvpStatus"]) || "menunggu",
  attendanceEvent: (row.attendance_event as Guest["attendanceEvent"]) || "Semua Acara",
  phone: row.phone ? String(row.phone) : undefined,
  notes: row.notes ? String(row.notes) : undefined,
});

export const mapGuestToDb = (guest: Guest) => ({
  id: guest.id,
  name: guest.name,
  category: guest.category,
  invitation_count: guest.invitationCount,
  table_number: guest.tableNumber,
  rsvp_status: guest.rsvpStatus,
  attendance_event: guest.attendanceEvent,
  phone: guest.phone || null,
  notes: guest.notes || null,
  updated_at: new Date().toISOString(),
});

const LEGACY_DB_BUDGET_CATEGORIES = new Set([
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

const BUDGET_META_REGEX = /^\[\[cat:([^|\]]+)\|sub:([^\]]+)\]\]\s*/;

export const mapBudgetItemFromDb = (row: Record<string, unknown>): BudgetItem => {
  const rawNotes = row.notes ? String(row.notes) : "";
  const match = rawNotes.match(BUDGET_META_REGEX);

  let category = String(row.category || "");
  let subCategory = row.sub_category ? String(row.sub_category) : undefined;
  let cleanNotes: string | undefined = rawNotes || undefined;

  if (match) {
    category = match[1].trim();
    subCategory = match[2].trim();
    const stripped = rawNotes.slice(match[0].length).trim();
    cleanNotes = stripped.length > 0 ? stripped : undefined;
  }

  return normalizeBudgetItem({
    id: String(row.id || ""),
    category,
    subCategory,
    title: String(row.title || ""),
    vendorName: String(row.vendor_name || ""),
    estimatedBudget: Number(row.estimated_budget || 0),
    actualPaid: Number(row.actual_paid || 0),
    paymentStatus: (row.payment_status as BudgetItem["paymentStatus"]) || "belum_bayar",
    notes: cleanNotes,
  });
};

export const mapBudgetItemToDb = (item: BudgetItem) => {
  const normalized = normalizeBudgetItem(item);
  const sub = normalized.subCategory || "Lain-lain";
  // Keep DB category within live Postgres CHECK constraint while storing exact main + sub in notes prefix
  const dbCategory = LEGACY_DB_BUDGET_CATEGORIES.has(sub)
    ? sub
    : LEGACY_DB_BUDGET_CATEGORIES.has(normalized.category)
      ? normalized.category
      : "Lain-lain";
  const userNotes = normalized.notes?.trim() || "";
  const metaPrefix = `[[cat:${normalized.category}|sub:${sub}]]`;
  const dbNotes = userNotes && userNotes !== "-" ? `${metaPrefix} ${userNotes}` : metaPrefix;

  return {
    id: normalized.id,
    category: dbCategory,
    title: normalized.title,
    vendor_name: normalized.vendorName,
    estimated_budget: normalized.estimatedBudget,
    actual_paid: normalized.actualPaid,
    payment_status: normalized.paymentStatus,
    notes: dbNotes,
    updated_at: new Date().toISOString(),
  };
};

export const mapVendorFromDb = (row: Record<string, unknown>): Vendor => ({
  id: String(row.id || ""),
  name: String(row.name || ""),
  category: (row.category as Vendor["category"]) || "Venue",
  contactPerson: String(row.contact_person || ""),
  phone: String(row.phone || ""),
  email: String(row.email || ""),
  contractStatus: (row.contract_status as Vendor["contractStatus"]) || "draft",
  paymentProgress: Number(row.payment_progress || 0),
  totalContract: Number(row.total_contract || 0),
});

export const mapVendorToDb = (vendor: Vendor) => ({
  id: vendor.id,
  name: vendor.name,
  category: vendor.category,
  contact_person: vendor.contactPerson,
  phone: vendor.phone,
  email: vendor.email,
  contract_status: vendor.contractStatus,
  payment_progress: vendor.paymentProgress,
  total_contract: vendor.totalContract,
  updated_at: new Date().toISOString(),
});

export const mapChecklistItemFromDb = (row: Record<string, unknown>): MasterChecklistItem => ({
  id: String(row.id || ""),
  title: String(row.title || ""),
  phase: (row.phase as MasterChecklistItem["phase"]) || "H-180 s/d H-120",
  pillar: (row.pillar as MasterChecklistItem["pillar"]) || "Umum / Finansial",
  pic: String(row.pic || ""),
  completed: Boolean(row.completed),
  priority: (row.priority as MasterChecklistItem["priority"]) || "medium",
  dueDate: String(row.due_date || ""),
});

export const mapChecklistItemToDb = (item: MasterChecklistItem) => ({
  id: item.id,
  title: item.title,
  phase: item.phase,
  pillar: item.pillar,
  pic: item.pic,
  completed: item.completed,
  priority: item.priority,
  due_date: item.dueDate,
  updated_at: new Date().toISOString(),
});

export const mapTimelineFromDb = (row: Record<string, unknown>): TimelineMilestone => ({
  id: String(row.id || ""),
  phaseId: (row.phase_id as TimelineMilestone["phaseId"]) || "h-6m",
  phaseName: String(row.phase_name || ""),
  timeframe: String(row.timeframe || ""),
  title: String(row.title || ""),
  pillar: (row.pillar as TimelineMilestone["pillar"]) || "Master",
  dateFormatted: String(row.date_formatted || ""),
  description: String(row.description || ""),
  location: String(row.location || ""),
  pic: String(row.pic || ""),
  status: (row.status as TimelineMilestone["status"]) || "upcoming",
  keyActions: Array.isArray(row.key_actions) ? (row.key_actions as string[]) : [],
});

export const mapTimelineToDb = (item: TimelineMilestone) => ({
  id: item.id,
  phase_id: item.phaseId,
  phase_name: item.phaseName,
  timeframe: item.timeframe,
  title: item.title,
  pillar: item.pillar,
  date_formatted: item.dateFormatted,
  description: item.description,
  location: item.location,
  pic: item.pic,
  status: item.status,
  key_actions: item.keyActions,
  updated_at: new Date().toISOString(),
});

export const mapSettingsFromDb = (row: Record<string, unknown>): WeddingSettings => ({
  targetDate: String(row.target_date || "2027-05-16T00:00:00+07:00"),
  targetDateLabel: String(row.target_date_label || "16 Mei 2027"),
  guestTarget: Number(row.guest_target || 450),
});

export const mapSettingsToDb = (settings: WeddingSettings) => ({
  id: "primary",
  target_date: settings.targetDate,
  target_date_label: settings.targetDateLabel,
  guest_target: settings.guestTarget,
  updated_at: new Date().toISOString(),
});

export const mapAppMetaFromDb = (row: Record<string, unknown>): CloudAppMeta | null => {
  try {
    const raw = row.target_date_label;
    if (typeof raw !== "string" || !raw.trim().startsWith("{")) return null;
    const parsed = JSON.parse(raw) as Partial<CloudAppMeta>;
    return {
      eventTasks: parsed.eventTasks || { gereja: [], prewedding: [], midodareni: [], resepsi: [] },
      eventDocuments: parsed.eventDocuments || { gereja: [], prewedding: [], midodareni: [], resepsi: [] },
      eventMetas: parsed.eventMetas,
    };
  } catch {
    return null;
  }
};

export const mapAppMetaToDb = (meta: CloudAppMeta) => ({
  id: "app_meta",
  target_date: "app_meta",
  target_date_label: JSON.stringify(meta),
  guest_target: 0,
  updated_at: new Date().toISOString(),
});

// ==========================================
// SUPABASE API CRUD SERVICES
// ==========================================

export async function fetchFullCloudWeddingData() {
  if (!supabase || !isSupabaseConfigured()) return null;

  const [guestsRes, budgetRes, vendorsRes, checklistRes, timelineRes, settingsRes, appMetaRes] =
    await Promise.all([
      supabase.from("guests").select("*").order("name"),
      supabase.from("budget_items").select("*").order("category"),
      supabase.from("vendors").select("*").order("name"),
      supabase.from("checklist_items").select("*").order("id"),
      supabase.from("timeline_milestones").select("*").order("id"),
      supabase.from("wedding_settings").select("*").eq("id", "primary").maybeSingle(),
      supabase.from("wedding_settings").select("*").eq("id", "app_meta").maybeSingle(),
    ]);

  const errors = [
    guestsRes.error,
    budgetRes.error,
    vendorsRes.error,
    checklistRes.error,
    timelineRes.error,
    settingsRes.error,
    appMetaRes.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    const firstMessage = errors[0]?.message || "Gagal terhubung ke database Supabase";
    throw new Error(firstMessage);
  }

  return {
    guests: guestsRes.data ? (guestsRes.data as Record<string, unknown>[]).map(mapGuestFromDb) : null,
    budget: budgetRes.data ? (budgetRes.data as Record<string, unknown>[]).map(mapBudgetItemFromDb) : null,
    vendors: vendorsRes.data ? (vendorsRes.data as Record<string, unknown>[]).map(mapVendorFromDb) : null,
    checklist: checklistRes.data ? (checklistRes.data as Record<string, unknown>[]).map(mapChecklistItemFromDb) : null,
    timeline: timelineRes.data ? (timelineRes.data as Record<string, unknown>[]).map(mapTimelineFromDb) : null,
    settings: settingsRes.data ? mapSettingsFromDb(settingsRes.data as Record<string, unknown>) : null,
    appMeta: appMetaRes.data ? mapAppMetaFromDb(appMetaRes.data as Record<string, unknown>) : null,
  };
}

export async function cloudSaveGuest(guest: Guest): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("guests").upsert(mapGuestToDb(guest));
  if (error) {
    console.error("Failed to save guest to Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudDeleteGuest(id: string): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("guests").delete().eq("id", id);
  if (error) {
    console.error("Failed to delete guest from Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudSaveBudgetItem(item: BudgetItem): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("budget_items").upsert(mapBudgetItemToDb(item));
  if (error) {
    console.error("Failed to save budget item to Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudDeleteBudgetItem(id: string): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("budget_items").delete().eq("id", id);
  if (error) {
    console.error("Failed to delete budget item from Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudSaveVendor(vendor: Vendor): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("vendors").upsert(mapVendorToDb(vendor));
  if (error) {
    console.error("Failed to save vendor to Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudDeleteVendor(id: string): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("vendors").delete().eq("id", id);
  if (error) {
    console.error("Failed to delete vendor from Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudSaveChecklistItem(item: MasterChecklistItem): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("checklist_items").upsert(mapChecklistItemToDb(item));
  if (error) {
    console.error("Failed to save checklist item to Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudDeleteChecklistItem(id: string): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("checklist_items").delete().eq("id", id);
  if (error) {
    console.error("Failed to delete checklist item from Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudSaveTimelineItem(item: TimelineMilestone): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("timeline_milestones").upsert(mapTimelineToDb(item));
  if (error) {
    console.error("Failed to save timeline item to Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudDeleteTimelineItem(id: string): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("timeline_milestones").delete().eq("id", id);
  if (error) {
    console.error("Failed to delete timeline item from Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudSaveSettings(settings: WeddingSettings): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("wedding_settings").upsert(mapSettingsToDb(settings));
  if (error) {
    console.error("Failed to save settings to Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudSaveAppMeta(meta: CloudAppMeta): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;
  const { error } = await supabase.from("wedding_settings").upsert(mapAppMetaToDb(meta));
  if (error) {
    console.error("Failed to save app_meta to Supabase:", error);
    return false;
  }
  return true;
}

export async function cloudClearAllData(): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;

  const emptyAppMeta: CloudAppMeta = {
    eventTasks: { gereja: [], prewedding: [], midodareni: [], resepsi: [] },
    eventDocuments: { gereja: [], prewedding: [], midodareni: [], resepsi: [] },
  };

  try {
    const results = await Promise.all([
      supabase.from("guests").delete().neq("id", "___never___"),
      supabase.from("budget_items").delete().neq("id", "___never___"),
      supabase.from("vendors").delete().neq("id", "___never___"),
      supabase.from("checklist_items").delete().neq("id", "___never___"),
      supabase.from("timeline_milestones").delete().neq("id", "___never___"),
      supabase.from("wedding_settings").upsert(mapAppMetaToDb(emptyAppMeta)),
    ]);
    return results.every((res) => !res.error);
  } catch (error) {
    console.error("Failed to clear cloud data:", error);
    return false;
  }
}

export async function cloudSyncAllData(weddingData: WeddingData): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;

  try {
    const ops = [
      supabase.from("wedding_settings").upsert(mapSettingsToDb(weddingData.settings)),
      supabase.from("wedding_settings").upsert(
        mapAppMetaToDb({
          eventTasks: weddingData.eventTasks,
          eventDocuments: weddingData.eventDocuments,
          eventMetas: weddingData.eventMetas,
        })
      ),
    ];

    if (weddingData.guests.length > 0) {
      ops.push(supabase.from("guests").upsert(weddingData.guests.map(mapGuestToDb)));
    }
    if (weddingData.budgetItems.length > 0) {
      ops.push(supabase.from("budget_items").upsert(weddingData.budgetItems.map(mapBudgetItemToDb)));
    }
    if (weddingData.vendors.length > 0) {
      ops.push(supabase.from("vendors").upsert(weddingData.vendors.map(mapVendorToDb)));
    }
    if (weddingData.checklist.length > 0) {
      ops.push(supabase.from("checklist_items").upsert(weddingData.checklist.map(mapChecklistItemToDb)));
    }
    if (weddingData.timeline.length > 0) {
      ops.push(supabase.from("timeline_milestones").upsert(weddingData.timeline.map(mapTimelineToDb)));
    }

    const results = await Promise.all(ops);
    const failed = results.find((res) => res.error);
    if (failed?.error) {
      console.error("Failed to sync all data to Supabase:", failed.error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Failed to sync all data to Supabase:", error);
    return false;
  }
}

export async function cloudSeedDemoData(demoData: WeddingData): Promise<boolean> {
  if (!supabase || !isSupabaseConfigured()) return false;

  try {
    const cleared = await cloudClearAllData();
    if (!cleared) return false;
    return await cloudSyncAllData(demoData);
  } catch (error) {
    console.error("Failed to seed demo data to cloud:", error);
    return false;
  }
}

// ==========================================
// SUPABASE REALTIME SUBSCRIPTION
// ==========================================

export function subscribeToWeddingRealtime(
  onTableChange: (
    table: string,
    eventType: string,
    newRow: Record<string, unknown>,
    oldRow: Record<string, unknown>
  ) => void
): RealtimeChannel | null {
  if (!supabase || !isSupabaseConfigured()) return null;

  const channel = supabase
    .channel("wedding-cloud-sync")
    .on(
      "postgres_changes",
      { event: "*", schema: "public" },
      (payload) => {
        onTableChange(
          payload.table,
          payload.eventType,
          (payload.new || {}) as Record<string, unknown>,
          (payload.old || {}) as Record<string, unknown>
        );
      }
    )
    .subscribe();

  return channel;
}
