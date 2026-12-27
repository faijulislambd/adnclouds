import {
  AppWindow, ArrowDownUp, BadgePercent, Boxes, Cloud, CloudCog, Cpu, Database, DatabaseBackup, FileCode2, Globe,
  HandCoins, HardDrive, Headset, LayoutDashboard, LockKeyhole, Mail, MemoryStick, MousePointerClick, Network, Server,
  ShieldAlert, ShieldBan, ShieldCheck, Zap, type LucideIcon,
} from "lucide-react";
import type { hostingFeatures, reasons } from "@/lib/data/features";
import type { Plan, Product } from "@/lib/data/plans";

export const specIcons: Record<Plan["specs"][number]["key"], LucideIcon> = {
  memory: MemoryStick, cpu: Cpu, storage: HardDrive, bandwidth: ArrowDownUp,
};
export const productIcons: Record<Product, LucideIcon> = { hosting: Cloud, shared: Server, dedicated: Cpu };
export const featureIcons: Record<(typeof hostingFeatures)[number]["id"], LucideIcon> = {
  subdomains: Network, bandwidth: ArrowDownUp, mail: Mail, mysql: Database, cpanel: LayoutDashboard, apps: MousePointerClick,
  ip: ShieldBan, php: FileCode2, ddos: ShieldAlert, backups: DatabaseBackup, ssl: LockKeyhole, cloudflare: CloudCog,
};
export const reasonIcons: Record<(typeof reasons)[number]["id"], LucideIcon> = {
  setup: BadgePercent, os: Boxes, pricing: HandCoins, team: Headset, simple: LayoutDashboard, manage: AppWindow, fast: Zap, security: ShieldCheck,
};
export { Globe };
