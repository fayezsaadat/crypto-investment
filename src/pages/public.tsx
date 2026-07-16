import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Award, BadgeCheck, BarChart3, ChevronDown, Clock, Crown, Globe2,
  Landmark, Lock, Mail, MessageSquare, Quote, ShieldCheck, Sparkles, TrendingUp,
  UserPlus, Users, Vault, Wallet, Zap,
} from "lucide-react";
import { useDB } from "../lib/auth";
import { fmt } from "../lib/store";

/* ------------------------------ Shared bits ------------------------------ */

function SectionTitle({ kicker, title, sub }: { kicker: string; title: React.ReactNode; sub?: string }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.35em] text-gold-500">{kicker}</p>
      <h2 className="font-serif text-3xl font-semibold text-white md:text-4xl">{title}</h2>
      {sub && <p className="mt-4 text-sm leading-relaxed text-white/45 md:text-base">{sub}</p>}
    </div>
  );
}

/* --------------------------------- HOME ---------------------------------- */

export function HomePage() {
  const db = useDB();
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="hero-grid-bg absolute inset-0" />
        <div className="absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gold-500/10 blur-[140px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-16 md:px-6 lg:grid-cols-2 lg:pt-24">
          <div className="animate-fade-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/5 px-4 py-1.5 text-xs font-semibold text-gold-400">
              <Sparkles size={13} /> Trusted by 84,000+ investors in 140+ countries
            </div>
            <h1 className="font-serif text-4xl font-semibold leading-[1.12] text-white md:text-5xl xl:text-6xl">
              Grow Your Wealth in <span className="gold-text">USDT</span> with Institutional Precision
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/50 md:text-lg">
              AurumVault delivers professionally managed digital-asset strategies, VIP privileges and multi-level
              referral earnings — all denominated in USDT, the world's most liquid stablecoin.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/register" className="gold-btn inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm">
                Start Investing <ArrowRight size={16} />
              </Link>
              <Link to="/plans" className="ghost-btn inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold">
                View Plans
              </Link>
            </div>
            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-gold-500/10 pt-8">
              {[["$412M+", "Assets Under Management"], ["99.98%", "Platform Uptime"], ["24/7", "Global Support"]].map(([v, l]) => (
                <div key={l}>
                  <p className="text-xl font-extrabold text-white md:text-2xl">{v}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-white/35">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="animate-float">
              <img src="/images/hero-coin.png" alt="USDT gold coin" className="mx-auto w-full max-w-lg drop-shadow-[0_30px_60px_rgba(212,175,55,0.25)]" />
            </div>
            <div className="card absolute left-0 top-10 px-5 py-4 animate-fade-up gold-ring">
              <p className="text-[10px] uppercase tracking-widest text-white/40">Portfolio Value</p>
              <p className="text-lg font-extrabold gold-text">+38,240.00 USDT</p>
            </div>
            <div className="card absolute bottom-14 right-0 px-5 py-4 animate-fade-up">
              <div className="flex items-center gap-2 text-emerald-400"><TrendingUp size={16} /><span className="text-sm font-bold">+18.6% YTD</span></div>
              <p className="text-[10px] uppercase tracking-widest text-white/40">Flagship Strategy</p>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO STRIP */}
      <section className="border-y border-gold-500/10 bg-ink-900/60">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 md:grid-cols-3 md:px-6">
          {[
            { icon: <Vault size={20} />, t: "Cold-Storage Custody", d: "95% of client USDT secured in multi-signature cold wallets." },
            { icon: <BadgeCheck size={20} />, t: "Regulated Framework", d: "Operating under international digital-asset compliance standards." },
            { icon: <Zap size={20} />, t: "Fast Settlements", d: "Deposits credited on approval; withdrawals processed within hours." },
          ].map(x => (
            <div key={x.t} className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-400">{x.icon}</div>
              <div><p className="font-semibold text-white">{x.t}</p><p className="mt-1 text-sm text-white/45">{x.d}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <SectionTitle kicker="Why AurumVault" title={<>Built for the <span className="gold-text">Serious Investor</span></>}
          sub="Every layer of our platform — from custody to strategy execution — is engineered to protect and compound your capital." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: <ShieldCheck size={22} />, t: "Bank-Grade Security", d: "2FA, encrypted infrastructure, withdrawal whitelisting and continuous audit logging." },
            { icon: <BarChart3 size={22} />, t: "Managed Strategies", d: "Quant-driven portfolios managed by a team with 40+ years of combined market experience." },
            { icon: <Globe2 size={22} />, t: "Truly International", d: "Serving clients across 140+ countries with multi-network USDT support (TRC20, ERC20, BEP20)." },
            { icon: <Clock size={22} />, t: "Transparent Reporting", d: "Real-time dashboard with full transaction history, profit entries and audit-friendly records." },
          ].map((x, i) => (
            <div key={x.t} className="card card-hover p-6" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-400">{x.icon}</div>
              <h3 className="font-semibold text-white">{x.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/45">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PLANS PREVIEW */}
      <section className="border-y border-gold-500/10 bg-ink-900/40 py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <SectionTitle kicker="Investment Highlights" title={<>Curated <span className="gold-text">USDT Strategies</span></>}
            sub="Choose the strategy that matches your capital and horizon. All returns are illustrative and managed by our investment desk." />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {db.plans.filter(p => p.enabled).map((p, i) => (
              <div key={p.id} className={`card card-hover relative p-6 ${i === 1 ? "gold-ring" : ""}`}>
                {i === 1 && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-gold-400 to-gold-600 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-black">Most Popular</span>}
                <p className="text-xs uppercase tracking-[0.2em] text-gold-500/80">{p.tagline}</p>
                <h3 className="mt-2 font-serif text-xl font-semibold text-white">{p.name}</h3>
                <p className="mt-4 text-3xl font-extrabold gold-text">{p.dailyReturnPct}%<span className="text-sm font-semibold text-white/40"> /day</span></p>
                <ul className="mt-5 space-y-2 text-sm text-white/55">
                  <li className="flex justify-between"><span>Minimum</span><span className="font-semibold text-white">{fmt(p.min)} USDT</span></li>
                  <li className="flex justify-between"><span>Maximum</span><span className="font-semibold text-white">{fmt(p.max)} USDT</span></li>
                  <li className="flex justify-between"><span>Duration</span><span className="font-semibold text-white">{p.durationDays} days</span></li>
                  <li className="flex justify-between"><span>VIP Required</span><span className="font-semibold text-white">{p.vipRequired ? db.vipTiers.find(v => v.id === p.vipRequired)?.name : "None"}</span></li>
                </ul>
                <Link to="/register" className={`${i === 1 ? "gold-btn" : "ghost-btn"} mt-6 block rounded-xl py-2.5 text-center text-sm font-bold`}>Invest Now</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VIP PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <SectionTitle kicker="VIP Membership" title={<>Unlock <span className="gold-text">Elite Privileges</span></>}
          sub="Elevate your account with VIP tiers offering boosted yields, higher referral commissions and private strategies." />
        <div className="grid gap-6 md:grid-cols-3">
          {db.vipTiers.map((v, i) => (
            <div key={v.id} className={`card card-hover p-7 ${i === 2 ? "gold-ring bg-gradient-to-b from-gold-500/10 to-transparent" : ""}`}>
              <Crown size={26} className={i === 2 ? "text-gold-400" : "text-white/30"} />
              <h3 className="mt-3 font-serif text-2xl font-semibold text-white">{v.name}</h3>
              <p className="mt-2 text-2xl font-extrabold gold-text">{fmt(v.price)} <span className="text-sm text-white/40">USDT</span></p>
              <ul className="mt-5 space-y-2.5">
                {v.benefits.map(b => (
                  <li key={b} className="flex items-start gap-2 text-sm text-white/55"><BadgeCheck size={15} className="mt-0.5 shrink-0 text-gold-500" />{b}</li>
                ))}
              </ul>
              <Link to="/vip" className="ghost-btn mt-7 block rounded-xl py-2.5 text-center text-sm font-bold">Explore {v.name}</Link>
            </div>
          ))}
        </div>
      </section>

      {/* REFERRAL */}
      <section className="border-y border-gold-500/10 bg-ink-900/40 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-6 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.35em] text-gold-500">Referral Program</p>
            <h2 className="font-serif text-3xl font-semibold text-white md:text-4xl">Earn Up to <span className="gold-text">12% Commission</span> on Every Referral Deposit</h2>
            <p className="mt-5 text-sm leading-relaxed text-white/50 md:text-base">
              Share your personal referral link and earn instant USDT commissions each time your network deposits.
              VIP members enjoy elevated commission rates and team-building bonuses.
            </p>
            <div className="mt-8 space-y-4">
              {[
                { icon: <UserPlus size={18} />, t: "Invite", d: "Share your unique AurumVault referral code or link." },
                { icon: <Wallet size={18} />, t: "They Deposit", d: "Your referral funds their account with USDT." },
                { icon: <TrendingUp size={18} />, t: "You Earn", d: "Commission credited instantly to your wallet — withdraw anytime." },
              ].map((s, i) => (
                <div key={s.t} className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-400">{s.icon}</div>
                  <div><p className="font-semibold text-white">{i + 1}. {s.t}</p><p className="text-sm text-white/45">{s.d}</p></div>
                </div>
              ))}
            </div>
            <Link to="/referral" className="gold-btn mt-9 inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm">Referral Details <ArrowRight size={15} /></Link>
          </div>
          <div className="card gold-ring p-8">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-500">Commission Tiers</p>
            <div className="mt-6 space-y-4">
              {[["Standard Member", 5], ["Gold VIP", 6], ["Platinum VIP", 8], ["Black Elite VIP", 12]].map(([label, pct]) => (
                <div key={label as string}>
                  <div className="mb-1.5 flex justify-between text-sm"><span className="text-white/60">{label}</span><span className="font-bold gold-text">{pct}%</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-300" style={{ width: `${(pct as number) / 12 * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="gold-line my-6" />
            <p className="text-sm text-white/45">Top referrer last month earned <span className="font-bold text-white">14,820 USDT</span> in commissions.</p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <SectionTitle kicker="Trust & Reputation" title={<>What Our <span className="gold-text">Investors Say</span></>} />
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { n: "Daniel K.", c: "Switzerland", q: "The transparency is what sold me. Every profit entry, every fee — visible in my dashboard. Withdrawals approved in under 4 hours.", r: "Platinum Member" },
            { n: "Fatima A.", c: "UAE", q: "I moved from a traditional wealth manager to AurumVault. The Black Elite desk treats you like a private-bank client.", r: "Black Elite Member" },
            { n: "Marcus T.", c: "Singapore", q: "The referral program alone pays for my VIP membership. Elegant platform, responsive support, consistent execution.", r: "Gold Member" },
          ].map(t => (
            <div key={t.n} className="card card-hover p-7">
              <Quote size={22} className="text-gold-500/50" />
              <p className="mt-4 text-sm leading-relaxed text-white/60">“{t.q}”</p>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-700 font-extrabold text-black">{t.n[0]}</span>
                <div><p className="text-sm font-bold text-white">{t.n} · {t.c}</p><p className="text-xs text-gold-500/80">{t.r}</p></div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[[<Users size={18} key="a" />, "84,000+", "Active Investors"], [<Landmark size={18} key="b" />, "$412M+", "Assets Managed"], [<Award size={18} key="c" />, "4.9/5", "Client Rating"], [<Lock size={18} key="d" />, "0", "Security Breaches"]].map(([ic, v, l], i) => (
            <div key={i} className="card p-5 text-center">
              <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-gold-500/10 text-gold-400">{ic}</div>
              <p className="text-xl font-extrabold text-white">{v}</p>
              <p className="text-[11px] uppercase tracking-wider text-white/35">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-gold-500/10 bg-ink-900/40 py-20">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <SectionTitle kicker="FAQ" title={<>Frequently Asked <span className="gold-text">Questions</span></>} />
          <FAQ />
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gold-500/5 to-transparent" />
        <div className="relative mx-auto max-w-3xl px-4 text-center md:px-6">
          <Crown size={36} className="mx-auto text-gold-400" />
          <h2 className="mt-5 font-serif text-3xl font-semibold text-white md:text-4xl">Your Capital Deserves a <span className="gold-text">Vault</span></h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-white/50 md:text-base">Open your account in under two minutes. Deposit USDT, choose a strategy, and watch your portfolio grow.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/register" className="gold-btn animate-pulse-gold rounded-xl px-8 py-3.5 text-sm">Create Free Account</Link>
            <Link to="/contact" className="ghost-btn rounded-xl px-8 py-3.5 text-sm font-semibold">Talk to an Advisor</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export function FAQ() {
  const [open, setOpen] = useState(0);
  const faqs = [
    { q: "What currency does the platform use?", a: "All balances, deposits, withdrawals, investment plans and VIP memberships are denominated in USDT (Tether). We support TRC20, ERC20 and BEP20 networks." },
    { q: "How do deposits work?", a: "Submit a deposit request with your transaction hash from your dashboard. Our finance team verifies it on-chain and credits your wallet upon approval — typically within 1–3 hours." },
    { q: "How long do withdrawals take?", a: "Withdrawal requests are reviewed by our compliance desk. Once approved, funds are broadcast to your USDT wallet within 1–3 hours. Black Elite members enjoy priority processing with zero fees." },
    { q: "Is my capital safe?", a: "95% of client assets are held in multi-signature cold storage. Platform access is protected with password hashing, 2FA and role-based permissions, with full audit logging of every transaction." },
    { q: "How does the referral program pay?", a: "You earn a commission (5%–12% depending on your VIP tier) on every approved deposit made by users who registered with your referral code. Commissions are credited instantly in USDT." },
    { q: "Can I lose money?", a: "Yes. Digital-asset strategies carry market risk and returns are not guaranteed. Profit and loss entries are transparently recorded to your account. Never invest more than you can afford to lose." },
  ];
  return (
    <div className="space-y-3">
      {faqs.map((f, i) => (
        <div key={i} className="card overflow-hidden">
          <button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between px-6 py-4 text-left">
            <span className="pr-4 text-sm font-semibold text-white md:text-base">{f.q}</span>
            <ChevronDown size={18} className={`shrink-0 text-gold-500 transition-transform ${open === i ? "rotate-180" : ""}`} />
          </button>
          {open === i && <div className="px-6 pb-5 text-sm leading-relaxed text-white/50 animate-fade-up">{f.a}</div>}
        </div>
      ))}
    </div>
  );
}

/* --------------------------------- ABOUT --------------------------------- */

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <SectionTitle kicker="About AurumVault" title={<>A Private-Bank Standard for <span className="gold-text">Digital Wealth</span></>}
        sub="Founded in 2019 by veterans of institutional asset management, AurumVault bridges traditional wealth discipline with the efficiency of stablecoin finance." />
      <div className="grid gap-6 lg:grid-cols-3">
        {[
          { t: "Our Mission", d: "Make institutional-grade USDT investment strategies accessible to individual investors worldwide, with total transparency on every transaction." },
          { t: "Our Team", d: "Portfolio managers, quants and security engineers from leading banks and exchanges, executing strategies across market cycles since 2019." },
          { t: "Our Standards", d: "Segregated client custody, continuous audit logging, role-based internal controls and a compliance-first culture across all jurisdictions." },
        ].map(x => (
          <div key={x.t} className="card card-hover p-8">
            <h3 className="font-serif text-xl font-semibold gold-text">{x.t}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/50">{x.d}</p>
          </div>
        ))}
      </div>
      <div className="card mt-8 grid gap-8 p-8 md:grid-cols-4 md:p-10">
        {[["2019", "Founded in London"], ["140+", "Countries Served"], ["$412M", "Assets Managed"], ["112", "Team Members"]].map(([v, l]) => (
          <div key={l} className="text-center"><p className="text-3xl font-extrabold gold-text">{v}</p><p className="mt-1 text-xs uppercase tracking-wider text-white/40">{l}</p></div>
        ))}
      </div>
      <div className="mt-16 grid items-center gap-10 lg:grid-cols-2">
        <img src="/images/hero-coin.png" alt="AurumVault" className="mx-auto w-full max-w-md animate-float" />
        <div>
          <h3 className="font-serif text-2xl font-semibold text-white">Why USDT?</h3>
          <p className="mt-4 text-sm leading-relaxed text-white/50">
            USDT is the most liquid digital dollar in the world — settled 24/7, accepted globally, and free from banking
            delays. Denominating our entire platform in USDT means your principal, profits and referral earnings hold a
            stable dollar value while remaining instantly transferable across borders.
          </p>
          <ul className="mt-6 space-y-3">
            {["Stable dollar-pegged accounting for all balances", "Multi-network support: TRC20 · ERC20 · BEP20", "24/7 borderless deposits and withdrawals", "No FX friction for international investors"].map(x => (
              <li key={x} className="flex items-start gap-2.5 text-sm text-white/60"><BadgeCheck size={16} className="mt-0.5 shrink-0 text-gold-500" />{x}</li>
            ))}
          </ul>
          <Link to="/register" className="gold-btn mt-8 inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm">Join AurumVault <ArrowRight size={15} /></Link>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- PLANS --------------------------------- */

export function PlansPage() {
  const db = useDB();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <SectionTitle kicker="Investment Plans" title={<>Strategies for Every <span className="gold-text">Ambition</span></>}
        sub="Each plan is professionally managed by our investment desk. Returns are illustrative targets — profit and loss are transparently recorded to your account." />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {db.plans.filter(p => p.enabled).map((p, i) => (
          <div key={p.id} className={`card card-hover p-7 ${i === 1 ? "gold-ring" : ""}`}>
            <p className="text-xs uppercase tracking-[0.2em] text-gold-500/80">{p.tagline}</p>
            <h3 className="mt-2 font-serif text-2xl font-semibold text-white">{p.name}</h3>
            <p className="mt-5 text-4xl font-extrabold gold-text">{p.dailyReturnPct}%</p>
            <p className="text-xs uppercase tracking-wider text-white/40">expected daily return</p>
            <div className="gold-line my-5" />
            <ul className="space-y-2.5 text-sm text-white/55">
              <li className="flex justify-between"><span>Min investment</span><span className="font-semibold text-white">{fmt(p.min)} USDT</span></li>
              <li className="flex justify-between"><span>Max investment</span><span className="font-semibold text-white">{fmt(p.max)} USDT</span></li>
              <li className="flex justify-between"><span>Duration</span><span className="font-semibold text-white">{p.durationDays} days</span></li>
              <li className="flex justify-between"><span>Capital return</span><span className="font-semibold text-white">End of term</span></li>
              <li className="flex justify-between"><span>VIP required</span><span className="font-semibold text-white">{p.vipRequired ? db.vipTiers.find(v => v.id === p.vipRequired)?.name : "None"}</span></li>
            </ul>
            <Link to="/register" className="gold-btn mt-7 block rounded-xl py-3 text-center text-sm">Invest in {p.name}</Link>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-white/30">
        Risk disclosure: digital asset investments carry risk of loss. Expected returns are targets, not guarantees.
        AurumVault records both profit and loss entries transparently to client accounts.
      </p>
    </div>
  );
}

/* ---------------------------------- VIP ---------------------------------- */

export function VipPublicPage() {
  const db = useDB();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <SectionTitle kicker="VIP Membership" title={<>The <span className="gold-text">Inner Circle</span> of AurumVault</>}
        sub="VIP tiers unlock boosted yields, elevated referral commissions, exclusive plans and white-glove service." />
      <div className="grid gap-6 lg:grid-cols-3">
        {db.vipTiers.map((v, i) => (
          <div key={v.id} className={`card card-hover relative p-8 ${i === 2 ? "gold-ring bg-gradient-to-b from-gold-500/10 to-transparent" : ""}`}>
            {i === 2 && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-gold-400 to-gold-600 px-4 py-1 text-[10px] font-extrabold uppercase tracking-wider text-black">Flagship</span>}
            <Crown size={30} className={i === 2 ? "text-gold-400" : "text-white/30"} />
            <h3 className="mt-4 font-serif text-3xl font-semibold text-white">{v.name}</h3>
            <p className="mt-3 text-3xl font-extrabold gold-text">{fmt(v.price)} <span className="text-sm font-semibold text-white/40">USDT</span></p>
            <p className="mt-1 text-xs text-white/40">one-time membership · {v.referralBonusPct}% referral commission</p>
            <div className="gold-line my-6" />
            <ul className="space-y-3">
              {v.benefits.map(b => <li key={b} className="flex items-start gap-2.5 text-sm text-white/60"><BadgeCheck size={16} className="mt-0.5 shrink-0 text-gold-500" />{b}</li>)}
            </ul>
            <Link to="/register" className={`${i === 2 ? "gold-btn" : "ghost-btn"} mt-8 block rounded-xl py-3 text-center text-sm font-bold`}>Become {v.name}</Link>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------- REFERRAL --------------------------------- */

export function ReferralPublicPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <SectionTitle kicker="Referral Program" title={<>Turn Your Network into <span className="gold-text">Net Worth</span></>}
        sub="Earn instant USDT commissions on every approved deposit from your referrals — for life." />
      <div className="grid gap-6 md:grid-cols-3">
        {[
          { icon: <UserPlus size={22} />, t: "1 · Share Your Link", d: "Every account receives a unique referral code and shareable link from the dashboard." },
          { icon: <Wallet size={22} />, t: "2 · Referrals Deposit", d: "When your invitee's USDT deposit is approved, your commission is calculated automatically." },
          { icon: <TrendingUp size={22} />, t: "3 · Earn Forever", d: "5%–12% commission credited instantly to your wallet, withdrawable at any time." },
        ].map(x => (
          <div key={x.t} className="card card-hover p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-500/30 bg-gold-500/10 text-gold-400">{x.icon}</div>
            <h3 className="font-semibold text-white">{x.t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/45">{x.d}</p>
          </div>
        ))}
      </div>
      <div className="card mt-10 overflow-x-auto p-6 md:p-8">
        <h3 className="mb-4 font-serif text-xl font-semibold text-white">Commission Schedule</h3>
        <table className="table-premium w-full min-w-[480px]">
          <thead><tr><th>Membership</th><th>Commission Rate</th><th>Example: 10,000 USDT deposit</th></tr></thead>
          <tbody>
            {[["Standard", "5%", "500 USDT"], ["Gold VIP", "6%", "600 USDT"], ["Platinum VIP", "8%", "800 USDT"], ["Black Elite VIP", "12%", "1,200 USDT"]].map(r => (
              <tr key={r[0]}><td className="font-semibold text-white">{r[0]}</td><td className="gold-text font-bold">{r[1]}</td><td>{r[2]}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-10 text-center">
        <Link to="/register" className="gold-btn inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm">Get Your Referral Link <ArrowRight size={15} /></Link>
      </div>
    </div>
  );
}

/* -------------------------------- CONTACT --------------------------------- */

export function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <SectionTitle kicker="Contact & Support" title={<>We're Here <span className="gold-text">24/7</span></>}
        sub="Reach our global support desk any time. Registered clients can also open support tickets directly from the dashboard." />
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          {[
            { icon: <Mail size={18} />, t: "Email", d: "support@aurumvault.com" },
            { icon: <MessageSquare size={18} />, t: "Dashboard Tickets", d: "Priority chat-style support for clients" },
            { icon: <Globe2 size={18} />, t: "Headquarters", d: "1 Mayfair Place, London W1J 8AJ, United Kingdom" },
            { icon: <Clock size={18} />, t: "Availability", d: "24 hours a day · 7 days a week · 365 days a year" },
          ].map(x => (
            <div key={x.t} className="card flex items-start gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-500/30 bg-gold-500/10 text-gold-400">{x.icon}</div>
              <div><p className="font-semibold text-white">{x.t}</p><p className="mt-0.5 text-sm text-white/45">{x.d}</p></div>
            </div>
          ))}
        </div>
        <div className="card p-7 lg:col-span-3">
          {sent ? (
            <div className="py-16 text-center animate-fade-up">
              <BadgeCheck size={44} className="mx-auto text-gold-400" />
              <h3 className="mt-4 font-serif text-2xl text-white">Message Received</h3>
              <p className="mt-2 text-sm text-white/45">Our team will respond within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={e => { e.preventDefault(); setSent(true); }} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input className="input" placeholder="Full name" required />
                <input className="input" type="email" placeholder="Email address" required />
              </div>
              <input className="input" placeholder="Subject" required />
              <textarea className="input min-h-36" placeholder="How can we help you?" required />
              <button className="gold-btn w-full rounded-xl py-3 text-sm">Send Message</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ LEGAL PAGES -------------------------------- */

function LegalShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <h1 className="font-serif text-3xl font-semibold text-white md:text-4xl">{title}</h1>
      <div className="gold-line my-6" />
      <div className="space-y-5 text-sm leading-relaxed text-white/50">{children}</div>
    </div>
  );
}

export function TermsPage() {
  return (
    <LegalShell title="Terms & Conditions">
      <p><strong className="text-white">1. Platform.</strong> AurumVault provides USDT-denominated investment services. By registering, you confirm you are of legal age in your jurisdiction and that use of digital-asset services is lawful where you reside.</p>
      <p><strong className="text-white">2. Deposits & Withdrawals.</strong> All deposits and withdrawals are processed in USDT and remain pending until reviewed by our finance team. AurumVault may request additional verification before approval.</p>
      <p><strong className="text-white">3. Investment Risk.</strong> Digital-asset strategies involve risk, including partial or total loss of capital. Displayed returns are targets, not guarantees. Profit and loss entries are recorded to your account transparently.</p>
      <p><strong className="text-white">4. Referral Program.</strong> Commissions are payable on approved deposits from directly referred accounts. Abuse, self-referral or fraudulent activity results in forfeiture and account suspension.</p>
      <p><strong className="text-white">5. VIP Membership.</strong> Memberships are one-time, non-refundable purchases deducted from your wallet balance, granting the stated privileges while your account remains in good standing.</p>
      <p><strong className="text-white">6. Account Conduct.</strong> AurumVault reserves the right to freeze accounts pending investigation of suspicious activity, chargebacks or compliance requirements.</p>
    </LegalShell>
  );
}

export function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <p><strong className="text-white">Data We Collect.</strong> Account details (name, email, country), wallet addresses, transaction records and support communications, collected solely to operate the platform.</p>
      <p><strong className="text-white">How We Protect It.</strong> Passwords are stored as salted hashes. Data in transit is encrypted with TLS. Access is restricted through role-based permissions with full audit logging.</p>
      <p><strong className="text-white">What We Never Do.</strong> We never sell personal data, never store plaintext passwords, and never share client information except where legally required.</p>
      <p><strong className="text-white">Your Rights.</strong> You may request export or deletion of your personal data at any time by contacting privacy@aurumvault.com.</p>
      <p><strong className="text-white">Cookies.</strong> We use strictly necessary session cookies for authentication and security. No third-party advertising trackers are deployed.</p>
    </LegalShell>
  );
}
