import { getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, Timestamp, getFirestore } from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import { defineSecret, defineString } from "firebase-functions/params";
import { onInit } from "firebase-functions/v2/core";
import { HttpsError, onCall, onRequest } from "firebase-functions/v2/https";
import { timingSafeEqual } from "crypto";
import { Resend } from "resend";
import Stripe from "stripe";
import {
  parsePhoneNumberFromString,
} from "libphonenumber-js/max";
import {
  getBookingAnalyticsSessionId,
  recordOperationalEvent,
} from "./analytics.js";

export {
  analyticsHeartbeat,
  analyticsReportCanary,
  cleanupExpiredAnalytics,
  getAnalyticsReport,
  getRecentAnalyticsActivity,
  ingestAnalyticsBatch,
  reconcileAnalyticsDaily,
  retryPendingAnalyticsAttribution,
} from "./analytics.js";
const stripeSecretKey = defineSecret("STRIPE_SECRET_KEY");
const stripeWebhookSecret = defineSecret("STRIPE_WEBHOOK_SECRET");
const resendApiKey = defineSecret("RESEND_API_KEY");
const resendAdminEmail = defineString("RESEND_ADMIN_EMAIL", {
  default: "book@velorachauffeurhirecars.com.au",
});
const resendFromEmail = defineString("RESEND_FROM_EMAIL", {
  default: "Velora Hire Cars <book@velorachauffeurhirecars.com.au>",
});
const businessEmail = defineString("BUSINESS_EMAIL", { default: "book@velorachauffeurhirecars.com.au" });
const businessWebsite = defineString("BUSINESS_WEBSITE", { default: "velorachauffeurhirecars.com.au" });
const REGION = "us-central1";
const BUSINESS_PHONE_DISPLAY = "1300 046 956";
const CURRENCY = "AUD";
// Admin-controlled global fare multiplier (see settings/fare). Mirrors the frontend's fare-config.
const FARE_CONFIG_COLLECTION = "settings";
const FARE_CONFIG_DOCUMENT_ID = "fare";
const MIN_FARE_MULTIPLIER = 0.5;
const MAX_FARE_MULTIPLIER = 1.5;
const MIN_EVENING_SURCHARGE_PERCENT = 0;
const MAX_EVENING_SURCHARGE_PERCENT = 100;
const MIN_AIRPORT_PICKUP_TOLL = 0;
const MAX_AIRPORT_PICKUP_TOLL = 100;

type BookingType = "now" | "later";
type AirportDirection = "pickup" | "dropoff";
type BookingStatus =
  | "payment_pending"
  | "pending"
  | "accepted"
  | "rejected"
  | "completed"
  | "cancelled"
  | "tomorrow"
  | "future";
type AdminBookingStatus = Exclude<BookingStatus, "payment_pending">;
type BookingPaymentStatus =
  | "checkout_created"
  | "authorized"
  | "expired"
  | "authorization_cancelled"
  | "capturing"
  | "captured"
  | "capture_failed"
  | "payment_failed"
  | "pay_to_driver";
type LocationSource = "places" | "map" | "preset" | "manual" | "current";
type PassengerCount = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
type LuggageCount = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
type PaymentMethod = "online" | "pay_to_driver" | "cabcharge";
type StripeMetadata = Record<string, string>;

interface StripeCharge {
  payment_method_details?: {
    card?: {
      capture_before?: number;
    } | null;
  } | null;
}

interface StripePaymentIntent {
  id: string;
  status: string;
  amount?: number;
  metadata?: StripeMetadata | null;
  latest_charge?: string | StripeCharge | null;
  amount_received?: number;
  currency?: string;
}

interface StripeCheckoutSession {
  id: string;
  created?: number;
  status?: string;
  metadata?: StripeMetadata | null;
  payment_intent?: string | StripePaymentIntent | null;
  url?: string | null;
}

interface StripeRefund {
  id: string;
  created?: number;
  status?: string | null;
  amount?: number;
  currency?: string;
  payment_intent?: string | StripePaymentIntent | null;
}

interface StripeWebhookEvent {
  id: string;
  type: string;
  created: number;
  data: {
    object: unknown;
  };
}

interface Location {
  id: string;
  address: string;
  label: string;
  lat: number;
  lng: number;
  placeId?: string;
  source?: LocationSource;
}

interface ContactDetails {
  name: string;
  countryIso?: string;
  countryCode: string;
  phone: string;
  phoneE164?: string;
  email?: string;
}

interface BookingRequestPayload {
  pickup: Location;
  destination: Location;
  stops: Location[];
  bookingType: BookingType;
  scheduledAt: string | null;
  fixedPrice: boolean;
  paymentMethod: PaymentMethod;
  vehicle: string;
  passengerCount: PassengerCount;
  luggage: LuggageCount;
  bookFullVehicle: boolean;
  babySeat: boolean;
  airportDirection: AirportDirection | null;
  airportTerminalId: string | null;
  clientEstimatedFareCents: number | null;
  contact: ContactDetails;
  notes: string;
  legalAccepted: boolean;
}

interface FareConfig {
  fareMultiplier: number;
  eveningPricingEnabled: boolean;
  eveningSurchargePercent: number;
  eveningStartTime: string;
  eveningEndTime: string;
  airportPickupToll: number;
}

interface FareBreakdown {
  calculatedFareCents: number;
  applicableMinimumFareCents: number;
  minimumAdjustmentCents: number;
  eveningSurchargeCents: number;
  airportPickupTollCents: number;
  finalFareCents: number;
  airportDirection: AirportDirection | null;
  airportTerminalId: string | null;
  eveningPricingApplied: boolean;
  eveningSurchargePercent: number;
  eveningStartTime: string | null;
  eveningEndTime: string | null;
  pricingTimezone: typeof BUSINESS_TIME_ZONE;
  pricedForTimestamp: Timestamp;
}

interface UpdateBookingStatusPayload {
  bookingId: string;
  status: AdminBookingStatus;
  taxiNumber?: string;
}

interface CancelBookingPayload {
  bookingId: string;
  cancelToken: string;
}

interface BookingRecord extends BookingRequestPayload {
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
  fare: number;
  currency: typeof CURRENCY;
  routeDistanceKm: number;
  routeDurationText: string | null;
  pricingVersion: "v1" | "v2";
  fareBreakdown?: FareBreakdown;
  displayId: string;
  taxiNumber?: string;
  stripeCheckoutSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  customerCancelToken?: string | null;
  amountCents: number;
}

type SmsJobStatus = "pending" | "sending" | "sent" | "failed";
type SmsJobType = "booking_confirmation" | "booking_completion" | "manual";

interface SmsJobRecord {
  phone: string;
  message: string;
  status: SmsJobStatus;
  type: SmsJobType;
  bookingId?: string;
  bookingDisplayId?: string;
  createdByUid?: string | null;
  claimedByUid?: string | null;
  attempts: number;
  createdAt?: FirebaseFirestore.FieldValue;
  updatedAt?: FirebaseFirestore.FieldValue;
}

let stripeClient: Stripe.Stripe | null = null;
let resendClient: Resend | null = null;
let cachedDb: ReturnType<typeof getFirestore> | null = null;

function getDb() {
  if (!cachedDb) {
    if (!getApps().length) {
      initializeApp();
    }

    cachedDb = getFirestore();
  }

  return cachedDb;
}

onInit(() => {
  getDb();
});

// Human-facing booking reference is generated in the operator's local time so the
// DDMMYY date and the daily order counter roll over at the right local midnight.
const BUSINESS_TIME_ZONE = "Australia/Sydney";

function getStripeClient() {
  if (!stripeClient) {
    const secretKey = stripeSecretKey.value();

    if (!secretKey) {
      throw new HttpsError("failed-precondition", "Stripe secret key is not configured.");
    }

    stripeClient = new Stripe(secretKey);
  }

  return stripeClient;
}

function getResendClient() {
  if (!resendClient) {
    const apiKey = resendApiKey.value();

    if (!apiKey) {
      throw new Error("Resend API key is not configured.");
    }

    resendClient = new Resend(apiKey);
  }

  return resendClient;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatBookingTime(booking: BookingRecord) {
  if (booking.bookingType === "now") {
    return "Book for now";
  }

  if (!booking.scheduledAt) {
    return "Not provided";
  }

  return booking.scheduledAt.replace("T", " ");
}

function formatMoney(amount: number, currency: string) {
  return `${amount.toFixed(2)} ${currency}`;
}

function formatRouteMetrics(booking: BookingRecord) {
  const distance = `${booking.routeDistanceKm.toFixed(1)} km`;

  return booking.routeDurationText ? `${distance}, ${booking.routeDurationText}` : distance;
}

function getPassengerPreference(booking: BookingRecord) {
  const parts = [
    booking.bookFullVehicle
      ? "Full vehicle"
      : `${booking.passengerCount} passenger${booking.passengerCount === 1 ? "" : "s"}`,
  ];

  if (booking.luggage > 0) {
    parts.push(`${booking.luggage} bag${booking.luggage === 1 ? "" : "s"}`);
  }

  if (booking.babySeat) {
    parts.push("baby seat");
  }

  return parts.join(", ");
}

function getPaymentMethodLabel(paymentMethod: PaymentMethod) {
  if (paymentMethod === "pay_to_driver") {
    return "Pay to driver";
  }

  if (paymentMethod === "cabcharge") {
    return "Pay with Cabcharge";
  }

  return "Online payment";
}

function getOptionalText(value: string) {
  return value.trim() || "None";
}

function getAdminBookingEmailFields(booking: BookingRecord) {
  return [
    ["Booking ID", booking.displayId],
    ["Status", booking.status],
    ["Payment status", booking.paymentStatus],
    ["Payment method", getPaymentMethodLabel(booking.paymentMethod)],
    ["Fare", formatMoney(booking.fare, booking.currency)],
    ["Route", formatRouteMetrics(booking)],
    ["Pickup", booking.pickup.address],
    ...(booking.stops ?? []).map((stop, index): [string, string] => [
      `Stop ${index + 1}`,
      stop.address,
    ]),
    ["Destination", booking.destination.address],
    ["Pickup time", formatBookingTime(booking)],
    ["Customer", booking.contact.name],
    ["Phone", `${booking.contact.countryCode} ${booking.contact.phone}`],
    ["Email", getOptionalText(booking.contact.email ?? "")],
    ["Vehicle", booking.vehicle],
    ["Passengers", getPassengerPreference(booking)],
    ["Luggage", `${booking.luggage} bag${booking.luggage === 1 ? "" : "s"}`],
    ["Fixed price", booking.fixedPrice ? "Yes" : "No"],
    ["Notes", getOptionalText(booking.notes)],
  ];
}

function buildAdminBookingEmail(booking: BookingRecord) {
  const fields = getAdminBookingEmailFields(booking);
  const subject = `New booking request ${booking.displayId} - ${formatMoney(booking.fare, booking.currency)}`;
  const text = [
    "New Velora Hire Cars booking request",
    "",
    ...fields.map(([label, value]) => `${label}: ${value}`),
  ].join("\n");
  const rows = fields
    .map(
      ([label, value]) => `
        <tr>
          <th align="left" style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#334155;width:160px">${escapeHtml(label)}</th>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#0f172a">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join("");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a">
      <h1 style="font-size:20px;margin:0 0 16px">New Velora Hire Cars booking request</h1>
      <table style="border-collapse:collapse;width:100%;max-width:720px;border:1px solid #e5e7eb">
        <tbody>${rows}</tbody>
      </table>
    </div>`;

  return { html, subject, text };
}

async function sendAdminBookingEmail(bookingId: string, booking: BookingRecord) {
  const from = resendFromEmail.value().trim();
  const to = resendAdminEmail.value().trim();

  if (!from || !to) {
    throw new Error("Resend sender or admin recipient is not configured.");
  }

  const email = buildAdminBookingEmail(booking);
  const response = await getResendClient().emails.send(
    {
      from,
      to,
      subject: email.subject,
      text: email.text,
      html: email.html,
      tags: [
        {
          name: "booking_id",
          value: bookingId,
        },
      ],
    },
    { idempotencyKey: `admin-booking-${bookingId}` },
  );

  if (response.error) {
    throw new Error(response.error.message);
  }

  logger.info("Admin booking email sent", {
    bookingId,
    emailId: response.data?.id,
  });
}

async function trySendAdminBookingEmail(bookingId: string, booking: BookingRecord) {
  try {
    await sendAdminBookingEmail(bookingId, booking);
  } catch (error) {
    logger.error("Admin booking email failed", {
      bookingId,
      error: error instanceof Error ? error.message : "Unknown Resend error.",
    });
  }
}

function buildCustomerBookingEmail(booking: BookingRecord) {
  const stops = booking.stops ?? [];
  const subject = `Booking confirmed – ${booking.pickup.label} to ${booking.destination.label}${
    stops.length > 0 ? ` (+${stops.length} stop${stops.length === 1 ? "" : "s"})` : ""
  }`;
  const fields: [string, string][] = [
    ["Booking ID", booking.displayId],
    ["Route", formatRouteMetrics(booking)],
    ["Pickup", booking.pickup.address],
    ...stops.map((stop, index): [string, string] => [`Stop ${index + 1}`, stop.address]),
    ["Destination", booking.destination.address],
    ["Pickup time", formatBookingTime(booking)],
    ["Vehicle", booking.vehicle],
    ["Fare", formatMoney(booking.fare, booking.currency)],
    [
      "Payment",
      booking.paymentMethod === "online"
        ? "Online (card)"
        : booking.paymentMethod === "cabcharge"
          ? "Cabcharge"
          : "Pay to driver",
    ],
  ];
  const text = [
    `Hi ${booking.contact.name},`,
    "",
    "Thank you for your booking with Velora Hire Cars.",
    "",
    ...fields.map(([label, value]) => `${label}: ${value}`),
    "",
    "We'll be in touch with driver details closer to your pickup.",
  ].join("\n");
  const rows = fields
    .map(
      ([label, value]) => `
        <tr>
          <th align="left" style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#334155;width:160px">${escapeHtml(label)}</th>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#0f172a">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join("");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a">
      <h1 style="font-size:20px;margin:0 0 8px">Booking confirmed</h1>
      <p style="margin:0 0 16px">Hi ${escapeHtml(booking.contact.name)}, thank you for booking with Velora Hire Cars.</p>
      <table style="border-collapse:collapse;width:100%;max-width:720px;border:1px solid #e5e7eb">
        <tbody>${rows}</tbody>
      </table>
      <p style="margin:16px 0 0;color:#64748b;font-size:14px">We'll be in touch with driver details closer to your pickup.</p>
    </div>`;
  return { html, subject, text };
}

function buildBookingConfirmedEmail(booking: BookingRecord, taxiNumber?: string) {
  const subject = `Booking confirmed – ${booking.pickup.label} to ${booking.destination.label}`;
  const text = buildBookingConfirmedMessage(booking, taxiNumber);
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a">
      ${text
        .split("\n")
        .map((line) => `<p style="margin:0 0 2px">${escapeHtml(line) || "&nbsp;"}</p>`)
        .join("\n      ")}
    </div>`;
  return { html, subject, text };
}

async function trySendBookingConfirmedEmail(
  bookingId: string,
  booking: BookingRecord,
  taxiNumber?: string,
) {
  const email = booking.contact.email;
  if (!email) return;
  try {
    const from = resendFromEmail.value().trim();
    const content = buildBookingConfirmedEmail(booking, taxiNumber);
    const response = await getResendClient().emails.send(
      {
        from,
        to: email,
        subject: content.subject,
        text: content.text,
        html: content.html,
        tags: [{ name: "booking_id", value: bookingId }],
      },
      { idempotencyKey: `booking-confirmed-${bookingId}` },
    );
    if (response.error) throw new Error(response.error.message);
    logger.info("Booking confirmed email sent", { bookingId, emailId: response.data?.id });
  } catch (error) {
    logger.error("Booking confirmed email failed", {
      bookingId,
      error: error instanceof Error ? error.message : "Unknown Resend error.",
    });
  }
}

async function trySendCustomerBookingEmail(bookingId: string, booking: BookingRecord) {
  const email = booking.contact.email;
  if (!email) return;
  try {
    const from = resendFromEmail.value().trim();
    const content = buildCustomerBookingEmail(booking);
    const response = await getResendClient().emails.send(
      {
        from,
        to: email,
        subject: content.subject,
        text: content.text,
        html: content.html,
        tags: [{ name: "booking_id", value: bookingId }],
      },
      { idempotencyKey: `customer-booking-${bookingId}` },
    );
    if (response.error) throw new Error(response.error.message);
    logger.info("Customer booking email sent", { bookingId, emailId: response.data?.id });
  } catch (error) {
    logger.error("Customer booking email failed", {
      bookingId,
      error: error instanceof Error ? error.message : "Unknown Resend error.",
    });
  }
}

function isValidFareTime(value: unknown): value is string {
  return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function readFareConfigUpdate(data: unknown): FareConfig {
  const input = asObject(data, "fare settings");
  const fareMultiplier = readNumber(
    input.fareMultiplier,
    "fareMultiplier",
    MIN_FARE_MULTIPLIER,
    MAX_FARE_MULTIPLIER,
  );
  const eveningSurchargePercent = readNumber(
    input.eveningSurchargePercent,
    "eveningSurchargePercent",
    MIN_EVENING_SURCHARGE_PERCENT,
    MAX_EVENING_SURCHARGE_PERCENT,
  );

  if (!Number.isInteger(eveningSurchargePercent)) {
    throw new HttpsError("invalid-argument", "eveningSurchargePercent must be a whole number.");
  }

  const airportPickupToll = readNumber(
    input.airportPickupToll,
    "airportPickupToll",
    MIN_AIRPORT_PICKUP_TOLL,
    MAX_AIRPORT_PICKUP_TOLL,
  );

  if (typeof input.eveningPricingEnabled !== "boolean") {
    throw new HttpsError("invalid-argument", "eveningPricingEnabled must be true or false.");
  }

  if (!isValidFareTime(input.eveningStartTime) || !isValidFareTime(input.eveningEndTime)) {
    throw new HttpsError("invalid-argument", "Night pricing times must use HH:mm format.");
  }

  if (input.eveningPricingEnabled && input.eveningStartTime === input.eveningEndTime) {
    throw new HttpsError(
      "invalid-argument",
      "Night pricing start and end times must be different.",
    );
  }

  return {
    fareMultiplier,
    eveningPricingEnabled: input.eveningPricingEnabled,
    eveningSurchargePercent,
    eveningStartTime: input.eveningStartTime,
    eveningEndTime: input.eveningEndTime,
    airportPickupToll,
  };
}

function asObject(value: unknown, fieldName: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpsError("invalid-argument", `${fieldName} must be an object.`);
  }

  return value as Record<string, unknown>;
}

function readString(
  value: unknown,
  fieldName: string,
  maxLength: number,
  options: { required?: boolean } = {},
) {
  const required = options.required ?? true;

  if (typeof value !== "string") {
    if (!required && value === undefined) {
      return "";
    }

    throw new HttpsError("invalid-argument", `${fieldName} must be text.`);
  }

  const trimmed = value.trim();

  if (required && !trimmed) {
    throw new HttpsError("invalid-argument", `${fieldName} is required.`);
  }

  return trimmed.slice(0, maxLength);
}

function readNumber(value: unknown, fieldName: string, min: number, max: number) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) {
    throw new HttpsError("invalid-argument", `${fieldName} is invalid.`);
  }

  return value;
}

function readAdminBookingStatus(value: unknown): AdminBookingStatus {
  if (
    value === "pending" ||
    value === "accepted" ||
    value === "rejected" ||
    value === "completed" ||
    value === "cancelled" ||
    value === "tomorrow" ||
    value === "future"
  ) {
    return value;
  }

  throw new HttpsError("invalid-argument", "status is invalid.");
}

function readUpdateBookingStatusPayload(data: unknown): UpdateBookingStatusPayload {
  const input = asObject(data, "status update");

  return {
    bookingId: readString(input.bookingId, "bookingId", 120),
    status: readAdminBookingStatus(input.status),
    taxiNumber:
      readString(input.taxiNumber ?? "", "taxiNumber", 40, { required: false }).trim() || undefined,
  };
}

function readCancelBookingPayload(data: unknown): CancelBookingPayload {
  const input = asObject(data, "booking cancellation");

  return {
    bookingId: readString(input.bookingId, "bookingId", 120),
    cancelToken: readString(input.cancelToken, "cancelToken", 160),
  };
}

function getPaymentIntentId(paymentIntent: unknown): string | null {
  if (!paymentIntent) {
    return null;
  }

  if (typeof paymentIntent === "string") {
    return paymentIntent;
  }

  if (
    typeof paymentIntent === "object" &&
    "id" in paymentIntent &&
    typeof paymentIntent.id === "string"
  ) {
    return paymentIntent.id;
  }

  return null;
}

function getBookingIdFromMetadata(metadata?: StripeMetadata | null) {
  const bookingId = metadata?.veloraBookingId;

  return typeof bookingId === "string" && /^[A-Za-z0-9_-]{1,120}$/.test(bookingId) ? bookingId : null;
}

function getCaptureDeadline(paymentIntent: StripePaymentIntent) {
  const latestCharge = paymentIntent.latest_charge;

  if (!latestCharge || typeof latestCharge === "string") {
    return null;
  }

  const captureBefore = latestCharge.payment_method_details?.card?.capture_before;

  return typeof captureBefore === "number" ? Timestamp.fromMillis(captureBefore * 1000) : null;
}

function paymentStatusForIntent(paymentIntent: StripePaymentIntent): BookingPaymentStatus {
  if (paymentIntent.status === "requires_capture") {
    return "authorized";
  }

  if (paymentIntent.status === "succeeded") {
    return "captured";
  }

  if (paymentIntent.status === "canceled") {
    return "authorization_cancelled";
  }

  return "checkout_created";
}

function serializeStripeError(error: unknown) {
  if (error instanceof Error) {
    return error.message.slice(0, 500);
  }

  return "Unknown Stripe error.";
}

function secureTokenMatches(expected: unknown, received: string) {
  if (typeof expected !== "string" || !expected || !received) {
    return false;
  }

  const expectedBuffer = Buffer.from(expected);
  const receivedBuffer = Buffer.from(received);

  return (
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer)
  );
}

function isCustomerCancellableStatus(status: BookingStatus) {
  return (
    status === "payment_pending" ||
    status === "pending" ||
    status === "accepted" ||
    status === "tomorrow" ||
    status === "future"
  );
}

function isPaymentCaptureFinalOrInProgress(paymentStatus?: BookingPaymentStatus) {
  return paymentStatus === "capturing" || paymentStatus === "captured";
}

async function assertAdmin(uid?: string) {
  if (!uid) {
    throw new HttpsError("unauthenticated", "Sign in before updating bookings.");
  }

  const adminSnapshot = await getDb().collection("admins").doc(uid).get();

  if (!adminSnapshot.exists) {
    throw new HttpsError("permission-denied", "Admin access is required.");
  }
}

function normalizeSmsPhone(value: unknown) {
  if (typeof value !== "string") {
    throw new HttpsError("invalid-argument", "A phone number is required.");
  }

  const compact = value.trim().replace(/[\s().-]/g, "");
  const withPlus = compact.startsWith("00") ? `+${compact.slice(2)}` : compact;

  if (!/^\+[1-9]\d{7,14}$/.test(withPlus)) {
    throw new HttpsError(
      "invalid-argument",
      "Use an international phone number, for example +61412345678.",
    );
  }

  return withPlus;
}

function readSmsMessage(value: unknown, maxLength = 480) {
  if (typeof value !== "string") {
    throw new HttpsError("invalid-argument", "A message is required.");
  }

  const message = value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
  if (!message) {
    throw new HttpsError("invalid-argument", "A message is required.");
  }
  if (message.length > maxLength) {
    throw new HttpsError(
      "invalid-argument",
      `Messages must be ${maxLength} characters or fewer.`,
    );
  }

  return message;
}

function getBookingSmsPhone(booking: BookingRecord): string | null {
  const phone = booking.contact.phone.trim();
  const rawCandidate =
    phone.startsWith("+") || phone.startsWith("00")
      ? phone
      : `${booking.contact.countryCode}${phone}`;

  for (const candidate of [booking.contact.phoneE164, rawCandidate]) {
    if (!candidate) {
      continue;
    }

    const normalizedCandidate = candidate.startsWith("00") ? `+${candidate.slice(2)}` : candidate;
    const parsedPhone = parsePhoneNumberFromString(normalizedCandidate);
    if (parsedPhone?.isValid()) {
      return normalizeSmsPhone(parsedPhone.number);
    }
  }

  return null;
}

function truncateSmsField(value: string, maxLength: number) {
  const trimmed = value.trim();
  return trimmed.length > maxLength ? `${trimmed.slice(0, maxLength - 1)}…` : trimmed;
}

function buildBookingConfirmedMessage(booking: BookingRecord, taxiNumber?: string) {
  const taxiLine = taxiNumber
    ? `🚖 Taxi ${truncateSmsField(taxiNumber, 20)} has been assigned. Your driver will contact you when safe to do so; timing may vary.`
    : "🚖 A taxi has been assigned. Your driver will contact you when safe to do so; timing may vary.";

  return readSmsMessage(
    [
      `Dear ${truncateSmsField(booking.contact.name, 60)},`,
      "",
      "✅ Your booking is confirmed.",
      "",
      `📍 Pickup: ${truncateSmsField(booking.pickup.label, 60)}`,
      `📍 Destination: ${truncateSmsField(booking.destination.label, 60)}`,
      `💲 Fare: $${booking.fare.toFixed(2)}`,
      "",
      taxiLine,
      "",
      "Need assistance or booking your next ride?",
      `📞 ${BUSINESS_PHONE_DISPLAY}`,
      "📱 Reply to this message",
      `📧 ${businessEmail.value()}`,
      `🌐 ${businessWebsite.value()}`,
      "",
      "Thank you for choosing Velora Hire Cars. We look forward to serving you again.",
    ].join("\n"),
    640,
  );
}

function buildBookingReceivedMessage(booking: BookingRecord): string {
  return readSmsMessage(
    [
      `Dear ${truncateSmsField(booking.contact.name, 60)},`,
      "",
      `Your booking request (Id:${truncateSmsField(booking.displayId, 12)}) has been received. Your taxi details and estimated arrival time (ETA) will be sent shortly.`,
      "",
      "Thank you for choosing Velora Hire Cars.",
    ].join("\n"),
  );
}

function buildBookingCompletedMessage(booking: BookingRecord): string {
  return readSmsMessage(
    [
      `Dear ${truncateSmsField(booking.contact.name, 60)},`,
      "",
      "Thank you for travelling with Velora Hire Cars. We appreciate your business and look forward to serving you again.",
      "",
      `Need another ride? Reply to this message or call ${BUSINESS_PHONE_DISPLAY}.`,
    ].join("\n"),
  );
}

async function tryQueueBookingConfirmedSms(
  bookingId: string,
  booking: BookingRecord,
  taxiNumber: string | undefined,
  adminUid: string,
) {
  try {
    const phone = getBookingSmsPhone(booking);
    if (!phone) {
      logger.warn("Booking confirmed SMS skipped: invalid phone number.", { bookingId });
      return;
    }

    const jobRef = getDb().collection("smsJobs").doc();
    const job = buildSmsJob(
      phone,
      buildBookingConfirmedMessage(booking, taxiNumber),
      "booking_confirmation",
      adminUid,
      { id: bookingId, displayId: booking.displayId },
    );
    await jobRef.set({
      ...job,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    logger.info("Booking confirmed SMS queued", { bookingId, jobId: jobRef.id });
  } catch (error) {
    logger.error("Booking confirmed SMS failed", {
      bookingId,
      error: error instanceof Error ? error.message : "Unknown SMS error.",
    });
  }
}

async function sendBookingConfirmedNotifications(
  bookingId: string,
  booking: BookingRecord,
  taxiNumber: string | undefined,
  adminUid: string,
) {
  await trySendBookingConfirmedEmail(bookingId, booking, taxiNumber);
  await tryQueueBookingConfirmedSms(bookingId, booking, taxiNumber, adminUid);
}

function buildSmsJob(
  phone: string,
  message: string,
  type: SmsJobType,
  createdByUid: string | null,
  booking?: { id: string; displayId: string },
): SmsJobRecord {
  return {
    phone,
    message,
    status: "pending",
    type,
    ...(booking ? { bookingId: booking.id, bookingDisplayId: booking.displayId } : {}),
    createdByUid,
    claimedByUid: null,
    attempts: 0,
  };
}

async function assertManualSmsRateLimit(uid: string) {
  const hourKey = new Date().toISOString().slice(0, 13).replace(/[-T:]/g, "");
  const rateRef = getDb().collection("smsRateLimits").doc(`${uid}_${hourKey}`);

  await getDb().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(rateRef);
    const count = snapshot.exists ? Number(snapshot.get("count") ?? 0) : 0;

    if (count >= 60) {
      throw new HttpsError(
        "resource-exhausted",
        "Manual SMS limit reached. Try again next hour.",
      );
    }

    transaction.set(
      rateRef,
      { count: count + 1, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );
  });
}

export const createManualSmsJob = onCall({ region: REGION }, async (request) => {
  await assertAdmin(request.auth?.uid);
  const phone = normalizeSmsPhone(request.data?.phone);
  const message = readSmsMessage(request.data?.message, 640);
  const uid = request.auth!.uid;
  await assertManualSmsRateLimit(uid);

  const jobRef = getDb().collection("smsJobs").doc();
  const job = buildSmsJob(phone, message, "manual", uid);
  await jobRef.set({
    ...job,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { jobId: jobRef.id, status: "pending" as SmsJobStatus };
});

export const retrySmsJob = onCall({ region: REGION }, async (request) => {
  await assertAdmin(request.auth?.uid);
  const jobId = readString(request.data?.jobId, "jobId", 200);
  const jobRef = getDb().collection("smsJobs").doc(jobId);

  await getDb().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(jobRef);
    if (!snapshot.exists) {
      throw new HttpsError("not-found", "SMS job not found.");
    }
    if (snapshot.get("status") === "sent") {
      throw new HttpsError("failed-precondition", "Sent messages cannot be retried.");
    }

    transaction.update(jobRef, {
      status: "pending",
      claimedByUid: null,
      lastError: null,
      retriedByUid: request.auth!.uid,
      retriedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  return { jobId, status: "pending" as SmsJobStatus };
});

// Called by the Android gateway after it signs in with the same Firebase admin account.
// A transaction makes claiming idempotent: two phones cannot send the same pending job.
export const claimNextSmsJob = onCall({ region: REGION }, async (request) => {
  await assertAdmin(request.auth?.uid);
  const pendingQuery = getDb()
    .collection("smsJobs")
    .where("status", "==", "pending")
    .orderBy("createdAt", "asc")
    .limit(1);
  const jobs = await pendingQuery.get();

  if (jobs.empty) {
    return { job: null };
  }

  const jobRef = jobs.docs[0].ref;
  let job: Record<string, unknown> | null = null;
  await getDb().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(jobRef);
    if (!snapshot.exists || snapshot.get("status") !== "pending") {
      return;
    }

    transaction.update(jobRef, {
      status: "sending",
      claimedByUid: request.auth!.uid,
      claimedAt: FieldValue.serverTimestamp(),
      attempts: FieldValue.increment(1),
      updatedAt: FieldValue.serverTimestamp(),
    });
    job = {
      id: snapshot.id,
      phone: snapshot.get("phone"),
      message: snapshot.get("message"),
      type: snapshot.get("type"),
      bookingId: snapshot.get("bookingId") ?? null,
    };
  });

  return { job };
});

export const reportSmsJob = onCall({ region: REGION }, async (request) => {
  await assertAdmin(request.auth?.uid);
  const jobId = readString(request.data?.jobId, "jobId", 200);
  const status = request.data?.status;
  if (status !== "sent" && status !== "failed") {
    throw new HttpsError("invalid-argument", "status must be sent or failed.");
  }
  const errorMessage =
    typeof request.data?.errorMessage === "string"
      ? request.data.errorMessage.trim().slice(0, 500)
      : null;
  const jobRef = getDb().collection("smsJobs").doc(jobId);

  await getDb().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(jobRef);
    if (!snapshot.exists) {
      throw new HttpsError("not-found", "SMS job not found.");
    }
    if (snapshot.get("claimedByUid") !== request.auth!.uid) {
      throw new HttpsError("permission-denied", "This gateway did not claim the SMS job.");
    }
    if (snapshot.get("status") === "sent") {
      return;
    }

    transaction.update(jobRef, {
      status,
      lastError: status === "failed" ? errorMessage || "The phone could not send this SMS." : null,
      sentAt: status === "sent" ? FieldValue.serverTimestamp() : null,
      failedAt: status === "failed" ? FieldValue.serverTimestamp() : null,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  return { jobId, status };
});

async function markStripeEventStarted(event: StripeWebhookEvent) {
  const eventRef = getDb().collection("stripeEvents").doc(event.id);
  let shouldProcess = false;

  await getDb().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(eventRef);

    if (snapshot.exists && snapshot.get("processedAt")) {
      return;
    }

    shouldProcess = true;

    transaction.set(
      eventRef,
      {
        type: event.type,
        stripeCreated: event.created,
        processingStartedAt: FieldValue.serverTimestamp(),
        attempts: FieldValue.increment(1),
      },
      { merge: true },
    );
  });

  return { eventRef, shouldProcess };
}

async function findBookingRefByPaymentIntent(paymentIntent: StripePaymentIntent) {
  const bookingId = getBookingIdFromMetadata(paymentIntent.metadata);

  if (bookingId) {
    return getDb().collection("bookings").doc(bookingId);
  }

  const querySnapshot = await getDb()
    .collection("bookings")
    .where("stripePaymentIntentId", "==", paymentIntent.id)
    .limit(1)
    .get();

  return querySnapshot.docs[0]?.ref ?? null;
}

async function findBookingRefByPaymentIntentId(paymentIntentId: string) {
  const querySnapshot = await getDb()
    .collection("bookings")
    .where("stripePaymentIntentId", "==", paymentIntentId)
    .limit(1)
    .get();

  return querySnapshot.docs[0]?.ref ?? null;
}

async function handleCheckoutSessionCompleted(session: StripeCheckoutSession) {
  const stripe = getStripeClient();
  const bookingId = getBookingIdFromMetadata(session.metadata);

  if (!bookingId) {
    logger.warn("Checkout session missing booking metadata", { sessionId: session.id });
    return;
  }

  let paymentIntentId = getPaymentIntentId(session.payment_intent);
  let paymentIntent: StripePaymentIntent | null = null;

  if (!paymentIntentId) {
    const hydratedSession = (await stripe.checkout.sessions.retrieve(session.id, {
      expand: ["payment_intent"],
    })) as unknown as StripeCheckoutSession;

    paymentIntentId = getPaymentIntentId(hydratedSession.payment_intent);

    if (hydratedSession.payment_intent && typeof hydratedSession.payment_intent !== "string") {
      paymentIntent = hydratedSession.payment_intent;
    }
  }

  if (!paymentIntentId) {
    throw new Error(`Checkout session ${session.id} has no PaymentIntent.`);
  }

  if (!paymentIntent) {
    paymentIntent = (await stripe.paymentIntents.retrieve(paymentIntentId, {
      expand: ["latest_charge"],
    })) as unknown as StripePaymentIntent;
  }

  const paymentStatus = paymentStatusForIntent(paymentIntent);
  if (paymentStatus !== "authorized" && paymentStatus !== "captured") return;
  const captureDeadline = getCaptureDeadline(paymentIntent);
  const bookingRef = getDb().collection("bookings").doc(bookingId);
  const publicStatusRef = getDb().collection("bookingStatuses").doc(bookingId);

  const authorizedBooking = await getDb().runTransaction(async (transaction) => {
    const bookingSnapshot = await transaction.get(bookingRef);
    const booking = bookingSnapshot.data() as BookingRecord | undefined;
    if (!booking || booking.paymentMethod !== "online" || booking.stripeCheckoutSessionId !== session.id) return null;
    if (paymentIntent.amount !== booking.amountCents || paymentIntent.currency?.toUpperCase() !== CURRENCY) {
      throw new Error("Stripe authorisation does not match the booking amount or currency.");
    }
    if (booking.status !== "payment_pending") {
      return booking.status === "pending" && booking.paymentStatus === "authorized" ? booking : null;
    }
    const nextStatus: BookingStatus = paymentStatus === "captured" ? "completed" : "pending";

    transaction.update(bookingRef, {
      status: nextStatus,
      paymentStatus,
      paymentMethod: "online",
      stripePaymentIntentId: paymentIntent.id,
      captureDeadline,
      authorizedAt: FieldValue.serverTimestamp(),
      capturedAt: paymentStatus === "captured" ? FieldValue.serverTimestamp() : null,
      updatedAt: FieldValue.serverTimestamp(),
    });
    transaction.set(
      publicStatusRef,
      {
        status: nextStatus,
        paymentStatus,
        paymentMethod: "online",
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    const phone = getBookingSmsPhone(booking);
    if (phone) {
      const job = buildSmsJob(phone, buildBookingReceivedMessage(booking), "booking_confirmation", null,
        { id: bookingId, displayId: booking.displayId });
      const smsRef = getDb().collection("smsJobs").doc(`booking-authorization-${bookingId}`);
      transaction.create(smsRef, {
        ...job,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
    return { ...booking, status: nextStatus, paymentStatus };
  });

  if (authorizedBooking) {
    await Promise.all([
      trySendAdminBookingEmail(bookingId, authorizedBooking),
      trySendCustomerBookingEmail(bookingId, authorizedBooking),
    ]);
    logger.info("Booking payment authorized", { bookingId, sessionId: session.id, paymentIntentId });
  }
}

async function handleCheckoutSessionExpired(session: StripeCheckoutSession) {
  const bookingId = getBookingIdFromMetadata(session.metadata);

  if (!bookingId) {
    logger.warn("Expired checkout session missing booking metadata", { sessionId: session.id });
    return;
  }

  const bookingRef = getDb().collection("bookings").doc(bookingId);
  const publicStatusRef = getDb().collection("bookingStatuses").doc(bookingId);

  await getDb().runTransaction(async (transaction) => {
    const bookingSnapshot = await transaction.get(bookingRef);

    if (!bookingSnapshot.exists || bookingSnapshot.get("status") !== "payment_pending" ||
      bookingSnapshot.get("stripeCheckoutSessionId") !== session.id) {
      return;
    }

    transaction.update(bookingRef, {
      paymentStatus: "expired",
      updatedAt: FieldValue.serverTimestamp(),
      checkoutExpiredAt: FieldValue.serverTimestamp(),
    });
    transaction.set(
      publicStatusRef,
      {
        status: "payment_pending",
        paymentStatus: "expired",
        paymentMethod: "online",
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });

  logger.info("Booking checkout expired", { bookingId, sessionId: session.id });
}

async function handlePaymentIntentSucceeded(
  paymentIntent: StripePaymentIntent,
  providerEvent: StripeWebhookEvent,
) {
  const bookingRef = await findBookingRefByPaymentIntent(paymentIntent);

  if (!bookingRef) {
    logger.warn("PaymentIntent succeeded without matching booking", {
      paymentIntentId: paymentIntent.id,
    });
    return;
  }

  const publicStatusRef = getDb().collection("bookingStatuses").doc(bookingRef.id);

  const capturedAt = new Date(providerEvent.created * 1000);
  await getDb().runTransaction(async (transaction) => {
    const bookingSnapshot = await transaction.get(bookingRef);

    if (!bookingSnapshot.exists) {
      return;
    }

    transaction.update(bookingRef, {
      status: "completed",
      paymentStatus: "captured",
      paymentMethod: "online",
      stripePaymentIntentId: paymentIntent.id,
      capturedAt: Timestamp.fromDate(capturedAt),
      updatedAt: FieldValue.serverTimestamp(),
    });
    transaction.set(
      publicStatusRef,
      {
        status: "completed",
        paymentStatus: "captured",
        paymentMethod: "online",
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });

  const analyticsSessionId = await getBookingAnalyticsSessionId(bookingRef.id);
  await recordOperationalEvent({
    id: `taxi:${bookingRef.id}:online_payment_captured`,
    eventType: "online_payment_captured",
    bookingId: bookingRef.id,
    eventAt: capturedAt,
    analyticsSessionId,
    amountCents: paymentIntent.amount_received,
    currency: paymentIntent.currency?.toUpperCase() ?? CURRENCY,
  });
}

async function handlePaymentFailure(
  object: StripePaymentIntent | StripeCheckoutSession,
  providerEvent: StripeWebhookEvent,
) {
  const paymentIntent = "status" in object && object.id.startsWith("pi_")
    ? (object as StripePaymentIntent)
    : null;
  const bookingId = getBookingIdFromMetadata(object.metadata);
  const bookingRef = bookingId
    ? getDb().collection("bookings").doc(bookingId)
    : paymentIntent
      ? await findBookingRefByPaymentIntent(paymentIntent)
      : null;

  if (!bookingRef) {
    logger.warn("Payment failure has no matching booking", { eventType: providerEvent.type });
    return;
  }

  const failedAt = new Date(providerEvent.created * 1000);
  await getDb().runTransaction(async (transaction) => {
    const bookingSnapshot = await transaction.get(bookingRef);
    if (!bookingSnapshot.exists || bookingSnapshot.get("status") !== "payment_pending" ||
      bookingSnapshot.get("paymentStatus") === "expired") return;
    transaction.update(bookingRef, {
      paymentStatus: "payment_failed",
      paymentFailedAt: Timestamp.fromDate(failedAt),
      updatedAt: FieldValue.serverTimestamp(),
    });
    transaction.set(
      getDb().collection("bookingStatuses").doc(bookingRef.id),
      {
        paymentStatus: "payment_failed",
        paymentMethod: "online",
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });

  const analyticsSessionId = await getBookingAnalyticsSessionId(bookingRef.id);
  await recordOperationalEvent({
    id: `taxi:${bookingRef.id}:online_payment_failed:${providerEvent.id}`,
    eventType: "online_payment_failed",
    bookingId: bookingRef.id,
    eventAt: failedAt,
    analyticsSessionId,
    currency: paymentIntent?.currency?.toUpperCase() ?? CURRENCY,
  });
}

async function handleRefund(
  refund: StripeRefund,
  providerEvent: StripeWebhookEvent,
) {
  if (refund.status !== "succeeded") {
    logger.info("Stripe refund did not reach successful status", {
      eventType: providerEvent.type,
      refundStatus: refund.status ?? "unknown",
    });
    return;
  }

  const paymentIntentId = getPaymentIntentId(refund.payment_intent);
  if (!paymentIntentId) {
    logger.warn("Successful refund has no PaymentIntent reference");
    return;
  }

  const bookingRef = await findBookingRefByPaymentIntentId(paymentIntentId);
  if (!bookingRef) {
    logger.warn("Successful refund has no matching booking");
    return;
  }

  const refundedAt = new Date((refund.created ?? providerEvent.created) * 1000);
  const analyticsSessionId = await getBookingAnalyticsSessionId(bookingRef.id);
  await recordOperationalEvent({
    id: `taxi:${bookingRef.id}:online_payment_refunded:${refund.id}`,
    eventType: "online_payment_refunded",
    bookingId: bookingRef.id,
    eventAt: refundedAt,
    analyticsSessionId,
    amountCents: refund.amount,
    currency: refund.currency?.toUpperCase() ?? CURRENCY,
  });
}

async function handlePaymentIntentCanceled(paymentIntent: StripePaymentIntent) {
  const bookingRef = await findBookingRefByPaymentIntent(paymentIntent);

  if (!bookingRef) {
    logger.warn("PaymentIntent canceled without matching booking", {
      paymentIntentId: paymentIntent.id,
    });
    return;
  }

  const publicStatusRef = getDb().collection("bookingStatuses").doc(bookingRef.id);

  await getDb().runTransaction(async (transaction) => {
    const bookingSnapshot = await transaction.get(bookingRef);

    if (!bookingSnapshot.exists || bookingSnapshot.get("paymentStatus") === "captured") {
      return;
    }

    const currentStatus = bookingSnapshot.get("status") as BookingStatus | undefined;
    const nextStatus =
      currentStatus === "rejected" || currentStatus === "cancelled" ? currentStatus : "cancelled";

    transaction.update(bookingRef, {
      status: nextStatus,
      paymentStatus: "authorization_cancelled",
      paymentMethod: "online",
      authorizationCancelledAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    transaction.set(
      publicStatusRef,
      {
        status: nextStatus,
        paymentStatus: "authorization_cancelled",
        paymentMethod: "online",
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });
}

async function cancelAuthorization(
  stripe: Stripe.Stripe,
  bookingId: string,
  paymentIntentId: string,
) {
  try {
    return await stripe.paymentIntents.cancel(
      paymentIntentId,
      {},
      { idempotencyKey: `booking-${bookingId}-cancel` },
    );
  } catch (error) {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === "canceled") {
      return paymentIntent;
    }

    if (paymentIntent.status === "succeeded") {
      throw new HttpsError(
        "failed-precondition",
        "This payment has already been captured. Refunds must be handled manually in Stripe.",
      );
    }

    throw error;
  }
}

async function expireCheckoutSessionIfOpen(
  stripe: Stripe.Stripe,
  bookingId: string,
  checkoutSessionId: string,
) {
  const session = (await stripe.checkout.sessions.retrieve(checkoutSessionId, {
    expand: ["payment_intent"],
  })) as unknown as StripeCheckoutSession;
  const paymentIntentId = getPaymentIntentId(session.payment_intent);

  if (paymentIntentId) {
    await cancelAuthorization(stripe, bookingId, paymentIntentId);
    return;
  }

  if (session.status === "open") {
    await stripe.checkout.sessions.expire(
      checkoutSessionId,
      {},
      { idempotencyKey: `booking-${bookingId}-checkout-expire` },
    );
  }
}

async function persistAdminStatus(
  bookingId: string,
  status: BookingStatus,
  paymentStatus: BookingPaymentStatus,
  extraFields: Record<string, unknown> = {},
) {
  const bookingRef = getDb().collection("bookings").doc(bookingId);
  const publicStatusRef = getDb().collection("bookingStatuses").doc(bookingId);
  const batch = getDb().batch();

  batch.update(bookingRef, {
    status,
    paymentStatus,
    ...extraFields,
    updatedAt: FieldValue.serverTimestamp(),
  });
  batch.set(
    publicStatusRef,
    {
      status,
      paymentStatus,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  await batch.commit();

  return {
    bookingId,
    status,
    paymentStatus,
  };
}

// Marks a booking completed AND queues its completion SMS in a single transaction,
// using a deterministic SMS job id so retries, double-clicks, and concurrent admins
// produce at most one completion message per booking (while still allowing recovery
// if an earlier attempt never created the job).
async function persistCompletedStatusWithSms(
  bookingId: string,
  booking: BookingRecord,
  paymentStatus: BookingPaymentStatus,
  extraFields: Record<string, unknown>,
  adminUid: string,
) {
  const bookingRef = getDb().collection("bookings").doc(bookingId);
  const publicStatusRef = getDb().collection("bookingStatuses").doc(bookingId);
  const completionJobRef = getDb()
    .collection("smsJobs")
    .doc(`booking-completion-${bookingId}`);
  const phone = getBookingSmsPhone(booking);

  await getDb().runTransaction(async (transaction) => {
    const existingJob = await transaction.get(completionJobRef);

    transaction.update(bookingRef, {
      status: "completed",
      paymentStatus,
      ...extraFields,
      updatedAt: FieldValue.serverTimestamp(),
    });
    transaction.set(
      publicStatusRef,
      { status: "completed", paymentStatus, updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );

    if (!existingJob.exists && phone) {
      const job = buildSmsJob(
        phone,
        buildBookingCompletedMessage(booking),
        "booking_completion",
        adminUid,
        { id: bookingId, displayId: booking.displayId },
      );
      transaction.set(completionJobRef, {
        ...job,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
  });

  if (!phone) {
    logger.warn("Booking completion SMS skipped: invalid phone number.", { bookingId });
  } else {
    logger.info("Booking completion SMS ensured.", { bookingId });
  }

  return {
    bookingId,
    status: "completed" as BookingStatus,
    paymentStatus,
  };
}

export const updateFareSettings = onCall(
  {
    region: REGION,
  },
  async (request) => {
    await assertAdmin(request.auth?.uid);
    const fareConfig = readFareConfigUpdate(request.data);

    await getDb()
      .collection(FARE_CONFIG_COLLECTION)
      .doc(FARE_CONFIG_DOCUMENT_ID)
      .set(
        {
          ...fareConfig,
          updatedAt: FieldValue.serverTimestamp(),
          updatedBy: request.auth!.uid,
        },
        { merge: true },
      );

    logger.info("Fare settings updated", {
      adminUid: request.auth!.uid,
      ...fareConfig,
    });

    return fareConfig;
  },
);

export const createBookingCheckout = onCall({ region: REGION }, () => {
  throw new HttpsError("failed-precondition", "Refresh the Velora booking page to send a request.");
});

export const cancelBooking = onCall(
  {
    region: REGION,
    secrets: [stripeSecretKey],
  },
  async (request) => {
    const { bookingId, cancelToken } = readCancelBookingPayload(request.data);
    const bookingRef = getDb().collection("bookings").doc(bookingId);
    const bookingSnapshot = await bookingRef.get();

    if (!bookingSnapshot.exists) {
      throw new HttpsError("not-found", "Booking not found.");
    }

    const booking = bookingSnapshot.data() as BookingRecord;

    if (!secureTokenMatches(booking.customerCancelToken, cancelToken)) {
      throw new HttpsError("permission-denied", "This booking cannot be cancelled from this device.");
    }

    if (booking.status === "cancelled") {
      return {
        bookingId,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
      };
    }

    if (!isCustomerCancellableStatus(booking.status)) {
      throw new HttpsError("failed-precondition", "This booking can no longer be cancelled online.");
    }

    const isPayToDriver =
      booking.paymentMethod === "pay_to_driver" || booking.paymentStatus === "pay_to_driver";

    if (!isPayToDriver) {
      const stripe = getStripeClient();

      if (
        booking.stripePaymentIntentId &&
        (booking.paymentStatus === "authorized" || booking.paymentStatus === "capture_failed")
      ) {
        await cancelAuthorization(stripe, bookingId, booking.stripePaymentIntentId);
      } else if (booking.stripeCheckoutSessionId && booking.paymentStatus === "checkout_created") {
        try {
          await expireCheckoutSessionIfOpen(stripe, bookingId, booking.stripeCheckoutSessionId);
        } catch (error) {
          logger.warn("Unable to expire checkout session during customer cancellation", {
            bookingId,
            checkoutSessionId: booking.stripeCheckoutSessionId,
            error: serializeStripeError(error),
          });
        }
      }
    }

    const nextPaymentStatus: BookingPaymentStatus = isPayToDriver
      ? "pay_to_driver"
      : "authorization_cancelled";
    const publicStatusRef = getDb().collection("bookingStatuses").doc(bookingId);

    await getDb().runTransaction(async (transaction) => {
      const latestSnapshot = await transaction.get(bookingRef);

      if (!latestSnapshot.exists) {
        throw new HttpsError("not-found", "Booking not found.");
      }

      const latestStatus = latestSnapshot.get("status") as BookingStatus | undefined;
      const latestPaymentStatus = latestSnapshot.get("paymentStatus") as
        | BookingPaymentStatus
        | undefined;

      if (latestStatus === "cancelled") {
        return;
      }

      if (!latestStatus || !isCustomerCancellableStatus(latestStatus)) {
        throw new HttpsError("failed-precondition", "This booking can no longer be cancelled online.");
      }

      if (isPaymentCaptureFinalOrInProgress(latestPaymentStatus)) {
        throw new HttpsError(
          "failed-precondition",
          "This payment is already being captured or has been captured. Contact support for help.",
        );
      }

      transaction.update(bookingRef, {
        status: "cancelled",
        paymentStatus: nextPaymentStatus,
        paymentMethod: booking.paymentMethod,
        cancelledBy: "customer",
        customerCancelledAt: FieldValue.serverTimestamp(),
        authorizationCancelledAt: isPayToDriver ? null : FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      transaction.set(
        publicStatusRef,
        {
          status: "cancelled",
          paymentStatus: nextPaymentStatus,
          paymentMethod: booking.paymentMethod,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    });

    logger.info("Booking cancelled by customer", {
      bookingId,
      paymentMethod: booking.paymentMethod,
    });

    return {
      bookingId,
      status: "cancelled" as BookingStatus,
      paymentStatus: nextPaymentStatus,
    };
  },
);

export const updateBookingStatus = onCall(
  {
    region: REGION,
    secrets: [stripeSecretKey, resendApiKey],
  },
  async (request) => {
    await assertAdmin(request.auth?.uid);

    const { bookingId, status, taxiNumber } = readUpdateBookingStatusPayload(request.data);
    const bookingRef = getDb().collection("bookings").doc(bookingId);
    const bookingSnapshot = await bookingRef.get();

    if (!bookingSnapshot.exists) {
      throw new HttpsError("not-found", "Booking not found.");
    }

    const booking = bookingSnapshot.data() as BookingRecord;
    const isPayToDriver =
      booking.paymentMethod === "pay_to_driver" || booking.paymentStatus === "pay_to_driver";

    if (booking.status === status && status !== "completed") {
      return {
        bookingId,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
      };
    }

    if (isPayToDriver) {
      if (status === "completed") {
        return persistCompletedStatusWithSms(
          bookingId,
          booking,
          "pay_to_driver",
          {
            paymentMethod: booking.paymentMethod,
            ...(taxiNumber ? { taxiNumber } : {}),
          },
          request.auth!.uid,
        );
      }
      const result = await persistAdminStatus(bookingId, status, "pay_to_driver", {
        paymentMethod: booking.paymentMethod,
        ...(taxiNumber ? { taxiNumber } : {}),
      });
      if (status === "accepted") {
        await sendBookingConfirmedNotifications(bookingId, booking, taxiNumber, request.auth!.uid);
      }
      return result;
    }

    if (booking.status === "payment_pending") {
      throw new HttpsError("failed-precondition", "Payment must be authorized before dispatch.");
    }

    if (booking.paymentStatus === "captured" && status !== "completed") {
      throw new HttpsError(
        "failed-precondition",
        "Captured payments must be refunded manually in Stripe before changing this status.",
      );
    }

    const stripe = getStripeClient();

    if (status === "completed") {
      if (booking.paymentStatus === "captured") {
        return persistCompletedStatusWithSms(
          bookingId,
          booking,
          "captured",
          {
            paymentMethod: "online",
            capturedAt: FieldValue.serverTimestamp(),
          },
          request.auth!.uid,
        );
      }

      if (!booking.stripePaymentIntentId || booking.paymentStatus !== "authorized") {
        throw new HttpsError("failed-precondition", "This booking does not have an active authorization.");
      }

      await persistAdminStatus(bookingId, booking.status, "capturing", {
        paymentMethod: "online",
      });

      try {
        const paymentIntent = await stripe.paymentIntents.capture(
          booking.stripePaymentIntentId,
          {},
          { idempotencyKey: `booking-${bookingId}-capture` },
        );

        if (paymentIntent.status !== "succeeded") {
          throw new Error(`PaymentIntent finished with status ${paymentIntent.status}.`);
        }

        return persistCompletedStatusWithSms(
          bookingId,
          booking,
          "captured",
          {
            paymentMethod: "online",
            stripePaymentIntentId: paymentIntent.id,
            capturedAt: FieldValue.serverTimestamp(),
          },
          request.auth!.uid,
        );
      } catch (error) {
        await persistAdminStatus(bookingId, booking.status, "capture_failed", {
          paymentMethod: "online",
          captureError: serializeStripeError(error),
        });
        throw new HttpsError("internal", "Unable to capture Stripe payment for this booking.");
      }
    }

    if (status === "rejected" || status === "cancelled") {
      if (
        booking.stripePaymentIntentId &&
        (booking.paymentStatus === "authorized" || booking.paymentStatus === "capture_failed")
      ) {
        await cancelAuthorization(stripe, bookingId, booking.stripePaymentIntentId);
      }

      return persistAdminStatus(bookingId, status, "authorization_cancelled", {
        paymentMethod: "online",
        authorizationCancelledAt: FieldValue.serverTimestamp(),
      });
    }

    if (booking.paymentStatus !== "authorized" && booking.paymentStatus !== "captured") {
      throw new HttpsError("failed-precondition", "Payment must be authorized before dispatch.");
    }

    const result = await persistAdminStatus(bookingId, status, booking.paymentStatus, {
      paymentMethod: "online",
      ...(taxiNumber ? { taxiNumber } : {}),
    });
    if (status === "accepted") {
      await sendBookingConfirmedNotifications(bookingId, booking, taxiNumber, request.auth!.uid);
    }
    return result;
  },
);

export const stripeWebhook = onRequest(
  {
    region: REGION,
    secrets: [stripeSecretKey, stripeWebhookSecret, resendApiKey],
  },
  async (request, response) => {
    if (request.method !== "POST") {
      response.status(405).send("Method not allowed");
      return;
    }

    const signature = request.header("stripe-signature");
    const webhookSecret = stripeWebhookSecret.value();
    const rawBody = request.rawBody;

    if (!signature || !webhookSecret || !rawBody) {
      response.status(400).send("Missing Stripe webhook signature or body.");
      return;
    }

    let event: StripeWebhookEvent;

    try {
      event = getStripeClient().webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      ) as StripeWebhookEvent;
    } catch (error) {
      logger.warn("Stripe webhook signature verification failed", {
        error: serializeStripeError(error),
      });
      response.status(400).send("Webhook signature verification failed.");
      return;
    }

    const eventObject = event.data.object as StripeCheckoutSession | StripePaymentIntent | StripeRefund;
    const belongsToVelora = "metadata" in eventObject && getBookingIdFromMetadata(eventObject.metadata) !== null;
    const refundIntentId = event.type.startsWith("refund.")
      ? getPaymentIntentId((eventObject as StripeRefund).payment_intent)
      : null;
    // Stripe sends account events to every matching endpoint. A Velora refund
    // may have no metadata, so match it by the stored PaymentIntent instead.
    if (!belongsToVelora && !(refundIntentId && await findBookingRefByPaymentIntentId(refundIntentId))) {
      response.json({ received: true });
      return;
    }

    const { eventRef, shouldProcess } = await markStripeEventStarted(event);

    if (!shouldProcess) {
      response.json({ received: true, duplicate: true });
      return;
    }

    try {
      switch (event.type) {
        case "checkout.session.completed":
          await handleCheckoutSessionCompleted(event.data.object as StripeCheckoutSession);
          break;
        case "checkout.session.expired":
          await handleCheckoutSessionExpired(event.data.object as StripeCheckoutSession);
          break;
        case "checkout.session.async_payment_failed":
          await handlePaymentFailure(event.data.object as StripeCheckoutSession, event);
          break;
        case "payment_intent.succeeded":
          await handlePaymentIntentSucceeded(event.data.object as StripePaymentIntent, event);
          break;
        case "payment_intent.payment_failed":
          await handlePaymentFailure(event.data.object as StripePaymentIntent, event);
          break;
        case "payment_intent.canceled":
          await handlePaymentIntentCanceled(event.data.object as StripePaymentIntent);
          break;
        case "refund.created":
        case "refund.updated":
        case "refund.failed":
          await handleRefund(event.data.object as StripeRefund, event);
          break;
        default:
          logger.debug("Unhandled Stripe event", { type: event.type });
      }

      await eventRef.set(
        {
          processedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
      response.json({ received: true });
    } catch (error) {
      await eventRef.set(
        {
          error: serializeStripeError(error),
          failedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
      logger.error("Stripe webhook handling failed", {
        eventId: event.id,
        type: event.type,
        error: serializeStripeError(error),
      });
      response.status(500).send("Webhook handler failed.");
    }
  },
);
