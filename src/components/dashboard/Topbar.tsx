"use client";

import React, { useMemo, useState } from "react";
import {
  Bell,
  Briefcase,
  CalendarRange,
  CheckSquare,
  Menu,
  Plus,
  Search,
  Users,
  Wallet,
} from "lucide-react";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import {
  buildNotifications,
  filterUnreadNotifications,
} from "@/lib/notifications";
import type { NotificationTone } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/lib/auth";
import { AmRingsLogo } from "@/components/ui/Primitives";

interface TopbarProps {
  currentView: string;
  onOpenMobileMenu: () => void;
  onOpenSearch?: () => void;
  onNavigate: (view: string) => void;
  onQuickAdd: (view: string) => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
}

const viewTitles: Record<string, string> = {
  overview: "Ringkasan Pernikahan",
  gereja: "Pemberkatan Gereja",
  prewedding: "Pre-Wedding",
  midodareni: "Midodareni",
  resepsi: "Resepsi Pernikahan",
  budget: "Budget Tracker",
  checklist: "Master Checklist",
  vendors: "Vendor Database",
  guests: "Daftar Tamu & RSVP",
  rundown: "Timeline & Rundown",
  report: "Laporan & Export",
  settings: "Pengaturan",
};

const quickActions = [
  { id: "guests", label: "Tambah Tamu", description: "Daftar tamu & RSVP", icon: Users },
  { id: "budget", label: "Pos Anggaran", description: "Catat estimasi & pembayaran", icon: Wallet },
  { id: "vendors", label: "Vendor Baru", description: "Tambah kontak mitra", icon: Briefcase },
  { id: "checklist", label: "Tugas Checklist", description: "To-do lintas fase", icon: CheckSquare },
  { id: "rundown", label: "Agenda Timeline", description: "Milestone persiapan", icon: CalendarRange },
];

const toneStyles: Record<NotificationTone, string> = {
  urgent: "bg-[#B4464F]",
  warning: "bg-[#B88234]",
  info: "bg-[var(--sage)]",
};

export function Topbar({
  currentView,
  onOpenMobileMenu,
  onOpenSearch,
  onNavigate,
  onQuickAdd,
}: TopbarProps) {
  const {
    data,
    markNotificationRead,
    markAllNotificationsRead,
    isCloudConnected,
    cloudSyncStatus,
    cloudError,
    hasPendingLocalChanges,
    syncWithCloud,
  } = useWeddingData();

  const notifications = useMemo(() => buildNotifications(data), [data]);
  const unreadNotifications = useMemo(
    () => filterUnreadNotifications(notifications, data.readNotificationIds),
    [notifications, data.readNotificationIds],
  );
  const unreadCount = unreadNotifications.length;
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);

  const closeMenus = () => {
    setNotificationsOpen(false);
    setQuickActionsOpen(false);
  };

  const currentTitle = viewTitles[currentView] || "Wedding Planner A&M";

  return (
    <header className="sticky top-0 z-30 h-[52px] sm:h-14 shrink-0 px-3 sm:px-5 lg:px-7 glass-panel border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 sm:gap-3 select-none w-full print:hidden">
      {(notificationsOpen || quickActionsOpen) && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={closeMenus}
          className="fixed inset-0 z-40 cursor-default"
        />
      )}

      {/* Left: Tablet menu trigger + contextual title + Cloud Sync */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="hidden md:flex lg:hidden w-10 h-10 -ml-1 rounded-lg items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile Brand + Context */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="md:hidden text-[var(--bronze)] shrink-0">
            <AmRingsLogo className="w-6 h-4" />
          </span>
          <span className="text-[14px] font-semibold text-[var(--ink-primary)] truncate">
            {currentTitle}
          </span>
        </div>

        {/* Cloud Sync Pill */}
        <button
          type="button"
          onClick={() => {
            if (isCloudConnected && cloudSyncStatus !== "syncing") {
              void syncWithCloud();
            }
          }}
          className={cn(
            "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors shrink-0",
            isCloudConnected && "cursor-pointer hover:brightness-95",
            isCloudConnected
              ? cloudSyncStatus === "error"
                ? "bg-[var(--status-danger-bg)] text-[var(--status-danger-ink)] border-[var(--status-danger-border)]"
                : cloudSyncStatus === "syncing" || hasPendingLocalChanges
                  ? "bg-[var(--status-warning-bg)] text-[var(--status-warning-ink)] border-[var(--status-warning-border)]"
                  : "bg-[var(--status-success-bg)] text-[var(--status-success-ink)] border-[var(--status-success-border)]"
              : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)] border-[var(--border-subtle)]",
          )}
          title={
            isCloudConnected
              ? cloudSyncStatus === "error"
                ? cloudError || "Koneksi Supabase gagal. Klik untuk sinkronkan ulang."
                : cloudSyncStatus === "syncing"
                  ? "Sedang menyinkronkan data dengan Supabase..."
                  : hasPendingLocalChanges
                    ? "Ada perubahan lokal menunggu sinkronisasi. Klik untuk sinkronkan."
                    : "Tersinkronisasi langsung dengan Supabase Realtime."
              : "Penyimpanan lokal aktif."
          }
        >
          <span
            className={cn(
              "w-1.5 h-1.5 rounded-full",
              isCloudConnected
                ? cloudSyncStatus === "error"
                  ? "bg-[#B4464F]"
                  : cloudSyncStatus === "syncing" || hasPendingLocalChanges
                    ? "bg-[#B88234] animate-pulse"
                    : "bg-[var(--sage)]"
                : "bg-[var(--ink-muted)]",
            )}
            aria-hidden="true"
          />
          <span>
            {isCloudConnected
              ? cloudSyncStatus === "error"
                ? "Offline"
                : cloudSyncStatus === "syncing"
                  ? "Sync..."
                  : hasPendingLocalChanges
                    ? "Menunggu Sync"
                    : "Tersinkron"
              : "Lokal"}
          </span>
        </button>
      </div>

      {/* Right: Search, Notifications, Quick Actions (clean ghost controls on mobile) */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Cari tamu, vendor, anggaran, atau tugas"
            className="inline-flex items-center justify-center gap-2 w-10 h-10 md:w-auto md:h-auto md:min-h-[36px] md:px-3 rounded-lg bg-transparent md:bg-[var(--bg-surface)] md:border md:border-[var(--border-default)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] md:hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] md:hover:border-[var(--champagne)] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] md:w-4 md:h-4 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline text-xs">Cari...</span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-[var(--bg-subtle)] text-[var(--ink-muted)] border border-[var(--border-subtle)]">
              Ctrl K
            </kbd>
          </button>
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setQuickActionsOpen(false);
              setNotificationsOpen((prev) => !prev);
            }}
            aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
            aria-expanded={notificationsOpen}
            aria-haspopup="menu"
            className="relative w-10 h-10 md:w-9 md:h-9 rounded-lg bg-transparent md:bg-[var(--bg-surface)] text-[var(--ink-secondary)] md:border md:border-[var(--border-default)] hover:bg-[var(--bg-subtle)] md:hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] md:hover:border-[var(--champagne)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px] md:w-4 md:h-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="num absolute top-1 right-1 md:-top-1 md:-right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#B4464F] text-white text-[9.5px] font-bold flex items-center justify-center ring-2 ring-[var(--bg-canvas)]">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 w-[310px] max-w-[calc(100vw-1.5rem)] max-h-[68vh] overflow-y-auto custom-scrollbar rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] z-50 p-2"
            >
              <div className="flex items-start justify-between gap-2 px-2.5 py-2 border-b border-[var(--border-subtle)]">
                <div>
                  <p className="text-xs font-semibold text-[var(--ink-primary)]">
                    Notifikasi
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {unreadCount} belum dibaca • {notifications.length} item
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      markAllNotificationsRead(
                        notifications.map((n) => n.id),
                      )
                    }
                    className="text-[11px] font-semibold text-[var(--bronze)] hover:text-[var(--ink-primary)] underline underline-offset-2 shrink-0 cursor-pointer"
                  >
                    Tandai semua
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-[var(--ink-muted)]">
                  Semua beres. Tidak ada item yang perlu ditindaklanjuti.
                </p>
              ) : (
                <div className="pt-1 space-y-0.5">
                  {notifications.map((notification) => {
                    const isUnread = !data.readNotificationIds.includes(
                      notification.id,
                    );
                    return (
                      <button
                        key={notification.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          markNotificationRead(notification.id);
                          onNavigate(notification.view);
                          closeMenus();
                        }}
                        className="w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                      >
                        <span
                          className={cn(
                            "w-2 h-2 rounded-full mt-1.5 shrink-0",
                            isUnread ? toneStyles[notification.tone] : "bg-[var(--border-default)]",
                          )}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span
                            className={cn(
                              "block text-[12px] font-semibold",
                              isUnread
                                ? "text-[var(--ink-primary)]"
                                : "text-[var(--ink-muted)]",
                            )}
                          >
                            {notification.title}
                          </span>
                          <span className="block text-[11px] text-[var(--ink-secondary)] leading-snug mt-0.5">
                            {notification.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(false);
              setQuickActionsOpen((prev) => !prev);
            }}
            aria-label="Tambah data cepat"
            aria-expanded={quickActionsOpen}
            aria-haspopup="menu"
            className="inline-flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] sm:min-h-[36px] px-2.5 sm:px-3.5 rounded-lg bg-[var(--espresso)] text-[var(--bg-canvas)] hover:bg-[#493B33] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline text-xs font-semibold">Tambah</span>
          </button>

          {quickActionsOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 w-60 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] z-50 p-1.5"
            >
              <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Tambah Cepat
              </p>
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onQuickAdd(action.id);
                      closeMenus();
                    }}
                    className="w-full text-left flex items-center gap-2.5 p-2 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] text-[var(--bronze)] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12px] font-semibold text-[var(--ink-primary)]">
                        {action.label}
                      </span>
                      <span className="block text-[11px] text-[var(--ink-muted)]">
                        {action.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
