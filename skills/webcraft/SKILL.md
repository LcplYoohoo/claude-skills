---
name: webcraft
description: End-to-end workflow for building or improving a website, web app, or app UI/design — dark-theme CSS token systems, AI-generated imagery (Higgsfield) wired in as real background/icon assets, and the discipline to ship it correctly (compress images, verify visually, commit checkpoints). Use this whenever the user asks to build, redesign, or "make it pop" on a webpage/landing page/app UI, wants AI-generated backgrounds/hero images/icons wired into a real site, mentions Higgsfield/image generation for a web project, or asks for CSS theming, card/hero/banner components, or front-end polish — even if they don't say "skill" or name this skill explicitly.
---

# Webcraft

A workflow for building real, shippable web/app UI — not just writing CSS, but the
full loop: theme system → AI-generated imagery → compression → wiring → visual
verification → git checkpoint. Skipping any step is how you end up with a 9MB hero
image nobody noticed, or CSS that "should work" but was never actually looked at.

## 1. CSS theme system: the asset-slot pattern

Put every color/font/spacing decision in `:root` as a custom property, referenced
everywhere else — never a literal hex/px value buried in a component rule. This is
what lets a whole site get reskinned by editing one block.

For images specifically, use an **asset-slot** convention: a custom property that
defaults to `none` and gets swapped to a real `url(...)` once the asset exists.
This lets you wire the whole component (CSS + HTML + hover states) *before* the
image is generated — nothing breaks, it just renders as a plain surface until the
real asset lands.

```css
:root {
  --hero-image: none;              /* becomes url("../assets/renders/hero.jpg") later */
  --card-img-box-builder: none;
}
.hero { background: var(--hero-image), linear-gradient(...); }
```

Name slots after what they hold (`--card-img-box-builder`, not `--img-1`), and add
a one-line comment with the generation date once a real asset lands — it's the
only record of when/why that file was created.

## 2. Generating imagery with Higgsfield

Sections 2 and 3 were written against the Higgsfield MCP because that is the image
tool this was built with. The workflow (three-field prompts, fan out then judge,
correct rather than re-roll, draft small and upscale the winner) carries to any
image generator; the model names in §3 do not, and they change. Check the tool's
own model list before trusting the table.

Check whether the `higgsfield` MCP tools are connected in *this* session before
anything else — `mcp__higgsfield__balance` tells you credits + plan. If it's not
connected here but is available in a different session (e.g. a terminal Claude Code
window), don't try to force it — write the prompts to a markdown file in the
project root instead, with the exact target filename for each image, and hand off
("run X in the terminal session, save to Y, tell me when it lands"). Trying to
generate through a session that doesn't have the tool wastes turns.

**Prompt structure** — Higgsfield takes three fields, always write all three:
- **Subject**: concrete, specific objects/composition. Not "a moody garage" —
  actual objects, their material, their arrangement, what's in focus vs. shadow.
- **Style**: lighting (name the light source and its color/direction), color grade,
  film/photographic reference, and an explicit exclusion list (no chrome, no neon,
  no studio gloss — whatever would break the site's mood).
- **Aspect**: match the actual placement (21:9 for a full-bleed hero, 1:1 for a
  small icon, 4:3/3:2 for a card background).

**Brand/logo caution**: don't ask the model to render a real company's logo or
wordmark — AI text rendering is unreliable and a garbled fake logo is worse than no
logo (this bit us on this exact project: legible-but-wrong text turned up in a
background render). If the goal is evoking a real brand's look, describe their
*design language* (color pairing, shape, materials) and explicitly exclude
typography. Decorative/background use of *other* companies' names (not the site's
own affiliate/partner) should be text-only, never scraped logo artwork — that's a
real trademark-reproduction risk, distinct from a partner brand's own product photo.

**When the creative direction isn't obvious** (a hero image, a decorative
treatment, anything where "which direction is best" is a real question — not just
"generate one thing"), don't freehand one prompt and hope. Fan out a handful of
distinct directions in parallel, each a complete Subject/Style/Aspect spec, then
have a judge pass score them against the actual hard constraints (brand fit,
contrast/legibility, technical fit) and pick a winner + a genuine runner-up. This
is worth the extra turns whenever the choice is subjective and matters — skip it
for a one-off test image where any reasonable result is fine.

**Fixing a physically-wrong generated image: correct it, don't blind-reroll it**
(bit us on this exact project — a "ported subwoofer box" cutaway had the port tube
visibly punching through the far wall, a mechanical impossibility a knowledgeable
viewer would catch immediately). Re-prompting from scratch just re-rolls the same
odds of getting the physics wrong again. Instead, upload the flawed image itself as
an `image_references` input (`media_upload` → PUT the bytes to the presigned URL →
`media_confirm`) and run an instruction-based edit describing the SPECIFIC physical
error and the correct mechanics in concrete, unambiguous terms — a model tagged for
"visual reasoning, instruction-based editing" (e.g. `seedream_v5_pro`) handles this
better than a pure style-transfer tool like `flux_kontext`, since the fix requires
actually understanding the object's construction, not just restyling it. Explicitly
tell the model what to hold constant (everything else in the frame) alongside what
to fix — this is a corrective edit, not a new scene. Generate 2 candidates (cheap,
a few credits) and pick the one where the fix reads cleanest.

## 3. Choosing the right Higgsfield model per asset type

Higgsfield exposes ~30 different generation models (Nano Banana, Recraft, Seedream,
FLUX, Soul, Topaz, and more) plus dedicated editing/upscaling tools — picking the
wrong one for the job wastes credits on retries far more than picking the
"expensive" one does. Check `mcp__higgsfield__balance` for the actual current
credit count before planning a build session — plans and top-ups can lag what was
purchased; verify, don't assume the number you were quoted is what's connected.

| Asset type | Model to reach for | Why |
|---|---|---|
| **Icons, buttons, flat UI glyphs, logos/wordmarks** | `recraft_v4_1`, `model_type: "vector"` or `"utility_vector"` | Purpose-built for vector-style/SVG-like icon and logo output — cleaner edges, fewer stray artifacts than a photorealistic model asked to "draw a button." Takes an exact `colors` array (hex) and `background_color` — pass the site's actual CSS custom-property values so the asset matches on the first try instead of eyeballing a color match after the fact. |
| **Backgrounds, environment shots, hero scenes** | `soul_location` (purpose-tagged for background/scene/landscape) for atmosphere; `soul_cinematic` / `cinematic_studio_2_5` when the hero needs real cinematic drama; `nano_banana` / `nano_banana_2` for a budget-friendly generic texture/background that doesn't need to carry the page | Match the tool's actual purpose-tag to the job instead of defaulting to one model for everything — a cheap model is fine for a background wash sitting at low opacity behind text; save the cinematic-tier models for the one hero shot that's actually the focal point. |
| **Page outlines, wireframes, diagrams, anything with labeled boxes/legible text** | `nano_banana_pro`, `gpt_image_2`, or `openai_hazel` (explicitly tagged text-rendering/diagrams/typography) — or, better, skip image generation entirely | General photorealistic models routinely render garbled fake text (the same failure mode already flagged above for brand logos) — a "page outline" with illegible labels is worse than useless. Better default: a real page outline is HTML/CSS structure or a hand-typed markdown wireframe, not a generated image — don't spend credits regenerating what the actual markup already produces for free. Reach for text-rendering models only for a genuinely visual diagram (an architecture chart, an infographic) meant to be looked at, not built from. |
| **Card art / product-style renders** | `recraft_v4_1`, `model_type: "utility"` (clean, flat, front-facing, predictable) for product-mockup-style shots; `seedream_v4_5` or `seedream_v5_pro` for higher-fidelity precise renders | "Utility" mode exists specifically to be predictable — fewer wasted attempts than a creative/exploratory model when the goal is a clean, front-facing product shot rather than an artistic interpretation. |
| **Isolating an element onto a transparent background** (compositing card art over CSS, not a full re-generation) | `remove_background` tool directly on an existing render | Cheaper and more reliable than trying to prompt a model into a perfectly clean background from scratch. |
| **Small fix to an existing asset** (recolor one element, swap one detail) | `flux_kontext` (context-aware editing) or a Seedream instruction-based-editing variant | Edits the existing image instead of regenerating the whole thing from a new prompt — cheaper than a full re-roll when only one part is wrong. |
| **Finishing a winning draft at real resolution** | Generate exploration drafts at the model's default/cheapest resolution (usually `1k`); only run the single winning draft through `upscale_image` / `topaz_image` / `bytedance_image_upscale` at higher resolution | This is the single biggest lever on total spend: resolution cost compounds across every draft in a fan-out comparison (see the judge-pass pattern above), but only the winner ever needs to exist at full size. Generating every candidate at 4K pays premium-resolution cost for images that get thrown away. |

**General discipline, same principle as the compression step below:** match
generation resolution to the asset's actual final size before compression, the same
way `-TargetWidth` in the compress script is matched to placement. Requesting `4k`
for something about to be resized to ~1100px and JPEG-compressed under 500KB anyway
spends credits on pixels the pipeline immediately discards.

**Skip Higgsfield entirely when CSS/SVG can do the job.** Flat-color buttons,
simple gradients, basic geometric shapes, borders, and anything expressible as CSS
should stay CSS — free, infinitely editable, and pixel-perfect to the theme tokens.
Reserve generation credits for things CSS genuinely cannot produce: photographic
texture, atmosphere, character/product art, painterly or cinematic treatment. This
applies to *functional* web UI specifically — a real `<button>` needs hover/focus
states, text reflow, and accessibility that a baked image fights against. It does
NOT apply to fully illustrated/game-style interfaces where every element (including
buttons) is decorative sprite art by design and there's no native interactive
element underneath — that's a different medium with different rules, not a
contradiction of this guidance.

**Optional advanced move for a hero section: an ambient looping background video
instead of a static image.** Generate the still first, then run it through
Higgsfield's image-to-video model (Seedance-family) with a prompt describing
*subtle*, ambient motion only — a flag or cape moving in the wind, clouds drifting,
light shifting — and explicitly ask for a loop. This reads as a cinemagraph, not a
flashy autoplay video. Real costs before reaching for this: video generation runs
roughly two orders of magnitude more credits than a still (~90x, per prior
observed rates — verify current cost before committing), and a video background
carries real page-weight/mobile-data/autoplay-policy costs a static JPEG doesn't.
Worth it for the one hero moment that's actually the site's focal point; never the
default.

## 4. Compress before wiring anything in

Raw Higgsfield renders can be 9+MB PNGs. That is never acceptable as a web asset —
resize and re-encode to JPEG before touching CSS. Use
`scripts/compress-image.ps1` (bundled with this skill) rather than rewriting this
each time:

```powershell
powershell -File scripts/compress-image.ps1 -Source "path\to\raw.png" -Dest "path\to\final.jpg" -TargetWidth 1100 -Quality 78
```

Target width depends on placement: ~2400px for a full-bleed hero, ~1100px for a
card background, no more than ~200px for a small icon. Target quality 76-82 for
JPEG — check the resulting file size (should land well under 500KB for anything
that isn't the hero) and re-run at a lower quality if it doesn't.

## 5. Tune opacity/contrast against the REAL rendered image, not the prompt

A prompt written for "faint background texture" can still come back sharp and
punchy — real photos have more local contrast than anyone estimates blind. Look at
the actual file (read it back as an image) before deciding on opacity/wash values.
If a background image is meant to sit behind real UI text, do the contrast math
explicitly: multiply the layer's element opacity by its internal color alpha, and
compare the result to the site's own existing "subtle" chrome (a border or dim-text
alpha value already in the codebase) — that anchors "subtle" to something real
instead of a guess. When in doubt, mask harder than feels necessary; you can always
reveal more on hover.

## 6. Verify visually — don't assume CSS/HTML changes worked

After wiring an image or restyling a component, actually look at the rendered
result:
- If a screenshot/browser tool is available and working, use it.
- If it's flaky (this happens — browser automation tools can hang), fall back to
  reading computed styles via a JS eval (`getComputedStyle(el).backgroundImage`
  etc.) to at least confirm the wiring is structurally correct, and say plainly
  that you haven't seen the actual pixels yet.
- If the user can screenshot on their end (Windows: Win+Shift+S saves to
  Downloads), read that file back directly — it's a real screenshot, not a
  "Save Page As" HTML capture, which won't include CSS background-images.

Never report a visual change as "done" based on the CSS looking correct alone —
CSS shorthand properties are easy to get subtly wrong (a stray CSS-wide keyword
like `initial` inside a multi-layer property silently invalidates the whole
declaration, for example), and the only way to catch that is to look.

**Three things learned wiring a generated background into a single-file local
dashboard (2026-09-03):**
- **Aim the vignette at the text, not at the image.** The first vignette faded to
  .96 at the right edge — exactly where the render's one light source (an orange
  bar) sat — and the page read as flat black even though every computed-style
  check said `bgImageWired: true`. Before writing a vignette, find the render's
  light source, then darken only the bands where bare text actually lives (the
  header strip, the footer). Structural verification cannot catch this; only
  looking can.
- **The Browser pane's first JS read after `navigate` can run before layout** —
  `innerWidth` came back `0`, every `max-width` media query matched, and the
  opacity reported the MOBILE value while the screenshot showed a two-column
  desktop layout. Twice in one session. Take the settled read: a second
  `javascript_tool` call with no navigate in front of it, and log `innerWidth` +
  `matchMedia(...)` alongside the value so a transient is recognisable as one.
- **A single-file page opened from more than one origin** (the desktop `file://`
  shortcut AND a localhost server that only serves the HTML) wants the image
  inlined as a data URI at build time, not a relative `url()` — a 24 KB JPEG
  costs 33 KB of base64 and works everywhere. Keep the `--bg-image: none` slot in
  the CSS, let the build step fill it, and log a one-line notice (not a crash)
  when the asset file is missing.

## 7. Reusable, data-driven components

When something needs to appear in multiple places on a page and should update
everywhere when the underlying data changes (an affiliate banner, a pricing tag, a
status badge), build one small renderer that reads a JSON config and populates
every matching slot — not copy-pasted markup per instance. Mark slots with a data
attribute (`data-affiliate-banner-slot`) and let the script find and fill all of
them. This means a future data change (a new active affiliate link, a new price)
requires zero HTML edits.

## 8. Git checkpoint discipline

Commit meaningful chunks of work as they land, not everything as one giant diff at
the end. Before committing:
- Check `git status` and think about what's actually *used* — a raw 9MB source PNG
  that got compressed into a JPG doesn't need to go into git history; it just
  bloats the repo forever. Stage the compressed asset that's actually referenced,
  leave the raw source untracked (or note that it's local-only).
- Write a commit message describing what shipped, not a diff summary.
- Never push without asking first — a local commit is a safe checkpoint, a push
  is a shared action.

## 9. Responsive discipline

Any decorative layer that only makes sense with extra screen real estate (a
background pattern in page margins, for instance) should have an explicit
`min-width` media query cutoff rather than trying to make it work at every size —
fighting for space with real content on a narrow viewport is worse than just not
showing the decoration there. Check any existing breakpoint the codebase already
uses (look for `@media` rules in the stylesheet) and stay consistent with it rather
than inventing a new one.

## 10. Scroll-driven frame-sequence animations (the Apple/Porsche effect)

The high-end "scroll and the product rotates/reveals" effect on sites like Apple's
product pages is a generated video (from Higgsfield) sliced into a still-image
sequence and scrubbed by scroll position — not an autoplaying video embed. This is
a known, generic web technique (not proprietary to any one tool or paid skill),
built from three real pieces:

1. **Generate the source video with real reference images, not a blind prompt.**
   Screenshot or grab actual reference photos of the specific subject (a real
   product, a real car, a real box design) and pass them as media references to
   the generation call alongside the motion prompt (e.g., "pan slowly from the
   back of the subject to the front while showing the surroundings"). This
   anchors the output to the *actual* thing instead of a generic AI
   interpretation — much fewer wasted regenerations than describing from
   scratch. Letting Higgsfield/the model auto-pick the video model (rather than
   manually choosing) is a reasonable default when you don't want to think about
   model choice — it optimizes for output quality, though that's a different
   goal than the deliberate cost-conscious picks in §3 above, so treat auto-select
   as a "don't want to decide" convenience, not the cost-effective default.
2. **Extract frames from the generated video.** `ffmpeg -i source.mp4 -vf
   "fps=<N>" frame_%04d.jpg` — pick a frame count as a real trade-off: more
   frames = smoother scrub feel but more images to preload and more total file
   weight; most real-world versions of this effect use somewhere in the
   30-60-frame range for a few seconds of source motion, not every frame of the
   source video. Compress each extracted frame the same way as any other web
   asset (§4 above) before wiring anything in.
3. **Scrub the sequence by scroll position, on canvas, not by swapping `<img>`
   src.** Preload the full frame sequence, map scroll progress within the
   section (0 to 1) to a frame index, and draw the current frame to a
   `<canvas>` on scroll (a plain scroll listener + `requestAnimationFrame`, or a
   library like GSAP ScrollTrigger if the project already depends on GSAP).
   Canvas avoids the flicker/repaint jank that swapping an `<img>` element's
   `src` produces at scroll speed. Pin the section (`position: sticky` or
   equivalent) for the duration of the scrub so the "video" plays while the
   page otherwise holds still, exactly like the reference sites do it.

**This is a genuinely new capability for this skill, not yet built and verified
end-to-end in a real project** — treat the first real attempt as a test case: build
one section, verify the scrub actually feels smooth at real scroll speeds (not just
that the code looks right — see §6's "verify visually" rule, it applies doubly here
since jank is a *feel*, not something you can eyeball from a screenshot), before
committing to it as the site's whole hero treatment.

**Do not download and upload a stranger's zipped Claude Skill to get this
effect**, even a "free" one linked from a tutorial video — an unvetted third-party
skill can carry a prompt injection or a malicious bundled script, exactly the risk
model the `skill-security-audit` skill in this repo exists to catch. Build the equivalent capability
directly (as above) instead of installing one sight-unseen.

**Anything that moves needs a reduced-motion path.** A scroll-scrubbed sequence is
motion the visitor did not ask for. Give it a static fallback under
`prefers-reduced-motion: reduce` (one representative frame, not the last one), and
run the `ship-check` skill in this repo before it ships: §4 there has the CSS and
the reason.
