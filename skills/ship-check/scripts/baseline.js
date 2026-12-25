#!/usr/bin/env node
/**
 * baseline.js — "can I use this web feature yet?", answered from data instead of memory.
 *
 * WHY THIS EXISTS. Browser-support questions are the ones a model is worst at and most
 * confident about: the answer changes every month, training data has a cutoff, and being
 * wrong produces a site that breaks for some visitors and nobody reports it. This queries
 * the **Baseline** dataset published by the W3C WebDX Community Group: about 1,200
 * features, each with a real status and a real date.
 *
 *   node baseline.js :has()               # one feature
 *   node baseline.js grid subgrid         # several
 *   node baseline.js --search container   # find the id
 *   node baseline.js --stats
 *
 * WHAT THE STATUSES MEAN, because "baseline" alone is ambiguous:
 *   high   Safe everywhere. Supported in every core browser for 30 months or more.
 *   low    Newly available. Works in all core browsers TODAY, but old versions people
 *          still run will not have it. Fine behind a fallback; not fine as the only path.
 *   false  Not Baseline. At least one core browser lacks it. Needs a real fallback, and
 *          a reason.
 *
 * DATA, NOT CODE, AND NOT BUNDLED. The data is `data.json` from the npm package
 * `web-features` (Apache-2.0, https://github.com/web-platform-dx/web-features). This
 * script looks for it in three places, in order:
 *   1. the path in the WEB_FEATURES_DATA environment variable
 *   2. `web-features/data.json` wherever Node resolves it from the current folder or
 *      from this script's folder (so `npm install web-features` in either place works)
 *   3. `web-features/data.json` beside this script (a copy you placed by hand)
 * No network at runtime. Nothing is installed or downloaded by this script.
 *
 * THE DATE IS PART OF THE ANSWER. A pinned dataset goes stale silently, which is the same
 * failure it exists to prevent. Every answer prints how old the data is, and past 180 days
 * it says so loudly rather than pretending to be current. Age is measured from the newest
 * date INSIDE the data, not from the file's modified time: a file's time says when it was
 * copied or installed, not when the data was current.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const STALE_DAYS = 180;

function candidates() {
  const list = [];
  if (process.env.WEB_FEATURES_DATA) list.push(process.env.WEB_FEATURES_DATA);
  let resolved = null;
  try {
    resolved = require.resolve('web-features/data.json', { paths: [process.cwd(), __dirname] });
  } catch (e) {
    resolved = null; // not installed where Node can see it; the hand-placed copy is next
  }
  if (resolved) list.push(resolved);
  list.push(path.join(__dirname, 'web-features', 'data.json'));
  return list;
}

function load() {
  const tried = candidates();
  for (const p of tried) {
    let raw;
    try {
      raw = fs.readFileSync(p, 'utf8');
    } catch (e) {
      continue; // not there; try the next place
    }
    try {
      return { j: JSON.parse(raw), file: p };
    } catch (e) {
      process.stderr.write('Baseline data at ' + p + ' is not valid JSON: ' + e.message + '\n');
      return null;
    }
  }
  process.stderr.write('Baseline data not found. Looked in:\n'
    + tried.map(p => '  ' + p).join('\n') + '\n'
    + 'Get it with `npm install web-features` (data only, Apache-2.0), or set\n'
    + 'WEB_FEATURES_DATA to the path of a data.json from that package.\n');
  return null;
}

/** The package version, if a package.json sits beside the data. Empty when it does not. */
function dataVersion(file) {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(path.dirname(file), 'package.json'), 'utf8')).version;
    return v ? String(v) : '';
  } catch (e) {
    return ''; // a hand-placed data.json has no package.json; the date line still prints
  }
}

/** Newest Baseline date found anywhere in the data, as YYYY-MM-DD. '' if none parse. */
function newestDate(features) {
  const today = new Date().toISOString().slice(0, 10);
  let newest = '';
  for (const k of Object.keys(features)) {
    const st = features[k].status || {};
    for (const d of [st.baseline_low_date, st.baseline_high_date]) {
      const s = String(d || '').replace(/^[^0-9]+/, ''); // some dates carry a leading "≤"
      if (/^\d{4}-\d{2}-\d{2}$/.test(s) && s > newest && s <= today) newest = s;
    }
  }
  return newest;
}

/** Accept ":has()", "has", "CSS :has" — people do not type feature ids. */
function normalize(q) {
  return String(q).toLowerCase().replace(/^css\s+/, '').replace(/[():@]/g, '').trim()
    .replace(/\s+/g, '-');
}

/** An entry that is a real feature, not a pointer left behind by a rename or a split. */
function isFeature(f) {
  return !f.kind || f.kind === 'feature';
}

function find(features, q) {
  const n = normalize(q);
  if (features[n]) return [n];
  const hits = Object.keys(features).filter(k =>
    k === n || k.includes(n) || String(features[k].name || '').toLowerCase().includes(n));
  return hits;
}

function report(id, f, features) {
  // A renamed or split id has no status of its own. Reporting it as "not Baseline" would
  // be a confident wrong answer, so follow the pointer and say that it was followed.
  if (f.kind === 'moved') {
    const t = f.redirect_target;
    const head = id + '  —  renamed to ' + t;
    return features[t] && isFeature(features[t])
      ? head + '\n' + report(t, features[t], features)
      : head + '\n  (the new id is not in this copy of the data)';
  }
  if (f.kind === 'split') {
    const ts = f.redirect_targets || [];
    return id + '  —  split into ' + ts.length + ' features; look each one up:\n'
      + ts.map(t => '  ' + t).join('\n');
  }
  const st = f.status || {};
  const b = st.baseline;
  const verdict = b === 'high' ? 'SAFE EVERYWHERE'
    : b === 'low' ? 'NEWLY AVAILABLE — needs a fallback for older versions'
    : 'NOT BASELINE — at least one core browser lacks it';
  const line = [];
  line.push(id + '  —  ' + (f.name || id));
  line.push('  ' + verdict);
  if (st.baseline_low_date) line.push('  available in all core browsers since ' + st.baseline_low_date);
  if (st.baseline_high_date) line.push('  widely available (30 months) since ' + st.baseline_high_date);
  if (st.support) {
    const s = Object.entries(st.support).map(([k, v]) => k + ' ' + v).join(', ');
    if (s) line.push('  first supported: ' + s);
  }
  if (b !== 'high' && f.discouraged) line.push('  DISCOURAGED by the spec authors');
  return line.join('\n');
}

function main(argv) {
  const d = load();
  if (!d) return 2;
  const features = d.j && d.j.features;
  if (!features || typeof features !== 'object') {
    process.stderr.write('The file at ' + d.file + ' has no "features" object. Is it web-features data.json?\n');
    return 2;
  }
  const real = Object.keys(features).filter(k => isFeature(features[k]));

  if (argv.includes('--stats')) {
    let hi = 0, lo = 0, no = 0;
    for (const k of real) {
      const b = features[k].status && features[k].status.baseline;
      if (b === 'high') hi++; else if (b === 'low') lo++; else no++;
    }
    console.log('Baseline dataset: ' + real.length + ' features'
      + (real.length < Object.keys(features).length
        ? ' (plus ' + (Object.keys(features).length - real.length) + ' renamed or split ids)' : ''));
    console.log('  safe everywhere : ' + hi);
    console.log('  newly available : ' + lo);
    console.log('  not baseline    : ' + no);
  } else {
    const searching = argv.includes('--search');
    // No flag here takes a value: --search and --stats are switches, and every other
    // argument is a term to look up. VALUED is where a valued flag would be named, so its
    // value is never mistaken for a term.
    const VALUED = new Set();
    const terms = argv.filter((a, i) => !a.startsWith('--') && !VALUED.has(argv[i - 1]));
    if (!terms.length) {
      process.stderr.write('usage: node baseline.js <feature> [more...]\n'
        + '       node baseline.js --search <text>\n'
        + '       node baseline.js --stats\n');
      return 2;
    }
    for (const q of terms) {
      const hits = find(features, q);
      if (!hits.length) {
        console.log(q + '  —  NOT FOUND in the dataset.');
        console.log('  Try `--search ' + q + '`. Not being listed is not the same as');
        console.log('  not being supported: the dataset covers ' + real.length + ' named features, not everything.');
      } else if (searching || hits.length > 1) {
        console.log(q + '  —  ' + hits.length + ' match' + (hits.length > 1 ? 'es' : '') + ':');
        for (const h of hits.slice(0, 12)) {
          const f = features[h];
          const b = isFeature(f) ? String((f.status || {}).baseline) : f.kind;
          console.log('  ' + b.padEnd(6) + '  ' + h + '  (' + (f.name || (f.kind === 'moved' ? 'now ' + f.redirect_target : '')) + ')');
        }
        if (hits.length > 12) console.log('  ... and ' + (hits.length - 12) + ' more');
      } else {
        console.log(report(hits[0], features[hits[0]], features));
      }
      console.log('');
    }
  }

  // The freshness line is not decoration. A pinned dataset that has gone stale gives a
  // confidently wrong answer, which is exactly the failure this tool exists to prevent.
  const v = dataVersion(d.file);
  const label = 'web-features' + (v ? '@' + v : '');
  const newest = newestDate(features);
  if (!newest) {
    console.log('*** Could not read any date from the data (' + label + '). Treat every answer as undated. ***');
    return 0;
  }
  const ageDays = Math.floor((Date.now() - Date.parse(newest + 'T00:00:00Z')) / 86400000);
  if (ageDays > STALE_DAYS) {
    console.log('*** THIS DATA IS ABOUT ' + ageDays + ' DAYS OLD (' + label + ', newest date in it: ' + newest + '). ***');
    console.log('*** Re-verify anything marked "newly available" before relying on it, and');
    console.log('*** update the package or the data.json copy.');
  } else {
    console.log('(' + label + ', newest date in the data ' + newest + ', about ' + ageDays + ' days ago)');
  }
  return 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
