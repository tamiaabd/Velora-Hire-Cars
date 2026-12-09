/**
 * One-off admin bootstrap: enables Email/Password sign-in, creates a Firebase
 * Auth user, and grants it admin access by creating the admins/{uid} doc that
 * firestore.rules requires. Never prints the OAuth token or the password.
 *
 * Usage:
 *   node scripts/create-admin-user.mjs <email> <password>
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const GCLOUD =
  process.env.GCLOUD_PATH ||
  "C:\\Users\\Tamia\\AppData\\Local\\Google\\google-cloud-sdk\\bin\\gcloud.cmd";
const PROJECT = process.env.GCLOUD_PROJECT || "luxury-vehicle-booking";

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error("Usage: node scripts/create-admin-user.mjs <email> <password>");
  process.exit(1);
}

function getToken() {
  return execFileSync(GCLOUD, ["auth", "print-access-token", "--project", PROJECT], {
    stdio: ["ignore", "pipe", "ignore"],
    shell: true,
  })
    .toString()
    .trim();
}

function getWebApiKey() {
  const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  const match = env.match(/^NEXT_PUBLIC_FIREBASE_API_KEY=(.+)$/m);
  if (!match) throw new Error("NEXT_PUBLIC_FIREBASE_API_KEY missing from .env.local");
  return match[1].trim();
}

async function call(method, url, body, { oauth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (oauth) {
    headers.Authorization = `Bearer ${getToken()}`;
    headers["x-goog-user-project"] = PROJECT;
  }
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* non-JSON */
  }
  if (!res.ok) {
    const msg = json?.error?.message || text.slice(0, 300);
    const err = new Error(`${method} ${url.split("?")[0]} -> ${res.status}: ${msg}`);
    err.code = json?.error?.message;
    throw err;
  }
  return json;
}

// 1. Create (or look up + update) the auth user via the public signUp endpoint,
// which works on legacy Firebase Auth projects with Email/Password enabled.
let uid;
try {
  const created = await call(
    "POST",
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${getWebApiKey()}`,
    { email, password, returnSecureToken: false },
    { oauth: false },
  );
  uid = created.localId;
  console.log(`[ok] Auth user created: ${email} (uid ${uid})`);
} catch (err) {
  if (err.code === "OPERATION_NOT_ALLOWED") {
    console.error(
      "[fail] Email/Password sign-in is DISABLED in Firebase Auth.\n" +
        "       Enable it in the Firebase console: Authentication -> Sign-in method -> Email/Password,\n" +
        "       then re-run this script.",
    );
    process.exit(1);
  }
  if (err.code !== "EMAIL_EXISTS") throw err;
  const lookup = await call(
    "POST",
    `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:lookup`,
    { email: [email] },
  );
  uid = lookup.users?.[0]?.localId;
  if (!uid) throw new Error("User exists but lookup returned no localId");
  await call(
    "POST",
    `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`,
    { localId: uid, password, emailVerified: true },
  );
  console.log(`[ok] Auth user already existed — password updated: ${email} (uid ${uid})`);
}

// 2. Create admins/{uid} so firestore.rules isAdmin() passes. The rules deny
// client writes to admins/, so this must go through the privileged REST API.
await call(
  "PATCH",
  `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/admins/${uid}`,
  {
    fields: {
      email: { stringValue: email },
      role: { stringValue: "admin" },
      createdVia: { stringValue: "scripts/create-admin-user.mjs" },
    },
  },
);
console.log(`[ok] admins/${uid} Firestore doc written — admin access granted`);
