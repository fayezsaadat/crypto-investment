import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell, ChevronDown, Crown, LogOut, Menu, Shield, X,
} from "lucide-react";
import { useAuth, useDB } from "../lib/auth";
import { userStats, fmt } from "../lib/store";

/* ------------------------------ Logo ------------------------------------- */

export function Logo({ small }: { small?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-500/40 bg-gradient-to-br from-gold-500/25 to-transparent shadow-[0_0_20px_-4px_rgba(212,175,55,0.5)]">
        <Crown size={18} className="text-gold-400" />
      </div>
      {!small && (
        <div className="leading-tight">
          <span className="font-serif text-lg font-bold tracking-wide text-white">Aurum<span className="gold-text">Vault</span></span>
          <span className="block text-[9px] uppercase tracking-[0.3em] text-gold-500/70">USDT Capital</span>
        </div>
      )}
    </Link>
  );
}

/* --------------------------- Public layout -------------------------------- */

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/plans", label: "Investment Plans" },
  { to: "/vip", label: "VIP Membership" },
  { to: "/referral", label: "Referral" },
  { to: "/contact", label: "Contact" },
];

export function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-ink-950">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-gold-500/10 bg-ink-950/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {publicLinks.map(l => (
              <NavLink key={l.to} to={l.to} end={l.to === "/"}
                className={({ isActive }) => `rounded-lg px-3.5 py-2 text-sm font-medium transition ${isActive ? "text-gold-400" : "text-white/60 hover:text-white"}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            {user ? (
              <Link to={user.role === "admin" ? "/admin" : "/dashboard"} className="gold-btn rounded-xl px-5 py-2.5 text-sm">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="ghost-btn rounded-xl px-5 py-2.5 text-sm font-semibold">Sign In</Link>
                <Link to="/register" className="gold-btn rounded-xl px-5 py-2.5 text-sm">Get Started</Link>
              </>
            )}
          </div>
          <button className="rounded-lg p-2 text-white/70 lg:hidden" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <div className="border-t border-gold-500/10 bg-ink-900 px-4 py-4 lg:hidden animate-fade-up">
            {publicLinks.map(l => (
              <NavLink key={l.to} to={l.to} end={l.to === "/"} onClick={() => setOpen(false)}
                className={({ isActive }) => `block rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? "bg-gold-500/10 text-gold-400" : "text-white/70"}`}>
                {l.label}
              </NavLink>
            ))}
            <div className="mt-3 flex gap-3">
              <Link to="/login" onClick={() => setOpen(false)} className="ghost-btn flex-1 rounded-xl px-4 py-2.5 text-center text-sm font-semibold">Sign In</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="gold-btn flex-1 rounded-xl px-4 py-2.5 text-center text-sm">Get Started</Link>
            </div>
          </div>
        )}
      </header>
      <main className="pt-16"><Outlet /></main>
      <PublicFooter />
    </div>
  );
}

function PublicFooter() {
  return (
    <footer className="border-t border-gold-500/10 bg-ink-900">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 md:px-6">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-white/40">
            AurumVault is a premium international USDT investment platform serving clients in 140+ countries with institutional-grade digital asset strategies.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-gold-500">Platform</h4>
          {publicLinks.slice(1).map(l => <Link key={l.to} to={l.to} className="block py-1.5 text-sm text-white/50 transition hover:text-gold-400">{l.label}</Link>)}
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-gold-500">Legal</h4>
          <Link to="/terms" className="block py-1.5 text-sm text-white/50 transition hover:text-gold-400">Terms & Conditions</Link>
          <Link to="/privacy" className="block py-1.5 text-sm text-white/50 transition hover:text-gold-400">Privacy Policy</Link>
          <Link to="/contact" className="block py-1.5 text-sm text-white/50 transition hover:text-gold-400">Compliance</Link>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-gold-500">Contact</h4>
          <p className="py-1.5 text-sm text-white/50">support@aurumvault.com</p>
          <p className="py-1.5 text-sm text-white/50">24/7 Global Support Desk</p>
          <div className="mt-3 flex gap-2">
            {["𝕏", "in", "tg", "yt"].map(s => (
              <span key={s} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-gold-500/25 text-xs font-bold text-gold-400 transition hover:bg-gold-500/10">{s}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="gold-line" />
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-white/30 md:px-6">
        <span>© {new Date().getFullYear()} AurumVault Capital Ltd. All rights reserved.</span>
        <span>Digital assets carry risk. Invest responsibly.</span>
      </div>
    </footer>
  );
}

/* -------------------------- Dashboard layout ------------------------------ */

export interface NavItem { to: string; label: string; icon: React.ReactNode; }

export function DashboardLayout({ items, title, isAdmin }: { items: NavItem[]; title: string; isAdmin?: boolean }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const { user, logout } = useAuth();
  const db = useDB();
  const nav = useNavigate();
  if (!user) return null;

  const unread = db.notices.filter(n => (n.userId === user.id || n.userId === "all") && !n.read).length;
  const balance = user.role === "user" ? userStats(user.id).total : null;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-gold-500/10 px-5">
        <Logo />
      </div>
      <div className="mx-5 mt-5 rounded-xl border border-gold-500/20 bg-gradient-to-br from-gold-500/10 to-transparent p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-500/80">{isAdmin ? "Administrator" : "Wallet Balance"}</p>
        {isAdmin
          ? <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-white"><Shield size={14} className="text-gold-400" /> Full Access</p>
          : <p className="mt-1 text-lg font-extrabold text-white">{fmt(balance ?? 0)} <span className="text-xs text-gold-500">USDT</span></p>}
      </div>
      <nav className="mt-4 flex-1 space-y-0.5 overflow-y-auto px-3 pb-6 scrollbar-slim">
        {items.map(it => (
          <NavLink key={it.to} to={it.to} end={it.to.split("/").length <= 2 || it.to === "/dashboard" || it.to === "/admin"}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-gradient-to-r from-gold-500/20 to-transparent text-gold-300 shadow-[inset_2px_0_0_0_#d4af37]"
                  : "text-white/55 hover:bg-white/5 hover:text-white"}`}>
            {it.icon}{it.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-gold-500/10 p-3">
        <button onClick={() => { logout(); nav("/"); }}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/55 transition hover:bg-rose-500/10 hover:text-rose-300">
          <LogOut size={17} /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ink-950">
      {/* Sidebar — desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-gold-500/10 bg-ink-900 lg:block">{sidebar}</aside>
      {/* Sidebar — mobile */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-ink-900 shadow-2xl animate-fade-up">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gold-500/10 bg-ink-950/85 px-4 backdrop-blur-xl md:px-6">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 text-white/70 lg:hidden" onClick={() => setOpen(true)}><Menu size={20} /></button>
            <h2 className="hidden text-sm font-semibold uppercase tracking-[0.2em] text-white/40 sm:block">{title}</h2>
          </div>
          <div className="flex items-center gap-2.5">
            <Link to={isAdmin ? "/admin/notifications" : "/dashboard/notifications"}
              className="relative rounded-xl border border-white/10 p-2.5 text-white/60 transition hover:border-gold-500/40 hover:text-gold-400">
              <Bell size={17} />
              {unread > 0 && <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-gold-500 px-1 text-[9px] font-bold text-black">{unread}</span>}
            </Link>
            <div className="relative">
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2.5 rounded-xl border border-white/10 py-1.5 pl-1.5 pr-3 transition hover:border-gold-500/40">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-gold-400 to-gold-700 text-sm font-extrabold text-black">
                  {user.name.charAt(0)}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-xs font-bold text-white">{user.name.split(" ")[0]}</span>
                  <span className="block text-[10px] uppercase tracking-wider text-gold-500/70">{user.role}</span>
                </span>
                <ChevronDown size={14} className="text-white/40" />
              </button>
              {menu && (
                <div className="card absolute right-0 mt-2 w-52 p-2 animate-fade-up" onMouseLeave={() => setMenu(false)}>
                  <p className="truncate px-3 py-2 text-xs text-white/40">{user.email}</p>
                  {!isAdmin && <Link to="/dashboard/profile" onClick={() => setMenu(false)} className="block rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/5">Profile Settings</Link>}
                  {isAdmin && <Link to="/admin/settings" onClick={() => setMenu(false)} className="block rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/5">Platform Settings</Link>}
                  <button onClick={() => { logout(); nav("/"); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-rose-300 hover:bg-rose-500/10">Sign Out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 md:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
