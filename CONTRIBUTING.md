# Contributing

This is one person's working set of Claude Code skills, published because parts of it are useful
to other people. It is maintained in spare time. Fixes are welcome; here is what helps.

## What is welcome

- **A bug in a skill or one of its scripts.** Say what you ran, what you expected and what
  happened. A failing input is worth more than a description.
- **A wrong fact.** Several skills carry reference material (Pine v6, blockchain, browser
  support). If one is out of date or wrong, link the source that says so.
- **A missing or wrong credit.** If something here stands on your work and does not say so, open
  a credit issue and it gets fixed first.
- **A false positive or a miss in a checker** (`codecheck.js`, `scan.sh`, `sweep.js`). Include the
  smallest input that shows it.

## What is unlikely to be merged

- **New skills.** This is a personal collection, not a registry. Publish yours in your own repo;
  `skill-publishing` is here to help with that.
- **Rewrites for style.** The skills are written the way they are because of specific failures.
  If a rule looks odd, the reason is usually in the skill's own notes.
- **New dependencies.** The scripts run on Node or PowerShell built-ins on purpose.

## Before you open a pull request

1. Read the skill you are changing, all of it, including its references.
2. Run the self-test if the skill ships one:

   ```bash
   node skills/adversarial-code-review/scripts/codecheck.self-test.js
   node skills/reverse-engineer/scripts/selftest.js
   node skills/skill-publishing/scripts/selftest.js
   ```

3. Check the change against the three rules every file here keeps:
   - **Nothing runs at load time.** Never write the dynamic-context syntax (an exclamation mark
     directly in front of a backticked command) in any Markdown file, not even quoted as an
     example. Describe it in words. This repo shipped that bug once; the README says how.
   - **Nothing installs, fetches or phones home.** A script that needs the network says so in its
     first lines and in the skill.
   - **No personal identifiers.** No names, home paths, machine names, project names or keys.
     `node skills/skill-publishing/scripts/sweep.js <folder>` checks the generic ones.
4. Keep the pull request to one change, and say how you tested it.

## Licence

By contributing you agree that your contribution is licensed under the repository's
[MIT licence](LICENSE). If your change brings in someone else's work, name them, link the source
and check that its licence allows it; add the notice to
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Security problems

Do not open a public issue for a security problem. See [SECURITY.md](SECURITY.md).
