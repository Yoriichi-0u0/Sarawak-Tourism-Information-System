# Booking handoff, step 5: click-through results

Checked on the live site (https://sarawak-tourism-information-system.vercel.app, `main` at `575fc86`) on 28 Nov 2026. Test trips were created on the live site and deleted afterwards.

**Since fixed (28 Nov 2026):** all the problems below. The 7 broken links were replaced in the staff console, and 5 more broken Sarawak Tourism source links were fixed in `catalogue.ts` (e07a77a). Maps now searches "Kuching" for "Kuching city centre" (16396b0), and long-distance coaches no longer show a Maps button (cc4ffe5).

## Provider links (26 links on published, non-demo records; 23 unique URLs)

**16 load.** **7 are broken (404)**, all on sarawaktourism.com, which has moved to a new `/web/…` address structure:

| Record | Broken link | Fix |
| --- | --- | --- |
| Wind Cave Nature Reserve | `sarawaktourism.com/attraction/wind-cave-nature-reserve` | New page found: `www.sarawaktourism.com/web/places-to-visit/town-view/kuching/major-attractions/wind-cave-nature-reserve` |
| Annah Rais Longhouse | `sarawaktourism.com/blog/visit-annah-rais-longhouse` | No current Sarawak Tourism page found |
| Matang Wildlife Centre | `sarawaktourism.com/attraction/matang-wildlife-centre` | No current page found; Sarawak Forestry has one (`sfc.sarawak.gov.my/web/subpage/webpage_view/60`, loads) |
| Mount Santubong | `sarawaktourism.com/attraction/santubong-national-park` (official link only) | No current page found; its source link (Gunung Bagging) loads |
| Old Courthouse and Ranee Museum | `sarawaktourism.com/attraction/ranee-museum` | No current page found |
| Satok Weekend Market | `sarawaktourism.com/attraction/satok-weekend-market/` | No current page found |
| Siniawan Night Market | `sarawaktourism.com/attraction/siniawan-night-market` | No current page found |

All 7 were added on 26 Nov from search results that still pointed at the old addresses. These are staff-console records (not in `catalogue.ts`), so they're fixed in the console.

## Google Maps directions (opened in a browser and read)

| Link | Maps found | Result |
| --- | --- | --- |
| Kuching Sentral → Semenggoh (bus) | Kuching Sentral bus terminal → Semenggoh Wildlife Centre | ✅ Bus 103, 48 min (matches the listing) |
| Kuching city centre → Kampung Bako jetty (bus) | **King Centre** (a building) → Bako jetty | ⚠ Route found (Q10/Q09), but from the wrong start |
| Kuching Sentral → Miri Sentral (coach) | both terminals correctly | ❌ "Outside our current coverage area": Google has no long-distance coach data here |
| Kuching International Airport → Kuching city centre (ride-hailing) | KIA → **King Centre** | ⚠ Drive found, wrong end |
| Kuching city centre → Sarawak Cultural Village (ride-hailing) | same "city centre" problem | ⚠ |
| Miri Airport → Miri (ride-hailing) | correct | ✅ 18 min drive |
| Miri → Niah National Park (taxi, demo record) | correct | ✅ 1 h 32 min drive |
| Trip stops: Borneo Cultures Museum → Kuching Waterfront | correct | ✅ Bus 103, 10 min |
| Trip stops: Fort Margherita → Tua Pek Kong Temple | correct | ✅ (mostly walking; the fort is across the river) |
| Boat and both flights | — | ✅ No Maps button, as intended |

Tested fix for "city centre": searching **"Kuching, Sarawak, Malaysia"** lands at the Waterfront, and the Bako bus result starts at the "Waterfront 1" stop. ("Kuching Old Town" lands in Batu Kawa, so not that.)

## Screenshots in this folder

1. `1-trip-grab-note-and-stop-directions.jpg`: Grab stop with "doesn't book a ride", and "Directions to Kuching Waterfront in Google Maps" between stops
2. `2-trip-reserved-by-phone.jpg`: "Reserved by phone" badge on Lepau Restaurant; a stay offering "Check availability and book" / "Mark as booked"
3. `3-trip-did-you-book-it-prompt.jpg`: the return prompt
4. `4-trip-mark-as-booked-form.jpg`: provider, check-out, booking reference and the privacy note
5. `5-trip-booked-badge.jpg`: "Booked with ebooking.sarawak.gov.my · 20 Dec 2026 – 21 Dec 2026"
6. `6-transport-maps-directions.jpg`: "Directions in Google Maps" on a transport leg
7. `7-google-maps-route-103.jpg`: where that button leads (bus 103 to Semenggoh)
8. `8-booking-com-dates-filled.jpg`: a Booking.com hotel page opened from a dated STIS link, with the trip dates filled in

Screenshots 1–6 were retaken signed out on 28 Nov 2026, on a guest test trip that was deleted afterwards, so they show the tourist view. Screenshots 7 and 8 are Google's and Booking.com's own pages.

## Still to verify, and what was checked by hand

- **The "Did you book it?" prompt in a real browser:** the prompt in screenshot 3 was triggered by hand, because the in-app browser doesn't fire the tab-return event. Checked by hand in a real browser on 28 Nov 2026: it appeared.
- **Booking.com date filling:** checked on 28 Nov 2026 with links built by `providerLink` for a stay from 20 to 21 Dec 2026. Both a hotel page (`/hotel/my/the-waterfront.html`) and a city page (`/city/my/kuching.html`) opened with "Sun, Dec 20 — Mon, Dec 21" filled in (screenshot 8). No published stay links to Booking.com yet, so this was checked outside a trip.
