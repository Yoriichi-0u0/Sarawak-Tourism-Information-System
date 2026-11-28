import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { TourismItem } from "../shared/contracts.ts";
import { detailPath, sectionAt } from "./kinds.ts";
import { match } from "./router.tsx";
import { daysOf, guestPath, readGuestHash, readShareHash, sharePath } from "./trips.tsx";
import type { MediaAsset } from "../shared/media.ts";
import { formatDay, formatWhen, MediaCredit, ProvenanceBadge, ProviderHandoff, SourceNote, StatusBadge, subtitle } from "./ui.tsx";

const item = (kind: TourismItem["kind"], fields: Record<string, string>): TourismItem => ({ id: "x", kind, version: 1, fields: { title: "Sample", ...fields } }) as TourismItem;
const token = "a".repeat(43);

test("calendar days are formatted without timezone drift", () => {
  assert.equal(formatDay("2026-12-01"), "Tue 1 Dec 2026");
  assert.equal(formatDay("2026-12-01", false), "1 Dec 2026");
  assert.equal(formatDay("not a date"), "not a date");
});

test("event timing never invents a time for all-day events", () => {
  assert.equal(formatWhen(), "Date to be confirmed");
  assert.equal(formatWhen("2026-12-01"), "Tue 1 Dec 2026");
  assert.equal(formatWhen("2026-12-01", "2026-12-03"), "Tue 1 Dec 2026 – Thu 3 Dec 2026");
  assert.equal(formatWhen("2026-12-01T19:00", "2026-12-01T22:00"), "Tue 1 Dec 2026, 19:00–22:00 MYT");
  assert.equal(formatWhen("2026-12-01T19:00"), "Tue 1 Dec 2026, 19:00 MYT");
});

test("card subtitles use human-readable values per category", () => {
  assert.equal(subtitle(item("visitor", { area: "sarawak" })), "Across Sarawak");
  assert.equal(subtitle(item("visitor", { area: "destination" })), "Destination-specific");
  assert.equal(subtitle(item("transportation", { from: "Kuching", to: "Bako" })), "Kuching → Bako");
  assert.equal(subtitle(item("event", { venue: "Waterfront" })), "Waterfront");
  assert.equal(subtitle(item("destination", { location: "Kuching" })), "Kuching");
});

test("provenance is always disclosed and unknown values fall back to illustrative", () => {
  assert.match(renderToStaticMarkup(<ProvenanceBadge fields={{ provenance: "verified" }} />), /Verified/);
  assert.match(renderToStaticMarkup(<ProvenanceBadge fields={{ provenance: "made-up" }} />), /Illustrative/);
  assert.match(renderToStaticMarkup(<SourceNote fields={{ provenance: "illustrative" }} />), /does not describe a real business/);
  const sourced = renderToStaticMarkup(<SourceNote fields={{ provenance: "reported", sourceName: "Sarawak Tourism", sourceUrl: "https://www.sarawaktourism.com/", reviewedOn: "2026-11-20" }} />);
  assert.match(sourced, /href="https:\/\/www.sarawaktourism.com\/"/);
  assert.match(sourced, /rel="noopener noreferrer"/);
  assert.match(sourced, /checked 20 Nov 2026/);
});

test("the provider button names the provider, opens safely and says what it does", () => {
  const stay = item("accommodation", { provenance: "reported", provider: "https://www.booking.com/hotel/my/x.html" });
  const dated = renderToStaticMarkup(<ProviderHandoff item={stay} dates={{ checkIn: "2999-01-10", checkOut: "2999-01-12" }} />);
  assert.match(dated, /Search Booking.com/);
  assert.match(dated, /checkin=2999-01-10&amp;checkout=2999-01-12/);
  assert.match(dated, /rel="noopener noreferrer"/);
  assert.match(dated, /Your trip dates are filled in/);
  assert.match(dated, /handled by that provider, not by STIS/);
  assert.doesNotMatch(renderToStaticMarkup(<ProviderHandoff item={stay} />), /trip dates/, "no dates, no dates note");
  const ride = renderToStaticMarkup(<ProviderHandoff item={item("transportation", { provenance: "verified", provider: "https://www.grab.com/my/" })} />);
  assert.match(ride, /Open Grab/);
  assert.match(ride, /doesn(&#x27;|')t book a ride/);
  assert.match(renderToStaticMarkup(<ProviderHandoff item={item("dining", { provenance: "illustrative", provider: "https://example.org/" })} />), /No external booking or information link/);
});

test("event status is conveyed in text, not colour alone", () => {
  const future = "2999-01-01";
  assert.match(renderToStaticMarkup(<StatusBadge item={item("event", { startsAt: future, status: "postponed" })} />), /Postponed/);
  assert.match(renderToStaticMarkup(<StatusBadge item={item("event", { startsAt: future, status: "cancelled" })} />), /Cancelled/);
  assert.match(renderToStaticMarkup(<StatusBadge item={item("event", { startsAt: "2000-01-01", status: "scheduled" })} />), /Past event/);
  assert.equal(renderToStaticMarkup(<StatusBadge item={item("destination", {})} />), "");
});

test("route patterns match, decode and reject extra segments", () => {
  assert.deepEqual(match("/trips/:id", "/trips/abc"), { id: "abc" });
  assert.deepEqual(match("/:section/:id", "/food/laksa%20house"), { section: "food", id: "laksa house" });
  assert.deepEqual(match("/trips", "/trips/"), {});
  assert.equal(match("/trips/:id", "/trips/abc/def"), undefined);
  assert.equal(sectionAt("/stay")?.kind, "accommodation");
  assert.equal(detailPath("event", "rwmf 2027"), "/events/rwmf%202027");
});

test("guest links are read only from a well-formed hash", () => {
  assert.deepEqual(readGuestHash(`#plan-1/${token}`), { id: "plan-1", token });
  assert.deepEqual(readGuestHash(`#itinerary/plan-1/${token}`), { id: "plan-1", token }, "legacy AS03 links still open");
  assert.equal(readGuestHash("#plan-1/short"), undefined);
  assert.equal(readGuestHash(`#plan-1/${token}/extra`), undefined);
  assert.equal(guestPath({ id: "plan-1", token }), `/trips/guest#plan-1/${token}`);
});

test("trip days span the inclusive range and stop at fourteen", () => {
  assert.deepEqual(daysOf({ date: "2026-12-30", endDate: "2027-01-01" }), ["2026-12-30", "2026-12-31", "2027-01-01"]);
  assert.equal(daysOf({ date: "2026-12-01", endDate: "2027-02-01" }).length, 14);
});

test("view-only links are read from the fragment only and are never mistaken for guest edit links", () => {
  assert.equal(readShareHash(`#${token}`), token);
  assert.equal(sharePath(token), `/trips/shared#${token}`);
  assert.equal(readShareHash(`#plan-1/${token}`), undefined);
  assert.equal(readGuestHash(`#${token}`), undefined);
  assert.equal(readShareHash("#short"), undefined);
});

test("the privacy notice states what is stored, where, for how long, and how to delete it", async () => {
  const { PrivacyPage } = await import("./pages/Privacy.tsx");
  const text = renderToStaticMarkup(<PrivacyPage />).replace(/<[^>]+>/g, " ");
  for (const fact of [/email address/i, /display name/i, /scrypt/i, /recovery codes/i, /trips/i, /guest/i, /Singapore/, /Supabase/, /Vercel/,
    /no analytics/i, /Delete my account/, /Personal Data Protection Act 2010/, /stis-theme/])
    assert.match(text, fact, String(fact));
});

test("back-to-back trip stops link to Maps directions only between real places", async () => {
  const { StopLink } = await import("./pages/Trips.tsx");
  const stop = (kind: TourismItem["kind"], title: string, provenance = "reported") =>
    ({ id: title, recordId: title, kind, day: "2999-01-10", start: "", end: "", note: "", bookedWith: "", bookedUntil: "", title, provenance }) as never;
  const html = renderToStaticMarkup(<StopLink from={stop("destination", "Fort Margherita")} to={stop("destination", "Tua Pek Kong Temple")} />);
  assert.match(html, /Directions to Tua Pek Kong Temple in Google Maps/);
  assert.match(html, /travelmode=transit/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.equal(renderToStaticMarkup(<StopLink from={stop("destination", "Fort Margherita")} to={stop("transportation", "Boat to Bako")} />), "");
  assert.equal(renderToStaticMarkup(<StopLink from={stop("accommodation", "Riverside heritage hotel", "illustrative")} to={stop("destination", "Fort Margherita")} />), "");
});

test("photo credits link the licence and source, or name the business for photos used with permission", () => {
  const photo = { kind: "photo", author: "A. Photographer", licence: "CC BY 2.0", licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    source: "Flickr", sourceUrl: "https://www.flickr.com/photos/someone/1/" } as MediaAsset;
  const licensed = renderToStaticMarkup(<MediaCredit asset={photo} />);
  assert.match(licensed, /href="https:\/\/creativecommons\.org\/licenses\/by\/2\.0\/"/);
  assert.match(licensed, /via <a href="https:\/\/www\.flickr\.com/);
  const supplied = renderToStaticMarkup(<MediaCredit asset={{ ...photo, author: "Kim Joo", licence: "Used with permission", licenceUrl: "", sourceUrl: "" }} />);
  assert.equal(supplied, "Photo: Kim Joo, used with permission");
});
