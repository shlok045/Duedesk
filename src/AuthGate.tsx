import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { ArrowRight, LockKeyhole, Mail, Store } from "lucide-react";
import { supabase } from "./lib/supabase";
import { DashboardApp } from "./App";

type AuthMode = "signin" | "signup" | "forgot" | "update";
type Business = { id: string; business_name: string };

export default function AuthGate() {
  const client = supabase;
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [business, setBusiness] = useState<Business | null>(null);
  const [businessLoading, setBusinessLoading] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    if (!client) {
      setLoading(false);
      return;
    }
    const { data: { subscription } } = client.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === "PASSWORD_RECOVERY") setMode("update");
      if (event === "SIGNED_OUT") {
        setBusiness(null);
        setMode("signin");
      }
    });
    client.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) setError(sessionError.message);
      setSession(data.session);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, [client]);

  useEffect(() => {
    if (!client || !session) {
      setBusiness(null);
      setBusinessLoading(false);
      return;
    }
    let active = true;
    setBusinessLoading(true);
    client.from("businesses").select("id,business_name").limit(1).maybeSingle()
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        setBusiness(data);
        setBusinessLoading(false);
      });
    return () => { active = false; };
  }, [client, session?.user.id]);

  const resetNotices = () => { setError(""); setMessage(""); };

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) return;
    resetNotices();
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      if (mode === "signup") {
        const displayName = String(form.get("displayName") ?? "").trim();
        const { data, error: authError } = await client.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName } },
        });
        if (authError) throw authError;
        if (data.session) {
          setSession(data.session);
          setMessage("Your account is ready. Let's set up your workspace.");
        } else {
          setMessage("Check your inbox for the confirmation email. Once you confirm, return here and sign in.");
          setMode("signin");
        }
      } else if (mode === "signin") {
        const { data, error: authError } = await client.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        setSession(data.session);
      } else if (mode === "forgot") {
        const { error: authError } = await client.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (authError) throw authError;
        setMessage("If an account exists for that email, a password reset link has been sent.");
      } else {
        const { error: authError } = await client.auth.updateUser({ password });
        if (authError) throw authError;
        setMode("signin");
        setMessage("Password updated. Sign in with your new password.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function createBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || !session) return;
    resetNotices();
    setSubmitting(true);
    const name = businessName.trim();
    if (!name) {
      setError("Enter your business name to continue.");
      setSubmitting(false);
      return;
    }
    const { data, error: insertError } = await client.from("businesses")
      .insert({ owner_id: session.user.id, business_name: name, category: category || null })
      .select("id,business_name").single();
    if (insertError) setError(insertError.message);
    else setBusiness(data);
    setSubmitting(false);
  }

  if (!client) return <main className="auth-screen"><section className="auth-card"><div className="auth-brand"><span className="auth-mark">D</span>DueDesk</div><h1>Connect your workspace</h1><p>Add the Supabase project URL and publishable key as Cloudflare build environment variables before using authentication.</p><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_PUBLISHABLE_KEY</code></section></main>;
  if (loading || (session && businessLoading)) return <main className="auth-screen"><div className="auth-loading">Loading your workspace…</div></main>;

  if (session && !business) {
    return <main className="auth-screen"><section className="auth-card">
      <div className="auth-brand"><span className="auth-mark">D</span>DueDesk</div>
      <div className="auth-icon"><Store size={21}/></div>
      <p className="auth-kicker">ONE LAST STEP</p><h1>Set up your workspace</h1>
      <p className="auth-subtitle">Tell us what to call your business. You can add more details later.</p>
      <form onSubmit={createBusiness} className="auth-form">
        <label>Business name<input value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="e.g. The Little Studio" maxLength={120} required/></label>
        <label>Business category<select value={category} onChange={e => setCategory(e.target.value)}><option value="">Choose a category (optional)</option><option>Handmade / Crochet</option><option>Resin Art</option><option>Jewellery / Accessories</option><option>Personalised Gifts</option><option>Home Decor</option><option>Clothing / Merchandise</option><option>Other</option></select></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" disabled={submitting}>{submitting ? "Creating workspace…" : "Create workspace"}<ArrowRight size={16}/></button>
      </form>
    </section></main>;
  }

  if (session && business) return <DashboardApp client={client} businessId={business.id} businessName={business.business_name} onSignOut={async () => { const { error: signOutError } = await client.auth.signOut(); if (signOutError) setError(signOutError.message); }} />;

  const title = mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : mode === "update" ? "Choose a new password" : "Welcome back";
  const subtitle = mode === "signup" ? "Start keeping every order in one clear place." : mode === "forgot" ? "We'll email you a secure password reset link." : mode === "update" ? "Use a strong password you haven't used elsewhere." : "Sign in to get back to your workspace.";

  return <main className="auth-screen"><section className="auth-card">
    <div className="auth-brand"><span className="auth-mark">D</span>DueDesk</div>
    <div className="auth-icon"><LockKeyhole size={21}/></div>
    <p className="auth-kicker">YOUR BUSINESS WORKSPACE</p><h1>{title}</h1><p className="auth-subtitle">{subtitle}</p>
    <form onSubmit={handleAuth} className="auth-form">
      {mode === "signup" && <label>Your name<input name="displayName" placeholder="Your name" autoComplete="name" maxLength={80} required/></label>}
      {mode !== "update" && <label>Email address<span className="auth-input-wrap"><Mail size={16}/><input name="email" type="email" placeholder="you@example.com" autoComplete="email" required/></span></label>}
      {mode !== "forgot" && <label>{mode === "update" ? "New password" : "Password"}<input name="password" type="password" placeholder="At least 8 characters" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} required/></label>}
      {mode === "signup" && <p className="auth-hint">Use at least 8 characters. Email confirmation may be required before your first sign-in.</p>}
      {error && <p className="auth-error" role="alert">{error}</p>}
      {message && <p className="auth-message" role="status">{message}</p>}
      <button className="auth-submit" disabled={submitting}>{submitting ? "Please wait…" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : mode === "update" ? "Update password" : "Sign in"}<ArrowRight size={16}/></button>
    </form>
    <div className="auth-links">
      {mode === "signin" && <><button onClick={() => { resetNotices(); setMode("forgot"); }}>Forgot password?</button><span>New to DueDesk? <button onClick={() => { resetNotices(); setMode("signup"); }}>Create account</button></span></>}
      {mode === "signup" && <span>Already have an account? <button onClick={() => { resetNotices(); setMode("signin"); }}>Sign in</button></span>}
      {(mode === "forgot" || mode === "update") && <button onClick={() => { resetNotices(); setMode("signin"); }}>Back to sign in</button>}
    </div>
    <p className="auth-footnote">Your workspace is private to your account.</p>
  </section></main>;
}
