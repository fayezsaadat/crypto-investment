import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowDownToLine, ArrowUpFromLine, Award, Check, Crown, Gift, LifeBuoy,
  Megaphone, PiggyBank, Search, Send, Snowflake, TrendingDown, TrendingUp,
  Users, Wallet, X,
} from "lucide-react";
import { useDB } from "../lib/auth";
import {
  adminStats, api, fmt, fmtDate, fmtDay, Plan, referralsOf, userStats, VipTier,
} from "../lib/store";
import {
  Alert, BarChart, Donut, Empty, Field, Modal, PageHead, StatCard, StatusBadge,
  TypeBadge, Usdt,
} from "../components/ui";

/* ------------------------------ OVERVIEW ---------------------------------- */

export function AdminHome() {
  const db = useDB();
  const s = adminStats();
  const recentTx = db.transactions.slice(0, 7);
  const recentTickets = db.tickets.slice(0, 4);

  const flow = useMemo(() => {
    const out: { label: string; value: number; color?: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      const m = d.getMonth(), y = d.getFullYear();
      const v = db.transactions
        .filter(t => t.type === "deposit" && t.status === "approved")
        .filter(t => { const td = new Date(t.createdAt); return td.getMonth() === m && td.getFullYear() === y; })
        .reduce((a, t) => a + t.amount, 0);
      out.push({ label: d.toLocaleString("en-US", { month: "short" }), value: v });
    }
    return out;
  }, [db.transactions]);

  return (
    <div className="animate-fade-up">
      <PageHead title="Platform Overview" sub="Live analytics across users, finance and support" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard accent icon={<Users size={18} />} label="Total Users" value={String(s.totalUsers)} sub={`${s.activeUsers} active · ${s.vipMembers} VIP`} />
        <StatCard icon={<ArrowDownToLine size={18} />} label="Total Deposits" value={`${fmt(s.totalDeposits)} USDT`} sub={`${s.pendingDeposits} pending requests`} />
        <StatCard icon={<ArrowUpFromLine size={18} />} label="Approved Withdrawals" value={`${fmt(s.totalWithdrawals)} USDT`} sub={`${s.pendingWithdrawals} pending (${fmt(s.pendingWithdrawAmt)} USDT)`} />
        <StatCard icon={<PiggyBank size={18} />} label="Assets Invested" value={`${fmt(s.aum)} USDT`} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<TrendingUp size={18} />} label="Total Profits Issued" value={`+${fmt(s.totalProfits)} USDT`} />
        <StatCard icon={<TrendingDown size={18} />} label="Total Losses Recorded" value={`−${fmt(s.totalLosses)} USDT`} />
        <StatCard icon={<Gift size={18} />} label="Referral Payouts" value={`${fmt(s.referralPayouts)} USDT`} />
        <StatCard icon={<LifeBuoy size={18} />} label="Open Tickets" value={String(s.openTickets)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h3 className="mb-5 font-serif text-lg font-semibold text-white">Deposit Inflow — Last 6 Months</h3>
          <BarChart data={flow} height={190} />
        </div>
        <div className="card p-6">
          <h3 className="mb-5 font-serif text-lg font-semibold text-white">P&L Distribution</h3>
          <Donut segments={[
            { value: s.totalProfits, color: "#d4af37", label: "Profits" },
            { value: s.totalLosses, color: "#b3324a", label: "Losses" },
            { value: s.referralPayouts, color: "#3d7ea6", label: "Referrals" },
          ]} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between px-6 pt-5 pb-2">
            <h3 className="font-serif text-lg font-semibold text-white">Recent Transactions</h3>
            <Link to="/admin/transactions" className="text-xs font-semibold text-gold-400">View all →</Link>
          </div>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>User</th><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {recentTx.map(t => (
                  <tr key={t.id}>
                    <td className="font-semibold text-white">{db.users.find(u => u.id === t.userId)?.name ?? t.userId}</td>
                    <td><TypeBadge type={t.type} /></td>
                    <td><Usdt amount={t.amount} sign={t.direction === "credit" ? "+" : "-"} /></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td className="text-white/45">{fmtDay(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-white">Support Queue</h3>
            <Link to="/admin/support" className="text-xs font-semibold text-gold-400">All →</Link>
          </div>
          <div className="space-y-3">
            {recentTickets.map(t => (
              <Link key={t.id} to="/admin/support" className="block rounded-xl border border-white/5 bg-white/2 p-3.5 transition hover:border-gold-500/30">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-white">{t.subject}</p>
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 text-xs text-white/40">{db.users.find(u => u.id === t.userId)?.name} · {fmtDay(t.updatedAt)}</p>
              </Link>
            ))}
            {recentTickets.length === 0 && <Empty text="No tickets" />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ USERS LIST ---------------------------------- */

export function AdminUsers() {
  const db = useDB();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const users = db.users.filter(u => u.role === "user")
    .filter(u => status === "all" || u.status === status)
    .filter(u => !q || u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()) || u.referralCode.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="animate-fade-up">
      <PageHead title="User Management" sub={`${users.length} accounts`} />
      <div className="card overflow-hidden">
        <div className="flex flex-wrap gap-3 border-b border-white/5 p-4">
          <div className="relative min-w-56 flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input className="input pl-10" placeholder="Search name, email or referral code…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <select className="input w-auto" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="all">All statuses</option><option value="active">Active</option><option value="frozen">Frozen</option>
          </select>
        </div>
        <div className="overflow-x-auto scrollbar-slim">
          <table className="table-premium w-full">
            <thead><tr><th>User</th><th>Country</th><th>Balance</th><th>VIP</th><th>Status</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {users.map(u => {
                const st = userStats(u.id);
                const vip = u.vipTierId ? db.vipTiers.find(v => v.id === u.vipTierId)?.name : "—";
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-gold-400 to-gold-700 text-xs font-extrabold text-black">{u.name[0]}</span>
                        <div><p className="font-semibold text-white">{u.name}</p><p className="text-xs text-white/40">{u.email}</p></div>
                      </div>
                    </td>
                    <td className="text-white/55">{u.country}</td>
                    <td><Usdt amount={st.total} /></td>
                    <td className="text-gold-400">{vip}</td>
                    <td><StatusBadge status={u.status} /></td>
                    <td className="text-white/45">{fmtDay(u.createdAt)}</td>
                    <td><Link to={`/admin/users/${u.id}`} className="ghost-btn rounded-lg px-3.5 py-1.5 text-xs font-bold">Manage</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {users.length === 0 && <Empty text="No users match your filters" />}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- USER DETAILS --------------------------------- */

export function AdminUserDetail() {
  const { id } = useParams();
  const db = useDB();
  const user = db.users.find(u => u.id === id);
  const [tab, setTab] = useState<"overview" | "transactions" | "pl" | "edit">("overview");
  const [pl, setPl] = useState({ type: "profit" as "profit" | "loss", amount: "", remarks: "", date: "" });
  const [adj, setAdj] = useState({ direction: "credit" as "credit" | "debit", amount: "", remarks: "" });
  const [edit, setEdit] = useState({ name: user?.name ?? "", email: user?.email ?? "", country: user?.country ?? "", adminNotes: user?.adminNotes ?? "", vipTierId: user?.vipTierId ?? "" });
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);

  if (!user) return <Empty text="User not found" />;
  const s = userStats(user.id);
  const txs = db.transactions.filter(t => t.userId === user.id);
  const plTxs = txs.filter(t => t.type === "profit" || t.type === "loss" || t.type === "adjustment");
  const team = referralsOf(user.id);
  const tickets = db.tickets.filter(t => t.userId === user.id);

  const submitPL = (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    try {
      api.addProfitLoss(user.id, pl.type, parseFloat(pl.amount), pl.remarks, pl.date ? new Date(pl.date).getTime() : undefined);
      setMsg({ kind: "success", text: `${pl.type === "profit" ? "Profit" : "Loss"} entry of ${pl.amount} USDT recorded.` });
      setPl({ ...pl, amount: "", remarks: "" });
    } catch (ex: any) { setMsg({ kind: "error", text: ex.message }); }
  };
  const submitAdj = (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    try {
      api.adjustBalance(user.id, parseFloat(adj.amount), adj.direction, adj.remarks);
      setMsg({ kind: "success", text: "Wallet adjustment applied." });
      setAdj({ ...adj, amount: "", remarks: "" });
    } catch (ex: any) { setMsg({ kind: "error", text: ex.message }); }
  };
  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    api.adminUpdateUser(user.id, { ...edit, vipTierId: edit.vipTierId || null });
    setMsg({ kind: "success", text: "User details updated." });
  };

  return (
    <div className="animate-fade-up">
      <PageHead title={user.name} sub={`${user.email} · ${user.country} · joined ${fmtDay(user.createdAt)}`}
        actions={
          <div className="flex gap-2">
            <button onClick={() => api.adminUpdateUser(user.id, { status: user.status === "active" ? "frozen" : "active" })}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${user.status === "active" ? "border border-sky-500/40 text-sky-300 hover:bg-sky-500/10" : "border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"}`}>
              <Snowflake size={13} /> {user.status === "active" ? "Freeze Account" : "Activate Account"}
            </button>
            <Link to="/admin/users" className="ghost-btn rounded-xl px-4 py-2.5 text-xs font-bold">← Back</Link>
          </div>
        } />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard accent icon={<Wallet size={18} />} label="Balance" value={`${fmt(s.total)} USDT`} sub={`${fmt(s.available)} available`} />
        <StatCard icon={<ArrowDownToLine size={18} />} label="Deposited" value={`${fmt(s.deposited)} USDT`} />
        <StatCard icon={<ArrowUpFromLine size={18} />} label="Withdrawn" value={`${fmt(s.withdrawn)} USDT`} />
        <StatCard icon={<TrendingUp size={18} />} label="Net P&L" value={`${fmt(s.profit - s.loss)} USDT`} sub={`+${fmt(s.profit)} / −${fmt(s.loss)}`} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["overview", "transactions", "pl", "edit"] as const).map(t => (
          <button key={t} onClick={() => { setTab(t); setMsg(null); }}
            className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${tab === t ? "gold-btn" : "border border-white/10 text-white/50 hover:text-white"}`}>
            {t === "pl" ? "Profit / Loss Control" : t === "edit" ? "Edit & Notes" : t}
          </button>
        ))}
      </div>

      {msg && <div className="mt-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}

      {tab === "overview" && (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h3 className="mb-4 font-serif text-lg font-semibold text-white">Account Summary</h3>
            <div className="space-y-2.5 text-sm">
              {[
                ["Referral code", user.referralCode], ["Referred by", user.referredBy ? db.users.find(u => u.id === user.referredBy)?.name ?? "—" : "—"],
                ["VIP tier", user.vipTierId ? db.vipTiers.find(v => v.id === user.vipTierId)?.name ?? "—" : "Standard"],
                ["Wallet address", user.walletAddress || "Not set"], ["Referral earnings", `${fmt(s.referral)} USDT`],
                ["Active investment", `${fmt(s.activeInvestment)} USDT`], ["Team members", String(team.length)],
                ["Support tickets", String(tickets.length)], ["2FA", user.twoFA ? "Enabled" : "Disabled"],
              ].map(([l, v]) => (
                <p key={l as string} className="flex justify-between gap-4"><span className="text-white/40">{l}</span><span className="truncate font-semibold text-white">{v}</span></p>
              ))}
            </div>
            {user.adminNotes && (
              <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5 text-xs text-amber-200">
                <span className="font-bold">Admin note:</span> {user.adminNotes}
              </div>
            )}
          </div>
          <div className="card p-6">
            <h3 className="mb-4 font-serif text-lg font-semibold text-white">Quick Wallet Adjustment</h3>
            <form onSubmit={submitAdj} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Direction">
                  <select className="input" value={adj.direction} onChange={e => setAdj({ ...adj, direction: e.target.value as any })}>
                    <option value="credit">Credit (+)</option><option value="debit">Debit (−)</option>
                  </select>
                </Field>
                <Field label="Amount (USDT)"><input className="input" type="number" step="0.01" min="0.01" value={adj.amount} onChange={e => setAdj({ ...adj, amount: e.target.value })} required /></Field>
              </div>
              <Field label="Remarks (audit log)"><input className="input" value={adj.remarks} onChange={e => setAdj({ ...adj, remarks: e.target.value })} placeholder="Reason for adjustment" required /></Field>
              <button className="gold-btn w-full rounded-xl py-3 text-sm">Apply Adjustment</button>
              <p className="text-[11px] text-white/30">All adjustments are permanently recorded in the transaction ledger and visible to the user.</p>
            </form>
          </div>
        </div>
      )}

      {tab === "transactions" && (
        <div className="card mt-5 overflow-hidden">
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>Ref</th><th>Type</th><th>Amount</th><th>Status</th><th>Remarks</th><th>Date</th></tr></thead>
              <tbody>
                {txs.map(t => (
                  <tr key={t.id}>
                    <td className="text-white/40">{t.referenceId}</td>
                    <td><TypeBadge type={t.type} /></td>
                    <td><Usdt amount={t.amount} sign={t.direction === "credit" ? "+" : "-"} /></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td className="max-w-[240px] truncate text-white/45">{t.remarks}</td>
                    <td className="text-white/45">{fmtDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {txs.length === 0 && <Empty text="No transactions" />}
          </div>
        </div>
      )}

      {tab === "pl" && (
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div className="card gold-ring p-6">
            <h3 className="mb-1 font-serif text-lg font-semibold text-white">Add Profit / Loss Entry</h3>
            <p className="mb-4 text-xs text-white/40">Entries immediately affect the user's balance and appear in their transaction history.</p>
            <form onSubmit={submitPL} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setPl({ ...pl, type: "profit" })}
                  className={`rounded-xl border py-3 text-sm font-bold transition ${pl.type === "profit" ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-300" : "border-white/10 text-white/40"}`}>
                  <TrendingUp size={15} className="mr-1.5 inline" /> Profit
                </button>
                <button type="button" onClick={() => setPl({ ...pl, type: "loss" })}
                  className={`rounded-xl border py-3 text-sm font-bold transition ${pl.type === "loss" ? "border-rose-500/60 bg-rose-500/10 text-rose-300" : "border-white/10 text-white/40"}`}>
                  <TrendingDown size={15} className="mr-1.5 inline" /> Loss
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Amount (USDT)"><input className="input" type="number" step="0.01" min="0.01" value={pl.amount} onChange={e => setPl({ ...pl, amount: e.target.value })} required /></Field>
                <Field label="Date / Time (optional)"><input className="input" type="datetime-local" value={pl.date} onChange={e => setPl({ ...pl, date: e.target.value })} /></Field>
              </div>
              <Field label="Custom Remarks"><input className="input" value={pl.remarks} onChange={e => setPl({ ...pl, remarks: e.target.value })} placeholder="e.g. Weekly strategy performance credit" /></Field>
              <button className="gold-btn w-full rounded-xl py-3 text-sm">Record {pl.type === "profit" ? "Profit" : "Loss"} Entry</button>
            </form>
          </div>
          <div className="card overflow-hidden">
            <h3 className="px-6 pt-5 pb-2 font-serif text-lg font-semibold text-white">P&L / Adjustment History</h3>
            <div className="overflow-x-auto scrollbar-slim">
              <table className="table-premium w-full">
                <thead><tr><th>Type</th><th>Amount</th><th>Remarks</th><th>Date</th></tr></thead>
                <tbody>
                  {plTxs.map(t => (
                    <tr key={t.id}>
                      <td><TypeBadge type={t.type} /></td>
                      <td><Usdt amount={t.amount} sign={t.direction === "credit" ? "+" : "-"} /></td>
                      <td className="max-w-[200px] truncate text-white/45">{t.remarks}</td>
                      <td className="text-white/45">{fmtDate(t.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {plTxs.length === 0 && <Empty text="No P&L entries yet" />}
            </div>
          </div>
        </div>
      )}

      {tab === "edit" && (
        <div className="card mt-5 max-w-2xl p-6">
          <h3 className="mb-4 font-serif text-lg font-semibold text-white">Edit User Details</h3>
          <form onSubmit={saveEdit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name"><input className="input" value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} /></Field>
              <Field label="Email"><input className="input" type="email" value={edit.email} onChange={e => setEdit({ ...edit, email: e.target.value })} /></Field>
              <Field label="Country"><input className="input" value={edit.country} onChange={e => setEdit({ ...edit, country: e.target.value })} /></Field>
              <Field label="VIP Tier">
                <select className="input" value={edit.vipTierId} onChange={e => setEdit({ ...edit, vipTierId: e.target.value })}>
                  <option value="">Standard (none)</option>
                  {db.vipTiers.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Admin Notes (internal only)"><textarea className="input min-h-24" value={edit.adminNotes} onChange={e => setEdit({ ...edit, adminNotes: e.target.value })} /></Field>
            <button className="gold-btn rounded-xl px-6 py-3 text-sm">Save User</button>
          </form>
        </div>
      )}
    </div>
  );
}

/* ------------------------- DEPOSITS / WITHDRAWALS --------------------------- */

export function AdminDeposits() {
  const db = useDB();
  const [status, setStatus] = useState("pending");
  const [remarkFor, setRemarkFor] = useState<{ id: string; mode: "approve" | "reject" } | null>(null);
  const [remark, setRemark] = useState("");
  const rows = db.deposits.filter(d => status === "all" || d.status === status);

  const act = () => {
    if (!remarkFor) return;
    if (remarkFor.mode === "approve") api.approveDeposit(remarkFor.id, remark);
    else api.rejectDeposit(remarkFor.id, remark || "Verification failed.");
    setRemarkFor(null); setRemark("");
  };

  return (
    <div className="animate-fade-up">
      <PageHead title="Deposit Management" sub="Review and approve incoming USDT deposits" />
      <div className="card overflow-hidden">
        <div className="flex gap-2 border-b border-white/5 p-4">
          {["pending", "approved", "rejected", "all"].map(s => (
            <button key={s} onClick={() => setStatus(s)} className={`rounded-lg px-4 py-2 text-xs font-bold capitalize transition ${status === s ? "gold-btn" : "border border-white/10 text-white/45"}`}>{s}</button>
          ))}
        </div>
        <div className="overflow-x-auto scrollbar-slim">
          <table className="table-premium w-full">
            <thead><tr><th>ID</th><th>User</th><th>Amount</th><th>Method</th><th>TX Hash</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map(d => (
                <tr key={d.id}>
                  <td className="text-white/40">{d.id}</td>
                  <td className="font-semibold text-white">{db.users.find(u => u.id === d.userId)?.name}</td>
                  <td><Usdt amount={d.amount} /></td>
                  <td className="text-white/55">{d.method}</td>
                  <td><code className="text-xs text-white/40">{d.txHash}</code></td>
                  <td><StatusBadge status={d.status} />{d.adminRemarks && <p className="mt-1 max-w-[140px] truncate text-[10px] text-white/30">{d.adminRemarks}</p>}</td>
                  <td className="text-white/45">{fmtDay(d.createdAt)}</td>
                  <td>
                    {d.status === "pending" && (
                      <div className="flex gap-2">
                        <button onClick={() => setRemarkFor({ id: d.id, mode: "approve" })} className="rounded-lg bg-emerald-500/15 p-2 text-emerald-300 transition hover:bg-emerald-500/25"><Check size={14} /></button>
                        <button onClick={() => setRemarkFor({ id: d.id, mode: "reject" })} className="rounded-lg bg-rose-500/15 p-2 text-rose-300 transition hover:bg-rose-500/25"><X size={14} /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <Empty text="No deposits in this view" />}
        </div>
      </div>
      <Modal open={!!remarkFor} onClose={() => setRemarkFor(null)} title={remarkFor?.mode === "approve" ? "Approve Deposit" : "Reject Deposit"}>
        <div className="space-y-4">
          <p className="text-sm text-white/50">{remarkFor?.mode === "approve" ? "Approving credits the user's wallet and triggers referral commission (if applicable)." : "Provide a rejection reason — it will be sent to the user."}</p>
          <Field label="Admin Remarks"><input className="input" value={remark} onChange={e => setRemark(e.target.value)} placeholder={remarkFor?.mode === "approve" ? "Verified on-chain" : "Reason for rejection"} /></Field>
          <button onClick={act} className="gold-btn w-full rounded-xl py-3 text-sm">Confirm {remarkFor?.mode}</button>
        </div>
      </Modal>
    </div>
  );
}

export function AdminWithdrawals() {
  const db = useDB();
  const [status, setStatus] = useState("pending");
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const rows = db.withdrawals.filter(w => status === "all" || w.status === status);

  return (
    <div className="animate-fade-up">
      <PageHead title="Withdrawal Management" sub="Review outgoing USDT withdrawal requests" />
      <div className="card overflow-hidden">
        <div className="flex gap-2 border-b border-white/5 p-4">
          {["pending", "approved", "rejected", "all"].map(s => (
            <button key={s} onClick={() => setStatus(s)} className={`rounded-lg px-4 py-2 text-xs font-bold capitalize transition ${status === s ? "gold-btn" : "border border-white/10 text-white/45"}`}>{s}</button>
          ))}
        </div>
        <div className="overflow-x-auto scrollbar-slim">
          <table className="table-premium w-full">
            <thead><tr><th>ID</th><th>User</th><th>Amount</th><th>Network</th><th>Address</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map(w => (
                <tr key={w.id}>
                  <td className="text-white/40">{w.id}</td>
                  <td className="font-semibold text-white">{db.users.find(u => u.id === w.userId)?.name}</td>
                  <td><Usdt amount={w.amount} /></td>
                  <td className="text-white/55">{w.network}</td>
                  <td className="max-w-[150px] truncate"><code className="text-xs text-white/40">{w.address}</code></td>
                  <td><StatusBadge status={w.status} />{w.reason && <p className="mt-1 max-w-[140px] truncate text-[10px] text-rose-300/60">{w.reason}</p>}</td>
                  <td className="text-white/45">{fmtDay(w.createdAt)}</td>
                  <td>
                    {w.status === "pending" && (
                      <div className="flex gap-2">
                        <button onClick={() => api.approveWithdrawal(w.id)} className="rounded-lg bg-emerald-500/15 p-2 text-emerald-300 transition hover:bg-emerald-500/25"><Check size={14} /></button>
                        <button onClick={() => setRejecting(w.id)} className="rounded-lg bg-rose-500/15 p-2 text-rose-300 transition hover:bg-rose-500/25"><X size={14} /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <Empty text="No withdrawals in this view" />}
        </div>
      </div>
      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Reject Withdrawal">
        <div className="space-y-4">
          <Field label="Rejection Reason (sent to user)"><input className="input" value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Address failed verification" /></Field>
          <button onClick={() => { api.rejectWithdrawal(rejecting!, reason || "Compliance review failed."); setRejecting(null); setReason(""); }}
            className="w-full rounded-xl border border-rose-500/40 bg-rose-500/10 py-3 text-sm font-bold text-rose-300 transition hover:bg-rose-500/20">Confirm Rejection</button>
        </div>
      </Modal>
    </div>
  );
}

/* --------------------------- PROFIT/LOSS GLOBAL ----------------------------- */

export function AdminProfitLoss() {
  const db = useDB();
  const users = db.users.filter(u => u.role === "user");
  const [f, setF] = useState({ userId: users[0]?.id ?? "", type: "profit" as "profit" | "loss", amount: "", remarks: "", date: "" });
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const history = db.transactions.filter(t => t.type === "profit" || t.type === "loss");

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    try {
      api.addProfitLoss(f.userId, f.type, parseFloat(f.amount), f.remarks, f.date ? new Date(f.date).getTime() : undefined);
      setMsg({ kind: "success", text: "Entry recorded and user notified." });
      setF({ ...f, amount: "", remarks: "" });
    } catch (ex: any) { setMsg({ kind: "error", text: ex.message }); }
  };

  return (
    <div className="animate-fade-up">
      <PageHead title="Profit / Loss Control" sub="Record performance entries to any user account — fully audit-logged" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card gold-ring p-6">
          {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
          <form onSubmit={submit} className="space-y-4">
            <Field label="User Account">
              <select className="input" value={f.userId} onChange={e => setF({ ...f, userId: e.target.value })}>
                {users.map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setF({ ...f, type: "profit" })}
                className={`rounded-xl border py-3 text-sm font-bold transition ${f.type === "profit" ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-300" : "border-white/10 text-white/40"}`}>Profit</button>
              <button type="button" onClick={() => setF({ ...f, type: "loss" })}
                className={`rounded-xl border py-3 text-sm font-bold transition ${f.type === "loss" ? "border-rose-500/60 bg-rose-500/10 text-rose-300" : "border-white/10 text-white/40"}`}>Loss</button>
            </div>
            <Field label="Amount (USDT)"><input className="input" type="number" step="0.01" min="0.01" value={f.amount} onChange={e => setF({ ...f, amount: e.target.value })} required /></Field>
            <Field label="Date / Time (optional)"><input className="input" type="datetime-local" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field>
            <Field label="Custom Remarks"><input className="input" value={f.remarks} onChange={e => setF({ ...f, remarks: e.target.value })} placeholder="e.g. Weekly performance credit" /></Field>
            <button className="gold-btn w-full rounded-xl py-3 text-sm">Record Entry</button>
          </form>
        </div>
        <div className="card overflow-hidden lg:col-span-2">
          <h3 className="px-6 pt-5 pb-2 font-serif text-lg font-semibold text-white">All Profit / Loss Adjustments</h3>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>User</th><th>Type</th><th>Amount</th><th>Remarks</th><th>Date</th></tr></thead>
              <tbody>
                {history.map(t => (
                  <tr key={t.id}>
                    <td className="font-semibold text-white">{db.users.find(u => u.id === t.userId)?.name}</td>
                    <td><TypeBadge type={t.type} /></td>
                    <td><Usdt amount={t.amount} sign={t.direction === "credit" ? "+" : "-"} /></td>
                    <td className="max-w-[220px] truncate text-white/45">{t.remarks}</td>
                    <td className="text-white/45">{fmtDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {history.length === 0 && <Empty text="No P&L entries yet" />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ TRANSACTIONS -------------------------------- */

export function AdminTransactions() {
  const db = useDB();
  const [f, setF] = useState({ user: "all", type: "all", status: "all", min: "", max: "" });
  const rows = db.transactions
    .filter(t => f.user === "all" || t.userId === f.user)
    .filter(t => f.type === "all" || t.type === f.type)
    .filter(t => f.status === "all" || t.status === f.status)
    .filter(t => !f.min || t.amount >= parseFloat(f.min))
    .filter(t => !f.max || t.amount <= parseFloat(f.max));

  return (
    <div className="animate-fade-up">
      <PageHead title="Transaction Records" sub="Unified ledger across all users and transaction types" />
      <div className="card overflow-hidden">
        <div className="flex flex-wrap gap-3 border-b border-white/5 p-4">
          <select className="input w-auto" value={f.user} onChange={e => setF({ ...f, user: e.target.value })}>
            <option value="all">All users</option>
            {db.users.filter(u => u.role === "user").map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <select className="input w-auto" value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>
            <option value="all">All types</option>
            {["deposit", "withdrawal", "profit", "loss", "referral", "vip", "investment", "adjustment"].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="input w-auto" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>
            <option value="all">All statuses</option><option>pending</option><option>approved</option><option>rejected</option>
          </select>
          <input className="input w-28" type="number" placeholder="Min USDT" value={f.min} onChange={e => setF({ ...f, min: e.target.value })} />
          <input className="input w-28" type="number" placeholder="Max USDT" value={f.max} onChange={e => setF({ ...f, max: e.target.value })} />
          <span className="ml-auto self-center text-xs text-white/35">{rows.length} records</span>
        </div>
        <div className="overflow-x-auto scrollbar-slim">
          <table className="table-premium w-full">
            <thead><tr><th>Ref</th><th>User</th><th>Type</th><th>Amount</th><th>Status</th><th>Remarks</th><th>Date</th></tr></thead>
            <tbody>
              {rows.map(t => (
                <tr key={t.id}>
                  <td className="text-white/40">{t.referenceId}</td>
                  <td className="font-semibold text-white">{db.users.find(u => u.id === t.userId)?.name}</td>
                  <td><TypeBadge type={t.type} /></td>
                  <td><Usdt amount={t.amount} sign={t.direction === "credit" ? "+" : "-"} /></td>
                  <td><StatusBadge status={t.status} /></td>
                  <td className="max-w-[200px] truncate text-white/45">{t.remarks}</td>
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

/* ------------------------- PLANS & VIP MANAGEMENT --------------------------- */

const emptyPlan: Plan = { id: "", name: "", min: 100, max: 1000, durationDays: 30, dailyReturnPct: 1, vipRequired: null, enabled: true, tagline: "" };

export function AdminPlans() {
  const db = useDB();
  const [editing, setEditing] = useState<Plan | null>(null);
  return (
    <div className="animate-fade-up">
      <PageHead title="Investment Plan Management" sub="Create, edit, enable or disable plans"
        actions={<button onClick={() => setEditing({ ...emptyPlan })} className="gold-btn rounded-xl px-5 py-2.5 text-sm">+ New Plan</button>} />
      <div className="card overflow-hidden">
        <div className="overflow-x-auto scrollbar-slim">
          <table className="table-premium w-full">
            <thead><tr><th>Plan</th><th>Range (USDT)</th><th>Duration</th><th>Daily Return</th><th>VIP Required</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {db.plans.map(p => (
                <tr key={p.id}>
                  <td><p className="font-semibold text-white">{p.name}</p><p className="text-xs text-white/35">{p.tagline}</p></td>
                  <td className="text-white/55">{fmt(p.min)} – {fmt(p.max)}</td>
                  <td className="text-white/55">{p.durationDays} days</td>
                  <td className="gold-text font-bold">{p.dailyReturnPct}%</td>
                  <td className="text-white/55">{p.vipRequired ? db.vipTiers.find(v => v.id === p.vipRequired)?.name : "None"}</td>
                  <td><StatusBadge status={p.enabled ? "active" : "closed" as any} /></td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => setEditing({ ...p })} className="ghost-btn rounded-lg px-3 py-1.5 text-xs font-bold">Edit</button>
                      <button onClick={() => api.savePlan({ ...p, enabled: !p.enabled })} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-bold text-white/50 hover:text-white">{p.enabled ? "Disable" : "Enable"}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Edit Plan" : "New Plan"} wide>
        {editing && (
          <form onSubmit={e => { e.preventDefault(); api.savePlan(editing); setEditing(null); }} className="grid gap-4 sm:grid-cols-2">
            <Field label="Name"><input className="input" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} required /></Field>
            <Field label="Tagline"><input className="input" value={editing.tagline} onChange={e => setEditing({ ...editing, tagline: e.target.value })} /></Field>
            <Field label="Min (USDT)"><input className="input" type="number" value={editing.min} onChange={e => setEditing({ ...editing, min: +e.target.value })} /></Field>
            <Field label="Max (USDT)"><input className="input" type="number" value={editing.max} onChange={e => setEditing({ ...editing, max: +e.target.value })} /></Field>
            <Field label="Duration (days)"><input className="input" type="number" value={editing.durationDays} onChange={e => setEditing({ ...editing, durationDays: +e.target.value })} /></Field>
            <Field label="Daily Return %"><input className="input" type="number" step="0.01" value={editing.dailyReturnPct} onChange={e => setEditing({ ...editing, dailyReturnPct: +e.target.value })} /></Field>
            <Field label="VIP Required">
              <select className="input" value={editing.vipRequired ?? ""} onChange={e => setEditing({ ...editing, vipRequired: e.target.value || null })}>
                <option value="">None</option>
                {db.vipTiers.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select className="input" value={editing.enabled ? "1" : "0"} onChange={e => setEditing({ ...editing, enabled: e.target.value === "1" })}>
                <option value="1">Enabled</option><option value="0">Disabled</option>
              </select>
            </Field>
            <button className="gold-btn rounded-xl py-3 text-sm sm:col-span-2">Save Plan</button>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function AdminVip() {
  const db = useDB();
  const [editing, setEditing] = useState<VipTier | null>(null);
  return (
    <div className="animate-fade-up">
      <PageHead title="VIP Plan Management" sub="Configure membership tiers, pricing and privileges"
        actions={<button onClick={() => setEditing({ id: "", name: "", price: 100, referralBonusPct: 5, benefits: [], order: db.vipTiers.length + 1 })} className="gold-btn rounded-xl px-5 py-2.5 text-sm">+ New Tier</button>} />
      <div className="grid gap-6 md:grid-cols-3">
        {db.vipTiers.map(v => (
          <div key={v.id} className="card card-hover p-6">
            <div className="flex items-center justify-between">
              <Crown size={22} className="text-gold-400" />
              <span className="text-xs text-white/35">Order {v.order}</span>
            </div>
            <h3 className="mt-3 font-serif text-xl font-semibold text-white">{v.name}</h3>
            <p className="mt-1 text-2xl font-extrabold gold-text">{fmt(v.price)} <span className="text-xs text-white/40">USDT</span></p>
            <p className="text-xs text-white/40">{v.referralBonusPct}% referral commission · {db.users.filter(u => u.vipTierId === v.id).length} members</p>
            <ul className="mt-4 space-y-1.5 text-xs text-white/50">
              {v.benefits.map(b => <li key={b} className="flex items-start gap-1.5"><Award size={12} className="mt-0.5 shrink-0 text-gold-500" />{b}</li>)}
            </ul>
            <button onClick={() => setEditing({ ...v })} className="ghost-btn mt-5 w-full rounded-xl py-2.5 text-xs font-bold">Edit Tier</button>
          </div>
        ))}
      </div>
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Edit VIP Tier" : "New VIP Tier"}>
        {editing && (
          <form onSubmit={e => { e.preventDefault(); api.saveVipTier(editing); setEditing(null); }} className="space-y-4">
            <Field label="Name"><input className="input" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} required /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (USDT)"><input className="input" type="number" value={editing.price} onChange={e => setEditing({ ...editing, price: +e.target.value })} /></Field>
              <Field label="Referral %"><input className="input" type="number" step="0.5" value={editing.referralBonusPct} onChange={e => setEditing({ ...editing, referralBonusPct: +e.target.value })} /></Field>
            </div>
            <Field label="Benefits (one per line)">
              <textarea className="input min-h-28" value={editing.benefits.join("\n")} onChange={e => setEditing({ ...editing, benefits: e.target.value.split("\n").filter(Boolean) })} />
            </Field>
            <button className="gold-btn w-full rounded-xl py-3 text-sm">Save Tier</button>
          </form>
        )}
      </Modal>
    </div>
  );
}

/* ------------------------------- REFERRALS ---------------------------------- */

export function AdminReferrals() {
  const db = useDB();
  const commissions = db.transactions.filter(t => t.type === "referral");
  return (
    <div className="animate-fade-up">
      <PageHead title="Referral Management" sub="Team structures and commission payouts" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <h3 className="px-6 pt-5 pb-2 font-serif text-lg font-semibold text-white">Referral Relationships</h3>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>Referrer</th><th>Team Size</th><th>Earned</th><th>Rate</th></tr></thead>
              <tbody>
                {db.users.filter(u => u.role === "user").map(u => {
                  const team = referralsOf(u.id);
                  const earned = db.transactions.filter(t => t.userId === u.id && t.type === "referral" && t.status === "approved").reduce((a, t) => a + t.amount, 0);
                  const tier = u.vipTierId ? db.vipTiers.find(v => v.id === u.vipTierId) : null;
                  if (team.length === 0 && earned === 0) return null;
                  return (
                    <tr key={u.id}>
                      <td><p className="font-semibold text-white">{u.name}</p><p className="text-xs text-white/35">{u.referralCode}</p></td>
                      <td className="text-white/55">{team.length} member{team.length !== 1 && "s"}</td>
                      <td><Usdt amount={earned} /></td>
                      <td className="gold-text font-bold">{tier ? tier.referralBonusPct : db.settings.referralCommissionPct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card overflow-hidden">
          <h3 className="px-6 pt-5 pb-2 font-serif text-lg font-semibold text-white">Commission Payout Log</h3>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>Beneficiary</th><th>Amount</th><th>Details</th><th>Date</th></tr></thead>
              <tbody>
                {commissions.map(t => (
                  <tr key={t.id}>
                    <td className="font-semibold text-white">{db.users.find(u => u.id === t.userId)?.name}</td>
                    <td><Usdt amount={t.amount} sign="+" /></td>
                    <td className="max-w-[180px] truncate text-white/45">{t.remarks}</td>
                    <td className="text-white/45">{fmtDay(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {commissions.length === 0 && <Empty text="No commissions yet" />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- SUPPORT ----------------------------------- */

export function AdminSupport() {
  const db = useDB();
  const [active, setActive] = useState<string | null>(db.tickets[0]?.id ?? null);
  const [reply, setReply] = useState("");
  const ticket = db.tickets.find(t => t.id === active);
  const user = ticket ? db.users.find(u => u.id === ticket.userId) : null;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || !ticket) return;
    api.replyTicket(ticket.id, "admin", reply.trim());
    setReply("");
  };

  return (
    <div className="animate-fade-up">
      <PageHead title="Support Tickets" sub="Respond to client inquiries and manage ticket status" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card overflow-hidden">
          <div className="max-h-[540px] overflow-y-auto scrollbar-slim">
            {db.tickets.map(t => (
              <button key={t.id} onClick={() => setActive(t.id)}
                className={`block w-full border-b border-white/5 px-5 py-3.5 text-left transition ${active === t.id ? "bg-gold-500/10" : "hover:bg-white/3"}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-white">{t.subject}</p>
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 text-[11px] text-white/35">{db.users.find(u => u.id === t.userId)?.name} · {fmtDay(t.updatedAt)}</p>
              </button>
            ))}
            {db.tickets.length === 0 && <Empty text="No tickets" />}
          </div>
        </div>
        <div className="card flex flex-col lg:col-span-2">
          {ticket ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 px-6 py-4">
                <div>
                  <p className="font-semibold text-white">{ticket.subject}</p>
                  <p className="text-[11px] text-white/35">{ticket.id} · {user?.name} ({user?.email})</p>
                </div>
                <select className="input w-auto" value={ticket.status} onChange={e => api.setTicketStatus(ticket.id, e.target.value as any)}>
                  <option value="open">Open</option><option value="pending">Pending</option>
                  <option value="resolved">Resolved</option><option value="closed">Closed</option>
                </select>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto p-6 scrollbar-slim" style={{ maxHeight: 380 }}>
                {ticket.messages.map(m => (
                  <div key={m.id} className={`flex ${m.from === "admin" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${m.from === "admin" ? "bg-gradient-to-br from-gold-500/25 to-gold-600/10 text-white" : "bg-white/5 text-white/80"}`}>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-white/35">{m.from === "admin" ? "Support (you)" : user?.name}</p>
                      {m.text}
                      <p className="mt-1.5 text-right text-[10px] text-white/30">{fmtDate(m.at)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={send} className="flex gap-3 border-t border-white/5 p-4">
                <input className="input" value={reply} onChange={e => setReply(e.target.value)} placeholder="Write a reply to the client…" />
                <button className="gold-btn flex items-center gap-2 rounded-xl px-5 text-sm"><Send size={15} /></button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-10"><Empty text="Select a ticket" /></div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- NOTIFICATIONS -------------------------------- */

export function AdminNotifications() {
  const db = useDB();
  const [f, setF] = useState({ target: "all", title: "", body: "", kind: "announcement" as const });
  const [msg, setMsg] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    api.sendNotice(f.target === "all" ? "all" : f.target, f.title, f.body, f.kind as any);
    setMsg(f.target === "all" ? "Announcement broadcast to all users." : "Notification sent.");
    setF({ ...f, title: "", body: "" });
  };

  return (
    <div className="animate-fade-up">
      <PageHead title="Notifications & Announcements" sub="Send targeted notices or platform-wide broadcasts" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card gold-ring p-6">
          <h3 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-white"><Megaphone size={17} className="text-gold-400" /> Compose</h3>
          {msg && <div className="mb-4"><Alert kind="success">{msg}</Alert></div>}
          <form onSubmit={submit} className="space-y-4">
            <Field label="Recipient">
              <select className="input" value={f.target} onChange={e => setF({ ...f, target: e.target.value })}>
                <option value="all">📢 All users (announcement)</option>
                {db.users.filter(u => u.role === "user").map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
              </select>
            </Field>
            <Field label="Category">
              <select className="input" value={f.kind} onChange={e => setF({ ...f, kind: e.target.value as any })}>
                <option value="announcement">Announcement</option><option value="system">Account notice</option>
                <option value="deposit">Deposit update</option><option value="withdrawal">Withdrawal update</option>
                <option value="profit">Profit/Loss update</option><option value="support">Support</option>
              </select>
            </Field>
            <Field label="Title"><input className="input" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} required /></Field>
            <Field label="Message"><textarea className="input min-h-28" value={f.body} onChange={e => setF({ ...f, body: e.target.value })} required /></Field>
            <button className="gold-btn w-full rounded-xl py-3 text-sm">Send Notification</button>
          </form>
        </div>
        <div className="card overflow-hidden lg:col-span-2">
          <h3 className="px-6 pt-5 pb-2 font-serif text-lg font-semibold text-white">Sent History</h3>
          <div className="overflow-x-auto scrollbar-slim">
            <table className="table-premium w-full">
              <thead><tr><th>Recipient</th><th>Title</th><th>Category</th><th>Date</th></tr></thead>
              <tbody>
                {db.notices.map(n => (
                  <tr key={n.id}>
                    <td className="font-semibold text-white">{n.userId === "all" ? "All users" : db.users.find(u => u.id === n.userId)?.name ?? n.userId}</td>
                    <td><p className="text-white/80">{n.title}</p><p className="max-w-[260px] truncate text-xs text-white/35">{n.body}</p></td>
                    <td><TypeBadge type={n.kind === "announcement" ? "referral" : n.kind === "profit" ? "profit" : "adjustment"} /></td>
                    <td className="text-white/45">{fmtDate(n.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- SETTINGS ---------------------------------- */

export function AdminSettings() {
  const db = useDB();
  const [s, setS] = useState({ ...db.settings });
  const [saved, setSaved] = useState(false);
  return (
    <div className="animate-fade-up">
      <PageHead title="Platform Settings" sub="Global configuration — business rules can be customized here" />
      <div className="card max-w-2xl p-6">
        {saved && <div className="mb-4"><Alert kind="success">Settings saved.</Alert></div>}
        <form onSubmit={e => { e.preventDefault(); api.saveSettings(s); setSaved(true); }} className="grid gap-4 sm:grid-cols-2">
          <Field label="Platform Name"><input className="input" value={s.platformName} onChange={e => setS({ ...s, platformName: e.target.value })} /></Field>
          <Field label="Support Email"><input className="input" value={s.supportEmail} onChange={e => setS({ ...s, supportEmail: e.target.value })} /></Field>
          <Field label="Minimum Deposit (USDT)"><input className="input" type="number" value={s.minDeposit} onChange={e => setS({ ...s, minDeposit: +e.target.value })} /></Field>
          <Field label="Minimum Withdrawal (USDT)"><input className="input" type="number" value={s.minWithdrawal} onChange={e => setS({ ...s, minWithdrawal: +e.target.value })} /></Field>
          <Field label="Withdrawal Fee (%)"><input className="input" type="number" step="0.1" value={s.withdrawalFeePct} onChange={e => setS({ ...s, withdrawalFeePct: +e.target.value })} /></Field>
          <Field label="Base Referral Commission (%)"><input className="input" type="number" step="0.5" value={s.referralCommissionPct} onChange={e => setS({ ...s, referralCommissionPct: +e.target.value })} /></Field>
          <Field label="Maintenance Mode">
            <select className="input" value={s.maintenanceMode ? "1" : "0"} onChange={e => setS({ ...s, maintenanceMode: e.target.value === "1" })}>
              <option value="0">Off</option><option value="1">On</option>
            </select>
          </Field>
          <div className="flex items-end"><button className="gold-btn w-full rounded-xl py-3 text-sm">Save Settings</button></div>
        </form>
      </div>
    </div>
  );
}
