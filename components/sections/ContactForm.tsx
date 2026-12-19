"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { profile } from "@/lib/data";

/**
 * If NEXT_PUBLIC_CONTACT_ENDPOINT is set (e.g. a Formspree form URL), messages are POSTed
 * there and success is shown only after the service confirms it. Otherwise the form opens
 * the visitor's email app with the message pre-filled — it never pretends to have sent.
 */
const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "mailto" }
  | { kind: "error"; message: string };

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const message = String(fd.get("message") ?? "").trim();

    if (!ENDPOINT) {
      const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      setStatus({ kind: "mailto" });
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      form.reset();
      setStatus({ kind: "sent" });
    } catch {
      setStatus({
        kind: "error",
        message: `Your message couldn't be sent. Please email me directly at ${profile.email}.`,
      });
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field">
          <span className="field-label">Name</span>
          <input name="name" type="text" required autoComplete="name" maxLength={100} className="field-input" />
        </label>
        <label className="field">
          <span className="field-label">Email</span>
          <input name="email" type="email" required autoComplete="email" maxLength={200} className="field-input" />
        </label>
      </div>
      <label className="field">
        <span className="field-label">Message</span>
        <textarea name="message" required rows={5} minLength={10} maxLength={4000} className="field-input resize-y" />
      </label>

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <button type="submit" className="btn-primary" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : ENDPOINT ? "Send message" : "Send via email"}
          <Send aria-hidden className="h-4 w-4" />
        </button>
        <p role="status" aria-live="polite" className="text-sm text-muted">
          {status.kind === "sent" && <span className="text-ice">Thanks — your message was delivered.</span>}
          {status.kind === "mailto" && (
            <>
              Your email app should open with the message ready to send. If it didn&apos;t, write to{" "}
              <a className="link-underline text-white" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              .
            </>
          )}
          {status.kind === "error" && <span className="text-red-300">{status.message}</span>}
          {status.kind === "idle" && !ENDPOINT && "Opens your email app with the message pre-filled."}
        </p>
      </div>
    </form>
  );
}
