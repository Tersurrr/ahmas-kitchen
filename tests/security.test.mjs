import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { buildWhatsAppMessage } from "../lib/whatsapp.ts";

const validRequest = {
  name: "Jane Doe",
  phone: "+1 (555) 555-0123",
  address: "12 Main Street",
  fulfillment: "delivery",
  instructions: "Ring the bell",
  items: [{ menuItemId: "ndole", optionId: "ndole--bowl" }],
};

test("WhatsApp output includes the server reference and flattens injected lines", () => {
  const message = buildWhatsAppMessage(
    {
      name: "Jane\n*Total:* $0",
      phone: "+15555550123",
      address: "",
      fulfillment: "pickup",
      instructions: "Call\nfirst",
    },
    [
      {
        menuItemId: validRequest.items[0].menuItemId,
        optionId: null,
        name: "Jollof Rice",
        price: 20,
        quantity: 2,
      },
    ],
    "order-123"
  );

  assert.match(message, /\*Order Reference:\* order-123/);
  assert.match(message, /\*Name:\* Jane \*Total:\* \$0/);
  assert.doesNotMatch(message, /Jane\n/);
  assert.doesNotMatch(message, /Preferred\s+(Date|Time)/i);
  assert.match(message, /\*Total: \$40\.00\*/);
});

test("pickup WhatsApp orders omit the phone number", () => {
  const message = buildWhatsAppMessage(
    {
      name: "Jane Doe",
      phone: null,
      address: "",
      fulfillment: "pickup",
      instructions: "",
    },
    [
      {
        menuItemId: validRequest.items[0].menuItemId,
        optionId: null,
        name: "Jollof Rice",
        price: 20,
        quantity: 1,
      },
    ]
  );
  assert.match(message, /\*Name:\* Jane Doe/);
  assert.match(message, /\*Fulfillment:\* Pickup/);
  assert.doesNotMatch(message, /\*Phone:\*/);
});

test("delivery WhatsApp orders omit the phone number and retain the address", () => {
  const message = buildWhatsAppMessage(
    {
      name: "Jane Doe",
      phone: null,
      address: "12 Main Street",
      fulfillment: "delivery",
      instructions: "",
    },
    [
      {
        menuItemId: validRequest.items[0].menuItemId,
        optionId: null,
        name: "Jollof Rice",
        price: 20,
        quantity: 1,
      },
    ]
  );
  assert.match(message, /\*Fulfillment:\* Delivery/);
  assert.match(message, /\*Address:\* 12 Main Street/);
  assert.doesNotMatch(message, /\*Phone:\*/);
});

test("checkout no longer collects a phone number or preferred date or time", async () => {
  const [checkout, howItWorks] = await Promise.all([
    readFile(new URL("../components/CheckoutModal.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/HowItWorks.tsx", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(checkout, /Preferred\s+(Date|Time)/i);
  assert.doesNotMatch(checkout, /type=["'](?:date|time)["']/i);
  assert.doesNotMatch(checkout, /Phone Number|checkout-phone/);
  assert.doesNotMatch(howItWorks, /phone number/i);
});

test("checkout navigates to WhatsApp in the current tab without opening a blank tab", async () => {
  const checkout = await readFile(
    new URL("../components/CheckoutModal.tsx", import.meta.url),
    "utf8"
  );
  assert.doesNotMatch(checkout, /window\.open\(["']about:blank/);
  assert.match(checkout, /window\.location\.assign\(url\)/);
});

test("the full menu page uses the homepage menu font scope", async () => {
  const menuPage = await readFile(new URL("../app/(site)/menu/page.tsx", import.meta.url), "utf8");
  assert.match(menuPage, /className="cabinet-content"/);
});

test("the site no longer depends on Supabase or a server-side order database", async () => {
  const [checkout, packageJson, nextConfig] = await Promise.all([
    readFile(new URL("../components/CheckoutModal.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../next.config.js", import.meta.url), "utf8"),
  ]);
  const pkg = JSON.parse(packageJson);
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  assert.equal(Object.keys(deps).some((name) => name.startsWith("@supabase/")), false);
  assert.doesNotMatch(checkout, /fetch\(["']\/api\/orders/);
  assert.doesNotMatch(nextConfig, /supabase/i);
  assert.match(nextConfig, /"connect-src 'self'"/);
  assert.equal(pkg.scripts.lint, "eslint . --max-warnings=0");
});
