import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hostingPlans, sharedPlans, dedicatedPlans, products, popularIndex, planSize } from "../lib/data/plans.ts";
import { addOns, storageSteps } from "../lib/data/addons.ts";
import { firstView, parseSearch, TOP_TLDS } from "../lib/domain.ts";

// Typed out separately from lib/data, straight from the approved brief.
const HOSTING = `Hosting Basic|2GB SSD Storage|৳2,300|512 MB|
Hosting Basic|5 GB SSD Storage|৳4,000|1 GB|*
Hosting Basic|10 GB SSD Storage|৳6,400|1 GB|
Hosting Standard|15 GB SSD Storage|৳8,000|1.5 GB|*
Hosting Standard|20 GB SSD Storage|৳9,600|2 GB|
Hosting Business|Easy 25 GB|৳15,083|2.5 GB|
Hosting Business|Easy 50 GB|৳30,344|5 GB|*
Hosting Business|Easy 80GB|৳47,734|8 GB|
Hosting Enterprise|Easy 160 GB|৳97,065|8 GB|*
Hosting Enterprise|Easy 320 GB|৳1,90,939|8 GB|`;
const VPS = `Shared 1 GB|Basic|৳1,255|1GB|1|25GB|1TB|
Shared 2 GB|Small Business|৳2,619|2GB|1|50GB|2TB|*
Shared 4 GB|Pro|৳4,959|4GB|2|80GB|4TB|
Shared 8 GB|Prime|৳9,638|8GB|4|160GB|5TB|
Shared 16 GB|Advanced|৳18,996|16GB|6|320GB|8TB|
Dedicated 4 GB|Basic|৳6,383|4GB|2|80GB|4TB|
Dedicated 8 GB|Standard|৳14,317|8GB|4|160GB|5TB|*
Dedicated 16 GB|Advanced|৳28,355|16GB|8|320GB|6TB|
Dedicated 32 GB|Pro|৳56,429|32GB|16|640GB|7TB|
Dedicated 64 GB|Enterprise|৳1,12,579|64GB|32|1280GB|8TB|
Dedicated 96 GB|Elite|৳1,68,728|96GB|48|1920GB|9TB|
Dedicated 128 GB|Ultimate|৳2,24,877|128GB|50|2500GB|10TB|`;

test("hosting plans match the brief", () => {
  const got = hostingPlans.map((p) => [p.tier, p.label, p.price, p.specs[1].value, p.popular ? "*" : ""].join("|"));
  assert.deepEqual(got, HOSTING.split("\n"));
  for (const p of hostingPlans) {
    assert.equal(p.period, "Year");
    for (const f of ["Free Basic SSL Certificate", "Unlimited Bandwidth", "CloudLinux OS", "99.9% Uptime Guarantee by SLA"]) assert.ok(p.included.includes(f));
  }
});

test("VPS plans match the brief", () => {
  const all = [...sharedPlans, ...dedicatedPlans];
  assert.deepEqual(all.map((p) => [p.label, p.tier, p.price, ...p.specs.map((s) => s.value), p.popular ? "*" : ""].join("|")), VPS.split("\n"));
  assert.ok(all.every((p) => p.period === "monthly"));
});

test("add-ons match the brief", () => {
  assert.ok(addOns.every((a) => a.shared === "Call for Updated Price"));
  assert.deepEqual(addOns.map((a) => a.dedicated), ["৳156", "৳310", "৳774", "৳1,547", "৳2,320", "৳3,401", "৳4,640"]);
});

test("domain search parsing", () => {
  const known = new Set(["com", "net", "org", "bd", "com.bd", "co.uk", "uk"]);
  const ok = (raw, sld, tld) => assert.deepEqual((({ sld, typedTld }) => [sld, typedTld])(parseSearch(raw, known)), [sld, tld], raw);
  ok("mybrand", "mybrand", null);
  ok("adndiginet.net", "adndiginet", "net");
  // The longest extension wins: com.bd, not bd.
  ok("shop.com.bd", "shop", "com.bd");
  ok("shop.bd", "shop", "bd");
  ok("site.co.uk", "site", "co.uk");
  ok(" HTTPS://www.MyBrand.com.bd/shop?x=1 ", "mybrand", "com.bd");
  ok("my brand.com", "mybrand", "com");
  ok("brand.", "brand", null);
  ok("x".repeat(63), "x".repeat(63), null);
  for (const bad of ["", "   ", "-brand", "brand-", "my_brand", "x".repeat(64), "brand.zzzz", "a.b.com", "<script>"]) assert.ok("error" in parseSearch(bad, known), bad);
});

test("first view order", () => {
  const sellable = new Set([...TOP_TLDS, "bd", "com.bd", "in"]);
  // The typed extension first, then the top list in order, never the pinned ones.
  assert.deepEqual(firstView("in", sellable).slice(0, 3), ["in", "com", "net"]);
  assert.deepEqual(firstView("org", sellable).slice(0, 4), ["org", "com", "net", "xyz"]);
  assert.deepEqual(firstView("com.bd", sellable), TOP_TLDS);
  assert.deepEqual(firstView(null, sellable), TOP_TLDS);
});

test("slider steps are the real plan sizes and start on a Popular plan", () => {
  const sizes = (k) => products[k].plans.map((p) => planSize(p).amount);
  assert.deepEqual(sizes("hosting"), [2, 5, 10, 15, 20, 25, 50, 80, 160, 320]);
  assert.deepEqual(sizes("shared"), [1, 2, 4, 8, 16]);
  assert.deepEqual(sizes("dedicated"), [4, 8, 16, 32, 64, 96, 128]);
  assert.deepEqual(["hosting", "shared", "dedicated"].map((k) => products[k].plans[popularIndex(k)].price), ["৳4,000", "৳2,619", "৳14,317"]);
  assert.deepEqual(storageSteps.map((s) => [s.amount, s.dedicated, s.shared]), [[10, "৳156", "Call for Updated Price"], [20, "৳310", "Call for Updated Price"], [50, "৳774", "Call for Updated Price"]]);
});

test("every plan links to its own product in the portal", () => {
  const ids = (k) => products[k].plans.map((p) => Number(new URL(p.href).searchParams.get("pid")));
  assert.deepEqual(ids("hosting"), [83, 85, 308, 309, 310, 180, 181, 182, 183, 184]);
  assert.deepEqual(ids("shared"), [187, 188, 189, 191, 198]);
  assert.deepEqual(ids("dedicated"), [190, 192, 193, 194, 195, 196, 197]);
});

test("the light logo differs from ADN's file only in the grey wordmark colour", () => {
  const [logo, light] = ["adn-logo", "adn-logo-light"].map((n) => readFileSync(new URL(`../public/brand/${n}.svg`, import.meta.url), "utf8"));
  assert.equal(light.replace(/<!--.*?-->/s, "").replaceAll('fill="#FFFFFF"', 'fill="#4D4D4F"'), logo);
  assert.equal(light.match(/#01974D/g).length, logo.match(/#01974D/g).length);
  assert.ok(!light.includes('fill="#4D4D4F"'));
});

test("plan differences come from the real data", async () => {
  const { planDiff, taka, priceValue } = await import("../lib/plan-diff.ts");
  assert.equal(priceValue("৳1,90,939"), 190939);
  assert.equal(taka(190939), "৳1,90,939");
  assert.deepEqual(planDiff(sharedPlans[1], sharedPlans[0]), ["+1 GB RAM", "+25 GB storage", "+1 TB bandwidth", "+৳1,364/month"]);
  assert.deepEqual(planDiff(dedicatedPlans[1], dedicatedPlans[0]), ["+4 GB RAM", "+2 cores", "+80 GB storage", "+1 TB bandwidth", "+৳7,934/month"]);
  assert.deepEqual(planDiff(hostingPlans[2], hostingPlans[1]), ["+5 GB storage", "+৳2,400/year"]);
  assert.deepEqual(planDiff(hostingPlans[1], hostingPlans[0]), ["+3 GB storage", "+0.5 GB virtual memory", "+৳1,700/year"]);
  assert.deepEqual(planDiff(sharedPlans[0], undefined), []);
});
