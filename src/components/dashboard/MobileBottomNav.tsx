"use client";

import React from "react";
import {
  CheckSquare,
  LayoutDashboard,
  Menu,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileBottomNavProps {
  currentView: string;
  onSelectView: (view: string) => void;
  onOpenMenu: () => void;
}

const navItems = [
  { id: "overview", label: "Beranda", icon: LayoutDashboard },
  { id: "budget", label: "Budget", icon: Wallet },
  { id: "checklist", label: "Checklist", icon: CheckSquare },
  { id: "guests", label: "Tamu", icon: Users },
];

export function MobileBottomNav({
  currentView,
  onSelectView,
  onOpenMenu,
}: MobileBottomNavProps) {
  const isMenuGroupActive = !navItems.some((item) => item.id === currentView);

  return (
    <nav
      aria-label="Navigasi cepat mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 glass-panel border-t border-[var(--border-subtle)] pb-safe print:hidden"
    >
      <div className="grid grid-cols-5 h-[56px] max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors cursor-pointer",
                isActive
                  ? "text-[var(--espresso)] font-semibold"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]",
              )}
            >
              {isActive && (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-[2.5px] rounded-full bg-[var(--bronze)]"
                  aria-hidden="true"
                />
              )}
              <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="text-[10.5px] leading-none">{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Buka menu lainnya"
          className={cn(
            "relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors cursor-pointer",
            isMenuGroupActive
              ? "text-[var(--espresso)] font-semibold"
              : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]",
          )}
        >
          {isMenuGroupActive && (
            <span
              className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-[2.5px] rounded-full bg-[var(--bronze)]"
              aria-hidden="true"
            />
          )}
          <Menu className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10.5px] leading-none">Menu</span>
        </button>
      </div>
    </nav>
  );
}
