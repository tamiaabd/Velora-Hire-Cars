"use client";

import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Copy,
  Globe2,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Users,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import {
  FormEvent,
  PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import type { User } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  startAfter,
} from "firebase/firestore";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminContentEditor } from "@/features/admin/components/admin-content-editor";
import { AdminAnalytics } from "@/features/admin/components/admin-analytics";
import { SHARED_ADMIN_PORTAL_URL } from "@/features/admin/shared-portal";
import { AdminSmsPanel } from "@/features/admin/components/admin-sms-panel";
import { getClientAuth, getClientDb, isFirebaseConfigured } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import type {
  BookingPaymentStatus,
  BookingRecord,
  BookingStatus,
  DispatchBookingStatus,
} from "@/features/booking/types/booking";

const bookingStatuses: DispatchBookingStatus[] = [
  "pending",
  "accepted",
  "rejected",
  "completed",
  "cancelled",
  "tomorrow",
  "future",
];

const BOOKINGS_PAGE_SIZE = 100;
const COPIED_MESSAGE_TIMEOUT = 2200;
const COPY_HOLD_DURATION = 650;
const FULL_BOOKING_COPY_HEADING = "New Velora Hire Cars booking request";
const JOB_COPY_HEADING = "Velora Hire Cars – Job";

type BookingFilter = "all" | "ready_now" | "past" | "tomorrow" | "future";
type AdminView = "bookings" | "analytics" | "website" | "sms";

const adminViews: { value: AdminView; label: string; icon: LucideIcon }[] = [
  { value: "bookings", label: "Bookings", icon: ClipboardList },
  { value: "analytics", label: "Analytics", icon: BarChart3 },
  { value: "sms", label: "SMS", icon: MessageSquare },
  { value: "website", label: "Website", icon: Globe2 },
];

const bookingFilters: { value: BookingFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ready_now", label: "Ready now" },
  { value: "past", label: "Past" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "future", label: "Future" },
];

const BOOKING_FILTER_STORAGE_KEY = "silver-taxi-sydney-admin-filter";
const BOOKING_FILTER_CHANGE_EVENT = "silver-taxi-sydney-admin-filter-change";
const DEFAULT_BOOKING_FILTER: BookingFilter = "all";

function isBookingFilter(value: unknown): value is BookingFilter {
  return (
    typeof value === "string" &&
    bookingFilters.some((option) => option.value === value)
  );
}

function readPersistedBookingFilter(): BookingFilter {
  if (typeof window === "undefined") {
    return DEFAULT_BOOKING_FILTER;
  }

  try {
    const stored = window.localStorage.getItem(BOOKING_FILTER_STORAGE_KEY);
    return isBookingFilter(stored) ? stored : DEFAULT_BOOKING_FILTER;
  } catch {
    return DEFAULT_BOOKING_FILTER;
  }
}

function getDefaultBookingFilterSnapshot() {
  return DEFAULT_BOOKING_FILTER;
}

function subscribePersistedBookingFilter(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  function handleStorageChange(event: StorageEvent) {
    if (event.key === BOOKING_FILTER_STORAGE_KEY) {
      onStoreChange();
    }
  }

  window.addEventListener("storage", handleStorageChange);
  window.addEventListener(BOOKING_FILTER_CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", handleStorageChange);
    window.removeEventListener(BOOKING_FILTER_CHANGE_EVENT, onStoreChange);
  };
}

function writePersistedBookingFilter(filter: BookingFilter) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(BOOKING_FILTER_STORAGE_KEY, filter);
    window.dispatchEvent(new Event(BOOKING_FILTER_CHANGE_EVENT));
  } catch {
    // Ignore storage errors (private mode, quota, etc.).
  }
}

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function parseScheduledAt(scheduledAt: string | null) {
  if (!scheduledAt) {
    return null;
  }

  const parsed = new Date(scheduledAt);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getBookingFilterCategory(booking: BookingRecord): Exclude<BookingFilter, "all"> | null {
  if (booking.status === "completed" || booking.status === "cancelled") {
    return "past";
  }

  if (booking.status === "tomorrow" || booking.status === "future") {
    return booking.status;
  }

  if (booking.bookingType === "now") {
    return "ready_now";
  }

  const scheduled = parseScheduledAt(booking.scheduledAt);

  if (!scheduled) {
    return null;
  }

  const now = new Date();

  if (scheduled.getTime() < now.getTime()) {
    return "past";
  }

  const today = startOfDay(now);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 1);

  if (scheduled.getTime() >= tomorrow.getTime() && scheduled.getTime() < dayAfter.getTime()) {
    return "tomorrow";
  }

  return "future";
}

function matchesBookingFilter(booking: BookingRecord, filter: BookingFilter) {
  if (filter === "all") {
    return true;
  }

  return getBookingFilterCategory(booking) === filter;
}

const statusLabels: Record<BookingStatus, string> = {
  payment_pending: "Payment pending",
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  completed: "Completed",
  cancelled: "Canceled",
  tomorrow: "Tomorrow",
  future: "Future",
};

const statusStyles: Record<BookingStatus, string> = {
  payment_pending: "border-blue-200 bg-blue-50 text-blue-950",
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  accepted: "border-emerald-200 bg-emerald-50 text-emerald-900",
  rejected: "border-red-200 bg-red-50 text-red-900",
  completed: "border-navy/20 bg-navy/5 text-navy",
  cancelled: "border-slate-200 bg-slate-100 text-slate-700",
  tomorrow: "border-sky-200 bg-sky-50 text-sky-950",
  future: "border-violet-200 bg-violet-50 text-violet-950",
};

const paymentStatusLabels: Record<BookingPaymentStatus, string> = {
  checkout_created: "Checkout started",
  authorized: "Authorized",
  expired: "Expired",
  authorization_cancelled: "Authorization released",
  capturing: "Capturing",
  captured: "Captured",
  capture_failed: "Capture failed",
  payment_failed: "Payment failed",
  pay_to_driver: "Pay to driver",
};

function formatDateTime(value: unknown) {
  if (!value) {
    return "Not set";
  }

  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString();
  }

  if (value instanceof Date) {
    return value.toLocaleString();
  }

  if (
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate().toLocaleString();
  }

  return "Not set";
}

function getBookingTime(booking: BookingRecord) {
  return booking.bookingType === "now" ? "Book for now" : formatDateTime(booking.scheduledAt);
}

function getPassengerPreference(booking: BookingRecord) {
  const passengerCount = booking.passengerCount ?? 1;
  const preference = booking.bookFullVehicle
    ? "Full vehicle"
    : `${passengerCount} passenger${passengerCount === 1 ? "" : "s"}`;

  return booking.babySeat ? `${preference}, baby seat` : preference;
}

function getPaymentMethodLabel(paymentMethod: BookingRecord["paymentMethod"]) {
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

function formatMoney(amount: number, currency: string) {
  return `${amount.toFixed(2)} ${currency}`;
}

function formatRouteMetrics(booking: BookingRecord) {
  const distance = `${booking.routeDistanceKm.toFixed(1)} km`;

  return booking.routeDurationText ? `${distance}, ${booking.routeDurationText}` : distance;
}

function formatBookingCopyTime(booking: BookingRecord) {
  if (booking.bookingType === "now") {
    return "Book for now";
  }

  if (!booking.scheduledAt) {
    return "Not provided";
  }

  return booking.scheduledAt.replace("T", " ");
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type BookingCopyField = readonly [label: string, value: string];

function getAdminBookingCopyFields(booking: BookingRecord): BookingCopyField[] {
  return [
    ["Booking ID", booking.displayId ?? booking.id],
    ["Internal ID", booking.id],
    ["Status", booking.status],
    ["Payment status", booking.paymentStatus ?? "Not available"],
    ["Payment method", getPaymentMethodLabel(booking.paymentMethod)],
    ["Fare", formatMoney(booking.fare, booking.currency)],
    ["Route", formatRouteMetrics(booking)],
    ["Pickup", booking.pickup.address],
    ...(booking.stops ?? []).map(
      (stop, index): BookingCopyField => [`Stop ${index + 1}`, stop.address],
    ),
    ["Destination", booking.destination.address],
    ["Pickup time", formatBookingCopyTime(booking)],
    ["Customer", booking.contact.name],
    ["Phone", `${booking.contact.countryCode} ${booking.contact.phone}`],
    ["Vehicle", booking.vehicle],
    ["Passengers", getPassengerPreference(booking)],
    ["Fixed price", booking.fixedPrice ? "Yes" : "No"],
    ["Notes", getOptionalText(booking.notes)],
  ];
}

function getAdminJobCopyFields(booking: BookingRecord): BookingCopyField[] {
  const pickupTime: BookingCopyField[] =
    booking.bookingType === "later" && booking.scheduledAt
      ? [["Pickup Time", formatBookingCopyTime(booking)]]
      : [];

  return [
    ["Customer Name", booking.contact.name],
    ["Pickup", booking.pickup.address],
    ["Drop-off", booking.destination.address],
    ...pickupTime,
    ["Vehicle Type", booking.vehicle],
    ["Contact Number", `${booking.contact.countryCode} ${booking.contact.phone}`],
    ["Fare", formatMoney(booking.fare, booking.currency)],
  ];
}

function buildBookingCopyText(fields: BookingCopyField[], heading: string) {
  return [
    heading,
    "",
    ...fields.map(([label, value]) => `${label}: ${value}`),
  ].join("\n");
}

function buildBookingCopyHtml(fields: BookingCopyField[], heading: string) {
  const rows = fields
    .map(
      ([label, value]) => `
        <tr>
          <th align="left" style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#334155;width:160px">${escapeHtml(label)}</th>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#0f172a">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join("");

  return `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a">
      <h1 style="font-size:20px;margin:0 0 16px">${escapeHtml(heading)}</h1>
      <table style="border-collapse:collapse;width:100%;max-width:720px;border:1px solid #e5e7eb">
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

async function copyBookingToClipboard(booking: BookingRecord, includeAllDetails = false) {
  const fields = includeAllDetails ? getAdminBookingCopyFields(booking) : getAdminJobCopyFields(booking);
  const heading = includeAllDetails ? FULL_BOOKING_COPY_HEADING : JOB_COPY_HEADING;
  const text = buildBookingCopyText(fields, heading);
  const html = buildBookingCopyHtml(fields, heading);

  if (
    "clipboard" in navigator &&
    "write" in navigator.clipboard &&
    typeof ClipboardItem !== "undefined"
  ) {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      }),
    ]);
    return;
  }

  if (!("clipboard" in navigator)) {
    throw new Error("Clipboard is not available in this browser.");
  }

  await navigator.clipboard.writeText(text);
}

function getCreatedSortValue(booking: BookingRecord) {
  const value = booking.createdAt;

  if (
    value &&
    typeof value === "object" &&
    "toMillis" in value &&
    typeof value.toMillis === "function"
  ) {
    return value.toMillis();
  }

  return 0;
}

function toBookingRecord(bookingDoc: QueryDocumentSnapshot): BookingRecord {
  return {
    id: bookingDoc.id,
    ...(bookingDoc.data() as Omit<BookingRecord, "id">),
  };
}

function visibleBookingRecords(docs: QueryDocumentSnapshot[]) {
  return docs
    .map(toBookingRecord)
    .filter((booking) => booking.status !== "payment_pending")
    .sort((first, second) => getCreatedSortValue(second) - getCreatedSortValue(first));
}

export function AdminDashboard() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);
  const [liveBookings, setLiveBookings] = useState<BookingRecord[]>([]);
  const [olderBookings, setOlderBookings] = useState<BookingRecord[]>([]);
  const [olderCursor, setOlderCursor] = useState<QueryDocumentSnapshot | null>(null);
  const [hasOlderBookings, setHasOlderBookings] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const filter = useSyncExternalStore(
    subscribePersistedBookingFilter,
    readPersistedBookingFilter,
    getDefaultBookingFilterSnapshot,
  );
  const [activeView, setActiveView] = useState<AdminView>("bookings");

  function handleFilterChange(next: BookingFilter) {
    writePersistedBookingFilter(next);
  }
  const [copiedBookingId, setCopiedBookingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<DispatchBookingStatus | null>(null);
  const [taxiNumber, setTaxiNumber] = useState("");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const hasLoadedOlderBookingsRef = useRef(false);
  const copiedMessageTimerRef = useRef<number | null>(null);
  const copyHoldStartedAtRef = useRef<number | null>(null);
  const didCopyFullDetailsRef = useRef(false);

  const auth = useMemo(() => (isFirebaseConfigured ? getClientAuth() : null), []);
  const db = useMemo(() => (isFirebaseConfigured ? getClientDb() : null), []);

  useEffect(() => {
    if (!auth) {
      return;
    }

    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      setIsAdmin(false);
      setAdminChecked(false);
      setLiveBookings([]);
      setOlderBookings([]);
      setOlderCursor(null);
      setHasOlderBookings(false);
      hasLoadedOlderBookingsRef.current = false;
      setSelectedBookingId(null);
      setActiveView("bookings");
      setError(null);
    });
  }, [auth]);

  useEffect(() => {
    if (!db || !user) {
      return;
    }

    const currentDb = db;
    const currentUser = user;
    let cancelled = false;

    async function checkAdmin() {
      try {
        const adminSnapshot = await getDoc(doc(currentDb, "admins", currentUser.uid));

        if (!cancelled) {
          setIsAdmin(adminSnapshot.exists());
        }
      } catch (adminError) {
        if (!cancelled) {
          setError(adminError instanceof Error ? adminError.message : "Unable to verify admin access.");
        }
      } finally {
        if (!cancelled) {
          setAdminChecked(true);
        }
      }
    }

    void checkAdmin();

    return () => {
      cancelled = true;
    };
  }, [db, user]);

  useEffect(() => {
    if (!db || !isAdmin) {
      return;
    }

    const bookingsQuery = query(
      collection(db, "bookings"),
      orderBy("createdAt", "desc"),
      limit(BOOKINGS_PAGE_SIZE),
    );

    return onSnapshot(
      bookingsQuery,
      (snapshot) => {
        const nextBookings = visibleBookingRecords(snapshot.docs);

        setLiveBookings(nextBookings);
        if (!hasLoadedOlderBookingsRef.current) {
          setOlderCursor(snapshot.docs.at(-1) ?? null);
          setHasOlderBookings(snapshot.docs.length === BOOKINGS_PAGE_SIZE);
        }
        setSelectedBookingId((currentId) => currentId ?? nextBookings[0]?.id ?? null);
      },
      (snapshotError) => {
        setError(snapshotError.message);
      },
    );
  }, [db, isAdmin]);

  useEffect(() => {
    return () => {
      if (copiedMessageTimerRef.current !== null) {
        window.clearTimeout(copiedMessageTimerRef.current);
      }
    };
  }, []);

  const bookings = useMemo(() => {
    const liveIds = new Set(liveBookings.map((booking) => booking.id));
    return [
      ...liveBookings,
      ...olderBookings.filter((booking) => !liveIds.has(booking.id)),
    ];
  }, [liveBookings, olderBookings]);

  const filterCounts = useMemo(() => {
    const counts: Record<BookingFilter, number> = {
      all: bookings.length,
      ready_now: 0,
      past: 0,
      tomorrow: 0,
      future: 0,
    };

    for (const booking of bookings) {
      const category = getBookingFilterCategory(booking);
      if (category) {
        counts[category] += 1;
      }
    }

    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(
    () => bookings.filter((booking) => matchesBookingFilter(booking, filter)),
    [bookings, filter],
  );

  const effectiveSelectedBookingId = useMemo(() => {
    if (filteredBookings.length === 0) {
      return null;
    }

    return filteredBookings.some((booking) => booking.id === selectedBookingId)
      ? selectedBookingId
      : filteredBookings[0].id;
  }, [filteredBookings, selectedBookingId]);

  const selectedBooking =
    filteredBookings.find((booking) => booking.id === effectiveSelectedBookingId) ?? null;

  const [prevSelectedBookingId, setPrevSelectedBookingId] = useState<string | null>(null);
  const selectedBookingKey = selectedBooking?.id ?? null;
  if (selectedBookingKey !== prevSelectedBookingId) {
    setPrevSelectedBookingId(selectedBookingKey);
    setTaxiNumber(selectedBooking?.taxiNumber ?? "");
    setStatusNotice(null);
  }

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!auth) {
      setError("Firebase is not configured.");
      return;
    }

    setIsSigningIn(true);
    setError(null);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : "Unable to sign in.");
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    if (auth) {
      await signOut(auth);
    }
  }

  async function handleStatusUpdate(status: DispatchBookingStatus) {
    if (!db || !selectedBooking || selectedBooking.status === status) {
      return;
    }

    setUpdatingStatus(status);
    setError(null);
    setStatusNotice(null);

    try {
      const { updateBookingStatus: updateBookingStatusRequest } = await import(
        "@/features/booking/lib/booking-service"
      );
      await updateBookingStatusRequest(
        selectedBooking.id,
        status,
        status === "accepted" ? taxiNumber.trim() || undefined : undefined,
      );
      if (status === "accepted") {
        setStatusNotice("Booking accepted — confirmation email & SMS queued for the customer.");
      } else if (status === "completed") {
        setStatusNotice("Booking completed — customer SMS queued.");
      }
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Unable to update booking status.");
    } finally {
      setUpdatingStatus(null);
    }
  }

  async function handleCopyBooking(booking: BookingRecord, includeAllDetails = false) {
    setError(null);

    try {
      await copyBookingToClipboard(booking, includeAllDetails);
      setCopiedBookingId(booking.id);

      if (copiedMessageTimerRef.current !== null) {
        window.clearTimeout(copiedMessageTimerRef.current);
      }

      copiedMessageTimerRef.current = window.setTimeout(() => {
        setCopiedBookingId((currentId) => (currentId === booking.id ? null : currentId));
      }, COPIED_MESSAGE_TIMEOUT);
    } catch (copyError) {
      setError(copyError instanceof Error ? copyError.message : "Unable to copy booking details.");
    }
  }

  function handleCopyPointerDown(event: PointerEvent<HTMLButtonElement>) {
    didCopyFullDetailsRef.current = false;
    copyHoldStartedAtRef.current = event.timeStamp;
  }

  function handleCopyPointerUp(booking: BookingRecord, event: PointerEvent<HTMLButtonElement>) {
    const heldFor = copyHoldStartedAtRef.current
      ? event.timeStamp - copyHoldStartedAtRef.current
      : 0;
    copyHoldStartedAtRef.current = null;

    if (heldFor >= COPY_HOLD_DURATION) {
      didCopyFullDetailsRef.current = true;
      void handleCopyBooking(booking, true);
    }
  }

  function handleCopyPointerCancel() {
    copyHoldStartedAtRef.current = null;
  }

  function handleCopyClick(booking: BookingRecord) {
    if (didCopyFullDetailsRef.current) {
      didCopyFullDetailsRef.current = false;
      return;
    }

    void handleCopyBooking(booking);
  }

  async function handleLoadOlderBookings() {
    if (!db || !olderCursor || isLoadingOlder) {
      return;
    }

    setIsLoadingOlder(true);
    setError(null);

    try {
      const olderQuery = query(
        collection(db, "bookings"),
        orderBy("createdAt", "desc"),
        startAfter(olderCursor),
        limit(BOOKINGS_PAGE_SIZE),
      );
      const snapshot = await getDocs(olderQuery);
      const nextOlderBookings = visibleBookingRecords(snapshot.docs);

      hasLoadedOlderBookingsRef.current = true;
      setOlderBookings((currentBookings) => {
        const bookingIds = new Set(currentBookings.map((booking) => booking.id));
        return [
          ...currentBookings,
          ...nextOlderBookings.filter((booking) => !bookingIds.has(booking.id)),
        ];
      });
      setOlderCursor(snapshot.docs.at(-1) ?? null);
      setHasOlderBookings(snapshot.docs.length === BOOKINGS_PAGE_SIZE);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load older bookings.");
    } finally {
      setIsLoadingOlder(false);
    }
  }

  if (!isFirebaseConfigured) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="w-full max-w-md rounded-md border border-amber-200 bg-amber-50 p-5 text-amber-900">
          <h1 className="text-lg font-bold">Firebase configuration missing</h1>
          <p className="mt-2 text-sm leading-6">
            Add the NEXT_PUBLIC_FIREBASE_* values to .env.local, then restart the dev server.
          </p>
        </div>
      </main>
    );
  }

  if (!authReady || (user && !adminChecked)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="rounded-md border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-navy">
          Loading admin workspace...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <form
          onSubmit={handleSignIn}
          className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center gap-3 text-navy">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-navy/8">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Admin sign in</h1>
              <p className="text-sm text-slate-500">Velora Hire Cars dispatch</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <Input
              type="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {error && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-900">
              {error}
            </div>
          )}

          <Button type="submit" className="mt-5 w-full" disabled={isSigningIn}>
            {isSigningIn ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="w-full max-w-md rounded-md border border-red-200 bg-white p-5 shadow-sm">
          <h1 className="text-xl font-bold text-red-900">Access denied</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            This user is signed in but is not allowlisted in Firestore admins.
          </p>
          {error && <p className="mt-3 text-sm font-semibold text-red-900">{error}</p>}
          <Button type="button" variant="outline" className="mt-5" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase text-slate-500">Velora Hire Cars</p>
            <h1 className="text-2xl font-bold text-navy">
              {activeView === "bookings"
                ? "Booking history"
                : activeView === "analytics"
                  ? "Analytics"
                : activeView === "sms"
                  ? "SMS gateway"
                  : "Website content"}
            </h1>
          </div>
          <div className="hidden items-center gap-2 lg:flex">
            <AdminViewTabs activeView={activeView} onChange={setActiveView} />
          </div>
          <Button type="button" variant="outline" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 pt-5 text-sm">
        For current bookings, fare settings and messages, <a href={SHARED_ADMIN_PORTAL_URL} className="font-semibold underline">open the shared admin</a>.
      </div>

      {activeView === "bookings" ? (
        <div className="mx-auto grid max-w-7xl gap-5 px-5 pb-24 pt-5 lg:grid-cols-[380px_1fr] lg:pb-5">
          <section className="min-h-[320px] rounded-md border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="font-bold text-navy">Queue</h2>
            <p className="text-sm text-slate-500">
              {filter === "all"
                ? `${bookings.length} total requests`
                : `${filteredBookings.length} of ${bookings.length} requests`}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {bookingFilters.map((option) => {
                const isActive = filter === option.value;
                const count = filterCounts[option.value];

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleFilterChange(option.value)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                      isActive
                        ? "border-navy bg-navy text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-navy/40 hover:text-navy",
                    )}
                    aria-pressed={isActive}
                  >
                    {option.label}
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[10px]",
                        isActive ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600",
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="max-h-[calc(100svh-220px)] overflow-y-auto p-3">
            {filteredBookings.length === 0 ? (
              <div className="space-y-2">
                <p className="rounded-md bg-slate-50 p-4 text-sm text-slate-500">
                  {bookings.length === 0
                    ? "No booking requests yet."
                    : "No booking requests match this filter."}
                </p>
                {hasOlderBookings && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleLoadOlderBookings}
                    disabled={isLoadingOlder}
                  >
                    {isLoadingOlder ? "Loading older..." : "Load older"}
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredBookings.map((booking) => {
                  const isCopied = copiedBookingId === booking.id;

                  return (
                    <div
                      key={booking.id}
                      className={cn(
                        "grid grid-cols-[minmax(0,1fr)_auto] rounded-md border transition hover:border-navy/40",
                        effectiveSelectedBookingId === booking.id
                          ? "border-navy bg-navy/5"
                          : "border-slate-200 bg-white",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedBookingId(booking.id)}
                        className="min-w-0 p-3 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-inset"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-bold text-navy">{booking.contact.name}</p>
                            <p className="mt-1 text-sm text-slate-500">{getBookingTime(booking)}</p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 rounded-md border px-2 py-1 text-xs font-bold",
                              statusStyles[booking.status],
                            )}
                          >
                            {statusLabels[booking.status]}
                          </span>
                        </div>
                        <p className="mt-3 truncate text-sm text-slate-600">{booking.pickup.label}</p>
                        {(booking.stops ?? []).length > 0 && (
                          <p className="truncate text-xs text-slate-400">
                            via {(booking.stops ?? []).length} stop
                            {(booking.stops ?? []).length === 1 ? "" : "s"}
                          </p>
                        )}
                        <p className="truncate text-sm text-slate-600">{booking.destination.label}</p>
                      </button>
                      <div className="flex items-start p-3 pl-0">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-9 px-2 text-xs"
                          aria-label={`Copy booking ${booking.displayId ?? booking.id}`}
                          title="Click to copy the job summary. Press and hold to copy all booking details."
                          onPointerDown={handleCopyPointerDown}
                          onPointerUp={(event) => handleCopyPointerUp(booking, event)}
                          onPointerLeave={handleCopyPointerCancel}
                          onPointerCancel={handleCopyPointerCancel}
                          onClick={() => handleCopyClick(booking)}
                        >
                          {isCopied ? (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Copy className="h-4 w-4" aria-hidden="true" />
                          )}
                          {isCopied ? "Copied" : "Copy"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
                {hasOlderBookings && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleLoadOlderBookings}
                    disabled={isLoadingOlder}
                  >
                    {isLoadingOlder ? "Loading older..." : "Load older"}
                  </Button>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-md border border-slate-200 bg-white">
          {!selectedBooking ? (
            <div className="p-5 text-sm text-slate-500">Select a booking request.</div>
          ) : (
            <div>
              <div className="border-b border-slate-200 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">Reference</p>
                    <h2 className="mt-1 font-mono text-xl font-bold text-navy">
                      {selectedBooking.displayId ?? selectedBooking.id}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      title="Click to copy the job summary. Press and hold to copy all booking details."
                      onPointerDown={handleCopyPointerDown}
                      onPointerUp={(event) => handleCopyPointerUp(selectedBooking, event)}
                      onPointerLeave={handleCopyPointerCancel}
                      onPointerCancel={handleCopyPointerCancel}
                      onClick={() => handleCopyClick(selectedBooking)}
                    >
                      {copiedBookingId === selectedBooking.id ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                      {copiedBookingId === selectedBooking.id ? "Copied" : "Copy"}
                    </Button>
                    <span
                      className={cn(
                        "rounded-md border px-3 py-2 text-sm font-bold",
                        statusStyles[selectedBooking.status],
                      )}
                    >
                      {statusLabels[selectedBooking.status]}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid gap-5 p-5 xl:grid-cols-[1fr_280px]">
                <div className="space-y-5">
                  <div className="grid gap-3 md:grid-cols-2">
                    <InfoBlock
                      icon={UserRound}
                      label="Passenger"
                      value={selectedBooking.contact.name}
                      detail={`${selectedBooking.contact.countryCode} ${selectedBooking.contact.phone}`}
                    />
                    <InfoBlock
                      icon={CalendarClock}
                      label="Pickup time"
                      value={getBookingTime(selectedBooking)}
                      detail={`Created ${formatDateTime(selectedBooking.createdAt)}`}
                    />
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <InfoBlock
                      icon={MapPin}
                      label="Pickup"
                      value={selectedBooking.pickup.label}
                      detail={selectedBooking.pickup.address}
                    />
                    {(selectedBooking.stops ?? []).map((stop, index) => (
                      <InfoBlock
                        key={stop.id ? `${stop.id}-${index}` : `stop-${index}`}
                        icon={MapPin}
                        label={`Stop ${index + 1}`}
                        value={stop.label}
                        detail={stop.address}
                      />
                    ))}
                    <InfoBlock
                      icon={MapPin}
                      label="Destination"
                      value={selectedBooking.destination.label}
                      detail={selectedBooking.destination.address}
                    />
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <InfoBlock
                      icon={CheckCircle2}
                      label="Fare"
                      value={`$${selectedBooking.fare} ${selectedBooking.currency}`}
                      detail={selectedBooking.fixedPrice ? "Fixed price" : "Metered estimate"}
                    />
                    <InfoBlock
                      icon={CheckCircle2}
                      label="Payment"
                      value={
                        selectedBooking.paymentStatus
                          ? paymentStatusLabels[selectedBooking.paymentStatus]
                          : "Not available"
                      }
                      detail={
                        selectedBooking.paymentStatus === "pay_to_driver"
                          ? "Collected by driver"
                          : selectedBooking.captureDeadline
                            ? `Capture by ${formatDateTime(selectedBooking.captureDeadline)}`
                            : selectedBooking.stripePaymentIntentId ?? "Stripe intent pending"
                      }
                    />
                    <InfoBlock
                      icon={MapPin}
                      label="Distance"
                      value={`${selectedBooking.routeDistanceKm.toFixed(1)} km`}
                      detail={selectedBooking.routeDurationText ?? "Duration unavailable"}
                    />
                  </div>

                  {selectedBooking.fareBreakdown && (
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                      <p className="text-sm font-bold text-navy">Fare breakdown</p>
                      <dl className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                        <div className="flex justify-between gap-3">
                          <dt>Calculated fare</dt>
                          <dd>${selectedBooking.fareBreakdown.calculatedFareCents / 100}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt>Applicable minimum</dt>
                          <dd>${selectedBooking.fareBreakdown.applicableMinimumFareCents / 100}</dd>
                        </div>
                        {selectedBooking.fareBreakdown.minimumAdjustmentCents > 0 && (
                          <div className="flex justify-between gap-3">
                            <dt>Minimum adjustment</dt>
                            <dd>+${selectedBooking.fareBreakdown.minimumAdjustmentCents / 100}</dd>
                          </div>
                        )}
                        {selectedBooking.fareBreakdown.eveningSurchargeCents > 0 && (
                          <div className="flex justify-between gap-3">
                            <dt>
                              Night increase (
                              {selectedBooking.fareBreakdown.eveningSurchargePercent}%)
                            </dt>
                            <dd>+${selectedBooking.fareBreakdown.eveningSurchargeCents / 100}</dd>
                          </div>
                        )}
                        {selectedBooking.fareBreakdown.airportPickupTollCents > 0 && (
                          <div className="flex justify-between gap-3">
                            <dt>Airport pickup toll</dt>
                            <dd>+${selectedBooking.fareBreakdown.airportPickupTollCents / 100}</dd>
                          </div>
                        )}
                        <div className="flex justify-between gap-3 font-bold text-navy">
                          <dt>Final fare</dt>
                          <dd>${selectedBooking.fareBreakdown.finalFareCents / 100}</dd>
                        </div>
                      </dl>
                    </div>
                  )}

                  <div className="grid gap-3 md:grid-cols-3">
                    <InfoBlock icon={Phone} label="Vehicle" value={selectedBooking.vehicle} />
                    <InfoBlock
                      icon={Users}
                      label="Passengers"
                      value={getPassengerPreference(selectedBooking)}
                      detail={selectedBooking.bookFullVehicle ? "Whole vehicle reserved" : undefined}
                    />
                  </div>

                  <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-bold text-navy">Driver notes</p>
                    <p className="mt-2 min-h-10 text-sm leading-6 text-slate-600">
                      {selectedBooking.notes || "No notes provided."}
                    </p>
                  </div>
                </div>

                <aside className="rounded-md border border-slate-200 p-4">
                  <h3 className="font-bold text-navy">Update status</h3>
                  <div className="mt-4">
                    <label className="text-sm font-bold text-navy" htmlFor="taxi-number">
                      Taxi number <span className="font-normal text-slate-500">(optional)</span>
                    </label>
                    <Input
                      id="taxi-number"
                      className="mt-1"
                      value={taxiNumber}
                      onChange={(event) => setTaxiNumber(event.target.value)}
                      placeholder="e.g. T4796"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Sent in the confirmation email &amp; SMS when you Accept.
                    </p>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {bookingStatuses.map((status) => (
                      <Button
                        key={status}
                        type="button"
                        variant={selectedBooking.status === status ? "default" : "outline"}
                        onClick={() => handleStatusUpdate(status)}
                        disabled={
                          updatingStatus !== null ||
                          selectedBooking.status === status ||
                          (selectedBooking.paymentStatus === "captured" && status !== "completed")
                        }
                      >
                        {updatingStatus === status ? "Updating..." : statusLabels[status]}
                      </Button>
                    ))}
                  </div>
                  {statusNotice && (
                    <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
                      {statusNotice}
                    </div>
                  )}
                  {error && (
                    <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-900">
                      {error}
                    </div>
                  )}
                </aside>
              </div>
            </div>
          )}
          </section>
        </div>
      ) : activeView === "analytics" ? (
        <AdminAnalytics />
      ) : activeView === "sms" ? (
        <AdminSmsPanel />
      ) : (
        <div className="mx-auto max-w-7xl px-5 py-5">
          {db ? (
            <AdminContentEditor db={db} />
          ) : (
            <section className="rounded-md border border-red-200 bg-white p-5 text-sm font-semibold text-red-900">
              Firebase database is not available.
            </section>
          )}
        </div>
      )}

      <AdminViewTabs
        activeView={activeView}
        className="fixed inset-x-0 bottom-0 z-[80] grid grid-cols-4 gap-1 border-t border-slate-200 bg-white px-2 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-14px_35px_rgba(15,23,42,0.08)] lg:hidden"
        mobile
        onChange={setActiveView}
      />
    </main>
  );
}

interface AdminViewTabsProps {
  activeView: AdminView;
  className?: string;
  mobile?: boolean;
  onChange: (view: AdminView) => void;
}

function AdminViewTabs({ activeView, className, mobile = false, onChange }: AdminViewTabsProps) {
  return (
    <nav className={className ?? "flex items-center gap-2"} aria-label="Admin sections">
      {adminViews.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.value;

        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-md border text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
        mobile ? "h-9 px-2 text-xs" : "h-9 px-3",
              isActive
                ? "border-navy bg-navy text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-navy/40 hover:text-navy",
            )}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

interface InfoBlockProps {
  icon: LucideIcon;
  label: string;
  value: string;
  detail?: string;
}

function InfoBlock({ icon: Icon, label, value, detail }: InfoBlockProps) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <div className="flex gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-navy/8 text-navy">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase text-slate-500">{label}</p>
          <p className="mt-1 break-words font-bold text-navy">{value}</p>
          {detail && <p className="mt-1 break-words text-sm leading-5 text-slate-500">{detail}</p>}
        </div>
      </div>
    </div>
  );
}
