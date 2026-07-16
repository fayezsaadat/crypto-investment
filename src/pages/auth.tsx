import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Crown, Lock, Mail } from "lucide-react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Alert, Field } from "../components/ui";

const COUNTRIES = [
  "United States", "United Kingdom", "United Arab Emirates", "Singapore", "Germany",
  "France", "Italy", "Spain", "Switzerland", "Canada", "Australia", "Japan",
  "South Korea", "India", "Brazil", "Mexico", "South Africa", "Nigeria",
  "Saudi Arabia", "Turkey", "Netherlands", "Other",
];

function AuthShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-4 py-12">
      <div className="hero-grid-bg absolute inset-0" />
      <div className="absolute -top-32 left-1/2 h-96 w-[600px] -translate-x-1/2 rounded-full bg-gold-500/10 blur-[120px]" />
      <div className="card relative w-full max-w-md p-8 animate-fade-up gold-ring">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-500/40 bg-gradient-to-br from-gold-500/25 to-transparent">
            <Crown size={22} className="text-gold-400" />
          </div>
        </Link>
        <h1 className="text-center font-serif text-2xl font-semibold text-white">{title}</h1>
        <p className="mt-1.5 text-center text-sm text-white/40">{sub}</p>
        <div className="mt-7">{children}</div>
      </div>
    </div>
  );
}

function GoogleButton({ onDone }: { onDone: () => void }) {
  const { googleSignIn } = useAuth();
  return (
    <>
      <button type="button"
        onClick={() => { googleSignIn(); onDone(); }}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/5 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10">
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.49 12c0-.73.13-1.44.35-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
        </svg>
        Continue with Google
      </button>
      <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-widest text-white/25">
        <div className="h-px flex-1 bg-white/10" /> or <div className="h-px flex-1 bg-white/10" />
      </div>
    </>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  const goAfter = (role: string) => {
    const from = (loc.state as any)?.from as string | undefined;
    nav(role === "admin" ? "/admin" : from ?? "/dashboard");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    try { const u = login(email, pw); goAfter(u.role); }
    catch (ex: any) { setErr(ex.message); }
  };

  return (
    <AuthShell title="Welcome Back" sub="Sign in to your AurumVault account">
      <GoogleButton onDone={() => nav("/dashboard")} />
      {err && <div className="mb-4"><Alert kind="error">{err}</Alert></div>}
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email Address">
          <div className="relative">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input className="input pl-10" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
        </Field>
        <Field label="Password">
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input className="input pl-10" type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="••••••••" required />
          </div>
        </Field>
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs font-semibold text-gold-400 hover:text-gold-300">Forgot password?</Link>
        </div>
        <button className="gold-btn w-full rounded-xl py-3 text-sm">Sign In</button>
      </form>
      <div className="card mt-6 border-gold-500/20 bg-gold-500/5 p-4 text-xs leading-relaxed text-white/50">
        <p className="mb-1 font-bold text-gold-400">Demo Accounts</p>
        <p>Customer — <span className="text-white">john@example.com</span> / Demo@123</p>
        <p>Admin — <span className="text-white">admin@aurumvault.com</span> / Admin@123</p>
      </div>
      <p className="mt-6 text-center text-sm text-white/40">
        New to AurumVault? <Link to="/register" className="font-semibold text-gold-400 hover:text-gold-300">Create an account</Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "", country: COUNTRIES[0], referralCode: "" });
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (f.password !== f.confirm) { setErr("Passwords do not match."); return; }
    try { register(f); nav("/dashboard"); }
    catch (ex: any) { setErr(ex.message); }
  };

  return (
    <AuthShell title="Create Your Account" sub="Join 84,000+ investors growing wealth in USDT">
      <GoogleButton onDone={() => nav("/dashboard")} />
      {err && <div className="mb-4"><Alert kind="error">{err}</Alert></div>}
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full Name"><input className="input" value={f.name} onChange={e => set("name", e.target.value)} placeholder="John Carter" required /></Field>
        <Field label="Email Address"><input className="input" type="email" value={f.email} onChange={e => set("email", e.target.value)} placeholder="you@example.com" required /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" hint="Min. 8 characters"><input className="input" type="password" value={f.password} onChange={e => set("password", e.target.value)} required /></Field>
          <Field label="Confirm Password"><input className="input" type="password" value={f.confirm} onChange={e => set("confirm", e.target.value)} required /></Field>
        </div>
        <Field label="Country">
          <select className="input" value={f.country} onChange={e => set("country", e.target.value)}>
            {COUNTRIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Referral Code (optional)" hint="Try: AV-U1">
          <input className="input" value={f.referralCode} onChange={e => set("referralCode", e.target.value)} placeholder="AV-XXXXXX" />
        </Field>
        <button className="gold-btn w-full rounded-xl py-3 text-sm">Create Account</button>
        <p className="text-center text-[11px] text-white/30">By registering you agree to our <Link to="/terms" className="text-gold-500">Terms</Link> and <Link to="/privacy" className="text-gold-500">Privacy Policy</Link>.</p>
      </form>
      <p className="mt-5 text-center text-sm text-white/40">
        Already have an account? <Link to="/login" className="font-semibold text-gold-400 hover:text-gold-300">Sign in</Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      api.requestPasswordReset(email);
      setMsg({ kind: "success", text: "A password reset link has been sent to your email address." });
    } catch (ex: any) { setMsg({ kind: "error", text: ex.message }); }
  };
  return (
    <AuthShell title="Reset Password" sub="We'll email you a secure reset link">
      {msg && <div className="mb-4"><Alert kind={msg.kind}>{msg.text}</Alert></div>}
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email Address"><input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></Field>
        <button className="gold-btn w-full rounded-xl py-3 text-sm">Send Reset Link</button>
      </form>
      <p className="mt-6 text-center text-sm text-white/40">
        Remembered it? <Link to="/login" className="font-semibold text-gold-400 hover:text-gold-300">Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
