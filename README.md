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

## Shared dispatch

Velora’s `/admin` opens the [shared admin](https://silver-texi.web.app/admin). Use the **Velora Hire Cars** filter in Bookings and Messages and the **Velora Hire Cars fare settings** panel. The shared Firebase project stores new bookings, fare settings and contact form enquiries.

The shared dashboard links to Velora’s `/admin/content`, `/admin/analytics` and `/admin/legacy`. These panels use the Velora Firebase project and require a Velora admin account. Use the legacy panel for bookings created before shared dispatch, including historical Stripe bookings.

Before publishing the new site:

1. Release the shared project rules, the `previewVeloraFare`, `submitVeloraBooking`, `getVeloraFareSettings`, and `updateVeloraFareSettings` callables, and the shared dashboard. Existing shared booking callables include the legacy checkout guard and Velora notification templates.
2. Copy the active Velora fare multiplier, night hours and percentage, and airport pickup toll from the legacy admin into the shared Velora fare settings. Check the shared Maps Directions configuration and verify the Velora sending domain for dispatch email.
3. Configure the Velora Firebase Hosting build with the `NEXT_PUBLIC_SHARED_FIREBASE_*` variables in `.env.example`. Use a web app registered in `silver-texi`. Check an end-to-end request in staging, including confirmation, fare visibility in the shared admin, and cancellation.
4. Publish the Velora site, retire the legacy create endpoint, and apply Velora Firestore rules as part of the same cutover. Keep `/admin/legacy`, the local status and cancellation functions, and the Stripe webhook available for historical bookings.

## Legacy Stripe bookings

Existing Velora card bookings stay in `luxury-vehicle-booking`. Its Stripe secrets remain server-side and the webhook still handles existing authorizations, captures, and refunds.

Velora's Stripe webhook uses its own signing secret. Subscribe the Velora endpoint to the following events.

- `checkout.session.completed`
- `checkout.session.expired`
- `checkout.session.async_payment_failed`
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `payment_intent.canceled`
- `refund.created`
- `refund.updated`
- `refund.failed`

After rotating `STRIPE_SECRET_KEY` or `STRIPE_WEBHOOK_SECRET`, redeploy the affected Velora payment functions so they pick up the updated secret versions.

## Booking flow

- `/booking` collects the journey, passenger and luggage counts, vehicle, contact details, and payment preference. Airport details and additional trip options appear when relevant.
- The passenger reviews the details and accepts the booking terms before submitting. The request goes straight to shared dispatch. Dispatch arranges payment and confirms availability.
- The booking form uses the shared Velora fare preview to show the route estimate before submission. The shared backend recalculates the fare on submission and includes it in the receipt, the automatic SMS and the automatic email when an email address is provided.
- The receipt also returns the booking reference, status, and a token for eligible cancellations.
- Historical bookings stay accessible through the local `/admin` and saved customer recovery on the original device.

## Public Design System

The public UI is layered under `src/design-system` as tokens, foundations, primitives, components, patterns, layouts, and pages. Themeable values use scoped CSS variables under `.public-theme-root`; the legacy `src/components/ui` layer remains reserved for the light-only admin dashboard. In development, `/dev/design-system` provides an inert component gallery and resolves to a 404 in production exports.

## Browser Extension Warning

If React shows a hydration warning containing attributes like `bis_skin_checked` or `data-gr-ext-installed`, it is caused by browser extensions changing the page before React loads. Test in Incognito or disable extensions for `localhost`.
