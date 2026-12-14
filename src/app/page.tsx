"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { MobileBottomNav } from "@/components/dashboard/MobileBottomNav";
import { HeroBanner } from "@/components/dashboard/HeroBanner";
import { EventCardsGrid } from "@/components/dashboard/EventCardsGrid";
import { SupportingDashboard } from "@/components/dashboard/SupportingDashboard";
import { DetailDrawer } from "@/components/dashboard/DetailDrawer";
import { eventsDatabase } from "@/data/weddingEvents";
import { useWeddingData } from "@/components/providers/WeddingDataProvider";
import { getStoredAuth, saveAuth, clearAuth } from "@/lib/auth";
import type { AuthUser } from "@/lib/auth";
import { WeddingAuthGate } from "@/components/auth/WeddingAuthGate";

function PageLoader() {
  return (
    <div className="py-12 flex flex-col items-center justify-center gap-3 text-[var(--ink-muted)]">
      <div className="w-7 h-7 border-2 border-[var(--champagne-soft)] border-t-[var(--bronze)] rounded-full animate-spin" />
      <span className="text-xs font-medium">Memuat modul...</span>
    </div>
  );
}

// Route-level code splitting for secondary views so initial Dashboard bundle stays fast
const EventDetailPage = dynamic(
  () => import("@/components/dashboard/EventDetailPage").then((m) => m.EventDetailPage),
  { loading: PageLoader },
);
const BudgetPage = dynamic(
  () => import("@/components/dashboard/BudgetPage").then((m) => m.BudgetPage),
  { loading: PageLoader },
);
const GuestsPage = dynamic(
  () => import("@/components/dashboard/GuestsPage").then((m) => m.GuestsPage),
  { loading: PageLoader },
);
const VendorsPage = dynamic(
  () => import("@/components/dashboard/VendorsPage").then((m) => m.VendorsPage),
  { loading: PageLoader },
);
const ChecklistPage = dynamic(
  () => import("@/components/dashboard/ChecklistPage").then((m) => m.ChecklistPage),
  { loading: PageLoader },
);
const TimelinePage = dynamic(
  () => import("@/components/dashboard/TimelinePage").then((m) => m.TimelinePage),
  { loading: PageLoader },
);
const SettingsPage = dynamic(
  () => import("@/components/dashboard/SettingsPage").then((m) => m.SettingsPage),
  { loading: PageLoader },
);
const ReportPage = dynamic(
  () => import("@/components/dashboard/ReportPage").then((m) => m.ReportPage),
  { loading: PageLoader },
);
const CommandPalette = dynamic(
  () => import("@/components/dashboard/CommandPalette").then((m) => m.CommandPalette),
);

const supportingViews = [
  "budget",
  "guests",
  "vendors",
  "checklist",
  "rundown",
  "settings",
  "report",
];

const SIDEBAR_COLLAPSED_KEY = "wedding-planner-sidebar-collapsed-v1";

export default function WeddingMasterDashboard() {
  const { data } = useWeddingData();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getStoredAuth());
  const [isAuthChecked, setIsAuthChecked] = useState(false);

  const [currentView, setCurrentView] = useState("overview");
  const [selectedDrawerEventId, setSelectedDrawerEventId] = useState<string | null>(null);
  const [activeEventDetailId, setActiveEventDetailId] = useState<string | null>(null);
  const [activeSupportingView, setActiveSupportingView] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAddView, setQuickAddView] = useState<string | null>(null);
  const [quickAddNonce, setQuickAddNonce] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAuthChecked(true);
      try {
        setSidebarCollapsed(window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1");
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleToggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleLogin = (user: AuthUser) => {
    saveAuth(user);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    clearAuth();
    setCurrentUser(null);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleOpenEventDetail = (eventId: string) => {
    if (eventsDatabase[eventId]) {
      setActiveSupportingView(null);
      setActiveEventDetailId(eventId);
      setCurrentView(eventId);
      setQuickAddView(null);
    }
  };

  const handleSelectSidebarView = (view: string) => {
    setQuickAddView(null);
    setCurrentView(view);

    if (eventsDatabase[view]) {
      setActiveSupportingView(null);
      setActiveEventDetailId(view);
    } else if (supportingViews.includes(view)) {
      setActiveEventDetailId(null);
      setActiveSupportingView(view);
    } else {
      setActiveEventDetailId(null);
      setActiveSupportingView(null);
    }
  };

  const handleQuickAdd = (view: string) => {
    setActiveEventDetailId(null);
    setActiveSupportingView(view);
    setCurrentView(view);
    setQuickAddView(view);
    setQuickAddNonce((previous) => previous + 1);
  };

  const baseEventData = activeEventDetailId ? eventsDatabase[activeEventDetailId] : null;
  const eventMeta =
    activeEventDetailId && data.eventMetas ? data.eventMetas[activeEventDetailId] : null;
  const activeEventData = baseEventData
    ? {
        ...baseEventData,
        ...(eventMeta
          ? {
              title: eventMeta.title,
              subtitle: eventMeta.subtitle,
              description: eventMeta.description,
              targetDate: eventMeta.time
                ? `${eventMeta.targetDate} • ${eventMeta.time}`
                : eventMeta.targetDate,
              location: eventMeta.location,
              picName: eventMeta.picName,
              picPhone: eventMeta.picPhone,
            }
          : {}),
      }
    : null;

  if (!isAuthChecked) {
    return (
      <div className="min-h-[100dvh] bg-[var(--bg-canvas)] flex flex-col items-center justify-center p-4">
        <div className="w-9 h-9 border-2 border-[var(--champagne-soft)] border-t-[var(--bronze)] rounded-full animate-spin mb-3" />
        <p className="text-sm font-serif font-semibold text-[var(--ink-secondary)]">
          Memuat Hari Bahagia A&amp;M...
        </p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <WeddingAuthGate
        masterKey={data.settings.accessKey || "AM2027"}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[var(--bg-canvas)] print:block print:h-auto print:overflow-visible">
      <Sidebar
        currentView={currentView}
        onSelectView={handleSelectSidebarView}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebarCollapse}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto custom-scrollbar print:overflow-visible print:h-auto">
        <Topbar
          currentView={currentView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onNavigate={handleSelectSidebarView}
          onQuickAdd={handleQuickAdd}
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        <main className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-7 pt-3.5 sm:pt-4 pb-24 md:pb-8 space-y-4 sm:space-y-5 print:px-0 print:pb-0 print:max-w-none">
          {activeSupportingView === "report" ? (
            <ReportPage
              onBack={() => {
                setActiveSupportingView(null);
                setCurrentView("overview");
              }}
            />
          ) : activeSupportingView === "settings" ? (
            <SettingsPage
              onBack={() => {
                setActiveSupportingView(null);
                setCurrentView("overview");
              }}
            />
          ) : activeSupportingView === "rundown" ? (
            <TimelinePage
              key={quickAddView === "rundown" ? `rundown-add-${quickAddNonce}` : "rundown"}
              initialShowAddForm={quickAddView === "rundown"}
              onBack={() => {
                setActiveSupportingView(null);
                setCurrentView("overview");
              }}
            />
          ) : activeSupportingView === "budget" ? (
            <BudgetPage
              key={quickAddView === "budget" ? `budget-add-${quickAddNonce}` : "budget"}
              initialShowAddForm={quickAddView === "budget"}
              onBack={() => {
                setActiveSupportingView(null);
                setCurrentView("overview");
              }}
            />
          ) : activeSupportingView === "guests" ? (
            <GuestsPage
              key={quickAddView === "guests" ? `guests-add-${quickAddNonce}` : "guests"}
              initialShowAddForm={quickAddView === "guests"}
              onBack={() => {
                setActiveSupportingView(null);
                setCurrentView("overview");
              }}
            />
          ) : activeSupportingView === "vendors" ? (
            <VendorsPage
              key={quickAddView === "vendors" ? `vendors-add-${quickAddNonce}` : "vendors"}
              initialShowAddForm={quickAddView === "vendors"}
              onBack={() => {
                setActiveSupportingView(null);
                setCurrentView("overview");
              }}
            />
          ) : activeSupportingView === "checklist" ? (
            <ChecklistPage
              key={quickAddView === "checklist" ? `checklist-add-${quickAddNonce}` : "checklist"}
              initialShowAddForm={quickAddView === "checklist"}
              onBack={() => {
                setActiveSupportingView(null);
                setCurrentView("overview");
              }}
            />
          ) : activeEventData ? (
            <EventDetailPage
              event={activeEventData}
              onBack={() => {
                setActiveEventDetailId(null);
                setCurrentView("overview");
              }}
            />
          ) : (
            <>
              <HeroBanner
                onNavigate={handleSelectSidebarView}
                onViewGuestDetail={() => handleSelectSidebarView("guests")}
              />

              <section>
                <EventCardsGrid
                  onSelectEvent={(id) => handleOpenEventDetail(id)}
                  onOpenQuickView={(id) => setSelectedDrawerEventId(id)}
                  selectedEventId={activeEventDetailId || undefined}
                />
              </section>

              <section>
                <SupportingDashboard
                  onDetailClick={(section) => {
                    if (supportingViews.includes(section)) {
                      handleSelectSidebarView(section);
                    } else {
                      setSelectedDrawerEventId(section);
                    }
                  }}
                />
              </section>
            </>
          )}
        </main>
      </div>

      <MobileBottomNav
        currentView={currentView}
        onSelectView={handleSelectSidebarView}
        onOpenMenu={() => setMobileMenuOpen(true)}
      />

      <DetailDrawer
        eventId={selectedDrawerEventId}
        onClose={() => setSelectedDrawerEventId(null)}
        onOpenEvent={(eventId) => {
          setSelectedDrawerEventId(null);
          handleOpenEventDetail(eventId);
        }}
      />

      {searchOpen && (
        <CommandPalette
          onClose={() => setSearchOpen(false)}
          onNavigate={handleSelectSidebarView}
        />
      )}
    </div>
  );
}
