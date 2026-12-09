"use client";

import { useRef, useState, type FormEvent } from "react";
import { httpsCallable } from "firebase/functions";
import { Button, Input, Label, Textarea } from "@/design-system/primitives";
import { getSharedFunctions } from "@/lib/shared-firebase";

type ContactMessage = {
  websiteId: "velora";
  sourcePage: "/contact-us";
  name: string;
  email: string;
  phone: string;
  subject: string;
  body: string;
};

export function ContactForm() {
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const fields = new FormData(event.currentTarget);
    const read = (name: string) => String(fields.get(name) ?? "").trim();
    const message: ContactMessage = {
      websiteId: "velora", sourcePage: "/contact-us", name: read("name"), email: read("email"),
      phone: read("phone"), subject: read("subject"), body: read("body"),
    };
    if (!message.name || !message.body || (!message.email && !message.phone)) {
      setError("Enter your name, a message and an email address or phone number for our reply.");
      return;
    }

    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const submit = httpsCallable<ContactMessage, { messageId: string }>(getSharedFunctions(), "submitContactMessage");
      await submit(message);
      setSent(true);
    } catch (failure) {
      const code = failure && typeof failure === "object" && "code" in failure ? failure.code : null;
      setError(code === "functions/resource-exhausted" ? "Too many messages have been sent. Please try again later." :
        code === "functions/invalid-argument" ? "Check your email address or phone number and try again." :
          "We couldn’t send your message. Try again or use the contact details above.");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  if (sent) return (
    <div className="space-y-3">
      <p role="status">We received your message. The Velora team will get back to you.</p>
      <Button type="button" variant="outline" onClick={() => setSent(false)}>Send another message</Button>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <div className="grid gap-1 sm:col-span-2">
        <Label htmlFor="enquiry-name">Your name</Label>
        <Input id="enquiry-name" name="name" autoComplete="name" maxLength={80} required />
      </div>
      <div className="grid gap-1">
        <Label htmlFor="enquiry-email">Email</Label>
        <Input id="enquiry-email" name="email" type="email" autoComplete="email" maxLength={120} aria-describedby="enquiry-contact-help" />
      </div>
      <div className="grid gap-1">
        <Label htmlFor="enquiry-phone">Phone</Label>
        <Input id="enquiry-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} aria-describedby="enquiry-contact-help" />
      </div>
      <p id="enquiry-contact-help" className="text-sm sm:col-span-2">Provide an email address or phone number for our reply.</p>
      <div className="grid gap-1 sm:col-span-2">
        <Label htmlFor="enquiry-subject">Subject (optional)</Label>
        <Input id="enquiry-subject" name="subject" maxLength={120} />
      </div>
      <div className="grid gap-1 sm:col-span-2">
        <Label htmlFor="enquiry-message">Message</Label>
        <Textarea id="enquiry-message" name="body" rows={5} maxLength={2000} required />
      </div>
      {error && <p role="alert" className="text-sm text-[var(--ds-color-danger)] sm:col-span-2">{error}</p>}
      <Button type="submit" className="justify-self-start sm:col-span-2" loading={pending} loadingLabel="Sending message">Send message</Button>
    </form>
  );
}
