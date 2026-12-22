import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { escapeCsvCell, toCsv } from "../lib/csv.ts";
import { validateOrderRequest } from "../lib/order-validation.ts";
import { clientAddress } from "../lib/client-address.ts";
import { buildWhatsAppMessage } from "../lib/whatsapp.ts";

const validRequest = {
  name: "Jane Doe",
  phone: "+1 (555) 555-0123",
  address: "12 Main Street",
  fulfillment: "delivery",
  date: "2026-08-01",
  time: "18:30",
  instructions: "Ring the bell",
  items: [
    {
      menuItemId: "123e4567-e89b-42d3-a456-426614174000",
      optionId: "123e4567-e89b-42d3-a456-426614174001",
      quantity: 2,
      notes: "No onions",
    },
  ],
};

test("valid orders are normalized and contain no browser-supplied price", () => {
  const result = validateOrderRequest({
    ...validRequest,
    name: "Jane\nDoe",
    items: [{ ...validRequest.items[0], price: 0.01, name: "Forged item" }],
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.value.name, "Jane Doe");
  assert.equal("price" in result.value.items[0], false);
  assert.equal("name" in result.value.items[0], false);
});

test("invalid IDs, quantities, times, and oversized fields are rejected", () => {
  const cases = [
    { ...validRequest, items: [{ ...validRequest.items[0], menuItemId: "not-a-uuid" }] },
    { ...validRequest, items: [{ ...validRequest.items[0], quantity: 0 }] },
    { ...validRequest, items: [{ ...validRequest.items[0], quantity: 51 }] },
    { ...validRequest, time: "12:99" },
    { ...validRequest, instructions: "x".repeat(501) },
    { ...validRequest, items: [] },
  ];

  for (const candidate of cases) {
    assert.equal(validateOrderRequest(candidate).ok, false);
  }
});

test("pickup orders discard a supplied address", () => {
  const result = validateOrderRequest({
    ...validRequest,
    fulfillment: "pickup",
    address: "Should not be retained",
  });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.address, null);
});

test("pickup orders do not require or retain a customer phone number", () => {
  const result = validateOrderRequest({
    ...validRequest,
    fulfillment: "pickup",
    phone: undefined,
    address: "",
    date: undefined,
    time: undefined,
  });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.phone, null);
});

test("delivery orders do not require a customer phone number", () => {
  const result = validateOrderRequest({ ...validRequest, phone: undefined });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.phone, null);
  assert.equal(validateOrderRequest({ ...validRequest, phone: "not a number" }).ok, false);
});

test("Netlify order rate limiting uses its client IP header without a NETLIFY env var", () => {
  const originalNetlify = process.env.NETLIFY;
  const originalVercel = process.env.VERCEL;
  delete process.env.NETLIFY;
  delete process.env.VERCEL;

  try {
    const request = new Request("https://amahskitchen.com/api/orders", {
      headers: { "x-nf-client-connection-ip": "203.0.113.42" },
    });
    assert.equal(clientAddress(request), "203.0.113.42");
  } finally {
    if (originalNetlify === undefined) delete process.env.NETLIFY;
    else process.env.NETLIFY = originalNetlify;
    if (originalVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = originalVercel;
  }
});

test("CSV cells neutralize spreadsheet formulas and preserve quoting", () => {
  assert.equal(
    escapeCsvCell('=HYPERLINK("https://evil.test")'),
    '"\'=HYPERLINK(""https://evil.test"")"'
  );
  assert.equal(escapeCsvCell("  +1+1"), "\"'  +1+1\"");
  assert.equal(escapeCsvCell("normal, value"), '"normal, value"');
  assert.equal(toCsv([["a", "b"], ["c", "d"]]), '"a","b"\r\n"c","d"');
});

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
  assert.match(message, /\*Payment:\* Cash App \$Amahskitchen/);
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

test("security-sensitive implementation regressions stay closed", async () => {
  const [checkout, proxy, migration, checkoutMigration, packageJson] = await Promise.all([
    readFile(new URL("../components/CheckoutModal.tsx", import.meta.url), "utf8"),
    readFile(new URL("../proxy.ts", import.meta.url), "utf8"),
    readFile(
      new URL(
        "../supabase/migrations/20260724120000_security_hardening_and_order_rpc.sql",
        import.meta.url
      ),
      "utf8"
    ),
    readFile(
      new URL(
        "../supabase/migrations/20261018120000_checkout_phone_optional.sql",
        import.meta.url
      ),
      "utf8"
    ),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.doesNotMatch(checkout, /\.from\(["']orders["']\)/);
  assert.doesNotMatch(proxy, /x-amahs-admin-(login|protected)/);
  assert.match(migration, /grant execute[\s\S]+create_public_order[\s\S]+service_role/i);
  assert.match(migration, /_private_select_guard/);
  assert.doesNotMatch(checkoutMigration, /delivery phone required/i);
  assert.match(checkoutMigration, /delivery address required/i);
  assert.equal(JSON.parse(packageJson).scripts.lint, "eslint . --max-warnings=0");
});
