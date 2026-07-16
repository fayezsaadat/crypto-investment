import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownToLine, ArrowUpFromLine, Award, Bell, Check, Clock, Crown, Gift,
  Landmark, LifeBuoy, Link2, Lock, PiggyBank, Send, Shield, TrendingDown,
  TrendingUp, Users, Wallet,
} from "lucide-react";
import { useAuth, useDB } from "../lib/auth";
import {
  api, fmt, fmtDate, fmtDay, referralsOf, referralEarnings, userStats,
} from "../lib/store";
import {
  Alert, BarChart, CopyBtn, Donut, Empty, Field, Modal, PageHead, StatCard,
  StatusBadge, TypeBadge, Usdt,
} from "../components/ui";

const useMe = () => useAuth().user!;

/* ------------------------------ OVERVIEW ---------------------------------- */

export function UserHome() {
  const me = useMe();
  const db = useDB();
  const s = userStats(me.id);
  const recentTx = db.transactions.filter(t => t.userId === me.id).slice(0, 6);
  const notices = db.notices.filter(n => n.userId === me.id || n.userId === "all").slice(0, 4);
  const vip = me.vipTierId ? db.vipTiers.find(v => v.id === me.vipTierId) : null;

  // Last-6-months profit series (from real tx data)
  const series = useMemo(() => {
    const out: { label: string; value: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      const m = d.getMonth(), y = d.getFullYear();
      const v = db.transactions
        .filter(t => t.userId === me.id && (t.type === "profit" || t.type === "referral") && t.status === "approved")
        .filter(t => { const td = new Date(t.createdAt); return td.getMonth() === m && td.getFullYear() === y; })
        .reduce((a, t) => a + t.amount, 0);
      out.push({ label: d.toLocaleString("en-US", { month: "short" }), value: v });
    }
    return out;
  }, [db.transactions, me.id]);

  return (
    <div className="animate-fade-up">
      <PageHead title={`Welcome back, ${me.name.split(" ")[0]}`} sub="Here's your portfolio at a glance"
        actions={vip && (
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-xs font-bold text-gold-300">
            <Crown size={13} /> {vip.name} VIP
          </span>
        )} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard accent icon={<Wallet size={18} />} label="Total Balance" value={`${fmt(s.total)} USDT`} sub={`${fmt(s.available)} available`} />
        <StatCard icon={<ArrowDownToLine size={18} />} label="Total Deposited" value={`${fmt(s.deposited)} USDT`} />
        <StatCard icon={<ArrowUpFromLine size={18} />} label="Total Withdrawn" value={`${fmt(s.withdrawn)} USDT`} sub={s.pendingWithdraw ? `${fmt(s.pendingWithdraw)} pending` : undefined} />
        <StatCard icon={<PiggyBank size={18} />} label="Active Investment" value={`${fmt(s.activeInvestment)} USDT`} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<TrendingUp size={18} />} label="Total Profit" value={`+${fmt(s.profit)} USDT`} />
        <StatCard icon={<TrendingDown size={18} />} label="Total Loss" value={`−${fmt(s.loss)} USDT`} />
        <StatCard icon={<Gift size={18} />} label="Referral Earnings" value={`${fmt(s.referral)} USDT`} />
        <StatCard icon={<Award size={18} />} label="VIP Spent" value={`${fmt(s.vipSpent)} USDT`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-white">Earnings — Last 6 Months</h3>
            <span className="text-xs text-white/35">Profit + referral commissions</span>
          </div>
          <BarChart data={series} height={190} />
        </div>
        <div className="card p-6">
          <h3 className="mb-5 font-serif text-lg font-semibold text-white">Balance Composition</h3>
          <Donut segments={[
            { value: Math.max(s.available, 0), color: "#d4af37", label: "Available" },
            { value: s.activeInvestment, color: "#8a6d1f", label: "Invested" },
            { value: s.pendingWithdraw, color: "#4a4a55", label: "Pending out" },
          ]} />
          <div className="gold-line my-5" />
          <div className="flex gap-3">
            <Link to="/dashboard/deposit" className="gold-btn flex-1 rounded-xl py-2.5 text-center text-xs">Deposit</Link>
            <Link to="/dashboard/withdraw" className="ghost-btn flex-1 rounded-xl py-2.5 text-center text-xs font-bold">Withdraw</Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between px-6 pt-5 pb-2">
            <h3 className="font-serif text-lg font-semibold text-white">Recent Transactions</h3>
            <Link to="/dashboard/transactions" className="text-xs font-semibold text-gold-400 hover:text-gold-300">View all →</Link>
          </div>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {recentTx.map(t => (
                  <tr key={t.id}>
                    <td><TypeBadge type={t.type} /></td>
                    <td><Usdt amount={t.amount} sign={t.direction === "credit" ? "+" : "-"} /></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td className="text-white/45">{fmtDay(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {recentTx.length === 0 && <Empty text="No transactions yet" />}
          </div>
        </div>
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-white">Notifications</h3>
            <Link to="/dashboard/notifications" className="text-xs font-semibold text-gold-400">All →</Link>
          </div>
          <div className="space-y-3">
            {notices.map(n => (
              <div key={n.id} className="flex gap-3 rounded-xl border border-white/5 bg-white/2 p-3">
                <Bell size={14} className={`mt-0.5 shrink-0 ${n.read ? "text-white/25" : "text-gold-400"}`} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{n.title}</p>
                  <p className="line-clamp-2 text-xs text-white/40">{n.body}</p>
                </div>
              </div>
            ))}
            {notices.length === 0 && <Empty text="No notifications" />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- WALLET ---------------------------------- */

export function UserWallet() {
  const me = useMe();
  const db = useDB();
  const s = userStats(me.id);
  const myInvestments = db.investments.filter(i => i.userId === me.id);
  return (
    <div className="animate-fade-up">
      <PageHead title="Wallet" sub="Your USDT balances and holdings" />
      <div className="card gold-ring relative overflow-hidden p-8">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold-500/10 blur-3xl" />
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-500">Total Wallet Balance</p>
        <p className="mt-3 text-4xl font-extrabold text-white md:text-5xl">{fmt(s.total)} <span className="gold-text text-2xl">USDT</span></p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { icon: <Wallet size={16} />, l: "Available", v: s.available },
            { icon: <Lock size={16} />, l: "Locked in Investments", v: s.activeInvestment },
            { icon: <Clock size={16} />, l: "Pending Withdrawals", v: s.pendingWithdraw },
          ].map(x => (
            <div key={x.l} className="rounded-xl border border-gold-500/15 bg-black/30 p-4">
              <div className="flex items-center gap-2 text-gold-400">{x.icon}<span className="text-[11px] font-bold uppercase tracking-wider text-white/40">{x.l}</span></div>
              <p className="mt-1.5 text-xl font-bold text-white">{fmt(x.v)} <span className="text-xs text-gold-500/70">USDT</span></p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/dashboard/deposit" className="gold-btn rounded-xl px-6 py-3 text-sm">Deposit USDT</Link>
          <Link to="/dashboard/withdraw" className="ghost-btn rounded-xl px-6 py-3 text-sm font-bold">Withdraw USDT</Link>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="mb-4 font-serif text-lg font-semibold text-white">Deposit Addresses</h3>
          {[
            ["USDT — TRC20 (recommended)", "TQrY8vLmA92xWnB4cE5fGhJ3kPsUvZxD7a"],
            ["USDT — ERC20", "0x7F3bC91dE24aA85B6f09D3eC12345abcDEF67890"],
            ["USDT — BEP20", "0x9A1dB82cF35bC96A7e18E4fD98765fedCBA09876"],
          ].map(([l, a]) => (
            <div key={l} className="mb-3 rounded-xl border border-white/5 bg-black/25 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gold-500/80">{l}</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <code className="truncate text-xs text-white/60">{a}</code>
                <CopyBtn text={a} />
              </div>
            </div>
          ))}
          <p className="text-[11px] leading-relaxed text-white/30">Send only USDT on the matching network. Deposits are credited after admin verification of the transaction hash.</p>
        </div>
        <div className="card p-6">
          <h3 className="mb-4 font-serif text-lg font-semibold text-white">Active Investments</h3>
          {myInvestments.length === 0 && <Empty text="No investments yet — explore our plans" />}
          <div className="space-y-3">
            {myInvestments.map(inv => {
              const plan = db.plans.find(p => p.id === inv.planId)!;
              const elapsed = Math.min(Math.floor((Date.now() - inv.startAt) / 86400000), plan.durationDays);
              const pct = Math.round(elapsed / plan.durationDays * 100);
              return (
                <div key={inv.id} className="rounded-xl border border-gold-500/15 bg-black/25 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-white">{plan.name}</p>
                    <StatusBadge status={inv.status} />
                  </div>
                  <p className="mt-1 text-sm text-white/45">{fmt(inv.amount)} USDT · {plan.dailyReturnPct}%/day · started {fmtDay(inv.startAt)}</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-300" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-1.5 text-[11px] text-white/35">Day {elapsed} of {plan.durationDays} ({pct}%)</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- DEPOSIT ----------------------------------- */

export function UserDeposit() {
  const me = useMe();
  const db = useDB();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("USDT-TRC20");
  const [hashV, setHashV] = useState("");
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const myDeposits = db.deposits.filter(d => d.userId === me.id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    try {
      api.createDeposit(me.id, parseFloat(amount), method, hashV);
      setMsg({ kind: "success", text: "Deposit request submitted. Our team will verify it on-chain shortly." });
      setAmount(""); setHashV("");
    } catch (ex: any) { setMsg({ kind: "error", text: ex.message }); }
  };

  const addr = method === "USDT-TRC20" ? "TQrY8vLmA92xWnB4cE5fGhJ3kPsUvZxD7a"
    : method === "USDT-ERC20" ? "0x7F3bC91dE24aA85B6f09D3eC12345abcDEF67890"
    : "0x9A1dB82cF35bC96A7e18E4fD98765fedCBA09876";

  return (
    <div className="animate-fade-up">
      <PageHead title="Deposit USDT" sub={`Minimum deposit: ${db.settings.minDeposit} USDT · pending until admin approval`} />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-2">
          {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
          <form onSubmit={submit} className="space-y-4">
            <Field label="Network / Method">
              <select className="input" value={method} onChange={e => setMethod(e.target.value)}>
                <option>USDT-TRC20</option><option>USDT-ERC20</option><option>USDT-BEP20</option>
              </select>
            </Field>
            <div className="rounded-xl border border-gold-500/20 bg-gold-500/5 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gold-500">Send funds to</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <code className="truncate text-xs text-white/70">{addr}</code>
                <CopyBtn text={addr} />
              </div>
            </div>
            <Field label="Amount (USDT)">
              <input className="input" type="number" min={db.settings.minDeposit} step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder={`${db.settings.minDeposit}.00 or more`} required />
            </Field>
            <Field label="Transaction Hash / Payment Proof" hint="Paste the on-chain TX hash after sending">
              <input className="input" value={hashV} onChange={e => setHashV(e.target.value)} placeholder="e.g. a3f9d4…c21e" required />
            </Field>
            <button className="gold-btn w-full rounded-xl py-3 text-sm">Submit Deposit Request</button>
          </form>
        </div>
        <div className="card overflow-hidden lg:col-span-3">
          <h3 className="px-6 pt-5 pb-2 font-serif text-lg font-semibold text-white">Deposit History</h3>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>ID</th><th>Amount</th><th>Method</th><th>TX Hash</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {myDeposits.map(d => (
                  <tr key={d.id}>
                    <td className="text-white/40">{d.id}</td>
                    <td><Usdt amount={d.amount} /></td>
                    <td className="text-white/55">{d.method}</td>
                    <td className="text-white/40"><code className="text-xs">{d.txHash}</code></td>
                    <td><StatusBadge status={d.status} /></td>
                    <td className="text-white/45">{fmtDay(d.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {myDeposits.length === 0 && <Empty text="No deposits yet" />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ WITHDRAW ----------------------------------- */

export function UserWithdraw() {
  const me = useMe();
  const db = useDB();
  const s = userStats(me.id);
  const [amount, setAmount] = useState("");
  const [address, setAddress] = useState(me.walletAddress);
  const [network, setNetwork] = useState("USDT-TRC20");
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const mine = db.withdrawals.filter(w => w.userId === me.id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    try {
      api.createWithdrawal(me.id, parseFloat(amount), address, network);
      setMsg({ kind: "success", text: "Withdrawal request submitted for admin review." });
      setAmount("");
    } catch (ex: any) { setMsg({ kind: "error", text: ex.message }); }
  };

  return (
    <div className="animate-fade-up">
      <PageHead title="Withdraw USDT" sub={`Available: ${fmt(s.available)} USDT · min ${db.settings.minWithdrawal} USDT · fee ${db.settings.withdrawalFeePct}%`} />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-2">
          {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
          <form onSubmit={submit} className="space-y-4">
            <Field label="Network">
              <select className="input" value={network} onChange={e => setNetwork(e.target.value)}>
                <option>USDT-TRC20</option><option>USDT-ERC20</option><option>USDT-BEP20</option>
              </select>
            </Field>
            <Field label="Destination Wallet Address">
              <input className="input" value={address} onChange={e => setAddress(e.target.value)} placeholder="Your USDT wallet address" required />
            </Field>
            <Field label="Amount (USDT)">
              <input className="input" type="number" min={db.settings.minWithdrawal} step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" required />
            </Field>
            <div className="flex justify-between rounded-xl border border-white/5 bg-black/25 px-4 py-3 text-sm">
              <span className="text-white/40">You will receive</span>
              <span className="font-bold text-white">{amount ? fmt(parseFloat(amount) * (1 - db.settings.withdrawalFeePct / 100)) : "0.00"} USDT</span>
            </div>
            <button className="gold-btn w-full rounded-xl py-3 text-sm">Request Withdrawal</button>
            <p className="text-[11px] leading-relaxed text-white/30">Requests remain pending until reviewed by our compliance desk. Approved withdrawals settle within 1–3 hours.</p>
          </form>
        </div>
        <div className="card overflow-hidden lg:col-span-3">
          <h3 className="px-6 pt-5 pb-2 font-serif text-lg font-semibold text-white">Withdrawal History</h3>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>ID</th><th>Amount</th><th>Network</th><th>Address</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {mine.map(w => (
                  <tr key={w.id}>
                    <td className="text-white/40">{w.id}</td>
                    <td><Usdt amount={w.amount} /></td>
                    <td className="text-white/55">{w.network}</td>
                    <td className="max-w-[140px] truncate text-white/40"><code className="text-xs">{w.address}</code></td>
                    <td><StatusBadge status={w.status} />{w.status === "rejected" && w.reason && <p className="mt-1 text-[10px] text-rose-300/70">{w.reason}</p>}</td>
                    <td className="text-white/45">{fmtDay(w.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {mine.length === 0 && <Empty text="No withdrawals yet" />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- TRANSACTIONS --------------------------------- */

export function UserTransactions() {
  const me = useMe();
  const db = useDB();
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const rows = db.transactions
    .filter(t => t.userId === me.id)
    .filter(t => type === "all" || t.type === type)
    .filter(t => status === "all" || t.status === status);

  return (
    <div className="animate-fade-up">
      <PageHead title="Transaction History" sub="Complete audit trail of your account activity" />
      <div className="card overflow-hidden">
        <div className="flex flex-wrap gap-3 border-b border-white/5 p-4">
          <select className="input w-auto" value={type} onChange={e => setType(e.target.value)}>
            <option value="all">All types</option>
            {["deposit", "withdrawal", "profit", "loss", "referral", "vip", "investment", "adjustment"].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="input w-auto" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="all">All statuses</option><option>pending</option><option>approved</option><option>rejected</option>
          </select>
          <span className="ml-auto self-center text-xs text-white/35">{rows.length} records</span>
        </div>
        <div className="overflow-x-auto scrollbar-slim">
          <table className="table-premium w-full">
            <thead><tr><th>Reference</th><th>Type</th><th>Amount</th><th>Status</th><th>Remarks</th><th>Date</th></tr></thead>
            <tbody>
              {rows.map(t => (
                <tr key={t.id}>
                  <td className="text-white/40">{t.referenceId}</td>
                  <td><TypeBadge type={t.type} /></td>
                  <td><Usdt amount={t.amount} sign={t.direction === "credit" ? "+" : "-"} /></td>
                  <td><StatusBadge status={t.status} /></td>
                  <td className="max-w-[220px] truncate text-white/45">{t.remarks}</td>
                  <td className="text-white/45">{fmtDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <Empty text="No matching transactions" />}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- INVEST ------------------------------------ */

export function UserPlans() {
  const me = useMe();
  const db = useDB();
  const s = userStats(me.id);
  const [investing, setInvesting] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const plan = db.plans.find(p => p.id === investing);

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    try {
      api.invest(me.id, investing!, parseFloat(amount));
      setMsg({ kind: "success", text: "Investment activated. Funds are now allocated to the strategy." });
      setAmount("");
    } catch (ex: any) { setMsg({ kind: "error", text: ex.message }); }
  };

  return (
    <div className="animate-fade-up">
      <PageHead title="Investment Plans" sub={`Available balance: ${fmt(s.available)} USDT`} />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {db.plans.filter(p => p.enabled).map((p, i) => {
          const vipName = p.vipRequired ? db.vipTiers.find(v => v.id === p.vipRequired)?.name : null;
          return (
            <div key={p.id} className={`card card-hover p-6 ${i === 1 ? "gold-ring" : ""}`}>
              <p className="text-xs uppercase tracking-[0.2em] text-gold-500/80">{p.tagline}</p>
              <h3 className="mt-1.5 font-serif text-xl font-semibold text-white">{p.name}</h3>
              <p className="mt-4 text-3xl font-extrabold gold-text">{p.dailyReturnPct}%<span className="text-sm text-white/40"> /day</span></p>
              <ul className="mt-4 space-y-2 text-sm text-white/55">
                <li className="flex justify-between"><span>Range</span><span className="font-semibold text-white">{fmt(p.min)}–{fmt(p.max)}</span></li>
                <li className="flex justify-between"><span>Duration</span><span className="font-semibold text-white">{p.durationDays} days</span></li>
                <li className="flex justify-between"><span>VIP</span><span className="font-semibold text-white">{vipName ?? "None"}</span></li>
              </ul>
              <button onClick={() => { setInvesting(p.id); setMsg(null); }} className="gold-btn mt-5 w-full rounded-xl py-2.5 text-sm">Invest</button>
            </div>
          );
        })}
      </div>

      <Modal open={!!investing} onClose={() => setInvesting(null)} title={`Invest in ${plan?.name ?? ""}`}>
        {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
        {plan && (
          <form onSubmit={submit} className="space-y-4">
            <div className="rounded-xl border border-white/5 bg-black/25 p-4 text-sm text-white/50">
              {plan.dailyReturnPct}% expected daily · {plan.durationDays} days · range {fmt(plan.min)}–{fmt(plan.max)} USDT
            </div>
            <Field label="Amount (USDT)">
              <input className="input" type="number" min={plan.min} max={plan.max} step="0.01" value={amount} onChange={e => setAmount(e.target.value)} required />
            </Field>
            <div className="flex justify-between rounded-xl border border-gold-500/20 bg-gold-500/5 px-4 py-3 text-sm">
              <span className="text-white/45">Projected total return</span>
              <span className="font-bold gold-text">{amount ? fmt(parseFloat(amount) * plan.dailyReturnPct / 100 * plan.durationDays) : "0.00"} USDT</span>
            </div>
            <button className="gold-btn w-full rounded-xl py-3 text-sm">Confirm Investment</button>
          </form>
        )}
      </Modal>
    </div>
  );
}

/* --------------------------------- VIP ------------------------------------- */

export function UserVip() {
  const me = useMe();
  const db = useDB();
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const current = me.vipTierId ? db.vipTiers.find(v => v.id === me.vipTierId) : null;

  const buy = (tierId: string) => {
    setMsg(null);
    try { api.buyVip(me.id, tierId); setMsg({ kind: "success", text: "Membership upgraded successfully. Welcome to the inner circle." }); }
    catch (ex: any) { setMsg({ kind: "error", text: ex.message }); }
  };

  return (
    <div className="animate-fade-up">
      <PageHead title="VIP Membership" sub={current ? `Current tier: ${current.name}` : "You are a Standard member"} />
      {msg && <div className="mb-5"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
      <div className="grid gap-6 lg:grid-cols-3">
        {db.vipTiers.map((v, i) => {
          const owned = me.vipTierId === v.id;
          const lower = current && current.order >= v.order && !owned;
          return (
            <div key={v.id} className={`card card-hover p-7 ${i === 2 ? "gold-ring bg-gradient-to-b from-gold-500/10 to-transparent" : ""}`}>
              <div className="flex items-center justify-between">
                <Crown size={26} className={i === 2 ? "text-gold-400" : "text-white/30"} />
                {owned && <span className="rounded-full bg-gold-500/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-gold-300">Active</span>}
              </div>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-white">{v.name}</h3>
              <p className="mt-2 text-2xl font-extrabold gold-text">{fmt(v.price)} <span className="text-sm text-white/40">USDT</span></p>
              <p className="mt-1 text-xs text-white/40">{v.referralBonusPct}% referral commission</p>
              <ul className="mt-5 space-y-2.5">
                {v.benefits.map(b => <li key={b} className="flex items-start gap-2 text-sm text-white/55"><Check size={15} className="mt-0.5 shrink-0 text-gold-500" />{b}</li>)}
              </ul>
              <button disabled={owned || !!lower} onClick={() => buy(v.id)}
                className={`${i === 2 ? "gold-btn" : "ghost-btn"} mt-6 w-full rounded-xl py-2.5 text-sm font-bold disabled:opacity-40`}>
                {owned ? "Current Tier" : lower ? "Lower Tier" : `Upgrade — ${fmt(v.price)} USDT`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------- REFERRAL ----------------------------------- */

export function UserReferral() {
  const me = useMe();
  const db = useDB();
  const team = referralsOf(me.id);
  const earnings = referralEarnings(me.id);
  const total = earnings.reduce((a, t) => a + t.amount, 0);
  const link = `${window.location.origin}/register?ref=${me.referralCode}`;
  const tier = me.vipTierId ? db.vipTiers.find(v => v.id === me.vipTierId) : null;
  const pct = tier ? tier.referralBonusPct : db.settings.referralCommissionPct;

  return (
    <div className="animate-fade-up">
      <PageHead title="Referral & Team" sub={`Your commission rate: ${pct}% per approved deposit`} />
      <div className="card gold-ring p-7">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-500">Your Referral Link</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <code className="flex-1 truncate rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/70">{link}</code>
          <CopyBtn text={link} />
        </div>
        <p className="mt-3 text-sm text-white/40">Referral code: <span className="font-bold text-gold-400">{me.referralCode}</span></p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={<Users size={18} />} label="Team Members" value={String(team.length)} />
        <StatCard accent icon={<Gift size={18} />} label="Total Commission" value={`${fmt(total)} USDT`} />
        <StatCard icon={<Link2 size={18} />} label="Commission Rate" value={`${pct}%`} sub={tier ? `${tier.name} VIP rate` : "Upgrade VIP to boost"} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <h3 className="px-6 pt-5 pb-2 font-serif text-lg font-semibold text-white">Team Members</h3>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>Member</th><th>Country</th><th>Joined</th><th>Status</th></tr></thead>
              <tbody>
                {team.map(u => (
                  <tr key={u.id}>
                    <td className="font-semibold text-white">{u.name}</td>
                    <td className="text-white/50">{u.country}</td>
                    <td className="text-white/45">{fmtDay(u.createdAt)}</td>
                    <td><StatusBadge status={u.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {team.length === 0 && <Empty text="No team members yet — share your link!" />}
          </div>
        </div>
        <div className="card overflow-hidden">
          <h3 className="px-6 pt-5 pb-2 font-serif text-lg font-semibold text-white">Commission History</h3>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>Amount</th><th>Details</th><th>Date</th></tr></thead>
              <tbody>
                {earnings.map(t => (
                  <tr key={t.id}>
                    <td><Usdt amount={t.amount} sign="+" /></td>
                    <td className="max-w-[220px] truncate text-white/45">{t.remarks}</td>
                    <td className="text-white/45">{fmtDay(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {earnings.length === 0 && <Empty text="No commissions yet" />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- SUPPORT ----------------------------------- */

export function UserSupport() {
  const me = useMe();
  const db = useDB();
  const mine = db.tickets.filter(t => t.userId === me.id);
  const [active, setActive] = useState<string | null>(mine[0]?.id ?? null);
  const [subject, setSubject] = useState("");
  const [firstMsg, setFirstMsg] = useState("");
  const [reply, setReply] = useState("");
  const [creating, setCreating] = useState(mine.length === 0);
  const ticket = mine.find(t => t.id === active);

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const t = api.createTicket(me.id, subject, firstMsg);
    setActive(t.id); setCreating(false); setSubject(""); setFirstMsg("");
  };
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || !ticket) return;
    api.replyTicket(ticket.id, "user", reply.trim());
    setReply("");
  };

  return (
    <div className="animate-fade-up">
      <PageHead title="Support Center" sub="Chat directly with our support team"
        actions={<button onClick={() => setCreating(true)} className="gold-btn rounded-xl px-5 py-2.5 text-sm">New Ticket</button>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card overflow-hidden">
          <h3 className="px-5 pt-4 pb-2 text-sm font-bold uppercase tracking-wider text-white/40">My Tickets</h3>
          <div className="max-h-[480px] overflow-y-auto scrollbar-slim">
            {mine.map(t => (
              <button key={t.id} onClick={() => { setActive(t.id); setCreating(false); }}
                className={`block w-full border-b border-white/5 px-5 py-3.5 text-left transition ${active === t.id && !creating ? "bg-gold-500/10" : "hover:bg-white/3"}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-white">{t.subject}</p>
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 text-[11px] text-white/35">{t.id} · {fmtDay(t.updatedAt)}</p>
              </button>
            ))}
            {mine.length === 0 && <Empty text="No tickets yet" />}
          </div>
        </div>
        <div className="card flex flex-col lg:col-span-2">
          {creating ? (
            <form onSubmit={create} className="space-y-4 p-6">
              <h3 className="font-serif text-lg font-semibold text-white">Open a New Ticket</h3>
              <Field label="Subject"><input className="input" value={subject} onChange={e => setSubject(e.target.value)} placeholder="Briefly describe your issue" required /></Field>
              <Field label="Message"><textarea className="input min-h-32" value={firstMsg} onChange={e => setFirstMsg(e.target.value)} placeholder="Provide details, transaction IDs, etc." required /></Field>
              <button className="gold-btn rounded-xl px-6 py-3 text-sm">Submit Ticket</button>
            </form>
          ) : ticket ? (
            <>
              <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
                <div><p className="font-semibold text-white">{ticket.subject}</p><p className="text-[11px] text-white/35">{ticket.id}</p></div>
                <StatusBadge status={ticket.status} />
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto p-6 scrollbar-slim" style={{ maxHeight: 380 }}>
                {ticket.messages.map(m => (
                  <div key={m.id} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${m.from === "user" ? "bg-gradient-to-br from-gold-500/25 to-gold-600/10 text-white" : "bg-white/5 text-white/80"}`}>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-white/35">{m.from === "user" ? "You" : "AurumVault Support"}</p>
                      {m.text}
                      <p className="mt-1.5 text-right text-[10px] text-white/30">{fmtDate(m.at)}</p>
                    </div>
                  </div>
                ))}
              </div>
              {ticket.status !== "closed" && (
                <form onSubmit={send} className="flex gap-3 border-t border-white/5 p-4">
                  <input className="input" value={reply} onChange={e => setReply(e.target.value)} placeholder="Type your message…" />
                  <button className="gold-btn flex items-center gap-2 rounded-xl px-5 text-sm"><Send size={15} /></button>
                </form>
              )}
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-10"><Empty text="Select or create a ticket" /></div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- NOTIFICATIONS -------------------------------- */

const noticeIcon: Record<string, React.ReactNode> = {
  deposit: <ArrowDownToLine size={16} />, withdrawal: <ArrowUpFromLine size={16} />,
  profit: <TrendingUp size={16} />, support: <LifeBuoy size={16} />,
  announcement: <Landmark size={16} />, system: <Bell size={16} />,
};

export function UserNotifications() {
  const me = useMe();
  const db = useDB();
  const mine = db.notices.filter(n => n.userId === me.id || n.userId === "all");
  return (
    <div className="animate-fade-up">
      <PageHead title="Notifications" sub="Deposits, withdrawals, profits and announcements"
        actions={<button onClick={() => api.markNoticesRead(me.id)} className="ghost-btn rounded-xl px-4 py-2 text-xs font-bold">Mark all read</button>} />
      <div className="space-y-3">
        {mine.map(n => (
          <div key={n.id} className={`card flex items-start gap-4 p-5 ${!n.read ? "gold-ring" : ""}`}>
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${!n.read ? "bg-gold-500/15 text-gold-400" : "bg-white/5 text-white/35"}`}>
              {noticeIcon[n.kind]}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-white">{n.title}</p>
                {n.userId === "all" && <span className="rounded-full bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-300">Announcement</span>}
                {!n.read && <span className="h-2 w-2 rounded-full bg-gold-500" />}
              </div>
              <p className="mt-1 text-sm text-white/50">{n.body}</p>
              <p className="mt-1.5 text-[11px] text-white/30">{fmtDate(n.createdAt)}</p>
            </div>
          </div>
        ))}
        {mine.length === 0 && <div className="card"><Empty text="No notifications" /></div>}
      </div>
    </div>
  );
}

/* -------------------------------- PROFILE ----------------------------------- */

export function UserProfile() {
  const me = useMe();
  const db = useDB();
  const [f, setF] = useState({ name: me.name, country: me.country, walletAddress: me.walletAddress });
  const [pw, setPw] = useState({ old: "", nw: "", confirm: "" });
  const [msg1, setMsg1] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [msg2, setMsg2] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const vip = me.vipTierId ? db.vipTiers.find(v => v.id === me.vipTierId) : null;

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    api.updateProfile(me.id, f);
    setMsg1({ kind: "success", text: "Profile updated successfully." });
  };
  const savePw = (e: React.FormEvent) => {
    e.preventDefault(); setMsg2(null);
    if (pw.nw !== pw.confirm) { setMsg2({ kind: "error", text: "New passwords do not match." }); return; }
    try { api.changePassword(me.id, pw.old, pw.nw); setMsg2({ kind: "success", text: "Password changed." }); setPw({ old: "", nw: "", confirm: "" }); }
    catch (ex: any) { setMsg2({ kind: "error", text: ex.message }); }
  };

  return (
    <div className="animate-fade-up">
      <PageHead title="Profile Settings" sub="Manage your account, security and payout details" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-7 text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-700 text-3xl font-extrabold text-black">{me.name.charAt(0)}</span>
          <h3 className="mt-4 font-serif text-xl font-semibold text-white">{me.name}</h3>
          <p className="text-sm text-white/40">{me.email}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <StatusBadge status={me.status} />
            {vip && <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-0.5 text-[11px] font-bold text-gold-300"><Crown size={11} /> {vip.name}</span>}
          </div>
          <div className="gold-line my-5" />
          <div className="space-y-2 text-left text-sm">
            <p className="flex justify-between"><span className="text-white/40">Member since</span><span className="text-white/80">{fmtDay(me.createdAt)}</span></p>
            <p className="flex justify-between"><span className="text-white/40">Country</span><span className="text-white/80">{me.country}</span></p>
            <p className="flex justify-between"><span className="text-white/40">Referral code</span><span className="font-bold text-gold-400">{me.referralCode}</span></p>
            <p className="flex justify-between"><span className="text-white/40">Email verified</span><span className="text-emerald-400">Yes</span></p>
          </div>
        </div>
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h3 className="mb-4 font-serif text-lg font-semibold text-white">Personal Information</h3>
            {msg1 && <div className="mb-4"><Alert kind={msg1.kind}>{msg1.text}</Alert></div>}
            <form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name"><input className="input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
              <Field label="Country"><input className="input" value={f.country} onChange={e => setF({ ...f, country: e.target.value })} /></Field>
              <div className="sm:col-span-2">
                <Field label="Default USDT Wallet Address" hint="Used to pre-fill withdrawal requests">
                  <input className="input" value={f.walletAddress} onChange={e => setF({ ...f, walletAddress: e.target.value })} placeholder="Your USDT address" />
                </Field>
              </div>
              <button className="gold-btn rounded-xl px-6 py-3 text-sm sm:col-span-2">Save Changes</button>
            </form>
          </div>
          <div className="card p-6">
            <h3 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-white"><Shield size={17} className="text-gold-400" /> Security</h3>
            {msg2 && <div className="mb-4"><Alert kind={msg2.kind}>{msg2.text}</Alert></div>}
            <form onSubmit={savePw} className="grid gap-4 sm:grid-cols-3">
              <Field label="Current Password"><input className="input" type="password" value={pw.old} onChange={e => setPw({ ...pw, old: e.target.value })} required /></Field>
              <Field label="New Password"><input className="input" type="password" value={pw.nw} onChange={e => setPw({ ...pw, nw: e.target.value })} required /></Field>
              <Field label="Confirm New"><input className="input" type="password" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} required /></Field>
              <button className="ghost-btn rounded-xl px-6 py-3 text-sm font-bold sm:col-span-3">Change Password</button>
            </form>
            <div className="gold-line my-5" />
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-semibold text-white">Two-Factor Authentication</p><p className="text-xs text-white/40">Add an extra layer of protection to withdrawals</p></div>
              <button onClick={() => api.updateProfile(me.id, { twoFA: !me.twoFA })}
                className={`relative h-7 w-13 rounded-full transition ${me.twoFA ? "bg-gold-500" : "bg-white/10"}`} style={{ width: 50 }}>
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${me.twoFA ? "left-6" : "left-1"}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
