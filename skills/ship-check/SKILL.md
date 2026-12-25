---
name: ship-check
description: The correctness pass for anything web before it goes live — is the CSS/JS feature actually safe in browsers (queried from the Baseline dataset, never from memory), does every colour pair meet WCAG contrast (measured, not eyeballed), does the page have a main landmark and a reserved-space layout that will not shift, and does every animation respect prefers-reduced-motion. Use after building or changing a page, a component, a theme or an SVG figure, and always before a push that deploys. Companion to webcraft, which covers how to BUILD and ship; this covers whether what you built is RIGHT. Not a security audit and not design taste (that is frontend-design).
---

# Ship Check

Four things that were each shipped wrong on a real site, each now checkable in under a minute.

**This skill exists because `webcraft` (294 lines) and `frontend-design` (71 lines) both score
ZERO on browser support, WCAG, accessibility, Lighthouse and `prefers-reduced-motion`** —
counted 2026-09-15. Webcraft is the production workflow; frontend-design is taste. Neither
answers *is what I just built correct?*

Every item below points at a defect that actually shipped. **If something cannot be traced to
one, it does not belong in this skill**: a skill that duplicates an existing line is a net loss.

---

## 1. Browser support — look it up, never recall it

```bash
node scripts/baseline.js ":has()"
node scripts/baseline.js --search container
node scripts/baseline.js --stats
```

**The data is not bundled.** The script reads `data.json` from the npm package `web-features`.
It looks in three places, in order: the path in the `WEB_FEATURES_DATA` environment variable;
wherever Node resolves `web-features/data.json` from the current folder or the script's folder
(so `npm install web-features` in either works); and `scripts/web-features/data.json`, a copy
placed by hand. It makes no network call and installs nothing. If the data is missing it says
where it looked and exits 2.

**Never state that a CSS or JS feature is safe from memory.** It is the question a model is
worst at and most confident about: the answer changes monthly, training data has a cutoff, and
being wrong ships a page that breaks for some visitors and generates no error anywhere.

The dataset is [`web-features`](https://github.com/web-platform-dx/web-features) (Apache-2.0),
from the W3C WebDX Community Group: about **1,200 features** (1,191 plus 12 renamed or split ids
in 3.38.0). Data only, no runtime. Pin a version and check its publisher digest like any other
download.

Read the three statuses precisely:

| Status | Means | Use it? |
|---|---|---|
| **high** | Supported in every core browser for 30 months or more | Yes, plainly |
| **low** | Works in all core browsers *today*; old versions people still run do not have it | Only behind a fallback |
| **false** | At least one core browser lacks it | Needs a real fallback and a reason |

Worked example, verified: `:has()` is **high** — all core browsers since **2023-12-19**, widely
available since 2026-06-19. `view-transitions` is **low** — since 2025-10-14, Firefox only from
144. `anchor-positioning` is **false**.

**The tool prints how old its data is**, and shouts past 180 days. A pinned dataset that has
gone stale gives a confidently wrong answer, which is the exact failure it exists to prevent.
Age is read from the newest date inside the data, not from the file's modified time, which only
says when the file was copied. A renamed feature id is followed to its new name instead of being
reported as unsupported.

## 2. Contrast — measure it, do not look at it

```bash
node scripts/contrast.js "#c94112" "#ffffff" body
node scripts/contrast.js --css app/shared.css
node scripts/contrast.js --pairs pairs.json
```

Exits **non-zero** on any failure, so it can gate something.

**The defect this is built from:** the `infographic` skill shipped for a day with its brand
orange used as TEXT at **2.85:1** — below WCAG's floor even for large text — and a "muted" bar
fill at **1.32:1** against its own track, which is invisible. Neither was a bad judgement call.
**Nobody had computed the number.**

| What | Needs | WCAG |
|---|---|---|
| Normal text | **4.5:1** | SC 1.4.3 |
| Large text (24px+, or 18.7px+ bold) | **3:1** | SC 1.4.3 |
| Graphical objects — chart bars, icons, focus rings, meaningful borders | **3:1** | SC 1.4.11 |

**The trap that catches every brand:** an accent colour usually fails as text on white while
being exactly right as a fill. That is not a reason to change the brand. It is a reason to carry
**two values** — `accent` for fills and marks, `accentText` in the same hue but dark enough for
words. `infographic` ended up with `#ff6a3d` / `#c94112` for precisely this.

**Print the failures, never summarise them.** The brand orange as a bar fill is still 2.63:1
against its track and the tool still says so. A check that hides its own remaining failures is
worse than no check.

## 3. The three that shipped on the live site

Found by the first whole-site Lighthouse sweep of a production site, 2026-09-13. All three were
live on the pages that bring in every visitor, and **all three were roughly one-line fixes.**

- **No `<main>` landmark on any page** (`landmark-one-main`). The single audit capping
  accessibility at 97–98 site-wide. A screen-reader user has no way to skip to the content.
  **Check:** every page has exactly one `<main>`.
- **CLS 0.348** (failing; good is **≤0.1**) from one shifting element. **Check:** anything that
  loads late — an image, a font, an injected banner — has its space reserved before it arrives
  (`width`/`height` attributes, `aspect-ratio`, or a fixed min-height).
- **A redirect on the homepage costing 1,240 ms** of a 6,040 ms LCP. `/` redirected to
  `/app/index.html` instead of serving it. **Check:** the entry URL serves content directly —
  a **rewrite**, not a redirect.

**A caveat that belongs with these numbers:** that sweep ran with no network or CPU throttling,
so its performance scores are optimistic against real-world PageSpeed. The three findings are
structural and do not depend on the throttling; a raw score from an unthrottled run does.

## 4. `prefers-reduced-motion` — mandatory beside any animation

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

**The defect:** `webcraft` §10 teaches scroll-driven frame-sequence animation — the
Apple/Porsche effect — and, when this was written, **never mentioned reduced motion.** Someone following that section
ships something that can make a motion-sensitive visitor physically ill, and no test catches it.

Anything that moves without the user asking needs this. Parallax and scroll-driven sequences
need more than the blanket rule: they need a static fallback that still communicates, because
"animation duration 0" on a scroll sequence leaves the last frame, not the right one.

---

## Running it

Fastest useful order — the first two are seconds:

1. `baseline.js` on any feature you were about to call safe.
2. `contrast.js --css` on the stylesheet.
3. Grep the markup for `<main>`; grep the CSS for `prefers-reduced-motion`.
4. Only then a full Lighthouse pass, if the change was structural.

**On Windows, to actually look at a page:** headless Edge with **absolute paths in both
arguments**. A relative `file://` URL silently screenshots Edge's own "File not found" page,
which looks like a successful build.

## What this skill must never become

A general "web best practices" document. Every section above names a specific thing that went
wrong and the check that would have caught it. The moment an item cannot be traced to a real
defect, it is somebody's blog post and it belongs somewhere else.

**Not this skill's job:** security of a live site, design taste (Anthropic's `frontend-design`),
the build-and-ship workflow (**`webcraft`**, in this repo), chart colour and form (Anthropic's
`dataviz`).

## Files

- `scripts/baseline.js`: the Baseline lookup. Zero dependencies; reads `web-features` data you supply.
- `scripts/contrast.js`: WCAG contrast for one pair, a JSON list of pairs, or every custom-property
  pair it can find in a stylesheet. Zero dependencies. Exits non-zero on any failure.

## Credits

The browser-support data is [`web-features`](https://github.com/web-platform-dx/web-features)
by the W3C WebDX Community Group (Apache-2.0). It is read, not redistributed here. The contrast
maths and thresholds are WCAG 2.2 (SC 1.4.3 and 1.4.11).
