# Laptop to-do (updated 2026-12-02)

Do these on the PC, in order. Each one says how long it takes.

## ⭐ DO THIS FIRST: Turn on the Staff Academy, CEO password, delivery photos + Team busy switch (10 min)
The Staff Academy pages, the CEO login, field-app delivery photos, the 25% deposit and the
"Team busy" switch are already live (2026-12-02). They still need the Google backend updated.
It also turns on the **Gear Scanner for staff** (gear-scan.html). Until then only the owner
can sign in there, and it does not keep who scanned an item or the guest name.
It also turns on **saving in the Partner Tracker** (CEO Console → Partners). The calculator there works
already, but nothing is kept until this update.
One update does all of them. Until then, field-app delivery photos show "NOT SAVED"
(staff send them on WhatsApp), and a card-payment link (if switched on) would still ask 30%.
Until you do this, the Academy only saves progress on each person's own phone,
you can't set your CEO password (your old 4-digit admin PIN still signs you in),
and the dispatch Chat "Turn Off" button won't work.

```
cd <your aquaticparadiserentals-web folder>
git checkout main
git pull origin main
clasp push
clasp deploy -i AKfycbzr1KHela518-pgQ3dJyvv77tm9z2JWo_TTovRNys6RwYNBIUfdyJKxGF_ETzNk9m47Ww
```
**Always use `-i` with that exact ID.** Without it you get a new URL and the whole site breaks.
**Push from `main` only.** Don't push from an old branch: it would wipe the Academy backend.

If clasp isn't set up: `npm install -g @google/clasp`, then `clasp login`
(sign in as delroystapleton908@gmail.com). See OPERATIONS.md §6.

Then, on the site:
0. **Set your CEO password first.** Open admin.html → sign in with your old admin PIN →
   Settings → **CEO Password**: at least 10 characters, letters and numbers. Save it in a
   password manager. You'll be signed out; sign in again with the new password.
   From then on the old PIN (including the old public default) no longer opens admin.
1. Admin → 🎓 Staff Academy → tap **CEO** → sign in with your CEO password.
2. **Content:** review and publish lessons. Staff see nothing until you publish.
   Safety lessons (L04–L08, L15, L19, L20) need your qualified reviewer's name.
   Ask them to confirm the wind limits taught (28 / 37 km/h).
3. **Settings:** fill in the trial pay rate, hours and commission, then tick "Terms approved".
4. Test a delivery photo: field app → a job → Delivered + photo proof → take a photo → corner says SAVED.
   Then CEO Console → Bookings → that booking → View Delivery Photo.
6. Partner Tracker: CEO Console → Partners → the yellow notice should be gone. Open **Add partners** and paste
   the partner list, then save one rental and mark it cancelled as a test.
5. Test the busy switch: dispatch → Chat → Turn Off → booking-page chat says "Team busy". Then Make Available.

## 1. Check the chat wording is live (2 min)
- Open https://aquaticparadiserental.vacations on your phone, open the chat.
- Top line should say **Team available · usually replies in minutes** (8 AM–6 PM)
  or **Team offline · back at 8 AM** (after hours). Already pushed 2026-11-11.

## 2. ✅ Covered by the ⭐ step above (kept for reference, don't run these commands)
The busy-switch pages were already merged into main. The ⭐ backend update turns it on.
Old notes: the code was on the branch **`laptop/busy-switch`**.
It adds a **💬 Chat** row in dispatch → Equipment & Services. Tap **Turn Off** =
guests see **Team busy · replies may take a little longer**. Tap **Make Available** = back to normal.

The backend must go first, or the new button will error.

```
cd <your aquaticparadiserentals-web folder>
git fetch origin
git checkout laptop/busy-switch
clasp push
clasp deploy -i AKfycbzr1KHela518-pgQ3dJyvv77tm9z2JWo_TTovRNys6RwYNBIUfdyJKxGF_ETzNk9m47Ww
```
**Always use `-i` with that exact ID.** Without it you get a new URL and the whole site breaks.

Then put the pages live:
```
git checkout main
git merge laptop/busy-switch
git push origin main
```
Test: dispatch → Chat → Turn Off → open the booking-page chat → should say "Team busy". Then Make Available.

If clasp isn't set up on the laptop: `npm install -g @google/clasp`, then `clasp login`
(sign in as delroystapleton908@gmail.com). See OPERATIONS.md §6.

## 3. Decide: one system for the business (think, then tell Claude)
You run two systems that overlap:
- **Main site** — aquaticparadiserental.vacations (GitHub Pages + Google Sheets). Customers book here.
- **Render platform** — aquatic-platform.onrender.com (real database, logins, WiPay, Lite dashboard).

Before building the "Ops Center" prompt, pick which one runs bookings, cash and drivers.
Then ask Claude: **"run the Phase 1 audit on both systems"** (read-only, changes nothing).
Add both systems to the Ops Center prompt, and delete its line "do not make the Site public".

## 4. Costs check (2 min)
dashboard.render.com → Billing. Expect about US$7.25/month (Starter + 1 GB disk).
If AI features are used: check the Anthropic console for API usage.

## Still open from before (see PROGRESS.md → Owner's open action list)
Weather checks button, Team sheet rename, WhatsApp Business setup, Bitwarden,
Instagram/Facebook links, partner hotels in apr-config.js.
