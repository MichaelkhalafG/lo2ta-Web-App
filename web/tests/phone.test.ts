// The company's numbers (client, 2026-12-04): each one written as the client writes it, linked for calls and WhatsApp.
import { test } from "node:test";
import assert from "node:assert/strict";
import { phoneLinks } from "../src/lib/phone.ts";
import { organization } from "../src/lib/jsonLd.ts";

test("an Egyptian mobile number becomes a call link and a WhatsApp link with the country code", () => {
  const p = phoneLinks("01043144431");
  assert.equal(p.display, "01043144431");
  assert.equal(p.tel, "tel:+201043144431");
  assert.equal(p.whatsapp, "https://wa.me/201043144431");
  assert.equal(phoneLinks("010 3169-3738").e164, "+201031693738");
  assert.equal(phoneLinks("+20 10 3169 3738").e164, "+201031693738");
});

test("the Organization carries the legal name, address, numbers and founding year when given", () => {
  const facts = { legalName: "Lokta Real Estate Marketing", address: "D1.S1, Diplomats Compound", phones: [phoneLinks("01043144431"), phoneLinks("01031693738")], founded: "2026" };
  const org = organization("en", facts) as Record<string, unknown> & { address: { addressCountry: string }; contactPoint: { telephone: string }[] };
  assert.equal(org.legalName, "Lokta Real Estate Marketing");
  assert.equal(org.foundingDate, "2026");
  assert.equal(org.telephone, "+201043144431");
  assert.equal(org.address.addressCountry, "EG");
  assert.deepEqual(org.contactPoint.map((c) => c.telephone), ["+201043144431", "+201031693738"]);
  assert.equal("legalName" in organization("en"), false);
});
