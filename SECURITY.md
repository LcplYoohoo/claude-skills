# Security

A skill is a prompt plus files plus, often, executable code, loaded into an agent that runs with
your privileges. A defect in one is a security problem in a way a typo in a README is not, so
reports are taken seriously.

## What counts

- Anything in a skill that runs a command, reads a credential, writes outside its own folder or
  makes a network call that the skill does not plainly describe.
- Anything that executes when a skill is **loaded** rather than when you ask it to act.
- Instructions that could be turned against the person using the skill (prompt injection that
  survives into a skill's own text, a script that trusts untrusted input).
- A checker (`scan.sh`, `codecheck.js`, `sweep.js`, `verify-live.js`) that reports clean on input
  it should have flagged.

## How to report

Use GitHub's private reporting: the **Security** tab of this repository, then
**Report a vulnerability**. That keeps the details private until there is a fix.

If you cannot use that, open an issue that says only "security report, please enable a private
channel" and nothing about the problem itself.

Please include the skill and file, the smallest steps that show it, and what an attacker gains.

## What to expect

This repository is maintained by one person in spare time. There is no guaranteed response time
and no bounty. A confirmed report gets a fix, a dated note in the README saying what was wrong
and who is affected, and credit to the reporter if they want it.

## Supported versions

Only the current `main` branch. There are no maintained older versions; update by copying the
skill folder again.

## Past advisories

- **2026-12-25, `skill-security-audit`.** Earlier versions quoted a published proof-of-concept in
  a way that Claude Code executed on every load, writing the GitHub CLI's token to a file named
  `token` in the working folder. Nothing was transmitted. Fixed the same day; the
  [README](README.md#skill-security-audit) says what to check if you installed it before then.
