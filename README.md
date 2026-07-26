# Silver taxi Sydney Booking Website

Next.js public website and one-page taxi booking composer with light/dark/system themes, Google Places autocomplete, headless Google route calculation, Firebase booking submission, Stripe-hosted Checkout, and an isolated admin dispatch dashboard.

For a sanitized inventory and the exact new-project values to provide, start with `CREDENTIALS_SETUP.md`.

## Start

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`. If you use `http://127.0.0.1:3000`, add that host to your Google Maps key restrictions too.

## Google Maps Setup

Paste your browser-restricted Google Maps API key in `.env.local` in the project root:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key_here
```

Get the key from Google Cloud Console:

1. Select your project.
2. Open **APIs & Services** > **Library**.
3. Enable billing, then enable these APIs:

- Maps JavaScript API
- Places API
- Directions API
- Distance Matrix API
- Geocoding API

4. Open **APIs & Services** > **Credentials**.
5. Click **Create credentials** > **API key**.
6. Open the key settings and restrict it:
   - Application restrictions: **Websites**
   - Website restrictions for local testing: `http://localhost:3000/*` and `http://127.0.0.1:3000/*`
   - Add your production website later, for example: `https://yourdomain.com/*`
   - API restrictions: select only the five APIs listed above.

Restart `npm run dev` after changing `.env.local`.

For trusted server-side pricing, also set a server Maps key for Cloud Functions:

```powershell
firebase functions:secrets:set GOOGLE_MAPS_SERVER_API_KEY
```

Use a server-restricted key that can call Distance Matrix API.

## Firebase Setup

Create or open the Firebase project from `.firebaserc`:

```json
REPLACE_WITH_FIREBASE_PROJECT_ID
```

Enable these Firebase products:

- Firestore Database
- Authentication with Email/Password provider
- Cloud Functions
- Hosting

Create a Firebase Web App in Project Settings and copy its config values into `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT_ID.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION=us-central1
NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY=...
NEXT_PUBLIC_GOOGLE_ADS_ID=AW-...
NEXT_PUBLIC_GOOGLE_ADS_CONTACT_CONVERSION_ID=AW-.../...
NEXT_PUBLIC_BUSINESS_EMAIL=book@example.com
NEXT_PUBLIC_BUSINESS_DOMAIN=example.com
```

## Stripe Setup

Stripe is used through hosted Checkout. Customers authorize the full fare on Stripe's secure checkout page, and the admin dashboard captures the payment only when the ride is marked `completed`.

The frontend does not need a Stripe publishable key. Keep `sk_...` keys only in Cloud Functions secrets.

Set the Cloud Functions secrets:

```powershell
firebase functions:secrets:set STRIPE_SECRET_KEY
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET
```

Set the app base URL for Checkout return URLs. For local emulator work this can stay as `http://localhost:3000`; for production set it to your deployed Hosting domain:

```env
APP_BASE_URL=https://yourdomain.com
```

Create a Stripe webhook endpoint pointing to the deployed `stripeWebhook` function and subscribe to:

- `checkout.session.completed`
- `checkout.session.expired`
- `payment_intent.succeeded`
- `payment_intent.canceled`

## Resend Email Setup

Cloud Functions sends an admin notification email immediately after a booking is saved. The Resend API key stays server-side in Firebase Functions secrets.

Set the Cloud Functions secret:

```powershell
firebase functions:secrets:set RESEND_API_KEY
```

Verify your sending domain in Resend before production sending. Configure the sender and admin recipient with your own addresses.

Override the defaults with Cloud Functions runtime parameters if needed:

```env
RESEND_ADMIN_EMAIL=admin@example.com
RESEND_FROM_EMAIL="Northern Silver Vehicle Sydney <book@example.com>"
BUSINESS_EMAIL=book@example.com
BUSINESS_WEBSITE=example.com
```

Install and build the backend when needed:

```powershell
cd functions
npm install
npm run build
```

Deploy Firestore rules, Functions, and Hosting:

```powershell
npm run build
firebase deploy
```

## Admin Access

1. Create an admin user in Firebase Authentication.
2. Copy that user's UID.
3. In Firestore, create `admins/{uid}` with any simple field, for example `{ "role": "admin" }`.
4. Open `/admin` and sign in with that email/password.

Bookings are stored in `bookings/{bookingId}` with status `payment_pending` until Stripe authorizes the card, then `pending`. Admins update status through a Cloud Function so `completed` captures payment and `rejected`/`cancelled` release uncaptured authorizations.

## Booking Flow

- `/` is the CMS-driven Silver Horizon public homepage; `/booking` contains the complete booking form.
- Complete the eight grouped sections in any order. The section navigator is informative and never gates navigation.
- Select pickup, optional intermediate destinations, and the final destination using Google Places autocomplete or the documented manual/current-location fallbacks.
- Google Directions runs headlessly after valid locations are available. There is no customer-facing map; the route service updates distance, duration, and the client estimate.
- Conditional airport, scheduling, baby-seat, accessible-vehicle, and payment controls preserve safe hidden draft values and clear only stale payload data.
- Client fare values are estimates. The Firebase callable independently recalculates the route and confirmed fare using server credentials and authoritative fare settings.
- Payment checkout calls a Firebase Cloud Function, which recalculates distance and fare server-side, creates a Stripe hosted Checkout Session, stores the booking in Firestore, and redirects the customer to Stripe.
- Stripe returns to `/booking`; verified webhook and Firestore status updates remain the source of truth for authorization.
- Payment is captured only when admin marks the ride `completed`.

## Public Design System

The public UI is layered under `src/design-system` as tokens, foundations, primitives, components, patterns, layouts, and pages. Themeable values use scoped CSS variables under `.public-theme-root`; the legacy `src/components/ui` layer remains reserved for the light-only admin dashboard. In development, `/dev/design-system` provides an inert component gallery and resolves to a 404 in production exports.

## Browser Extension Warning

If React shows a hydration warning containing attributes like `bis_skin_checked` or `data-gr-ext-installed`, it is caused by browser extensions changing the page before React loads. Test in Incognito or disable extensions for `localhost`.
