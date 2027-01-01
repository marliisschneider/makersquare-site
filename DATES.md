# Where class dates live (update checklist)

Use this every time a class is added, a date moves, or a date passes (check at the start of each month).
Rule from Shaan, 2026-12-31: every date change should be easy to find in one place.

## Upcoming classes (keep this table current)

| Class | Dates | Price | Enrollment / scholarship deadline |
|---|---|---|---|
| 2-week program, Cohort 3 | Jan 11-22, 2027 | $3,999 | Enroll by Jan 4; scholarships by Jan 2, 11:59 PM CST |
| Weekend course: Ship Your First AI App (Austin) | Feb 26-28, 2027 (Fri-Sun) | $1,500 | Scholarships by Feb 19, 11:59 PM CST |
| Medtech workshop (Bay Area, private page) | Feb 11-12, 2027 | $1,500 | n/a |

## Step 1. The 2-week program: `cohorts.json`, then the script

Edit `cohorts.json`, then run `node scripts/cohorts.mjs`. That fills every `<!--COHORT:...-->` spot
(JSON-LD, homepage banner, "next cohort Jan 11" lines) on about 30 pages. Never hand-edit those spots.

## Step 2. Hand-written dates on the site: run the finder

    python3 scripts/find-dates.py --summary     # which files have hand-written dates
    python3 scripts/find-dates.py "Jan 11"      # every line with that date, any spelling

Change the lines it lists, then run it again until the old date is gone. The pages that usually need it:

- **scholarship.html**: top deadline line under the 3 cards, Service step 01, both FAQs, the bottom box, final call to action. Class names are written out ("January 11 cohort", "February 26-28 weekend course").
- **faq.html**: scholarship answer (visible and JSON-LD at the top), tuition answer.
- **workshops.html, workshop-register.html**: weekend course dates; the Stripe links switch by date in the register page's JavaScript. Dated promos carry `data-ends="<ISO date>"` so `js/ms-workshops.js` hides them once past.
- **index.html, enroll.html, immersive.html, pricing.html**: text around the stamped spots.
- **llms.txt, then `node scripts/build-llms-full.mjs`** for llms-full.txt. The site chatbot only knows dates that are in llms.txt.
- **demo-day.html, demo-night.html, events.html**: Demo Day = the cohort's last day.
- **CLAUDE.md**: the "Schedule" and "Current dates" lines.

## Step 3. Off the site (the finder can't see these)

- **Scholarship Google Form** (layoff + low-income, owned by shaan@, form id `1DFcOmP1hES5_WhvEzdIf-VKqhitIyKXSrERLTCtkjVk`): the deadlines in its description, and the multiple-choice question **"Which class are you interested in?"**. Add each new class, remove past ones.
- **MakerSquare-Ops repo**:
  - `supabase/functions/slack-bot/index.ts`: Stripe link labels and the weekend welcome email (dates and times).
  - `supabase/functions/medtech-assess/index.ts` and `medtech-site/`: medtech workshop dates.
  - `scripts/workshop-welcome-content.js`: cohort dates in welcome emails.
  - `work-tracker/README.md`: the deadline reminder.
- **Stripe payment links** (one per dated class) and **Zoho** (Service Scholarship form, Cohort field in the CRM).
- **Event listings** (Meetup, Luma, Eventbrite) for Demo Day and workshops: `brain/Marketing/Events/` in MakerSquare-Ops.

## After updating

Run `python3 scripts/conventions-check.py`, push, then update the table at the top of this file.
