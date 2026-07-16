import React, { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { fmt, ReqStatus, TicketStatus } from "../lib/store";

/* ------------------------------ Badges ---------------------------------- */

const statusStyles: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  approved: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  rejected: "bg-rose-500/10 text-rose-300 border-rose-500/30",
  active: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  frozen: "bg-sky-500/10 text-sky-300 border-sky-500/30",
  completed: "bg-white/5 text-white/60 border-white/15",
  open: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  resolved: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  closed: "bg-white/5 text-white/50 border-white/15",
};

export function StatusBadge({ status }: { status: ReqStatus | TicketStatus | "active" | "frozen" | "completed" }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusStyles[status] ?? statusStyles.closed}`}>
      {status}
    </span>
  );
}

export function TypeBadge({ type }: { type: string }) {
  const map: Record<string, string> = {
    deposit: "text-emerald-300 bg-emerald-500/10",
    withdrawal: "text-rose-300 bg-rose-500/10",
    profit: "text-gold-400 bg-gold-500/10",
    loss: "text-rose-300 bg-rose-500/10",
    referral: "text-sky-300 bg-sky-500/10",
    vip: "text-purple-300 bg-purple-500/10",
    investment: "text-amber-200 bg-amber-500/10",
    investment_return: "text-gold-400 bg-gold-500/10",
    adjustment: "text-white/70 bg-white/5",
  };
  return (
    <span className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${map[type] ?? map.adjustment}`}>
      {type.replace("_", " ")}
    </span>
  );
}

/* ------------------------------ Cards ----------------------------------- */

export function StatCard({ icon, label, value, sub, accent }: {
  icon: React.ReactNode; label: string; value: string; sub?: string; accent?: boolean;
}) {
  return (
    <div className={`card card-hover p-5 ${accent ? "gold-ring" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">{label}</p>
          <p className={`mt-2 truncate text-xl font-extrabold md:text-2xl ${accent ? "gold-text" : "text-white"}`}>{value}</p>
          {sub && <p className="mt-1 text-xs text-white/40">{sub}</p>}
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-500/25 bg-gold-500/10 text-gold-400">
          {icon}
        </div>
      </div>
    </div>
  );
}

export function Usdt({ amount, sign }: { amount: number; sign?: "+" | "-" }) {
  return (
    <span className="font-semibold tabular-nums">
      {sign === "+" && <span className="text-emerald-400">+</span>}
      {sign === "-" && <span className="text-rose-400">−</span>}
      {fmt(amount)} <span className="text-[10px] font-bold text-gold-500/80">USDT</span>
    </span>
  );
}

/* ------------------------------ Forms ------------------------------------ */

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-white/50">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-white/35">{hint}</span>}
    </label>
  );
}

export function CopyBtn({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard?.writeText(text).catch(() => {}); setDone(true); setTimeout(() => setDone(false), 1500); }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-gold-500/30 px-2.5 py-1.5 text-xs font-semibold text-gold-400 transition hover:bg-gold-500/10"
    >
      {done ? <Check size={13} /> : <Copy size={13} />} {done ? "Copied" : "Copy"}
    </button>
  );
}

/* ------------------------------ Modal ------------------------------------ */

export function Modal({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className={`card relative max-h-[88vh] w-full ${wide ? "max-w-2xl" : "max-w-md"} overflow-y-auto p-6 scrollbar-slim animate-fade-up`}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-serif text-lg font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/5 hover:text-white"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ------------------------- Toast-style alerts ---------------------------- */

export function Alert({ kind, children }: { kind: "error" | "success" | "info"; children: React.ReactNode }) {
  const styles = {
    error: "border-rose-500/30 bg-rose-500/10 text-rose-200",
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
    info: "border-gold-500/30 bg-gold-500/10 text-gold-300",
  };
  return <div className={`rounded-xl border px-4 py-3 text-sm ${styles[kind]}`}>{children}</div>;
}

/* ------------------------------ Charts ----------------------------------- */

/** Lightweight SVG bar chart (no external deps). */
export function BarChart({ data, height = 160 }: { data: { label: string; value: number; color?: string }[]; height?: number }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="group flex flex-1 flex-col items-center gap-1.5">
          <span className="text-[10px] font-semibold text-white/60 opacity-0 transition group-hover:opacity-100">{fmt(d.value)}</span>
          <div
            className="w-full rounded-t-md transition-all duration-500"
            style={{
              height: `${Math.max((d.value / max) * (height - 44), 4)}px`,
              background: d.color ?? "linear-gradient(180deg, #f2d878, #b8912b)",
              boxShadow: "0 0 18px -6px rgba(212,175,55,0.5)",
            }}
          />
          <span className="text-[10px] text-white/40">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Simple donut chart. */
export function Donut({ segments, size = 140 }: { segments: { value: number; color: string; label: string }[]; size?: number }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  let acc = 0;
  const r = 42, c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        {segments.map((s, i) => {
          const frac = s.value / total;
          const dash = `${frac * c} ${c}`;
          const offset = -acc * c;
          acc += frac;
          return <circle key={i} cx="50" cy="50" r={r} fill="none" stroke={s.color} strokeWidth="10" strokeDasharray={dash} strokeDashoffset={offset} strokeLinecap="butt" />;
        })}
      </svg>
      <div className="space-y-1.5">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-xs text-white/60">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
            {s.label} <span className="font-semibold text-white/85">{fmt(s.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ Misc -------------------------------------- */

export function Empty({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-500/20 bg-gold-500/5 text-gold-500/60 text-xl">◆</div>
      <p className="text-sm text-white/40">{text}</p>
    </div>
  );
}

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-white md:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-white/45">{sub}</p>}
      </div>
      {actions}
    </div>
  );
}
