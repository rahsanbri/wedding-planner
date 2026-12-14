"use client";

import React, { useMemo } from "react";
import {
  BarChart3,
  Briefcase,
  CalendarRange,
  CheckSquare,
  Church,
  Camera,
  FileBarChart,
  Flower2,
  Heart,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import {
  budgetSummary,
  checklistSummary,
  formatCompactRupiah,
  guestSummary,
} from "@/lib/selectors";
import type { AuthUser } from "@/lib/auth";
import { AmRingsLogo } from "@/components/ui/Primitives";

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
}

export const mainEvents = [
  { id: "gereja", title: "Gereja", icon: Church },
  { id: "prewedding", title: "Pre-Wedding", icon: Camera },
  { id: "midodareni", title: "Midodareni", icon: Flower2 },
  { id: "resepsi", title: "Resepsi", icon: Heart },
];

export const supportingTools = [
  { id: "budget", name: "Budget Tracker", icon: BarChart3 },
  { id: "checklist", name: "Master Checklist", icon: CheckSquare },
  { id: "vendors", name: "Vendor Database", icon: Briefcase },
  { id: "guests", name: "Daftar Tamu", icon: Users },
  { id: "rundown", name: "Timeline & Rundown", icon: CalendarRange },
  { id: "report", name: "Laporan & Export", icon: FileBarChart },
];

export function Sidebar({
  currentView,
  onSelectView,
  isOpenMobile,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  currentUser,
  onLogout,
}: SidebarProps) {
  const { data } = useWeddingData();

  const badges = useMemo(() => {
    const budget = budgetSummary(data.budgetItems);
    const checklist = checklistSummary(data.checklist);
    const guests = guestSummary(data.guests);

    return {
      budget: formatCompactRupiah(budget.totalEstimated),
      checklist: `${checklist.completed}/${checklist.total}`,
      vendors: `${data.vendors.length}`,
      guests: `${guests.totalInvitations}`,
      rundown: `${data.timeline.length}`,
      report: "PDF",
    } as Record<string, string>;
  }, [data]);

  const handleNav = (view: string) => {
    onSelectView(view);
    onCloseMobile();
  };

  // On mobile drawer (when isOpenMobile is true), always display expanded labels
  const isCompactRail = collapsed && !isOpenMobile;

  return (
    <>
      {/* Mobile / Tablet overlay backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          aria-hidden="true"
          className="fixed inset-0 bg-[#362B25]/35 backdrop-blur-[2px] z-40 lg:hidden print:hidden"
        />
      )}

      <aside
        aria-label="Navigasi utama"
        className={cn(
          "fixed md:static top-0 left-0 bottom-0 z-50 bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] flex flex-col justify-between transition-[width,transform] duration-200 ease-out shrink-0 select-none print:hidden",
          isOpenMobile
            ? "translate-x-0 w-[256px] shadow-xl md:shadow-none"
            : "-translate-x-full md:translate-x-0",
          !isOpenMobile && (collapsed ? "md:w-[64px]" : "md:w-[64px] lg:w-[232px]"),
        )}
      >
        {/* Compact Brand Header */}
        <div
          className={cn(
            "h-14 px-3 border-b border-[var(--border-subtle)] flex items-center shrink-0",
            isCompactRail ? "justify-center" : "justify-between md:justify-center lg:justify-between",
          )}
        >
          <button
            type="button"
            onClick={() => handleNav("overview")}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left"
            title="Beranda Wedding Planner A&M"
          >
            <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-champagne)] flex items-center justify-center text-[var(--bronze)] shrink-0 shadow-[var(--shadow-xs)]">
              <AmRingsLogo className="w-5 h-4" />
            </div>
            <div className={cn("min-w-0", isCompactRail ? "hidden" : "block md:hidden lg:block")}>
              <p className="font-serif text-[17px] font-semibold text-[var(--ink-primary)] leading-none tracking-tight truncate">
                Our Wedding
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--bronze)] mt-0.5">
                A &amp; M
              </p>
            </div>
          </button>

          {/* Close on mobile drawer */}
          {isOpenMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu navigasi"
              className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Collapse toggle on desktop (>= lg) */}
          {!isOpenMobile && !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Perkecil sidebar"
              aria-label="Perkecil sidebar"
              className="hidden lg:flex w-7 h-7 rounded-md items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-4 custom-scrollbar">
          {/* Expand button when collapsed on desktop */}
          {!isOpenMobile && collapsed && (
            <div className="hidden lg:flex justify-center pb-1">
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Perluas sidebar"
                aria-label="Perluas sidebar"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Primary Dashboard Overview */}
          <div>
            <button
              type="button"
              onClick={() => handleNav("overview")}
              aria-current={currentView === "overview" ? "page" : undefined}
              title="Beranda A&M"
              className={cn(
                "w-full min-h-[38px] px-2.5 py-2 rounded-lg flex items-center gap-2.5 transition-colors cursor-pointer",
                isCompactRail ? "justify-center" : "md:justify-center lg:justify-start",
                currentView === "overview"
                  ? "bg-[var(--espresso)] text-[var(--bg-canvas)] font-semibold shadow-[var(--shadow-xs)]"
                  : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]",
              )}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span
                className={cn(
                  "text-[12.5px] truncate",
                  isCompactRail ? "hidden" : "inline md:hidden lg:inline",
                )}
              >
                Beranda A&amp;M
              </span>
            </button>
          </div>

          {/* Rangkaian Utama */}
          <div>
            <p
              className={cn(
                "px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]",
                isCompactRail ? "hidden" : "block md:hidden lg:block",
              )}
            >
              Rangkaian Acara
            </p>
            <div className="space-y-0.5">
              {mainEvents.map((evt) => {
                const Icon = evt.icon;
                const isActive = currentView === evt.id;
                return (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => handleNav(evt.id)}
                    aria-current={isActive ? "page" : undefined}
                    title={evt.title}
                    className={cn(
                      "w-full min-h-[36px] px-2.5 py-1.5 rounded-lg flex items-center gap-2.5 transition-colors cursor-pointer",
                      isCompactRail ? "justify-center" : "md:justify-center lg:justify-start",
                      isActive
                        ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] font-semibold border border-[var(--border-champagne)] shadow-[var(--shadow-xs)]"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]",
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0",
                        isActive ? "text-[var(--bronze)]" : "text-[var(--ink-muted)]",
                      )}
                      aria-hidden="true"
                    />
                    <span
                      className={cn(
                        "text-[12.5px] truncate",
                        isCompactRail ? "hidden" : "inline md:hidden lg:inline",
                      )}
                    >
                      {evt.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Modul Perencanaan */}
          <div>
            <p
              className={cn(
                "px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]",
                isCompactRail ? "hidden" : "block md:hidden lg:block",
              )}
            >
              Manajemen
            </p>
            <div className="space-y-0.5">
              {supportingTools.map((tool) => {
                const Icon = tool.icon;
                const isActive = currentView === tool.id;
                const badge = badges[tool.id];
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => handleNav(tool.id)}
                    aria-current={isActive ? "page" : undefined}
                    title={`${tool.name}${badge ? ` (${badge})` : ""}`}
                    className={cn(
                      "w-full min-h-[36px] px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 transition-colors cursor-pointer",
                      isCompactRail ? "justify-center" : "md:justify-center lg:justify-between",
                      isActive
                        ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] font-semibold border border-[var(--border-champagne)] shadow-[var(--shadow-xs)]"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]",
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={cn(
                          "w-4 h-4 shrink-0",
                          isActive ? "text-[var(--bronze)]" : "text-[var(--ink-muted)]",
                        )}
                        aria-hidden="true"
                      />
                      <span
                        className={cn(
                          "text-[12.5px] truncate",
                          isCompactRail ? "hidden" : "inline md:hidden lg:inline",
                        )}
                      >
                        {tool.name}
                      </span>
                    </span>
                    {badge && (
                      <span
                        className={cn(
                          "num text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-secondary)] shrink-0",
                          isCompactRail ? "hidden" : "inline md:hidden lg:inline",
                        )}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Compact Footer: Settings & Profile */}
        <div
          className={cn(
            "p-2.5 border-t border-[var(--border-subtle)] flex items-center gap-1.5 shrink-0",
            isCompactRail ? "flex-col justify-center" : "justify-between md:flex-col lg:flex-row",
          )}
        >
          <div
            className={cn(
              "flex items-center gap-2 min-w-0",
              isCompactRail ? "hidden" : "flex md:hidden lg:flex",
            )}
          >
            <div className="w-7 h-7 rounded-full bg-[var(--espresso)] text-[var(--bg-canvas)] font-semibold text-[11px] flex items-center justify-center shrink-0">
              {currentUser ? currentUser.name.slice(0, 2).toUpperCase() : "AM"}
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[var(--ink-primary)] leading-tight truncate">
                {currentUser ? currentUser.name : "A&M"}
              </p>
              <p className="text-[10px] text-[var(--ink-muted)] truncate">
                {currentUser ? currentUser.role : "Mempelai"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleNav("settings")}
              aria-label="Buka pengaturan"
              aria-current={currentView === "settings" ? "page" : undefined}
              title="Pengaturan"
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer",
                currentView === "settings"
                  ? "bg-[var(--bg-surface)] text-[var(--bronze)] border border-[var(--border-champagne)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]",
              )}
            >
              <Settings className="w-4 h-4" />
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Keluar dari akun"
                aria-label="Keluar dari akun"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--status-danger-ink)] hover:bg-[var(--status-danger-bg)] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
