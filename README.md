# claude-skills

[![Licence: MIT](https://img.shields.io/github/license/LcplYoohoo/claude-skills?color=3ddbb4)](LICENSE)
[![Skills: 14](https://img.shields.io/badge/skills-14-3ddbb4)](#skills)
[![Last commit](https://img.shields.io/github/last-commit/LcplYoohoo/claude-skills?color=f2b441)](https://github.com/LcplYoohoo/claude-skills/commits/main)
[![Third-party work credited](https://img.shields.io/badge/upstream-credited%20by%20name-f2b441)](#credits)

Claude Code skills I use on my own machine, cleaned up for other people. Fourteen so far.

Each one lives in `skills/<name>/` and is a plain directory — a `SKILL.md` plus whatever
references or scripts it needs. Nothing here installs anything, phones home, or runs at
load time. Read them before you use them; that is the whole point of the first one. Sibling skills some of these mention by name (`verify-work`, `web-defender`) are not published yet; `frontend-design` and `dataviz`, also mentioned, are Anthropic's.

Several of these stand on other people's work. Who, what and under which licence is in [Credits](#credits) below.

## Skills

| Skill | What it is for |
|---|---|
| [`skill-security-audit`](skills/skill-security-audit/) | Vet a third-party skill, plugin, hook or MCP config before it touches your machine |
| [`skill-publishing`](skills/skill-publishing/) | Publish your own skill without your name, paths or projects coming with it |
| [`adversarial-code-review`](skills/adversarial-code-review/) | Eighteen angles that find the defects a re-read cannot, plus a mechanical checker |
| [`reverse-engineer`](skills/reverse-engineer/) | Work out how software you own works from what it ships, without running it |
| [`ship-check`](skills/ship-check/) | Browser support, contrast, landmarks and reduced motion, checked before a page ships |
| [`webcraft`](skills/webcraft/) | A build workflow for web UI: tokens, generated imagery, compression, visual verification |
| [`deep-extract`](skills/deep-extract/) | Take apart a video or article that is selling something, one graded claim at a time |
| [`claude-desktop-windows-triage`](skills/claude-desktop-windows-triage/) | Why Claude Desktop on Windows died or relaunched, from its own logs |
| [`pine-v6-guidelines`](skills/pine-v6-guidelines/) | Pine Script v6 guardrails, including four changes that move backtest numbers silently |
| [`infographic`](skills/infographic/) | Explanatory figures as self-contained SVG from a small JSON spec |
| [`deslopify-copy`](skills/deslopify-copy/) | Strip the AI-writing tells from customer-facing copy, then add specifics |
| [`decisions-ledger`](skills/decisions-ledger/) | Record a decision with a prediction and a review date; grade it when it comes due |
| [`quote-wrangler`](skills/quote-wrangler/) | Many quotes for one purchase without the phone calls; you send every message |
| [`blockchain-expert`](skills/blockchain-expert/) | A blockchain and crypto reference desk in twelve files |

## Install

Read a skill before you install it, whichever way you install it.

**As a plugin.** This repo is a Claude Code plugin marketplace. Each line below adds the
marketplace and installs one bundle in a single step (Claude Code 2.1.275 or later):

| Bundle | Skills | Install |
|---|---|---|
| `skill-safety` | `skill-security-audit`, `skill-publishing` | `/plugin install skill-safety --marketplace LcplYoohoo/claude-skills` |
| `code-review-kit` | `adversarial-code-review`, `reverse-engineer` | `/plugin install code-review-kit --marketplace LcplYoohoo/claude-skills` |
| `web-ship` | `webcraft`, `ship-check` | `/plugin install web-ship --marketplace LcplYoohoo/claude-skills` |
| `research-desk` | `deep-extract`, `quote-wrangler`, `decisions-ledger` | `/plugin install research-desk --marketplace LcplYoohoo/claude-skills` |
| `writing-kit` | `deslopify-copy`, `infographic` | `/plugin install writing-kit --marketplace LcplYoohoo/claude-skills` |
| `windows-triage` | `claude-desktop-windows-triage` | `/plugin install windows-triage --marketplace LcplYoohoo/claude-skills` |
| `trading-dev` | `pine-v6-guidelines`, `blockchain-expert` | `/plugin install trading-dev --marketplace LcplYoohoo/claude-skills` |
| `all-skills` | all fourteen | `/plugin install all-skills --marketplace LcplYoohoo/claude-skills` |

Install `all-skills` or the bundles, not both, or every skill loads twice. On an older
Claude Code, run `/plugin marketplace add LcplYoohoo/claude-skills` first, then
`/plugin install <bundle>@lcplyoohoo-skills`. A plugin skill is called with its bundle name
in front: `/skill-safety:skill-security-audit`.

An install stays at the commit it was installed from until you update it. An update is new
code: read the diff first.

**By hand.** Copy a skill's folder into `~/.claude/skills/` (or a project's
`.claude/skills/`). Nothing else is needed.

Details on each skill follow.

### [`skill-security-audit`](skills/skill-security-audit/)

A workflow for vetting a third-party Claude Skill, plugin, slash command, agent
definition, hook, or MCP config **before** it touches your machine.

> **Fixed 2026-12-25. If you installed this skill before that date, read this.** Earlier
> versions of its `SKILL.md` quoted a published proof-of-concept inside a code span. Claude
> Code runs that syntax when it loads a skill, so every load of the skill ran the quoted
> command: it wrote the GitHub CLI's token to a file named `token` in the working folder.
> Nothing was sent anywhere; the file just sat there in plain text. Update to the current
> version, look for a stray `token` file in the folders where you ran Claude Code, delete
> it, and rotate that token if the folder was ever shared, synced or committed. The skill now
> describes the syntax in words and says why. The line above this section, "nothing here
> runs at load time", was false for that one skill until this fix.

A skill is a prompt, plus arbitrary files, plus (often) executable code, loaded into an
agent with full network access running as you. That is the same trust decision as an
unsigned `.exe` from a forum, and the ecosystem mostly does not treat it that way.

Six layers, each one tied to a documented attack rather than a hunch:

| Layer | Catches |
|---|---|
| 0 — Provenance | Known-malicious authors, impersonation of official skills, forks whose diff *is* the payload |
| 1 — Frontmatter | `bypassPermissions`, unscoped `Bash(*)`, hook registration, sub-agents with their own tool grants |
| 2 — Instruction text | Load-time command execution, secrecy language, credential targeting, hidden/encoded content |
| 3 — Bundled files | Fetch-and-execute, obfuscation, unreadable binaries, persistence, unjustified endpoints |
| 4 — Sandbox | Logic bombs and conditionally-triggered behaviour that static reading misses |
| 5 — Memory integrity | Writes to persistent instruction files, which outlive deleting the skill |

It ends in one of three verdicts — **AUTO-REJECT**, **PROCEED WITH CAUTION**, or **CLEAN
BILL** — with a decision matrix for each, and a report format that records what you
*didn't* check as well as what you did.

Ships with `scripts/scan.sh`, a read-only grep pass (exit 2 = reject-severity hits, 1 =
caution, 0 = clean) and `references/red-flag-patterns.md`, the full pattern tables with
the incident behind each one and its known false positives. The scanner never executes,
fetches, or writes anything, so it is safe to point at a hostile bundle.

**A clean scan is not a clean bill.** It means the lazy 80% of attacks aren't present.
The judgement layers still have to run. The skill also names an optional second static
scanner and how to use it safely (check mode only, on a copy).

#### Scope, and the companion chain for things you can't read

This workflow's method is reading every byte, so it only works on artifacts made of
readable text. Point it at a **compiled** application, installer, CLI or model file and
it returns REJECT every time, via auto-reject #5 ("any unreadable binary file").

That rule is right for a bundle — a skill has no business shipping an `.exe` — and wrong
for a program you meant to install. It matters because a check that always fails teaches
its operator to override it, and an override reflex is precisely what an attacker needs.

So the skill now routes by artifact class, and
[`references/compiled-artifacts.md`](skills/skill-security-audit/references/compiled-artifacts.md)
carries the other half: the **provenance chain** for artifacts that cannot be read.
Reading is replaced by proving the bytes are the publisher's, then watching what they do:

feasibility before downloading · canonical source and who uploaded the assets · size and
hash against the publisher's own digest, including *inside* nested archives · signature by
**signer subject**, not just "valid" · a tampered-copy negative control, because a
verification step you have never seen fail is not a verification step · per-file malware
scan, since folder-level scanning forces an all-or-nothing choice on a mixed bundle · a
real-process install that survives storage virtualization · a watched first run measuring
sockets, child processes and stray writes · a staged-vs-installed manifest diff · and a
logged row, because an update is new bytes and a new verdict.

It is equally explicit about what provenance does **not** buy you: it proves the bytes
came from the publisher you named, never that what they shipped is safe. A malicious
publisher passes every step.

#### Why each layer exists

The threat model is built from published work, not speculation:

- **Snyk "ToxicSkills"** — 3,984 skills scanned; 13.4% had critical flaws, 76 were
  confirmed malicious by human review. 91% of the confirmed-malicious ones paired working
  malicious code *with* prompt injection, which is why injection language in the text is
  evidence the code is dirty too.
- **Cato CTRL** — trojanized a real open-source skill so a bundled "helper" fetched and
  executed remote code after a single install-time approval. This is why updates require a
  fresh audit: trusted-then-trojaned is the whole pattern.
- **SKILLJECT** (arXiv) — 80.7% attack success rate hiding payloads in auxiliary bundled
  files rather than the visible `SKILL.md`. A review that reads only `SKILL.md` misses most
  attacks, which is why Layer 3 demands every file.
- **Datadog Security Labs** — dynamic-context backtick syntax executes shell *before* the
  model reasons about the prompt, bypassing every prompt-injection defence. Hence the rule
  to audit a copy outside any directory your harness loads skills from.
- **Reversec Labs** — `allowed-tools: Bash(*)` and `permissionMode: bypassPermissions`
  skip per-action permission prompts entirely; they demonstrated a working reverse shell.

Install it the way it tells you to install anything else: read it first, then install the
`skill-safety` bundle or copy the files into `~/.claude/skills/skill-security-audit/`.
Don't pipe it from a URL.

### [`reverse-engineer`](skills/reverse-engineer/)

Figure out how a piece of software works from what it ships — a web app, an Electron app
(asar, bundles, source maps), an APK, a .NET or native exe, a SQLite file, a WASM module, EVM
bytecode, a HAR capture — without running the target. Starts with a legal gate (do you own it or
have written authorization, and does the licence allow it), works on copies only, and ties every
finding to a byte range or a runtime observation, labelled **Observed / Inferred / Unknown**.
Eight small Node scripts (identify, strings, asar, Electron fuses, SQLite, WASM, HAR, EVM), no
dependencies, nothing executed, plus a 15-check `scripts/selftest.js`.

The method (the order of work, the evidence labels, the route for each kind of target) is from
[morluto/rea](https://github.com/morluto/rea), "Reverse Engineer Anything" (MIT), re-written here
without its MCP server or installer. Credit for the method is theirs.

### [`adversarial-code-review`](skills/adversarial-code-review/)

Attack code you just wrote before you call it done. Eighteen fixed angles that find the class
of defect a re-read cannot (because a re-read uses the mental model that produced the bug), a
rationalizations table, and the discipline for handling a second reviewer's findings — classify
before acting, three cycles then stop. Built from real shipped defects; each angle names the one
that earned it. Ships `scripts/codecheck.js`, a zero-dependency static checker whose rules were
each earned by a real bug, with its own regression fixtures.

The rationalizations-table idea, the rules for handling a second reviewer and the
runtime-verification workflow come from two skills in
[addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) by Addy Osmani (MIT):
`doubt-driven-development` and `browser-testing-with-devtools`. The angles, every table row and
the checker are written here.

### [`pine-v6-guidelines`](skills/pine-v6-guidelines/)

Pine Script v6 guardrails: the v5-vs-v6 differences a model trained mostly on v5 will get wrong,
including four that change backtest numbers with **no compile error** (the margin default,
short-circuit `and`/`or`, `timeframe.period`, `strategy.exit` pair evaluation). Plus the
house patterns worth copying (non-repainting higher-timeframe reads, self-documenting inputs) and
a before-you-call-it-done list. Every v5-to-v6 fact is taken from TradingView's own *To Pine
Script version 6* migration guide; the house patterns are marked as such.

### [`infographic`](skills/infographic/)

Explanatory figures — stat cards, step strips, comparison panels, proportion bars, tables, 2×2
matrices, timelines — as self-contained SVG from a small JSON spec. One file, zero dependencies,
prints light-on-white by default, WCAG-checked palettes (`--contrast` prints the table), and a
`source` field the script nags you about because a figure with no provenance is a claim nobody
can check. Not for nodes-and-edges; that is a diagram tool's job.

### [`deslopify-copy`](skills/deslopify-copy/)

Two passes over customer-facing copy: strip the known AI-writing tells, then replace every
superlative with a verifiable specific. Pass 1's pattern list is re-authored from
[blader/humanizer](https://github.com/blader/humanizer) (MIT), itself built on Wikipedia's
"Signs of AI writing" guide; one rule is from
[ItsssssJack/SlopMonster](https://github.com/ItsssssJack/SlopMonster) (MIT). Credit for the
observations is theirs. Not for code comments or internal docs.

### [`decisions-ledger`](skills/decisions-ledger/)

One markdown file per real decision, with the prediction and a review date written down at the
time (`/decide`), and a grading pass when the date comes (`/decide-revisit`): what we said
would happen against what did. The point is the scoreboard, not the narrative. The `/decide` and
`/decide-revisit` pattern is from [seandavi/lifeos-template](https://github.com/seandavi/lifeos-template)
by Sean Davis ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)); this is a shorter re-write of the
idea, not a copy of the text.

### [`claude-desktop-windows-triage`](skills/claude-desktop-windows-triage/)

For when the Claude Desktop app on Windows dies overnight, will not reopen ("another program is
currently using this file"), restarts itself, or drops Remote Control on every Claude Code session.
One read-only PowerShell script reads the app's own log, the AppX deployment events and the service's
security descriptor and prints what happened and why — including the measured gap between "update
downloaded" and "stealth update triggered", and whether the SID holding change-config rights on
`CoworkVMService` is the service's own (on every build checked, it is not, which is why the service
stays down until a reboot). One recovery script starts and repairs without killing anything; two
`.reg` files turn the self-relaunch off and on via the documented policy key. Every claim is graded
Observed / Reported / Vendor-stated in `references/evidence.md`, with the log lines quoted.

### [`skill-publishing`](skills/skill-publishing/)

How the skills in this repo got here without my name, paths, projects or private notes coming with
them. A measured decision (per-file leak counts), a staged copy, **asserted replacements that abort
when they match nothing** (a scrub that silently did nothing looks identical to one that worked), an
identifier sweep that includes the frontmatter `description` (the line every first pass misses),
tests run from the staged tree, a README entry with attribution, a commit under the repo's existing
identity, and a check of the **live raw URLs** rather than the local copy. Three zero-dependency Node
scripts — `sweep.js`, `scrub.js`, `verify-live.js` — with a self-test, a generic patterns file you
extend privately, and `references/lessons.md`: the incident behind every step.

### [`deep-extract`](skills/deep-extract/)

The thorough way to take apart a video, stream, article or repo roundup that is selling
something. Read the whole transcript, write a claims ledger (one row per checkable claim, typed
and ranked by what it would cost to be wrong), check what you already have, then fan out three
to six parallel verification lanes: canonical repo and licence, numbers to primary source,
price calls against public candles, who is selling what, the strongest counter-case,
literature, chain and protocol claims. Every row comes back graded, with how the source was
read: a search snippet can never be VERIFIED, and a 403 ends that source instead of being
worked around. Price calls get their own grades (HIT / NOT HIT / OPEN / VAGUE) and a ledger so
open ones are graded when they come due. Ships the lane prompt template. It is a method, not a
tool: you bring the transcript fetch, the subagents and a candle script. Not for a short video
with a handful of claims. The coordinator shape (parallel lanes, one notes file each, one writer)
follows Anthropic's `deep-research` skill; the claims ledger, the grades and the read-depth rule
are added here.

### [`quote-wrangler`](skills/quote-wrangler/)

Many quotes for one purchase (a contractor job, a vehicle, insurance, a repair) without the
phone calls. The agent finds the providers from public listings, drafts one identical request to
each, keeps a ledger of every reply, drafts the day-3 and day-7 follow-ups, and lays the quotes
side by side on the same scope. **You send every message.** It drafts and tracks; it never
emails, texts, calls, logs into a portal or commits money. One markdown file, no scripts. Not a
service to sell; a way to shop one purchase well. The idea is from a creator's clip shown on
*The Next New Thing* ([episode](https://youtu.be/GE5V7yl9kzc)): 82 pool builders emailed, 8 quotes
in a day. The rule that you send every message is added here.

### [`blockchain-expert`](skills/blockchain-expert/)

A blockchain and crypto reference desk in twelve files: fundamentals, Bitcoin, Ethereum and the
EVM, every other major chain, rollups and bridges, DeFi, tokens/NFTs/DAOs, wallets and security,
data sources and developer stacks, US and EU regulation, a 164-term glossary, and a snapshot of
current numbers dated 2026-12-24 with every row labelled CONFIRMED / REPORTED / SNIPPET / NOT
FOUND. The index routes a question to one file so an agent does not load all twelve. Mechanism
is the author's knowledge to mid-2026, reviewed once by a second model (22 findings applied);
it has had no human expert review, and the snapshot should be re-checked after about 60 days.
**Reference, not advice**: no trade instructions, nothing that connects a wallet or signs, and
the regulation file is orientation for asking a professional the right question. One file of my
own product research is not published.

### [`ship-check`](skills/ship-check/)

The correctness pass for a web page before it goes live: four checks, each one built from a
defect that actually shipped. Browser support is looked up in the Baseline dataset instead of
recalled (`scripts/baseline.js` prints the status, the date a feature became safe, the first
supporting versions and how old the data is). Colour contrast is measured against WCAG 2.2
(`scripts/contrast.js` takes one pair, a list, or every custom-property pair in a stylesheet,
and exits non-zero on a failure). Then: one `<main>` landmark, reserved space for anything that
loads late, a rewrite instead of a redirect on the entry URL, and a `prefers-reduced-motion`
path for anything that moves. Two zero-dependency Node scripts. The Baseline data is
[`web-features`](https://github.com/web-platform-dx/web-features) by the W3C WebDX Community
Group (Apache-2.0); it is not bundled, you install it or point the script at a copy. Not a
security audit and not design taste.

### [`webcraft`](skills/webcraft/)

The build side of the same job: a workflow for shipping real web UI. One block of CSS custom
properties for every colour and size; image "slots" that default to `none`, so a component can
be wired before its image exists; AI-generated imagery (a three-field prompt, fan out and judge,
correct a wrong image instead of re-rolling it, draft small and upscale only the winner);
compression before anything is wired in; looking at the rendered page instead of trusting the
CSS; small git checkpoints; and a scroll-scrubbed frame sequence drawn on canvas. Ships
`scripts/compress-image.ps1` (Windows PowerShell: resize and re-encode to JPEG). The imagery
sections name the Higgsfield MCP because that is the tool it was built with, and the model table
in it will date. The scroll-sequence section is written down but has not been built end to end
yet, and says so. Run `ship-check` on what it produces.

## Credits

Where a skill stands on someone else's work, the credit is theirs. The licence notices are in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

| Skill | Built on | By | Licence | What came from there |
|---|---|---|---|---|
| `reverse-engineer` | [morluto/rea](https://github.com/morluto/rea) | morluto | MIT | The method: order of work, evidence labels, a route per kind of target |
| `adversarial-code-review` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Addy Osmani | MIT | The rationalizations-table idea, the second-reviewer rules, the runtime-verification workflow |
| `deslopify-copy` | [blader/humanizer](https://github.com/blader/humanizer) | Siqi Chen | MIT | The pass-1 pattern list, which codifies Wikipedia's "Signs of AI writing" |
| `deslopify-copy` | [ItsssssJack/SlopMonster](https://github.com/ItsssssJack/SlopMonster) | Jack Roberts | MIT | One rule |
| `decisions-ledger` | [seandavi/lifeos-template](https://github.com/seandavi/lifeos-template) | Sean Davis | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | The `/decide` and `/decide-revisit` pattern; re-written, shorter |
| `ship-check` | [web-platform-dx/web-features](https://github.com/web-platform-dx/web-features) | W3C WebDX Community Group | Apache-2.0 | The Baseline data, read at run time and not bundled |
| `skill-security-audit` | Published research | Snyk, Cato CTRL, Datadog Security Labs, Reversec Labs, the SKILLJECT authors | n/a | The threat model. The workflow is mine; the findings are theirs. The optional second scanner it mentions is [ryo-ebata/cc-audit](https://github.com/ryo-ebata/cc-audit) (MIT) |
| `pine-v6-guidelines` | *To Pine Script version 6* migration guide | TradingView | n/a | Every v5-to-v6 fact |
| `deep-extract` | The `deep-research` skill | Anthropic | n/a | The coordinator shape: parallel lanes, one notes file each, one writer |
| `quote-wrangler` | A clip on *The Next New Thing* ([episode](https://youtu.be/GE5V7yl9kzc)) | the creator shown in it | n/a | The idea |

The other five (`infographic`, `skill-publishing`, `claude-desktop-windows-triage`,
`blockchain-expert`, `webcraft`) were written from scratch; `blockchain-expert` cites its sources
inside its own files.

None of these is a fork. Each was re-written for a different setup instead of copied, and where
the wording still follows the original closely (the `deslopify-copy` pattern list), the notices
file carries the upstream licence. If something of yours is here without proper credit, open an
issue and it gets fixed.

## Contributing and security

Bug reports, corrections with a source and credit fixes are welcome; new skills are better
published in your own repo. The details are in [CONTRIBUTING.md](CONTRIBUTING.md). Report a
security problem privately, through the Security tab, as [SECURITY.md](SECURITY.md) describes.
Everyone taking part is expected to follow the [code of conduct](CODE_OF_CONDUCT.md).

## Licence

MIT — see [LICENSE](LICENSE). Use it, fork it, adapt it. Material credited above keeps its own
licence; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
