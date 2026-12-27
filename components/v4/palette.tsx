"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CircleHelp, FileText, Phone, SunMoon } from "lucide-react";
import { productIcons } from "@/components/shared/icons";
import { Price } from "@/components/shared/price";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { contact, links } from "@/lib/data/contact";
import { cloudFaqs, domainFaqs, type Faq } from "@/lib/data/faq";
import { pages } from "@/lib/data/nav";
import { allPlans, products } from "@/lib/data/plans";
import { choosePlan } from "@/lib/plan-store";
import { versionHref } from "@/lib/version";
import { useThemeSwitch } from "./theme";

const words: Record<string, string[]> = {
  domains: ["transfer", "register", "renew", "domain name"],
  ssl: ["certificate", "https", "sectigo", "digicert"],
  pricing: ["cost", "taka", "add-ons", "storage"],
  support: ["contact", "phone", "email", "help"],
  vps: ["server", "shared", "dedicated"],
  hosting: ["website", "cpanel"],
};
// One answer is still to come from ADN, so it is not searchable yet.
const faqs = [...cloudFaqs, ...domainFaqs].filter((f) => !f.a.startsWith("["));

/** Every typed word must start a word in the entry, so "8 GB" finds 8 GB plans but not 128 GB ones. Label matches come first. */
function match(value: string, search: string, keywords: string[] = []) {
  const split = (t: string) => t.toLowerCase().replace(/(\d)(gb|tb)\b/g, "$1 $2").split(/[^a-z0-9.]+/).filter(Boolean);
  const label = split(value);
  const all = [...label, ...split(keywords.join(" "))];
  const typed = split(search);
  if (!typed.every((w) => all.some((t) => t.startsWith(w)))) return 0;
  return typed.every((w) => all.includes(w)) ? (typed.every((w) => label.some((t) => t.startsWith(w))) ? 1 : 0.8) : 0.5;
}

export default function Palette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const theme = useThemeSwitch();
  const [answer, setAnswer] = useState<Faq | null>(null);
  const close = () => {
    onOpenChange(false);
    setAnswer(null);
  };
  const go = (href: `/${string}`) => {
    close();
    router.push(href);
  };
  const item = "min-h-11 cursor-pointer gap-3 px-3 text-[15px] data-selected:bg-accent [&>svg:last-child]:hidden";
  return (
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : close())}>
      <DialogContent showCloseButton={false} className="top-[12vh] max-w-[calc(100%-1.5rem)] translate-y-0 gap-0 overflow-hidden border border-border p-0 shadow-raised sm:max-w-xl">
        <DialogTitle className="sr-only">Search ADN Cloud</DialogTitle>
        <DialogDescription className="sr-only">Find a page, a plan or an answer.</DialogDescription>
        {answer ? (
          <div className="p-6">
            <button type="button" autoFocus onClick={() => setAnswer(null)} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary"><ArrowLeft aria-hidden className="size-4" /> Back to search</button>
            <h2 className="mt-3 text-xl font-semibold text-balance">{answer.q}</h2>
            <p className="mt-3 text-base text-foreground/85">{answer.a}</p>
          </div>
        ) : (
          <Command filter={match} className="bg-popover p-0">
            <div className="border-b border-border p-2 [&_[data-slot=input-group]]:h-12! [&_[data-slot=input-group]]:border-transparent! [&_[data-slot=input-group]]:bg-transparent!"><CommandInput aria-label="Search" placeholder="Try 8 GB, SSL or transfer" className="text-base placeholder:text-muted-foreground" /></div>
            <CommandList aria-label="Results" className="max-h-[min(60vh,460px)] p-2">
              <CommandEmpty className="px-4 text-base">Nothing matches. Try a size like “16 GB”, or call {contact.hotline.label}.</CommandEmpty>
              <CommandGroup heading="Pages">
                {pages.map((p) => <CommandItem key={p.slug} value={`page ${p.label}`} keywords={[p.title, ...(words[p.slug] ?? [])]} onSelect={() => go(versionHref("v4", `/${p.slug}`) as `/${string}`)} className={item}><FileText aria-hidden /> {p.label}</CommandItem>)}
              </CommandGroup>
              <CommandGroup heading="Plans">
                {allPlans.map((p) => {
                  const Icon = productIcons[p.product];
                  return (
                    <CommandItem key={p.id} value={p.id} keywords={[p.label, p.tier, products[p.product].short, ...(p.product === "hosting" ? [] : [`${p.specs[0].amount} GB RAM`])]} onSelect={() => { choosePlan(p); go(`${versionHref("v4", p.product === "hosting" ? "/hosting" : "/vps")}#size` as `/${string}`); }} className={item}>
                      <Icon aria-hidden /> <span className="min-w-0 truncate">{p.label}, {p.tier}</span> <span className="ml-auto whitespace-nowrap text-muted-foreground"><Price value={p.price} brand className="font-semibold text-foreground" /> /{p.period}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
              <CommandGroup heading="Answers">
                {faqs.map((f) => <CommandItem key={f.q} value={f.q} keywords={[f.a]} onSelect={() => setAnswer(f)} className={item}><CircleHelp aria-hidden /> {f.q}</CommandItem>)}
              </CommandGroup>
              <CommandGroup heading="Actions">
                <CommandItem value={theme.label} keywords={["theme", "night", "day"]} onSelect={() => { theme.toggle(); close(); }} className={item}><SunMoon aria-hidden /> {theme.label}</CommandItem>
                <CommandItem value="Transfer a domain in the portal" onSelect={() => window.open(links.domainTransfer, "_self")} className={item}><ArrowUpRight aria-hidden /> Transfer a domain in the portal</CommandItem>
                <CommandItem value="Log in to the portal" onSelect={() => window.open(links.login, "_self")} className={item}><ArrowUpRight aria-hidden /> Log in to the portal</CommandItem>
                <CommandItem value={`Call ${contact.hotline.label}`} onSelect={() => window.open(contact.hotline.href, "_self")} className={item}><Phone aria-hidden /> Call {contact.hotline.label}</CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        )}
      </DialogContent>
    </Dialog>
  );
}
