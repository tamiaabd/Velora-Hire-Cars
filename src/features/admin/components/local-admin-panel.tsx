"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getClientAuth, getClientDb, isFirebaseConfigured } from "@/lib/firebase";
import { SHARED_ADMIN_PORTAL_URL } from "@/features/admin/shared-portal";
import { AdminAnalytics } from "./admin-analytics";
import { AdminContentEditor } from "./admin-content-editor";

const panels = [
  { key: "content", label: "Content", href: "/admin/content" },
  { key: "analytics", label: "Analytics", href: "/admin/analytics" },
  { key: "legacy", label: "Booking history", href: "/admin/legacy" },
] as const;

type Access = "loading" | "signed-out" | "denied" | "admin";

export function LocalAdminPanel({ view }: { view: "content" | "analytics" }) {
  const [access, setAccess] = useState<Access>("loading");
  const [canViewAnalytics, setCanViewAnalytics] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let stopAdmin = () => {};
    const stopAuth = onAuthStateChanged(getClientAuth(), (user) => {
      stopAdmin();
      setCanViewAnalytics(false);
      setError("");
      setAccess(user ? "loading" : "signed-out");
      if (!user) return;

      stopAdmin = onSnapshot(doc(getClientDb(), "admins", user.uid), (snapshot) => {
        const admin = snapshot.data();
        if (!admin) {
          setCanViewAnalytics(false);
          setAccess("denied");
          return;
        }
        setCanViewAnalytics(admin.role === "super_admin" || !Array.isArray(admin.permissions) ||
          admin.permissions.includes("analytics.view"));
        setAccess("admin");
      }, () => {
        setAccess("denied");
        setError("Unable to verify Velora admin access.");
      });
    });
    return () => { stopAdmin(); stopAuth(); };
  }, []);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await signInWithEmailAndPassword(getClientAuth(), email.trim(), password);
      setPassword("");
    } catch {
      setError("Unable to sign in. Check your Velora admin account details.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    try {
      await signOut(getClientAuth());
    } catch {
      setError("Unable to sign out. Please try again.");
    }
  }

  return (
    <main className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6">
      <header className="space-y-4">
        <h1 className="text-2xl font-bold">Velora Hire Cars {view === "content" ? "Content" : "Analytics"}</h1>
        <nav aria-label="Velora administration" className="flex flex-wrap items-center gap-4 text-sm font-semibold">
          <a href={SHARED_ADMIN_PORTAL_URL} className="underline">Shared admin</a>
          {panels.map((panel) => (
            <Link key={panel.key} href={panel.href} aria-current={view === panel.key ? "page" : undefined} className="underline">
              {panel.label}
            </Link>
          ))}
          {(access === "admin" || access === "denied") && <Button onClick={handleSignOut}>Sign out</Button>}
        </nav>
      </header>
      {!isFirebaseConfigured ? <p role="alert">Velora Firebase is unavailable.</p> : (
        <>
          {error && <p role="alert" className="rounded border border-red-200 bg-red-50 p-4">{error}</p>}
          {access === "loading" && <p role="status">Checking Velora admin access…</p>}
          {access === "signed-out" && (
            <form onSubmit={handleSignIn} className="max-w-md space-y-4 rounded border bg-white p-6">
              <p>Sign in with your Velora Hire Cars admin account.</p>
              <div><Label htmlFor="admin-email">Email</Label><Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
              <div><Label htmlFor="admin-password">Password</Label><Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
              <Button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
            </form>
          )}
          {access === "denied" && <p role="alert">This account does not have Velora admin access.</p>}
          {access === "admin" && view === "content" && <AdminContentEditor db={getClientDb()} />}
          {access === "admin" && view === "analytics" && (canViewAnalytics ? (
            <>
              <p className="rounded border border-amber-300 bg-amber-50 p-4 text-sm">
                This report covers Velora website activity and local booking history. Find current booking records in the shared admin.
              </p>
              <AdminAnalytics />
            </>
          ) : <p role="alert">This account does not have analytics viewing permission.</p>)}
        </>
      )}
    </main>
  );
}
