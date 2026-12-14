"use client";

import React, { useState } from "react";
import {
  ClipboardList,
  Eye,
  EyeOff,
  Handshake,
  Heart,
  KeyRound,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { validatePasscode } from "@/lib/auth";
import type { AuthUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { AmRingsLogo } from "@/components/ui/Primitives";

interface WeddingAuthGateProps {
  masterKey?: string;
  onLogin: (user: AuthUser) => void;
}

const roleOptions = [
  { id: "Mempelai", label: "Mempelai", icon: Heart },
  { id: "Keluarga", label: "Keluarga", icon: Users },
  { id: "Wedding Organizer", label: "Tim WO", icon: ClipboardList },
  { id: "Panitia", label: "Panitia", icon: Handshake },
];

export function WeddingAuthGate({
  masterKey = "AM2027",
  onLogin,
}: WeddingAuthGateProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Mempelai");
  const [passcode, setPasscode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Masukkan nama atau panggilan Anda.");
      return;
    }

    if (!validatePasscode(passcode, masterKey)) {
      setError(
        "Kode akses tidak sesuai. Gunakan kode akses yang dibagikan oleh mempelai.",
      );
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      onLogin({
        name: trimmedName,
        role,
        loggedInAt: Date.now(),
      });
    }, 180);
  };

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center p-4 sm:p-6 bg-[var(--bg-canvas)] relative overflow-hidden">
      {/* Clean editorial linen & botanical sunlit backdrop */}
      <div
        className="absolute inset-0 bg-cover bg-right bg-no-repeat opacity-75 pointer-events-none"
        style={{ backgroundImage: `url('/editorial-botanical-hero.webp')` }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-br from-[#F8F5EF]/90 via-[#F8F5EF]/72 to-[#F8F5EF]/45 pointer-events-none"
        aria-hidden="true"
      />

      {/* Refined frosted glass invitation card */}
      <div className="w-full max-w-[420px] relative z-10 glass-panel rounded-2xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center text-[var(--bronze)] mb-2.5">
            <AmRingsLogo className="w-11 h-8" />
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--bronze)]">
            Wedding Planner • A &amp; M
          </p>
          <h1 className="font-serif text-[30px] sm:text-[34px] font-semibold text-[var(--ink-primary)] tracking-tight leading-tight mt-1">
            Hari Bahagia
          </h1>
          <p className="text-[12.5px] text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
            Ruang kerja pribadi untuk mempelai, keluarga, dan tim wedding organizer.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="auth-name"
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-secondary)] flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
              Nama / Panggilan
            </label>
            <input
              id="auth-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Contoh: Awan, Maria, atau Tim WO"
              required
              autoFocus
              className="field-input min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-secondary)] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
              Peran Anda
            </span>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Pilih peran Anda">
              {roleOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = role === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setRole(opt.id)}
                    className={cn(
                      "flex items-center justify-center gap-2 min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors border cursor-pointer",
                      isSelected
                        ? "bg-[var(--espresso)] text-[var(--bg-canvas)] border-[var(--espresso)]"
                        : "bg-[var(--bg-surface)]/85 text-[var(--ink-secondary)] border-[var(--border-default)] hover:border-[var(--champagne)] hover:text-[var(--ink-primary)]",
                    )}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="auth-passcode"
                className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-secondary)] flex items-center gap-1.5"
              >
                <KeyRound className="w-3.5 h-3.5 text-[var(--bronze)]" aria-hidden="true" />
                Kode Akses
              </label>
              <span className="text-[11px] text-[var(--ink-muted)]">
                Kunci pribadi A&amp;M
              </span>
            </div>
            <div className="relative">
              <input
                id="auth-passcode"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Masukkan kode akses"
                required
                className="field-input min-h-[44px] pr-11 font-mono tracking-wider"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                aria-label={showPassword ? "Sembunyikan kode akses" : "Tampilkan kode akses"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] text-xs text-[var(--status-danger-ink)]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[var(--espresso)] text-[var(--bg-canvas)] text-[13px] font-semibold tracking-wide hover:bg-[#493B33] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <span>{isLoading ? "Membuka Ruang Kerja..." : "Masuk ke Perencanaan A&M"}</span>
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--sage-ink)] shrink-0" aria-hidden="true" />
          <span>Sesi tersimpan lokal &amp; tersinkronisasi aman</span>
        </div>
      </div>
    </div>
  );
}
