# Credentials and project handoff

This repository was sanitized on 2026-07-22 after being copied from another project. The application code and integrations were kept, while inherited keys, account IDs, Firebase targets, production domains, contact email values, and local browser session data were removed or replaced with safe defaults.

Do not paste real secret values into this Markdown file or any committed file. Give the values to the next AI agent and ask it to place browser-visible values in `.env.local`, server secrets in Firebase Secret Manager, and non-secret Functions parameters in the project-specific Functions environment file described below.

## Important security action

The inherited `.env.local` contained active-looking Google/Firebase keys and a Stripe server secret stored under the misleading name `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`. Treat all inherited provider keys as exposed: rotate/revoke them in their provider dashboards and review their recent activity. Do not recreate `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`; this frontend does not use a Stripe key.

## Values to provide to the next AI agent

### 1. Firebase targets

Provide both values, even when they happen to be the same:

```text
FIREBASE_PROJECT_ID=<new Firebase project ID>
FIREBASE_HOSTING_SITE_ID=<new Firebase Hosting site ID>
```

The agent must replace `REPLACE_WITH_FIREBASE_PROJECT_ID` in `.firebaserc` and `REPLACE_WITH_FIREBASE_HOSTING_SITE_ID` in `firebase.json`.

### 2. Browser-visible configuration

Paste these values into `.env.local`. Values beginning with `NEXT_PUBLIC_` are shipped to browsers, so never use a server secret here.

```dotenv
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=<browser key restricted to this site's HTTP referrers and required Maps APIs>
NEXT_PUBLIC_FIREBASE_API_KEY=<Firebase web API key>
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=<project-id.firebaseapp.com>
NEXT_PUBLIC_FIREBASE_PROJECT_ID=<project ID>
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=<exact bucket from Firebase web-app config>
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=<sender ID>
NEXT_PUBLIC_FIREBASE_APP_ID=<web app ID>
NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION=us-central1
NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY=<reCAPTCHA/App Check site key, or blank until configured>
NEXT_PUBLIC_GOOGLE_ADS_ID=<AW-... account ID, or blank to disable>
NEXT_PUBLIC_GOOGLE_ADS_CONTACT_CONVERSION_ID=<AW-.../... conversion ID, or blank to disable>
NEXT_PUBLIC_BUSINESS_EMAIL=<public customer email>
NEXT_PUBLIC_BUSINESS_DOMAIN=<domain only, without protocol or trailing slash>
```

The same variable list, with blank safe values, is maintained in `.env.example`.

### 3. Cloud Functions non-secret parameters

Create `functions/.env.<FIREBASE_PROJECT_ID>` with the real project ID in the filename. This file is ignored by Git.

```dotenv
APP_BASE_URL=https://<production-domain>
RESEND_ADMIN_EMAIL=<private booking-notification recipient>
RESEND_FROM_EMAIL="<business name> <book@verified-sending-domain>"
BUSINESS_EMAIL=<public customer email>
BUSINESS_WEBSITE=<domain only, without protocol>
ANALYTICS_TRACKING_DEPLOYED_AT=<new rollout UTC timestamp in ISO-8601 format, or blank>
ANALYTICS_REQUIRE_APP_CHECK=true
ANALYTICS_INGESTION_ENABLED=true
ANALYTICS_REPORTING_ENABLED=true
```

`functions/.env` now contains harmless localhost/example values for local development. Never store API keys, Stripe keys, webhook secrets, or Resend keys in either Functions environment file.

### 4. Server-only secrets

Set these interactively in Firebase Secret Manager for the new project:

```powershell
firebase functions:secrets:set GOOGLE_MAPS_SERVER_API_KEY --project <FIREBASE_PROJECT_ID>
firebase functions:secrets:set STRIPE_SECRET_KEY --project <FIREBASE_PROJECT_ID>
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET --project <FIREBASE_PROJECT_ID>
firebase functions:secrets:set RESEND_API_KEY --project <FIREBASE_PROJECT_ID>
firebase functions:secrets:set ANALYTICS_RATE_LIMIT_SECRET --project <FIREBASE_PROJECT_ID>
```

- Use a separate server-restricted Google Maps key; do not reuse the browser key.
- Prefer a least-privilege Stripe restricted key when its permissions cover this integration. Otherwise use a new server secret key. Never expose either in a `NEXT_PUBLIC_` variable.
- Create the Stripe webhook after deploying `stripeWebhook`, use the exact deployed URL, subscribe to the events listed in `README.md`, then save that endpoint's new `whsec_...` value as `STRIPE_WEBHOOK_SECRET`.
- Verify the sending domain in Resend before setting `RESEND_FROM_EMAIL`.
- Generate `ANALYTICS_RATE_LIMIT_SECRET` as a new high-entropy random value.

### 5. Domain and public website files

After the new domain is known:

1. Replace `https://example.com` in `public/robots.txt` and `public/sitemap.xml`.
2. Set `NEXT_PUBLIC_BUSINESS_DOMAIN` and the Functions `APP_BASE_URL`/`BUSINESS_WEBSITE` values.
3. Add and verify the custom domain in Firebase Hosting and update Google Maps HTTP-referrer restrictions, Firebase Authentication authorized domains, App Check, Resend, Stripe webhook settings, and Google Ads as applicable.

### 6. Firebase admin access

Create a new Firebase Authentication user in the new project. Then create `admins/<NEW_USER_UID>` in Firestore as described in `README.md`. Do not store an admin email, password, UID, or service-account JSON in this repository.

## Files changed during sanitization

- `.env.local` and `.env.example`: all inherited values removed; complete browser-variable template added.
- `functions/.env`: old deployed URL replaced with safe local/example defaults.
- The inherited project-specific `functions/.env.<old-project-id>` file was removed.
- `.firebaserc` and `firebase.json`: previous Firebase project and Hosting site targets replaced with explicit placeholders.
- `src/lib/google-ads.ts`: previous Ads IDs moved to optional environment variables; Ads loading is disabled when they are blank.
- `src/features/company-content/business-info.ts` and the admin SMS template: previous email/domain moved to public environment configuration with `example.com` fallbacks.
- `functions/src/index.ts`: previous URL/email/domain defaults moved to safe defaults and configurable Functions parameters.
- `public/robots.txt`, `public/sitemap.xml`, `README.md`, and `docs/analytics-operations.md`: previous project/domain values replaced with examples/placeholders.
- `.gitignore`: strengthened for environment files, Firebase local state, service-account/credential JSON, the local Claude settings file, and the generated Chrome debug profile.
- `.claude/settings.local.json`: previous-domain permissions and commands that printed environment files were removed.
- `.vscode/chrome-debug-profile`: generated browser history, cookies, storage, and login state moved out of the workspace to a recoverable temporary quarantine. VS Code/Chrome recreates it when debugging.

## Verification after adding new values

Run these locally before deployment:

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm --prefix functions run build
```

Then deploy explicitly to the new project ID. Do not deploy while either Firebase placeholder remains.
