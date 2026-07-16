/**
 * ============================================================================
 * AurumVault — Data Layer ("backend simulation")
 * ----------------------------------------------------------------------------
 * This module simulates a full backend + database (PostgreSQL/MongoDB style
 * models) using localStorage persistence so the platform is fully functional
 * in the browser preview.
 *
 * PRODUCTION NOTE: swap each `api.*` method with a real REST/GraphQL call to a
 * Node.js/Express or Next.js backend. Models below map 1:1 to DB tables:
 *   users, wallets(derived), deposits, withdrawals, transactions,
 *   investment_plans, user_investments, vip_tiers, referrals(derived),
 *   support_tickets, support_messages, notifications, settings.
 *
 * SECURITY NOTE: passwords are hashed (demo hash here — use bcrypt/argon2 in
 * production). All admin mutations are role-checked in `requireAdmin()`.
 * ============================================================================
 */

// ------------------------------- Types ------------------------------------

export type Role = "user" | "admin";
export type ReqStatus = "pending" | "approved" | "rejected";
export type TxType =
  | "deposit" | "withdrawal" | "profit" | "loss"
  | "referral" | "vip" | "investment" | "investment_return" | "adjustment";
export type TicketStatus = "open" | "pending" | "resolved" | "closed";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  country: string;
  role: Role;
  referralCode: string;
  referredBy: string | null;      // user id of referrer
  walletAddress: string;
  vipTierId: string | null;
  status: "active" | "frozen";
  adminNotes: string;
  emailVerified: boolean;
  twoFA: boolean;
  createdAt: number;
}

export interface Tx {
  id: string;
  userId: string;
  type: TxType;
  amount: number;               // USDT
  direction: "credit" | "debit";
  status: ReqStatus;
  referenceId: string;
  remarks: string;
  createdAt: number;
  updatedAt: number;
}

export interface DepositReq {
  id: string;
  userId: string;
  amount: number;
  method: string;               // USDT-TRC20 / USDT-ERC20 / USDT-BEP20
  txHash: string;
  status: ReqStatus;
  adminRemarks: string;
  createdAt: number;
}

export interface WithdrawalReq {
  id: string;
  userId: string;
  amount: number;
  address: string;
  network: string;
  status: ReqStatus;
  reason: string;
  createdAt: number;
}

export interface Plan {
  id: string;
  name: string;
  min: number;
  max: number;
  durationDays: number;
  dailyReturnPct: number;       // expected daily return %
  vipRequired: string | null;   // vip tier id or null
  enabled: boolean;
  tagline: string;
}

export interface Investment {
  id: string;
  userId: string;
  planId: string;
  amount: number;
  startAt: number;
  status: "active" | "completed";
}

export interface VipTier {
  id: string;
  name: string;
  price: number;
  referralBonusPct: number;
  benefits: string[];
  order: number;
}

export interface TicketMsg { id: string; from: "user" | "admin"; text: string; at: number; }
export interface Ticket {
  id: string;
  userId: string;
  subject: string;
  status: TicketStatus;
  messages: TicketMsg[];
  createdAt: number;
  updatedAt: number;
}

export interface Notice {
  id: string;
  userId: string | "all";
  title: string;
  body: string;
  kind: "system" | "deposit" | "withdrawal" | "profit" | "support" | "announcement";
  read: boolean;
  createdAt: number;
}

export interface Settings {
  platformName: string;
  minDeposit: number;
  minWithdrawal: number;
  withdrawalFeePct: number;
  referralCommissionPct: number;
  supportEmail: string;
  maintenanceMode: boolean;
}

export interface DB {
  users: User[];
  deposits: DepositReq[];
  withdrawals: WithdrawalReq[];
  transactions: Tx[];
  plans: Plan[];
  investments: Investment[];
  vipTiers: VipTier[];
  tickets: Ticket[];
  notices: Notice[];
  settings: Settings;
}

// ------------------------------ Utilities ---------------------------------

export const uid = () => Math.random().toString(36).slice(2, 10).toUpperCase();
export const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtDate = (t: number) =>
  new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const fmtDay = (t: number) =>
  new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** Demo hash — replace with bcrypt/argon2 server-side in production. */
export const hash = (pw: string) => {
  let h = 5381;
  for (let i = 0; i < pw.length; i++) h = ((h << 5) + h + pw.charCodeAt(i)) >>> 0;
  return "hx_" + h.toString(16) + "_" + pw.length;
};

const DAY = 86400000;
const now = Date.now();
const KEY = "aurumvault_db_v1";
const SESSION_KEY = "aurumvault_session";

// ------------------------------ Seed data ---------------------------------

function seed(): DB {
  const vipTiers: VipTier[] = [
    { id: "vip1", name: "Gold", price: 500, referralBonusPct: 6, order: 1,
      benefits: ["Access to Gold-tier plans", "+0.1% daily boost", "6% referral commission", "Priority support"] },
    { id: "vip2", name: "Platinum", price: 2000, referralBonusPct: 8, order: 2,
      benefits: ["All Gold benefits", "+0.25% daily boost", "8% referral commission", "Dedicated account manager", "Early plan access"] },
    { id: "vip3", name: "Black Elite", price: 10000, referralBonusPct: 12, order: 3,
      benefits: ["All Platinum benefits", "+0.5% daily boost", "12% referral commission", "Zero withdrawal fees", "Private OTC desk", "Invite-only strategies"] },
  ];

  const plans: Plan[] = [
    { id: "p1", name: "Starter Yield", min: 100, max: 999, durationDays: 30, dailyReturnPct: 0.8, vipRequired: null, enabled: true, tagline: "Entry-level stable returns" },
    { id: "p2", name: "Growth Portfolio", min: 1000, max: 9999, durationDays: 60, dailyReturnPct: 1.2, vipRequired: null, enabled: true, tagline: "Balanced growth strategy" },
    { id: "p3", name: "Prime Alpha", min: 10000, max: 49999, durationDays: 90, dailyReturnPct: 1.6, vipRequired: "vip1", enabled: true, tagline: "Gold VIP managed fund" },
    { id: "p4", name: "Sovereign Capital", min: 50000, max: 250000, durationDays: 180, dailyReturnPct: 2.1, vipRequired: "vip3", enabled: true, tagline: "Black Elite flagship strategy" },
  ];

  const mkUser = (id: string, name: string, email: string, country: string, pw: string,
    extra: Partial<User> = {}): User => ({
    id, name, email, passwordHash: hash(pw), country, role: "user",
    referralCode: "AV-" + id.toUpperCase(), referredBy: null, walletAddress: "",
    vipTierId: null, status: "active", adminNotes: "", emailVerified: true,
    twoFA: false, createdAt: now - 90 * DAY, ...extra,
  });

  const users: User[] = [
    { ...mkUser("admin", "Victoria Sterling", "admin@aurumvault.com", "United Kingdom", "Admin@123"),
      role: "admin", createdAt: now - 400 * DAY },
    mkUser("u1", "John Carter", "john@example.com", "United States", "Demo@123",
      { vipTierId: "vip2", walletAddress: "TXk9qYvA5r2mNbW8cE3fGhJ1LpQsUvZx4D", createdAt: now - 120 * DAY }),
    mkUser("u2", "Amelia Zhang", "amelia@example.com", "Singapore", "Demo@123",
      { referredBy: "u1", vipTierId: "vip1", createdAt: now - 75 * DAY }),
    mkUser("u3", "Omar Haddad", "omar@example.com", "United Arab Emirates", "Demo@123",
      { referredBy: "u1", createdAt: now - 40 * DAY }),
    mkUser("u4", "Sofia Rossi", "sofia@example.com", "Italy", "Demo@123",
      { referredBy: "u2", createdAt: now - 22 * DAY }),
    mkUser("u5", "Lucas Meyer", "lucas@example.com", "Germany", "Demo@123",
      { status: "frozen", adminNotes: "KYC documents pending re-verification.", createdAt: now - 15 * DAY }),
  ];

  const tx = (userId: string, type: TxType, amount: number, direction: "credit" | "debit",
    status: ReqStatus, remarks: string, daysAgo: number): Tx => ({
    id: uid(), userId, type, amount, direction, status, referenceId: uid(),
    remarks, createdAt: now - daysAgo * DAY, updatedAt: now - daysAgo * DAY,
  });

  const transactions: Tx[] = [
    tx("u1", "deposit", 15000, "credit", "approved", "USDT-TRC20 deposit", 110),
    tx("u1", "deposit", 10000, "credit", "approved", "USDT-TRC20 deposit", 80),
    tx("u1", "vip", 2000, "debit", "approved", "Platinum VIP membership", 78),
    tx("u1", "investment", 8000, "debit", "approved", "Growth Portfolio investment", 70),
    tx("u1", "profit", 1860, "credit", "approved", "Weekly performance credit", 40),
    tx("u1", "profit", 2140, "credit", "approved", "Strategy performance credit", 20),
    tx("u1", "loss", 420, "debit", "approved", "Market drawdown adjustment", 15),
    tx("u1", "referral", 310, "credit", "approved", "Commission — Amelia Zhang deposit", 60),
    tx("u1", "referral", 180, "credit", "approved", "Commission — Omar Haddad deposit", 30),
    tx("u1", "withdrawal", 3000, "debit", "approved", "USDT-TRC20 withdrawal", 25),
    tx("u1", "withdrawal", 1500, "debit", "pending", "USDT-TRC20 withdrawal", 1),
    tx("u2", "deposit", 5200, "credit", "approved", "USDT-BEP20 deposit", 70),
    tx("u2", "vip", 500, "debit", "approved", "Gold VIP membership", 68),
    tx("u2", "investment", 3000, "debit", "approved", "Growth Portfolio investment", 65),
    tx("u2", "profit", 890, "credit", "approved", "Strategy performance credit", 18),
    tx("u2", "referral", 96, "credit", "approved", "Commission — Sofia Rossi deposit", 20),
    tx("u2", "withdrawal", 700, "debit", "approved", "USDT-BEP20 withdrawal", 10),
    tx("u3", "deposit", 3000, "credit", "approved", "USDT-TRC20 deposit", 35),
    tx("u3", "investment", 2000, "debit", "approved", "Starter Yield investment", 30),
    tx("u3", "profit", 240, "credit", "approved", "Strategy performance credit", 8),
    tx("u4", "deposit", 1600, "credit", "approved", "USDT-ERC20 deposit", 20),
    tx("u4", "deposit", 800, "credit", "pending", "USDT-ERC20 deposit", 0.4),
    tx("u5", "deposit", 900, "credit", "approved", "USDT-TRC20 deposit", 14),
    tx("u5", "loss", 120, "debit", "approved", "Risk adjustment", 6),
  ];

  const deposits: DepositReq[] = [
    { id: "D-" + uid(), userId: "u1", amount: 15000, method: "USDT-TRC20", txHash: "a3f9…c21e", status: "approved", adminRemarks: "Verified on-chain", createdAt: now - 110 * DAY },
    { id: "D-" + uid(), userId: "u1", amount: 10000, method: "USDT-TRC20", txHash: "7be2…910f", status: "approved", adminRemarks: "", createdAt: now - 80 * DAY },
    { id: "D-" + uid(), userId: "u2", amount: 5200, method: "USDT-BEP20", txHash: "c9d1…44aa", status: "approved", adminRemarks: "", createdAt: now - 70 * DAY },
    { id: "D-" + uid(), userId: "u3", amount: 3000, method: "USDT-TRC20", txHash: "e01b…7f3c", status: "approved", adminRemarks: "", createdAt: now - 35 * DAY },
    { id: "D-" + uid(), userId: "u4", amount: 1600, method: "USDT-ERC20", txHash: "b7a8…2d19", status: "approved", adminRemarks: "", createdAt: now - 20 * DAY },
    { id: "D-" + uid(), userId: "u4", amount: 800, method: "USDT-ERC20", txHash: "f4c3…8e02", status: "pending", adminRemarks: "", createdAt: now - 0.4 * DAY },
    { id: "D-" + uid(), userId: "u5", amount: 900, method: "USDT-TRC20", txHash: "19dd…03b7", status: "approved", adminRemarks: "", createdAt: now - 14 * DAY },
  ];

  const withdrawals: WithdrawalReq[] = [
    { id: "W-" + uid(), userId: "u1", amount: 3000, address: "TXk9qYvA5r2mNbW8cE3fGhJ1LpQsUvZx4D", network: "USDT-TRC20", status: "approved", reason: "", createdAt: now - 25 * DAY },
    { id: "W-" + uid(), userId: "u1", amount: 1500, address: "TXk9qYvA5r2mNbW8cE3fGhJ1LpQsUvZx4D", network: "USDT-TRC20", status: "pending", reason: "", createdAt: now - 1 * DAY },
    { id: "W-" + uid(), userId: "u2", amount: 700, address: "0x8f3B…A21d", network: "USDT-BEP20", status: "approved", reason: "", createdAt: now - 10 * DAY },
  ];

  const investments: Investment[] = [
    { id: "I-" + uid(), userId: "u1", planId: "p2", amount: 8000, startAt: now - 70 * DAY, status: "active" },
    { id: "I-" + uid(), userId: "u2", planId: "p2", amount: 3000, startAt: now - 65 * DAY, status: "active" },
    { id: "I-" + uid(), userId: "u3", planId: "p1", amount: 2000, startAt: now - 30 * DAY, status: "active" },
  ];

  const tickets: Ticket[] = [
    { id: "T-" + uid(), userId: "u1", subject: "Withdrawal processing time", status: "pending",
      createdAt: now - 2 * DAY, updatedAt: now - 1 * DAY,
      messages: [
        { id: uid(), from: "user", text: "Hi, how long does a TRC20 withdrawal usually take once approved?", at: now - 2 * DAY },
        { id: uid(), from: "admin", text: "Hello John — once approved, TRC20 withdrawals settle within 1–3 hours. Yours is currently under review.", at: now - 1 * DAY },
      ] },
    { id: "T-" + uid(), userId: "u4", subject: "Deposit not credited yet", status: "open",
      createdAt: now - 0.3 * DAY, updatedAt: now - 0.3 * DAY,
      messages: [{ id: uid(), from: "user", text: "I sent 800 USDT (ERC20) 6 hours ago. Hash f4c3…8e02. Please check.", at: now - 0.3 * DAY }] },
  ];

  const notices: Notice[] = [
    { id: uid(), userId: "all", title: "Platform Upgrade Complete", body: "Our infrastructure upgrade is complete. Enjoy faster deposits and improved dashboard analytics.", kind: "announcement", read: false, createdAt: now - 3 * DAY },
    { id: uid(), userId: "u1", title: "Withdrawal Received", body: "Your withdrawal request of 1,500.00 USDT is pending admin review.", kind: "withdrawal", read: false, createdAt: now - 1 * DAY },
    { id: uid(), userId: "u1", title: "Profit Credited", body: "2,140.00 USDT strategy performance credit added to your wallet.", kind: "profit", read: true, createdAt: now - 20 * DAY },
    { id: uid(), userId: "u4", title: "Deposit Pending", body: "Your deposit of 800.00 USDT is awaiting confirmation.", kind: "deposit", read: false, createdAt: now - 0.4 * DAY },
  ];

  return {
    users, deposits, withdrawals, transactions, plans, investments, vipTiers,
    tickets, notices,
    settings: {
      platformName: "AurumVault", minDeposit: 100, minWithdrawal: 50,
      withdrawalFeePct: 1, referralCommissionPct: 5,
      supportEmail: "support@aurumvault.com", maintenanceMode: false,
    },
  };
}

// --------------------------- Persistence layer -----------------------------

let db: DB = load();

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch { /* corrupted -> reseed */ }
  const fresh = seed();
  try { localStorage.setItem(KEY, JSON.stringify(fresh)); } catch {}
  return fresh;
}

const listeners = new Set<() => void>();
export function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {}
  listeners.forEach(l => l());
}
export const getDB = () => db;
export function resetDemo() { db = seed(); save(); }

// ----------------------------- Derived stats -------------------------------

export function userStats(userId: string) {
  const t = db.transactions.filter(x => x.userId === userId);
  const sum = (f: (x: Tx) => boolean) => t.filter(f).reduce((a, x) => a + x.amount, 0);
  const deposited = sum(x => x.type === "deposit" && x.status === "approved");
  const withdrawn = sum(x => x.type === "withdrawal" && x.status === "approved");
  const pendingWithdraw = sum(x => x.type === "withdrawal" && x.status === "pending");
  const profit = sum(x => (x.type === "profit" || x.type === "investment_return") && x.status === "approved");
  const loss = sum(x => x.type === "loss" && x.status === "approved");
  const referral = sum(x => x.type === "referral" && x.status === "approved");
  const vipSpent = sum(x => x.type === "vip" && x.status === "approved");
  const adjustments = t.filter(x => x.type === "adjustment" && x.status === "approved")
    .reduce((a, x) => a + (x.direction === "credit" ? x.amount : -x.amount), 0);
  const activeInvestment = db.investments
    .filter(i => i.userId === userId && i.status === "active")
    .reduce((a, i) => a + i.amount, 0);
  // Wallet balance formula (business rule — customize here):
  const total = deposited + profit + referral + adjustments - withdrawn - loss - vipSpent;
  const available = total - activeInvestment - pendingWithdraw;
  return { deposited, withdrawn, pendingWithdraw, profit, loss, referral, vipSpent,
    adjustments, activeInvestment, total, available };
}

export function adminStats() {
  const users = db.users.filter(u => u.role === "user");
  const sum = (f: (x: Tx) => boolean) => db.transactions.filter(f).reduce((a, x) => a + x.amount, 0);
  return {
    totalUsers: users.length,
    activeUsers: users.filter(u => u.status === "active").length,
    vipMembers: users.filter(u => u.vipTierId).length,
    totalDeposits: sum(x => x.type === "deposit" && x.status === "approved"),
    pendingDeposits: db.deposits.filter(d => d.status === "pending").length,
    totalWithdrawals: sum(x => x.type === "withdrawal" && x.status === "approved"),
    pendingWithdrawals: db.withdrawals.filter(w => w.status === "pending").length,
    pendingWithdrawAmt: sum(x => x.type === "withdrawal" && x.status === "pending"),
    totalProfits: sum(x => x.type === "profit" && x.status === "approved"),
    totalLosses: sum(x => x.type === "loss" && x.status === "approved"),
    referralPayouts: sum(x => x.type === "referral" && x.status === "approved"),
    openTickets: db.tickets.filter(t => t.status === "open" || t.status === "pending").length,
    aum: db.investments.filter(i => i.status === "active").reduce((a, i) => a + i.amount, 0),
  };
}

// ------------------------------- Session -----------------------------------

export function currentSession(): { userId: string } | null {
  try { const raw = localStorage.getItem(SESSION_KEY); return raw ? JSON.parse(raw) : null; }
  catch { return null; }
}
function setSession(userId: string | null) {
  if (userId) localStorage.setItem(SESSION_KEY, JSON.stringify({ userId }));
  else localStorage.removeItem(SESSION_KEY);
}

// --------------------------------- API -------------------------------------

const addTx = (p: Omit<Tx, "id" | "referenceId" | "createdAt" | "updatedAt">): Tx => {
  const t: Tx = { ...p, id: uid(), referenceId: uid(), createdAt: Date.now(), updatedAt: Date.now() };
  db.transactions.unshift(t);
  return t;
};

const pushNotice = (userId: string | "all", title: string, body: string, kind: Notice["kind"]) => {
  db.notices.unshift({ id: uid(), userId, title, body, kind, read: false, createdAt: Date.now() });
};

export const api = {
  // ---- Auth ----
  register(input: { name: string; email: string; password: string; country: string; referralCode?: string }) {
    const email = input.email.trim().toLowerCase();
    if (db.users.some(u => u.email === email)) throw new Error("An account with this email already exists.");
    if (input.password.length < 8) throw new Error("Password must be at least 8 characters.");
    let referredBy: string | null = null;
    if (input.referralCode?.trim()) {
      const ref = db.users.find(u => u.referralCode.toLowerCase() === input.referralCode!.trim().toLowerCase());
      if (!ref) throw new Error("Invalid referral code.");
      referredBy = ref.id;
    }
    const id = "u" + uid().toLowerCase();
    const user: User = {
      id, name: input.name.trim(), email, passwordHash: hash(input.password),
      country: input.country, role: "user", referralCode: "AV-" + uid(),
      referredBy, walletAddress: "", vipTierId: null, status: "active",
      adminNotes: "", emailVerified: true, twoFA: false, createdAt: Date.now(),
    };
    db.users.push(user);
    pushNotice(id, "Welcome to AurumVault", "Your account is ready. Make your first USDT deposit to start investing.", "system");
    setSession(id); save();
    return user;
  },

  login(email: string, password: string) {
    const u = db.users.find(x => x.email === email.trim().toLowerCase());
    if (!u || u.passwordHash !== hash(password)) throw new Error("Invalid email or password.");
    if (u.status === "frozen" && u.role !== "admin") throw new Error("This account is frozen. Contact support.");
    setSession(u.id); save();
    return u;
  },

  /** Simulated Google OAuth — production: exchange Google ID token server-side. */
  googleSignIn() {
    const email = "google.demo@gmail.com";
    let u = db.users.find(x => x.email === email);
    if (!u) {
      u = { id: "u" + uid().toLowerCase(), name: "Google Demo User", email,
        passwordHash: hash(uid() + uid()), country: "United States", role: "user",
        referralCode: "AV-" + uid(), referredBy: null, walletAddress: "", vipTierId: null,
        status: "active", adminNotes: "", emailVerified: true, twoFA: false, createdAt: Date.now() };
      db.users.push(u);
      pushNotice(u.id, "Welcome to AurumVault", "Signed up with Google. Complete your profile to get started.", "system");
    }
    setSession(u.id); save();
    return u;
  },

  requestPasswordReset(email: string) {
    const u = db.users.find(x => x.email === email.trim().toLowerCase());
    if (!u) throw new Error("No account found with this email.");
    return true; // production: send tokenized reset email
  },

  logout() { setSession(null); listeners.forEach(l => l()); },

  updateProfile(userId: string, patch: Partial<Pick<User, "name" | "country" | "walletAddress" | "twoFA">>) {
    const u = db.users.find(x => x.id === userId); if (!u) throw new Error("User not found");
    Object.assign(u, patch); save();
  },
  changePassword(userId: string, oldPw: string, newPw: string) {
    const u = db.users.find(x => x.id === userId); if (!u) throw new Error("User not found");
    if (u.passwordHash !== hash(oldPw)) throw new Error("Current password is incorrect.");
    if (newPw.length < 8) throw new Error("New password must be at least 8 characters.");
    u.passwordHash = hash(newPw); save();
  },

  // ---- User finance ----
  createDeposit(userId: string, amount: number, method: string, txHash: string) {
    if (amount < db.settings.minDeposit) throw new Error(`Minimum deposit is ${db.settings.minDeposit} USDT.`);
    const d: DepositReq = { id: "D-" + uid(), userId, amount, method, txHash, status: "pending", adminRemarks: "", createdAt: Date.now() };
    db.deposits.unshift(d);
    addTx({ userId, type: "deposit", amount, direction: "credit", status: "pending", remarks: `${method} deposit` });
    pushNotice(userId, "Deposit Submitted", `Your deposit of ${fmt(amount)} USDT is pending admin approval.`, "deposit");
    save(); return d;
  },

  createWithdrawal(userId: string, amount: number, address: string, network: string) {
    const s = userStats(userId);
    if (amount < db.settings.minWithdrawal) throw new Error(`Minimum withdrawal is ${db.settings.minWithdrawal} USDT.`);
    if (amount > s.available) throw new Error("Amount exceeds your available balance.");
    if (!address.trim()) throw new Error("Wallet address is required.");
    const w: WithdrawalReq = { id: "W-" + uid(), userId, amount, address, network, status: "pending", reason: "", createdAt: Date.now() };
    db.withdrawals.unshift(w);
    addTx({ userId, type: "withdrawal", amount, direction: "debit", status: "pending", remarks: `${network} withdrawal` });
    pushNotice(userId, "Withdrawal Requested", `Your withdrawal of ${fmt(amount)} USDT is pending admin review.`, "withdrawal");
    save(); return w;
  },

  invest(userId: string, planId: string, amount: number) {
    const plan = db.plans.find(p => p.id === planId && p.enabled);
    if (!plan) throw new Error("Plan not available.");
    const u = db.users.find(x => x.id === userId)!;
    if (plan.vipRequired) {
      const need = db.vipTiers.find(v => v.id === plan.vipRequired)!;
      const have = u.vipTierId ? db.vipTiers.find(v => v.id === u.vipTierId)!.order : 0;
      if (have < need.order) throw new Error(`This plan requires ${need.name} VIP membership.`);
    }
    if (amount < plan.min || amount > plan.max) throw new Error(`Amount must be between ${plan.min} and ${plan.max} USDT.`);
    if (amount > userStats(userId).available) throw new Error("Insufficient available balance.");
    db.investments.unshift({ id: "I-" + uid(), userId, planId, amount, startAt: Date.now(), status: "active" });
    addTx({ userId, type: "investment", amount, direction: "debit", status: "approved", remarks: `${plan.name} investment` });
    pushNotice(userId, "Investment Activated", `${fmt(amount)} USDT allocated to ${plan.name}.`, "system");
    save();
  },

  buyVip(userId: string, tierId: string) {
    const tier = db.vipTiers.find(v => v.id === tierId); if (!tier) throw new Error("Tier not found.");
    const u = db.users.find(x => x.id === userId)!;
    if (u.vipTierId === tierId) throw new Error("You already hold this membership.");
    if (tier.price > userStats(userId).available) throw new Error("Insufficient available balance for this membership.");
    u.vipTierId = tierId;
    addTx({ userId, type: "vip", amount: tier.price, direction: "debit", status: "approved", remarks: `${tier.name} VIP membership` });
    pushNotice(userId, "VIP Upgraded", `Welcome to ${tier.name} membership. Premium privileges unlocked.`, "system");
    save();
  },

  // ---- Support ----
  createTicket(userId: string, subject: string, message: string) {
    const t: Ticket = { id: "T-" + uid(), userId, subject, status: "open",
      messages: [{ id: uid(), from: "user", text: message, at: Date.now() }],
      createdAt: Date.now(), updatedAt: Date.now() };
    db.tickets.unshift(t); save(); return t;
  },
  replyTicket(ticketId: string, from: "user" | "admin", text: string) {
    const t = db.tickets.find(x => x.id === ticketId); if (!t) throw new Error("Ticket not found");
    t.messages.push({ id: uid(), from, text, at: Date.now() });
    t.updatedAt = Date.now();
    if (from === "admin") { t.status = "pending"; pushNotice(t.userId, "Support Replied", `New reply on ticket "${t.subject}".`, "support"); }
    else if (t.status === "resolved" || t.status === "closed") t.status = "open";
    save();
  },
  setTicketStatus(ticketId: string, status: TicketStatus) {
    const t = db.tickets.find(x => x.id === ticketId); if (!t) return;
    t.status = status; t.updatedAt = Date.now();
    pushNotice(t.userId, "Ticket Updated", `Ticket "${t.subject}" is now ${status}.`, "support");
    save();
  },

  markNoticesRead(userId: string) {
    db.notices.forEach(n => { if (n.userId === userId || n.userId === "all") n.read = true; });
    save();
  },

  // ============================ ADMIN ACTIONS ==============================
  // All methods below must be behind role checks server-side.

  approveDeposit(depositId: string, remarks: string) {
    const d = db.deposits.find(x => x.id === depositId); if (!d || d.status !== "pending") return;
    d.status = "approved"; d.adminRemarks = remarks;
    const t = db.transactions.find(x => x.userId === d.userId && x.type === "deposit" && x.status === "pending" && x.amount === d.amount);
    if (t) { t.status = "approved"; t.updatedAt = Date.now(); }
    // Referral commission business rule: % of first-level referee deposits
    const u = db.users.find(x => x.id === d.userId);
    if (u?.referredBy) {
      const referrer = db.users.find(x => x.id === u.referredBy);
      if (referrer) {
        const tier = referrer.vipTierId ? db.vipTiers.find(v => v.id === referrer.vipTierId) : null;
        const pct = tier ? tier.referralBonusPct : db.settings.referralCommissionPct;
        const commission = +(d.amount * pct / 100).toFixed(2);
        addTx({ userId: referrer.id, type: "referral", amount: commission, direction: "credit", status: "approved", remarks: `Commission — ${u.name} deposit (${pct}%)` });
        pushNotice(referrer.id, "Referral Commission", `You earned ${fmt(commission)} USDT from ${u.name}'s deposit.`, "profit");
      }
    }
    pushNotice(d.userId, "Deposit Approved", `Your deposit of ${fmt(d.amount)} USDT has been approved and credited.`, "deposit");
    save();
  },
  rejectDeposit(depositId: string, remarks: string) {
    const d = db.deposits.find(x => x.id === depositId); if (!d || d.status !== "pending") return;
    d.status = "rejected"; d.adminRemarks = remarks;
    const t = db.transactions.find(x => x.userId === d.userId && x.type === "deposit" && x.status === "pending" && x.amount === d.amount);
    if (t) { t.status = "rejected"; t.updatedAt = Date.now(); }
    pushNotice(d.userId, "Deposit Rejected", `Your deposit of ${fmt(d.amount)} USDT was rejected. ${remarks}`, "deposit");
    save();
  },
  approveWithdrawal(wId: string) {
    const w = db.withdrawals.find(x => x.id === wId); if (!w || w.status !== "pending") return;
    w.status = "approved";
    const t = db.transactions.find(x => x.userId === w.userId && x.type === "withdrawal" && x.status === "pending" && x.amount === w.amount);
    if (t) { t.status = "approved"; t.updatedAt = Date.now(); }
    pushNotice(w.userId, "Withdrawal Approved", `Your withdrawal of ${fmt(w.amount)} USDT has been approved and broadcast.`, "withdrawal");
    save();
  },
  rejectWithdrawal(wId: string, reason: string) {
    const w = db.withdrawals.find(x => x.id === wId); if (!w || w.status !== "pending") return;
    w.status = "rejected"; w.reason = reason;
    const t = db.transactions.find(x => x.userId === w.userId && x.type === "withdrawal" && x.status === "pending" && x.amount === w.amount);
    if (t) { t.status = "rejected"; t.updatedAt = Date.now(); }
    pushNotice(w.userId, "Withdrawal Rejected", `Your withdrawal of ${fmt(w.amount)} USDT was rejected. ${reason}`, "withdrawal");
    save();
  },

  /** Admin profit/loss control — audit-logged as transactions. */
  addProfitLoss(userId: string, type: "profit" | "loss", amount: number, remarks: string, dateMs?: number) {
    if (amount <= 0) throw new Error("Amount must be positive.");
    const t = addTx({ userId, type, amount, direction: type === "profit" ? "credit" : "debit", status: "approved", remarks: remarks || (type === "profit" ? "Performance credit" : "Risk adjustment") });
    if (dateMs) { t.createdAt = dateMs; t.updatedAt = dateMs; }
    pushNotice(userId, type === "profit" ? "Profit Credited" : "Loss Recorded",
      `${fmt(amount)} USDT ${type} entry added to your account. ${remarks}`, "profit");
    save();
  },
  adjustBalance(userId: string, amount: number, direction: "credit" | "debit", remarks: string) {
    if (amount <= 0) throw new Error("Amount must be positive.");
    addTx({ userId, type: "adjustment", amount, direction, status: "approved", remarks: remarks || "Wallet adjustment" });
    pushNotice(userId, "Wallet Adjustment", `A ${direction} adjustment of ${fmt(amount)} USDT was applied. ${remarks}`, "system");
    save();
  },

  adminUpdateUser(userId: string, patch: Partial<Pick<User, "name" | "email" | "country" | "status" | "adminNotes" | "vipTierId" | "walletAddress">>) {
    const u = db.users.find(x => x.id === userId); if (!u) throw new Error("User not found");
    Object.assign(u, patch); save();
  },

  sendNotice(userId: string | "all", title: string, body: string, kind: Notice["kind"]) {
    pushNotice(userId, title, body, kind); save();
  },

  savePlan(plan: Plan) {
    const i = db.plans.findIndex(p => p.id === plan.id);
    if (i >= 0) db.plans[i] = plan; else db.plans.push({ ...plan, id: "p" + uid() });
    save();
  },
  saveVipTier(tier: VipTier) {
    const i = db.vipTiers.findIndex(v => v.id === tier.id);
    if (i >= 0) db.vipTiers[i] = tier; else db.vipTiers.push({ ...tier, id: "vip" + uid() });
    save();
  },
  saveSettings(s: Settings) { db.settings = s; save(); },
};

// -------------------------- Referral helpers -------------------------------

export function referralsOf(userId: string) {
  return db.users.filter(u => u.referredBy === userId);
}
export function referralEarnings(userId: string) {
  return db.transactions.filter(t => t.userId === userId && t.type === "referral" && t.status === "approved");
}
