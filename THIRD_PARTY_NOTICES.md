# Third-party notices

The skills in this repository are released under the MIT licence in [LICENSE](LICENSE). Some of
them were written after reading other people's work, and one keeps close to its source. This file
names that work and carries the notices its licences ask for. The table in the README says what
came from where.

## MIT-licensed sources

| Source | Copyright | Used by |
|---|---|---|
| [blader/humanizer](https://github.com/blader/humanizer) | Copyright (c) 2025 Siqi Chen | `deslopify-copy` (the pattern list in `references/patterns.md`, re-authored, examples abbreviated) |
| [ItsssssJack/SlopMonster](https://github.com/ItsssssJack/SlopMonster) | Copyright (c) 2026 Jack Roberts | `deslopify-copy` (one rule) |
| [morluto/rea](https://github.com/morluto/rea) | Copyright (c) 2026 morluto | `reverse-engineer` (the method, re-written; no code, server or installer taken) |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Copyright (c) 2025 Addy Osmani | `adversarial-code-review` (ideas from two skill files, re-written; no table rows or examples copied) |

The MIT licence, which applies to each source above under its own copyright line:

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
> associated documentation files (the "Software"), to deal in the Software without restriction,
> including without limitation the rights to use, copy, modify, merge, publish, distribute,
> sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or
> substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
> NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
> DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
> OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Creative Commons Attribution 4.0

`decisions-ledger` follows the `/decide` and `/decide-revisit` pattern from
[seandavi/lifeos-template](https://github.com/seandavi/lifeos-template), Copyright (c) 2026 Sean
Davis, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes made: the
two skills were re-written as one shorter skill with a different record format; none of the
original text is reproduced. No endorsement by the original author is implied.

## Read at run time, not redistributed

`ship-check` reads the Baseline data in [web-platform-dx/web-features](https://github.com/web-platform-dx/web-features)
(Apache-2.0, W3C WebDX Community Group). The data is not included in this repository; you install
the npm package or point the script at your own copy, under that licence.

## Research and documentation credited, not copied

- `skill-security-audit`: published findings by Snyk, Cato CTRL, Datadog Security Labs, Reversec
  Labs and the authors of the SKILLJECT paper. Summarized and cited in the skill; the findings are
  theirs.
- `pine-v6-guidelines`: TradingView's *To Pine Script version 6* migration guide.
- `deep-extract`: the coordinator pattern of Anthropic's `deep-research` skill.
- `quote-wrangler`: an idea shown in an episode of *The Next New Thing* (https://youtu.be/GE5V7yl9kzc).

If something of yours is used here and the credit is wrong or missing, open an issue.
