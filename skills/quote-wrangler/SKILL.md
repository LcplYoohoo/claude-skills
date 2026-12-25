---
name: quote-wrangler
description: Get many quotes for one personal or business purchase without the phone calls — a contractor job, a vehicle, insurance, a repair, a service. The agent finds the providers, drafts one identical request to each, keeps a ledger of every reply, drafts the follow-ups and the FAQ answers, and lays the quotes side by side; the user presses send on every message. Use when the user says "get me quotes", "find me N companies that do X", "who should I ask about this job", or describes shopping a big purchase.
---

# quote-wrangler

The pattern: one buyer, many sellers, one identical ask, a ledger that fills itself. In the video this came from (a creator's clip shown on *The Next New Thing*, https://youtu.be/GE5V7yl9kzc), an agent found 82 pool builders in one city, emailed all of them, logged replies, answered FAQs from the owner's answers, followed up after three days, and had 8 quotes inside 24 hours spanning $120k–$240k for one design — after two weeks of in-person visits had produced zero. The arithmetic checked; the "saved $50,000" was the speaker's projection. The useful part is the process: **the agent drafts and tracks; the user sends.**

**What already does this:** an email connector that can create drafts and search threads, and a markdown ledger. This skill adds no tool; it is the procedure and the ledger shape.

## Rules

- **The user sends every message.** Drafts only. No agent-sent email, no texts (in the US, automated texts to businesses and consumers carry TCPA exposure), no calls.
- **No credentials to anyone.** Quote portals that need a login are the user's own hands in their own browser.
- **Identical ask to every provider.** Same spec, same questions, same attachments — otherwise the quotes are not comparable, which is the whole point.
- **Never commit money.** A quote is information. Accepting one, paying a deposit, signing anything: the user, and anything binding gets read by someone qualified first.
- **Provider lists come from public listings** (a maps search, the trade association, the manufacturer's dealer locator, a consumer-rating body), read by hand or in a browser — not scraped behind a login, not bought.
- **Personal data stays minimal.** The request carries the job spec and a contact email, not the home address: the area only, until a site visit is actually scheduled.

## Procedure

### 1. The spec (10 minutes with the user, once)
Write `quotes/<job>-<date>/spec.md`: what, where (area only), when, constraints, the 5–8 questions every provider must answer (price, what's included/excluded, timeline, warranty, licence/insurance, payment schedule, how they handle change orders), attachments (photos, drawings, measurements). This is the FAQ bank: when a provider asks something not in it, ask the user once, add the answer, reuse it.

### 2. The provider list (research, ~1 hour for 30–80 names)
`providers.csv`: name, source listing, rating + review count, years in business, website, email or contact-form URL, phone (recorded, never used), notes. Target 3–5× the number of quotes wanted — the video's funnel was 82 → 8, a 10% quote rate. A smaller, well-chosen list with a specific ask usually beats a blind blast: 30–40 names is a reasonable start.

### 3. The ask (one draft, cloned)
One email in the user's own voice: who they are in one line, the job, the attached spec, the questions, the deadline for a ballpark ("a number or a range by Friday is enough to be in the running"), and a line that says a site visit comes *after* the ballpark — that is what cuts the multi-hour sales visits. Create one draft per provider; the ledger lists them as `drafted`. The user sends in one sitting.

### 4. The ledger (the deliverable)
`ledger.md`, one row per provider:
`provider · sent · replied · ballpark $ · firm quote $ · included · excluded · timeline · warranty · licence/ins · questions they asked · our answer · follow-up sent · status (drafted / sent / replied / quoted / declined / silent / chosen)`.
Every reply thread is read and the row updated the same day. A question not in the FAQ bank → the user once → bank → reply draft.

### 5. Follow-ups (drafts, day 3 and day 7)
One nudge to silence on day 3, one on day 7, both drafts, then `silent`. Never a third.

### 6. The comparison (when ≥3 quotes are in, or at the deadline)
`comparison.md`: the quotes side by side on the spec's questions, normalised to the same scope (what is excluded from the cheap one that is included in the dear one), the spread, the median, and what each outlier would need explained. No recommendation beyond the arithmetic unless the user asks; the choice is theirs. A visit, a deposit, a contract: their hands.

## Output
`quotes/<job>-<date>/` with `spec.md`, `providers.csv`, `ledger.md`, `comparison.md`. Keep one line per finished job (asked, replied, quoted) so the next job starts from a real funnel number.

## What this is not
Not a service to sell. It is a way to shop one purchase well.
