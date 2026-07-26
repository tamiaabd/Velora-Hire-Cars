"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { httpsCallable } from "firebase/functions";
import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { MessageSquare, RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { businessInfo } from "@/features/company-content/business-info";
import { getClientDb, getClientFunctions } from "@/lib/firebase";

type SmsStatus = "pending" | "sending" | "sent" | "failed";

interface SmsJob {
  id: string;
  phone: string;
  message: string;
  status: SmsStatus;
  type: "manual" | "booking_confirmation" | "booking_completion";
  bookingDisplayId?: string;
  attempts?: number;
  lastError?: string | null;
  createdAt?: { toDate?: () => Date } | null;
}

const statusStyles: Record<SmsStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  sending: "border-blue-200 bg-blue-50 text-blue-800",
  sent: "border-emerald-200 bg-emerald-50 text-emerald-800",
  failed: "border-red-200 bg-red-50 text-red-800",
};

function buildBookingConfirmationMessage({
  name,
  pickup,
  destination,
  fare,
  taxiNumber,
}: {
  name: string;
  pickup: string;
  destination: string;
  fare: string;
  taxiNumber: string;
}) {
  const taxiLine = taxiNumber.trim()
    ? `🚖 Taxi ${taxiNumber.trim()} has been assigned. Your driver will contact you when safe to do so; timing may vary.`
    : "🚖 A taxi has been assigned. Your driver will contact you when safe to do so; timing may vary.";

  return `Dear ${name.trim()},

✅ Your booking is confirmed.

📍 Pickup: ${pickup.trim()}
📍 Destination: ${destination.trim()}
💲 Fare: ${fare.trim()}

${taxiLine}

Need assistance or booking your next ride?
📞 ${businessInfo.phoneDisplay}
📱 Reply to this message
📧 ${businessInfo.email}
🌐 ${businessInfo.domain}

Thank you for choosing Velora Hire Cars. We look forward to serving you again.`;
}

function formatDate(value: SmsJob["createdAt"]) {
  const date = value?.toDate?.();
  return date ? date.toLocaleString("en-AU") : "Just now";
}

export function AdminSmsPanel() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [fare, setFare] = useState("");
  const [taxiNumber, setTaxiNumber] = useState("");
  const [jobs, setJobs] = useState<SmsJob[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const db = useMemo(() => getClientDb(), []);
  const message = useMemo(
    () => buildBookingConfirmationMessage({ name, pickup, destination, fare, taxiNumber }),
    [destination, fare, name, pickup, taxiNumber],
  );

  useEffect(() => {
    return onSnapshot(
      query(collection(db, "smsJobs"), orderBy("createdAt", "desc"), limit(80)),
      (snapshot) => {
        setJobs(snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as Omit<SmsJob, "id">) })));
      },
      (snapshotError) => setError(snapshotError.message),
    );
  }, [db]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setIsSending(true);

    try {
      const createJob = httpsCallable<{ phone: string; message: string }, { jobId: string }>(
        getClientFunctions(),
        "createManualSmsJob",
      );
      await createJob({ phone, message });
      setPhone("");
      setName("");
      setPickup("");
      setDestination("");
      setFare("");
      setTaxiNumber("");
      setNotice("SMS queued. Your Android gateway will send it when online.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to queue SMS.");
    } finally {
      setIsSending(false);
    }
  }

  async function retry(jobId: string) {
    setError(null);
    setNotice(null);
    setRetryingId(jobId);
    try {
      const retryJob = httpsCallable<{ jobId: string }, unknown>(getClientFunctions(), "retrySmsJob");
      await retryJob({ jobId });
      setNotice("SMS moved back to the queue.");
    } catch (retryError) {
      setError(retryError instanceof Error ? retryError.message : "Unable to retry SMS.");
    } finally {
      setRetryingId(null);
    }
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-5 px-5 py-5 lg:grid-cols-[390px_1fr]">
      <section className="h-fit rounded-md border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-navy">
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-bold">Send SMS</h2>
        </div>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Messages are sent from your connected Android phone and its SIM card.
        </p>
        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm font-bold text-navy" htmlFor="sms-phone">Phone number</label>
            <Input id="sms-phone" className="mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+61412345678" required />
          </div>
          <div>
            <label className="text-sm font-bold text-navy" htmlFor="sms-name">Customer name</label>
            <Input id="sms-name" className="mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer name" required />
          </div>
          <div>
            <label className="text-sm font-bold text-navy" htmlFor="sms-pickup">Pickup</label>
            <Input id="sms-pickup" className="mt-1" value={pickup} onChange={(e) => setPickup(e.target.value)} placeholder="Pickup address" required />
          </div>
          <div>
            <label className="text-sm font-bold text-navy" htmlFor="sms-destination">Destination</label>
            <Input id="sms-destination" className="mt-1" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Destination address" required />
          </div>
          <div>
            <label className="text-sm font-bold text-navy" htmlFor="sms-fare">Fare</label>
            <Input id="sms-fare" className="mt-1" value={fare} onChange={(e) => setFare(e.target.value)} placeholder="e.g. 45 AUD" required />
          </div>
          <div>
            <label className="text-sm font-bold text-navy" htmlFor="sms-taxi-number">Taxi number <span className="font-normal text-slate-500">(optional)</span></label>
            <Input id="sms-taxi-number" className="mt-1" value={taxiNumber} onChange={(e) => setTaxiNumber(e.target.value)} placeholder="e.g. T4796" />
          </div>
          <div>
            <label className="text-sm font-bold text-navy" htmlFor="sms-message-preview">Message preview</label>
            <Textarea id="sms-message-preview" className="mt-1 min-h-72" value={message} readOnly aria-readonly="true" />
            <p className="mt-1 text-right text-xs text-slate-400">{message.length}/640</p>
          </div>
          <Button type="submit" className="w-full" disabled={isSending}>
            <Send className="h-4 w-4" aria-hidden="true" />
            {isSending ? "Queueing…" : "Send SMS"}
          </Button>
        </form>
        {notice && <p className="mt-4 rounded-md bg-emerald-50 p-3 text-sm font-medium text-emerald-800">{notice}</p>}
        {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}
      </section>

      <section className="rounded-md border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-navy">SMS history</h2>
          <p className="mt-1 text-sm text-slate-500">Booking confirmations and manual messages.</p>
        </div>
        <div className="divide-y divide-slate-100">
          {jobs.length === 0 ? (
            <p className="p-5 text-sm text-slate-500">No SMS jobs yet.</p>
          ) : jobs.map((job) => (
            <article key={job.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-navy">{job.phone}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {job.type === "manual" ? "Manual message" : job.type === "booking_completion" ? `Completion ${job.bookingDisplayId ?? ""}`.trim() : `Booking ${job.bookingDisplayId ?? "confirmation"}`} · {formatDate(job.createdAt)}
                  </p>
                </div>
                <span className={`rounded-md border px-2.5 py-1 text-xs font-bold capitalize ${statusStyles[job.status]}`}>{job.status}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{job.message}</p>
              {job.lastError && <p className="mt-3 text-sm font-medium text-red-700">{job.lastError}</p>}
              {job.status !== "sent" && (
                <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => retry(job.id)} disabled={retryingId === job.id}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  {retryingId === job.id ? "Retrying…" : "Retry"}
                </Button>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
