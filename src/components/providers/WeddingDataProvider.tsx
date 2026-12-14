"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { WeddingTask, WeddingDocument } from "@/data/weddingEvents";
import type { BudgetItem } from "@/data/budgetData";
import type { Guest, Vendor } from "@/data/supportingData";
import type { MasterChecklistItem } from "@/data/checklistAndMoodboardData";
import type { TimelineMilestone } from "@/data/timelineRoadmapData";
import {
  createInitialWeddingData,
  createEmptyWeddingData,
  defaultEventMetas,
  mergeWeddingData,
  WEDDING_STORAGE_KEY,
} from "@/lib/weddingStorage";
import type { EventMeta, WeddingData, WeddingSettings } from "@/lib/weddingStorage";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  fetchFullCloudWeddingData,
  cloudSaveGuest,
  cloudDeleteGuest,
  cloudSaveBudgetItem,
  cloudDeleteBudgetItem,
  cloudSaveVendor,
  cloudDeleteVendor,
  cloudSaveChecklistItem,
  cloudDeleteChecklistItem,
  cloudSaveTimelineItem,
  cloudDeleteTimelineItem,
  cloudSaveSettings,
  cloudSaveAppMeta,
  cloudSyncAllData,
  cloudClearAllData,
  cloudSeedDemoData,
  subscribeToWeddingRealtime,
  mapGuestFromDb,
  mapBudgetItemFromDb,
  mapVendorFromDb,
  mapChecklistItemFromDb,
  mapTimelineFromDb,
  mapSettingsFromDb,
  mapAppMetaFromDb,
} from "@/lib/supabaseSync";

type Updater<T> = T | ((previous: T) => T);

export type CloudSyncStatus = "idle" | "syncing" | "synced" | "error";

const PENDING_SYNC_KEY = "wedding-planner-pending-sync-v1";

interface WeddingDataContextValue {
  data: WeddingData;
  isHydrated: boolean;
  isCloudConnected: boolean;
  cloudSyncStatus: CloudSyncStatus;
  cloudError: string | null;
  hasPendingLocalChanges: boolean;
  setEventTasks: (eventId: string, updater: Updater<WeddingTask[]>) => void;
  setEventDocuments: (eventId: string, updater: Updater<WeddingDocument[]>) => void;
  updateEventMeta: (eventId: string, meta: Partial<EventMeta>) => void;
  setBudgetItems: (updater: Updater<BudgetItem[]>) => void;
  setGuests: (updater: Updater<Guest[]>) => void;
  setVendors: (updater: Updater<Vendor[]>) => void;
  setChecklist: (updater: Updater<MasterChecklistItem[]>) => void;
  setTimeline: (updater: Updater<TimelineMilestone[]>) => void;
  setSettings: (updater: Updater<WeddingSettings>) => void;
  replaceData: (next: WeddingData) => Promise<boolean>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (ids: string[]) => void;
  resetData: (mode?: "empty" | "demo") => Promise<void>;
  syncWithCloud: () => Promise<void>;
  pushLocalToCloud: () => Promise<boolean>;
}

const WeddingDataContext = createContext<WeddingDataContextValue | null>(null);

function resolveUpdater<T>(current: T, updater: Updater<T>): T {
  if (typeof updater === "function") {
    return (updater as (previous: T) => T)(current);
  }
  return updater;
}

function readStoredData(): unknown {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(WEDDING_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn("Unable to read saved wedding data.", error);
    return null;
  }
}

function readPendingSyncFlag(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PENDING_SYNC_KEY) === "1";
  } catch {
    return false;
  }
}

function writePendingSyncFlag(pending: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (pending) {
      window.localStorage.setItem(PENDING_SYNC_KEY, "1");
    } else {
      window.localStorage.removeItem(PENDING_SYNC_KEY);
    }
  } catch {
    // Ignore storage write errors
  }
}

function hasAnyCoreRecords(d: WeddingData): boolean {
  const hasTasks = Object.values(d.eventTasks).some((list) => list.length > 0);
  const hasDocs = Object.values(d.eventDocuments).some((list) => list.length > 0);
  return (
    d.guests.length > 0 ||
    d.budgetItems.length > 0 ||
    d.vendors.length > 0 ||
    d.checklist.length > 0 ||
    d.timeline.length > 0 ||
    hasTasks ||
    hasDocs
  );
}

export function WeddingDataProvider({ children }: { children: ReactNode }) {
  // Initialize state directly with cached/localStorage data to avoid cascading render
  const [data, setData] = useState<WeddingData>(() => {
    const initial = createEmptyWeddingData();
    const stored = readStoredData();
    if (stored !== null) {
      return mergeWeddingData(initial, stored);
    }
    return initial;
  });

  const dataRef = useRef<WeddingData>(data);

  const [isHydrated, setIsHydrated] = useState(false);
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>("idle");
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [hasPendingLocalChanges, setHasPendingLocalChanges] = useState<boolean>(() =>
    readPendingSyncFlag(),
  );

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    // Flag hydration completion
    const timer = setTimeout(() => setIsHydrated(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // Continuous backup to LocalStorage
  useEffect(() => {
    if (!isHydrated) return;

    try {
      window.localStorage.setItem(WEDDING_STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn("Unable to save wedding data to localStorage.", error);
    }
  }, [data, isHydrated]);

  const markPendingSync = useCallback((pending: boolean) => {
    writePendingSyncFlag(pending);
    setHasPendingLocalChanges(pending);
  }, []);

  const trackCloudWrites = useCallback(
    (ops: Promise<boolean>[]) => {
      if (ops.length === 0) return;
      setCloudSyncStatus("syncing");
      Promise.all(ops)
        .then((results) => {
          if (results.every(Boolean)) {
            setCloudSyncStatus("synced");
            setCloudError(null);
          } else {
            setCloudSyncStatus("error");
            setCloudError(
              "Sebagian perubahan gagal dikirim ke Supabase. Data tetap aman di browser ini dan akan otomatis diunggah saat koneksi pulih.",
            );
            markPendingSync(true);
          }
        })
        .catch((err) => {
          console.error("Cloud write failed:", err);
          setCloudSyncStatus("error");
          setCloudError(
            "Koneksi ke Supabase terputus. Perubahan disimpan sementara di perangkat ini.",
          );
          markPendingSync(true);
        });
    },
    [markPendingSync],
  );

  const pushLocalToCloud = useCallback(async (): Promise<boolean> => {
    if (!isSupabaseConfigured()) return false;

    try {
      setCloudSyncStatus("syncing");
      setIsCloudConnected(true);
      const ok = await cloudSyncAllData(dataRef.current);
      if (ok) {
        markPendingSync(false);
        setCloudError(null);
        setCloudSyncStatus("synced");
        return true;
      }
      setCloudSyncStatus("error");
      setCloudError("Gagal mengunggah data lokal ke Supabase. Pastikan project Supabase aktif.");
      return false;
    } catch (error) {
      console.error("Push local data to cloud failed:", error);
      setCloudSyncStatus("error");
      setCloudError("Gagal terhubung ke Supabase. Cek koneksi internet atau status project Supabase.");
      return false;
    }
  }, [markPendingSync]);

  // Supabase Cloud Sync & Realtime Subscription
  const syncWithCloud = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setIsCloudConnected(false);
      setCloudSyncStatus("idle");
      setCloudError(null);
      return;
    }

    try {
      setCloudSyncStatus("syncing");
      setIsCloudConnected(true);

      // If there were unsynced local changes from when Supabase was offline/paused, push them first!
      if (readPendingSyncFlag()) {
        const pushed = await cloudSyncAllData(dataRef.current);
        if (!pushed) {
          setCloudSyncStatus("error");
          setCloudError(
            "Gagal mengunggah perubahan lokal ke Supabase. Data lokal Anda tetap aman dan tidak ditimpa.",
          );
          return;
        }
        markPendingSync(false);
      }

      const cloudData = await fetchFullCloudWeddingData();

      if (cloudData) {
        const localSnapshot = dataRef.current;
        const cloudHasCoreRecords =
          (cloudData.guests?.length ?? 0) > 0 ||
          (cloudData.budget?.length ?? 0) > 0 ||
          (cloudData.vendors?.length ?? 0) > 0 ||
          (cloudData.checklist?.length ?? 0) > 0 ||
          (cloudData.timeline?.length ?? 0) > 0 ||
          Object.values(cloudData.appMeta?.eventTasks ?? {}).some((t) => t.length > 0) ||
          Object.values(cloudData.appMeta?.eventDocuments ?? {}).some((d) => d.length > 0);

        // Safeguard: never silently wipe non-empty local data when cloud is completely empty
        if (!cloudHasCoreRecords && hasAnyCoreRecords(localSnapshot)) {
          const uploaded = await cloudSyncAllData(localSnapshot);
          if (uploaded) {
            markPendingSync(false);
            setCloudError(null);
            setCloudSyncStatus("synced");
          } else {
            markPendingSync(true);
            setCloudSyncStatus("error");
            setCloudError("Gagal mengunggah data lokal ke Supabase.");
          }
          return;
        }

        setData((current) => ({
          ...current,
          guests: cloudData.guests !== null ? cloudData.guests : current.guests,
          budgetItems: cloudData.budget !== null ? cloudData.budget : current.budgetItems,
          vendors: cloudData.vendors !== null ? cloudData.vendors : current.vendors,
          checklist: cloudData.checklist !== null ? cloudData.checklist : current.checklist,
          timeline: cloudData.timeline !== null ? cloudData.timeline : current.timeline,
          settings: cloudData.settings ? { ...current.settings, ...cloudData.settings } : current.settings,
          eventTasks: cloudData.appMeta?.eventTasks || current.eventTasks,
          eventDocuments: cloudData.appMeta?.eventDocuments || current.eventDocuments,
          eventMetas: cloudData.appMeta?.eventMetas || current.eventMetas,
        }));
        setCloudError(null);
        setCloudSyncStatus("synced");
      } else {
        setCloudSyncStatus("idle");
      }
    } catch (error) {
      console.error("Cloud synchronization failed:", error);
      setCloudSyncStatus("error");
      setCloudError(
        error instanceof Error
          ? `Tidak dapat terhubung ke Supabase (${error.message}). Pastikan project Supabase tidak dalam status Paused.`
          : "Tidak dapat terhubung ke Supabase. Pastikan project Supabase aktif.",
      );
    }
  }, [markPendingSync]);

  // Initial cloud sync and realtime setup on mount
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let isMounted = true;

    async function initCloudSync() {
      if (!isMounted) return;
      await syncWithCloud();
    }

    void initCloudSync();

    const channel = subscribeToWeddingRealtime((table, eventType, newRow, oldRow) => {
      setCloudSyncStatus("syncing");

      if (table === "guests") {
        setData((prev) => {
          if (eventType === "DELETE") {
            return { ...prev, guests: prev.guests.filter((g) => g.id !== oldRow?.id) };
          }
          const updated = mapGuestFromDb(newRow);
          const exists = prev.guests.some((g) => g.id === updated.id);
          return {
            ...prev,
            guests: exists
              ? prev.guests.map((g) => (g.id === updated.id ? updated : g))
              : [...prev.guests, updated],
          };
        });
      } else if (table === "budget_items") {
        setData((prev) => {
          if (eventType === "DELETE") {
            return { ...prev, budgetItems: prev.budgetItems.filter((b) => b.id !== oldRow?.id) };
          }
          const updated = mapBudgetItemFromDb(newRow);
          const exists = prev.budgetItems.some((b) => b.id === updated.id);
          return {
            ...prev,
            budgetItems: exists
              ? prev.budgetItems.map((b) => (b.id === updated.id ? updated : b))
              : [...prev.budgetItems, updated],
          };
        });
      } else if (table === "vendors") {
        setData((prev) => {
          if (eventType === "DELETE") {
            return { ...prev, vendors: prev.vendors.filter((v) => v.id !== oldRow?.id) };
          }
          const updated = mapVendorFromDb(newRow);
          const exists = prev.vendors.some((v) => v.id === updated.id);
          return {
            ...prev,
            vendors: exists
              ? prev.vendors.map((v) => (v.id === updated.id ? updated : v))
              : [...prev.vendors, updated],
          };
        });
      } else if (table === "checklist_items") {
        setData((prev) => {
          if (eventType === "DELETE") {
            return { ...prev, checklist: prev.checklist.filter((c) => c.id !== oldRow?.id) };
          }
          const updated = mapChecklistItemFromDb(newRow);
          const exists = prev.checklist.some((c) => c.id === updated.id);
          return {
            ...prev,
            checklist: exists
              ? prev.checklist.map((c) => (c.id === updated.id ? updated : c))
              : [...prev.checklist, updated],
          };
        });
      } else if (table === "timeline_milestones") {
        setData((prev) => {
          if (eventType === "DELETE") {
            return { ...prev, timeline: prev.timeline.filter((t) => t.id !== oldRow?.id) };
          }
          const updated = mapTimelineFromDb(newRow);
          const exists = prev.timeline.some((t) => t.id === updated.id);
          return {
            ...prev,
            timeline: exists
              ? prev.timeline.map((t) => (t.id === updated.id ? updated : t))
              : [...prev.timeline, updated],
          };
        });
      } else if (table === "wedding_settings") {
        if (newRow?.id === "app_meta") {
          const appMeta = mapAppMetaFromDb(newRow);
          if (appMeta) {
            setData((prev) => ({
              ...prev,
              eventTasks: appMeta.eventTasks,
              eventDocuments: appMeta.eventDocuments,
              eventMetas: appMeta.eventMetas || prev.eventMetas,
            }));
          }
        } else {
          const updated = mapSettingsFromDb(newRow);
          setData((prev) => ({ ...prev, settings: { ...prev.settings, ...updated } }));
        }
      }

      setTimeout(() => setCloudSyncStatus("synced"), 400);
    });

    return () => {
      isMounted = false;
      if (channel) {
        channel.unsubscribe();
      }
    };
  }, [syncWithCloud]);

  // Local & Cloud updaters
  const setEventTasks = useCallback(
    (eventId: string, updater: Updater<WeddingTask[]>) => {
      setData((current) => {
        const nextEventTasks = {
          ...current.eventTasks,
          [eventId]: resolveUpdater(current.eventTasks[eventId] ?? [], updater),
        };
        if (isSupabaseConfigured()) {
          trackCloudWrites([
            cloudSaveAppMeta({
              eventTasks: nextEventTasks,
              eventDocuments: current.eventDocuments,
              eventMetas: current.eventMetas,
            }),
          ]);
        }
        return {
          ...current,
          eventTasks: nextEventTasks,
        };
      });
    },
    [trackCloudWrites],
  );

  const setEventDocuments = useCallback(
    (eventId: string, updater: Updater<WeddingDocument[]>) => {
      setData((current) => {
        const nextEventDocuments = {
          ...current.eventDocuments,
          [eventId]: resolveUpdater(current.eventDocuments[eventId] ?? [], updater),
        };
        if (isSupabaseConfigured()) {
          trackCloudWrites([
            cloudSaveAppMeta({
              eventTasks: current.eventTasks,
              eventDocuments: nextEventDocuments,
              eventMetas: current.eventMetas,
            }),
          ]);
        }
        return {
          ...current,
          eventDocuments: nextEventDocuments,
        };
      });
    },
    [trackCloudWrites],
  );

  const updateEventMeta = useCallback(
    (eventId: string, meta: Partial<EventMeta>) => {
      setData((current) => {
        const currentMetas = current.eventMetas || defaultEventMetas;
        const currentMeta = currentMetas[eventId] || defaultEventMetas[eventId] || {
          title: "",
          subtitle: "",
          description: "",
          targetDate: "",
          time: "",
          location: "",
          picName: "",
          picPhone: "",
        };
        const nextEventMetas = {
          ...currentMetas,
          [eventId]: { ...currentMeta, ...meta },
        };
        if (isSupabaseConfigured()) {
          trackCloudWrites([
            cloudSaveAppMeta({
              eventTasks: current.eventTasks,
              eventDocuments: current.eventDocuments,
              eventMetas: nextEventMetas,
            }),
          ]);
        }
        return {
          ...current,
          eventMetas: nextEventMetas,
        };
      });
    },
    [trackCloudWrites],
  );

  const setBudgetItems = useCallback(
    (updater: Updater<BudgetItem[]>) => {
      setData((current) => {
        const nextItems = resolveUpdater(current.budgetItems, updater);
        if (isSupabaseConfigured()) {
          const ops: Promise<boolean>[] = [];
          const nextIds = new Set(nextItems.map((b) => b.id));
          current.budgetItems
            .filter((b) => !nextIds.has(b.id))
            .forEach((b) => {
              ops.push(cloudDeleteBudgetItem(b.id));
            });
          nextItems.forEach((item) => {
            ops.push(cloudSaveBudgetItem(item));
          });
          trackCloudWrites(ops);
        }
        return { ...current, budgetItems: nextItems };
      });
    },
    [trackCloudWrites],
  );

  const setGuests = useCallback(
    (updater: Updater<Guest[]>) => {
      setData((current) => {
        const nextGuests = resolveUpdater(current.guests, updater);
        if (isSupabaseConfigured()) {
          const ops: Promise<boolean>[] = [];
          const nextIds = new Set(nextGuests.map((g) => g.id));
          current.guests
            .filter((g) => !nextIds.has(g.id))
            .forEach((g) => {
              ops.push(cloudDeleteGuest(g.id));
            });
          nextGuests.forEach((g) => {
            ops.push(cloudSaveGuest(g));
          });
          trackCloudWrites(ops);
        }
        return { ...current, guests: nextGuests };
      });
    },
    [trackCloudWrites],
  );

  const setVendors = useCallback(
    (updater: Updater<Vendor[]>) => {
      setData((current) => {
        const nextVendors = resolveUpdater(current.vendors, updater);
        if (isSupabaseConfigured()) {
          const ops: Promise<boolean>[] = [];
          const nextIds = new Set(nextVendors.map((v) => v.id));
          current.vendors
            .filter((v) => !nextIds.has(v.id))
            .forEach((v) => {
              ops.push(cloudDeleteVendor(v.id));
            });
          nextVendors.forEach((v) => {
            ops.push(cloudSaveVendor(v));
          });
          trackCloudWrites(ops);
        }
        return { ...current, vendors: nextVendors };
      });
    },
    [trackCloudWrites],
  );

  const setChecklist = useCallback(
    (updater: Updater<MasterChecklistItem[]>) => {
      setData((current) => {
        const nextChecklist = resolveUpdater(current.checklist, updater);
        if (isSupabaseConfigured()) {
          const ops: Promise<boolean>[] = [];
          const nextIds = new Set(nextChecklist.map((c) => c.id));
          current.checklist
            .filter((c) => !nextIds.has(c.id))
            .forEach((c) => {
              ops.push(cloudDeleteChecklistItem(c.id));
            });
          nextChecklist.forEach((c) => {
            ops.push(cloudSaveChecklistItem(c));
          });
          trackCloudWrites(ops);
        }
        return { ...current, checklist: nextChecklist };
      });
    },
    [trackCloudWrites],
  );

  const setTimeline = useCallback(
    (updater: Updater<TimelineMilestone[]>) => {
      setData((current) => {
        const nextTimeline = resolveUpdater(current.timeline, updater);
        if (isSupabaseConfigured()) {
          const ops: Promise<boolean>[] = [];
          const nextIds = new Set(nextTimeline.map((t) => t.id));
          current.timeline
            .filter((t) => !nextIds.has(t.id))
            .forEach((t) => {
              ops.push(cloudDeleteTimelineItem(t.id));
            });
          nextTimeline.forEach((t) => {
            ops.push(cloudSaveTimelineItem(t));
          });
          trackCloudWrites(ops);
        }
        return { ...current, timeline: nextTimeline };
      });
    },
    [trackCloudWrites],
  );

  const setSettings = useCallback(
    (updater: Updater<WeddingSettings>) => {
      setData((current) => {
        const nextSettings = resolveUpdater(current.settings, updater);
        if (isSupabaseConfigured()) {
          trackCloudWrites([cloudSaveSettings(nextSettings)]);
        }
        return { ...current, settings: nextSettings };
      });
    },
    [trackCloudWrites],
  );

  const replaceData = useCallback(
    async (next: WeddingData): Promise<boolean> => {
      setData(next);
      try {
        if (typeof window !== "undefined") {
          window.localStorage.setItem(WEDDING_STORAGE_KEY, JSON.stringify(next));
        }
      } catch (e) {
        console.warn("Error saving to localStorage on import:", e);
      }

      if (!isSupabaseConfigured()) return true;

      setCloudSyncStatus("syncing");
      const cleared = await cloudClearAllData();
      const synced = cleared ? await cloudSyncAllData(next) : false;
      if (synced) {
        markPendingSync(false);
        setCloudError(null);
        setCloudSyncStatus("synced");
        return true;
      }

      markPendingSync(true);
      setCloudSyncStatus("error");
      setCloudError("Data berhasil diimpor di browser, namun gagal diunggah ke Supabase.");
      return false;
    },
    [markPendingSync],
  );

  const markNotificationRead = useCallback((id: string) => {
    setData((current) =>
      current.readNotificationIds.includes(id)
        ? current
        : {
            ...current,
            readNotificationIds: [...current.readNotificationIds, id],
          },
    );
  }, []);

  const markAllNotificationsRead = useCallback((ids: string[]) => {
    setData((current) => {
      const merged = new Set([...current.readNotificationIds, ...ids]);
      if (merged.size === current.readNotificationIds.length) return current;

      return { ...current, readNotificationIds: [...merged] };
    });
  }, []);

  const resetData = useCallback(
    async (mode: "empty" | "demo" = "empty") => {
      const targetData =
        mode === "empty" ? createEmptyWeddingData() : createInitialWeddingData();
      setData(targetData);

      try {
        if (typeof window !== "undefined") {
          window.localStorage.setItem(WEDDING_STORAGE_KEY, JSON.stringify(targetData));
        }
      } catch (e) {
        console.warn("Error saving to localStorage on reset:", e);
      }

      if (isSupabaseConfigured()) {
        setCloudSyncStatus("syncing");
        const ok =
          mode === "empty"
            ? await cloudClearAllData()
            : await cloudSeedDemoData(targetData);
        if (ok) {
          markPendingSync(false);
          setCloudError(null);
          setCloudSyncStatus("synced");
        } else {
          markPendingSync(true);
          setCloudSyncStatus("error");
          setCloudError("Gagal mereset data di Supabase. Coba lagi saat koneksi aktif.");
        }
      }
    },
    [markPendingSync],
  );

  const value = useMemo<WeddingDataContextValue>(
    () => ({
      data,
      isHydrated,
      isCloudConnected,
      cloudSyncStatus,
      cloudError,
      hasPendingLocalChanges,
      setEventTasks,
      setEventDocuments,
      updateEventMeta,
      setBudgetItems,
      setGuests,
      setVendors,
      setChecklist,
      setTimeline,
      setSettings,
      replaceData,
      markNotificationRead,
      markAllNotificationsRead,
      resetData,
      syncWithCloud,
      pushLocalToCloud,
    }),
    [
      data,
      isHydrated,
      isCloudConnected,
      cloudSyncStatus,
      cloudError,
      hasPendingLocalChanges,
      setEventTasks,
      setEventDocuments,
      updateEventMeta,
      setBudgetItems,
      setGuests,
      setVendors,
      setChecklist,
      setTimeline,
      setSettings,
      replaceData,
      markNotificationRead,
      markAllNotificationsRead,
      resetData,
      syncWithCloud,
      pushLocalToCloud,
    ],
  );

  return (
    <WeddingDataContext.Provider value={value}>{children}</WeddingDataContext.Provider>
  );
}

export function useWeddingData(): WeddingDataContextValue {
  const context = useContext(WeddingDataContext);
  if (!context) {
    throw new Error("useWeddingData must be used inside WeddingDataProvider");
  }
  return context;
}
