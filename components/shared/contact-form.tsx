"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { contact } from "@/lib/data/contact";
import { cn } from "@/lib/utils";
import { cta } from "./cta";

const topics = ["Web Hosting", "Cloud VPS", "Domains", "SSL Certificates", "Billing", "Something else"];

/** Composes an email in the visitor's own app. Nothing is sent from this site, and the copy says so. */
export function ContactForm({ fieldClassName, buttonClassName }: { fieldClassName?: string; buttonClassName?: string }) {
  const [opened, setOpened] = useState(false);
  const field = cn("mt-1.5 h-12 w-full rounded-xl border border-field-border bg-background px-3.5 text-base text-foreground", fieldClassName);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const body = [get("message"), "", `Name: ${get("name")}`, `Phone: ${get("phone") || "not given"}`].join("\n");
    window.open(`${contact.email.href}?subject=${encodeURIComponent(`ADN Cloud: ${get("topic")}`)}&body=${encodeURIComponent(body)}`, "_self");
    setOpened(true);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-medium text-foreground">Your name<input name="name" required autoComplete="name" className={field} /></label>
      <label className="text-sm font-medium text-foreground">Phone (optional)<input name="phone" type="tel" autoComplete="tel" className={field} /></label>
      <label className="text-sm font-medium text-foreground sm:col-span-2">
        What is it about?
        <select name="topic" className={field}>{topics.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <label className="text-sm font-medium text-foreground sm:col-span-2">Message<textarea name="message" required rows={5} className={cn(field, "h-auto py-3")} /></label>
      <div className="sm:col-span-2">
        <button type="submit" className={cta("solid", cn("w-full sm:w-auto", buttonClassName))}><Mail aria-hidden /> Write the email</button>
        <p role="status" className="mt-3 min-h-10 text-sm text-muted-foreground">
          {opened ? <>Press send in your email app to reach us. If it didn&apos;t open, write to {contact.email.label}.</> : <>This opens your email app with the message filled in. You press send.</>}
        </p>
      </div>
    </form>
  );
}
