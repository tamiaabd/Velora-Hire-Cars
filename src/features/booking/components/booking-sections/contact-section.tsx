"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { trackTaxiFormStarted, trackTaxiFunnelStep } from "@/features/analytics/client";
import {
  countryCallingCodeOptions,
  detectInternationalCallingCode,
  getCountryCallingCodeValue,
  getSupportedCountry,
  normalizePhoneNumber,
} from "@/features/booking/lib/phone-number";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingSection } from "@/design-system/patterns/booking-section";
import { Input } from "@/design-system/primitives/input";
import { FieldDescription, FieldLabel, InlineFieldError } from "./shared";

export function ContactSection({
  errorFor,
  onInteract,
}: {
  errorFor: (field: string) => string | undefined;
  onInteract: (field: string) => void;
}) {
  const contact = useBookingStore((state) => state.contact);
  const setContact = useBookingStore((state) => state.setContact);
  const [phoneInput, setPhoneInput] = useState(() =>
    contact.phone.trim().startsWith("+")
      ? contact.phone
      : `${contact.countryCode}${contact.phone ? ` ${contact.phone}` : ""}`,
  );
  const [phoneTouched, setPhoneTouched] = useState(false);
  const selectedCountry = getSupportedCountry(contact.countryIso);
  const phoneResult = normalizePhoneNumber(phoneInput, selectedCountry);

  function engage(field: string) {
    onInteract(field);
    trackTaxiFunnelStep("contact_details");
  }

  function changed(field: string) {
    engage(field);
    trackTaxiFormStarted();
  }

  function handlePhoneChange(value: string) {
    changed("contactPhone");
    setPhoneTouched(false);
    setPhoneInput(value);
    const detected = detectInternationalCallingCode(value, contact.countryIso);
    setContact({
      phone: value,
      phoneE164: undefined,
      ...(detected
        ? { countryCode: detected.countryCode, countryIso: detected.countryIso }
        : {}),
    });
  }

  function handlePhoneBlur() {
    engage("contactPhone");
    setPhoneTouched(true);
    const result = normalizePhoneNumber(phoneInput, selectedCountry);
    if (result.status === "valid") {
      setPhoneInput(result.e164);
      setContact({
        countryIso: result.countryIso,
        countryCode: result.countryCode,
        phone: result.phone,
        phoneE164: result.e164,
      });
    } else if (result.status === "country-required" && result.countryCode) {
      setContact({ countryIso: undefined, countryCode: result.countryCode, phoneE164: undefined });
    }
  }

  return (
    <BookingSection
      id="contact"
      eyebrow="05"
      title="Contact details"
      description="Dispatch uses these details to identify the passenger and contact you about the request."
      status={errorFor("contactName") || errorFor("contactPhone") || errorFor("contactEmail") ? "error" : "default"}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div id="field-contact-name">
          <FieldLabel htmlFor="contact-name">Passenger name</FieldLabel>
          <Input
            id="contact-name"
            className="mt-2"
            value={contact.name}
            autoComplete="name"
            invalid={Boolean(errorFor("contactName"))}
            aria-describedby={errorFor("contactName") ? "contact-name-error" : undefined}
            onFocus={() => engage("contactName")}
            onBlur={() => onInteract("contactName")}
            onChange={(event) => {
              changed("contactName");
              setContact({ name: event.target.value });
            }}
            placeholder="Passenger name"
          />
          <InlineFieldError id="contact-name-error" message={errorFor("contactName")} />
        </div>

        <div id="field-contact-email">
          <FieldLabel htmlFor="contact-email">Email <span className="font-normal text-[var(--ds-color-foreground-muted)]">(optional)</span></FieldLabel>
          <Input
            id="contact-email"
            className="mt-2"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={contact.email}
            invalid={Boolean(errorFor("contactEmail"))}
            aria-describedby={errorFor("contactEmail") ? "contact-email-error" : "contact-email-help"}
            onFocus={() => engage("contactEmail")}
            onBlur={() => onInteract("contactEmail")}
            onChange={(event) => {
              changed("contactEmail");
              setContact({ email: event.target.value });
            }}
            placeholder="you@example.com"
          />
          <FieldDescription id="contact-email-help">Used for booking messages when provided.</FieldDescription>
          <InlineFieldError id="contact-email-error" message={errorFor("contactEmail")} />
        </div>

        <div id="field-contact-phone" className="sm:col-span-2">
          <FieldLabel htmlFor="contact-phone">Contact number</FieldLabel>
          <div className="mt-2 flex gap-2">
            <div className="relative w-[7.5rem] shrink-0">
              <select
                aria-label="Country or calling code"
                value={selectedCountry ?? ""}
                onFocus={() => engage("contactPhone")}
                onChange={(event) => {
                  const countryIso = getSupportedCountry(event.target.value);
                  if (!countryIso) return;
                  changed("contactPhone");
                  setPhoneTouched(false);
                  const nextCountryCode = getCountryCallingCodeValue(countryIso);
                  const detected = detectInternationalCallingCode(phoneInput, contact.countryIso);
                  const currentPrefix = detected?.countryCode ?? contact.countryCode;
                  const trimmed = phoneInput.trim();
                  const internationalPrefix = trimmed.startsWith("00") ? `00${currentPrefix.slice(1)}` : currentPrefix;
                  const nationalPhone = trimmed.startsWith(internationalPrefix)
                    ? trimmed.slice(internationalPrefix.length).trim()
                    : contact.phone;
                  const nextInput = `${nextCountryCode}${nationalPhone ? ` ${nationalPhone}` : ""}`;
                  setPhoneInput(nextInput);
                  setContact({ countryIso, countryCode: nextCountryCode, phone: nationalPhone, phoneE164: undefined });
                }}
                className="h-11 w-full appearance-none rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] py-2 pl-3 pr-8 text-sm font-semibold text-[var(--ds-color-foreground)] outline-none focus:border-[var(--ds-color-focus)] focus:ring-2 focus:ring-[var(--ds-color-focus)]/20"
              >
                {!selectedCountry && <option value="" disabled>Code</option>}
                {countryCallingCodeOptions.map((option) => (
                  <option key={option.country} value={option.country}>{option.flag} {option.symbol} {option.code}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ds-color-foreground-muted)]" aria-hidden="true" />
            </div>
            <Input
              id="contact-phone"
              className="min-w-0"
              inputMode="tel"
              autoComplete="tel"
              value={phoneInput}
              invalid={Boolean(errorFor("contactPhone"))}
              aria-describedby={errorFor("contactPhone") ? "contact-phone-error" : "contact-phone-help"}
              onFocus={() => engage("contactPhone")}
              onChange={(event) => handlePhoneChange(event.target.value)}
              onBlur={handlePhoneBlur}
              placeholder="+61 412 345 678"
            />
          </div>
          <FieldDescription id="contact-phone-help">
            {phoneTouched && phoneResult.status === "valid"
              ? `Recognised as ${phoneResult.e164}.`
              : "Include the country code when outside Australia."}
          </FieldDescription>
          <InlineFieldError id="contact-phone-error" message={errorFor("contactPhone")} />
        </div>
      </div>
    </BookingSection>
  );
}
