#!/usr/bin/env node
/**
 * contrast.js — WCAG contrast, measured. Zero dependencies.
 *
 *   node contrast.js "#c94112" "#ffffff"              # one pair
 *   node contrast.js --pairs pairs.json               # a whole palette
 *   node contrast.js --css path/to/file.css           # every --var pair it can find
 *
 * WHY THIS IS A SCRIPT AND NOT ADVICE. The `infographic` skill shipped for a day with its
 * brand orange used as TEXT at **2.85:1** — below WCAG's floor even for large text — and a
 * "muted" bar fill at **1.32:1** against its own track, which is invisible. Neither was a
 * bad judgement call. Nobody had ever computed the number. Colour contrast is the one
 * design property that looks fine to the person who chose it and fails for the person
 * reading it, so it does not get eyeballed: it gets measured.
 *
 * THE THRESHOLDS (WCAG 2.2):
 *   4.5:1  normal text                                     SC 1.4.3
 *   3:1    large text — 24px+, or 18.7px+ bold             SC 1.4.3
 *   3:1    graphical objects and UI components             SC 1.4.11
 *          (a chart bar, an icon, a focus ring, a border that carries meaning)
 *
 * THE TRAP THAT CATCHES BRANDS: a colour can pass as a large heading and fail as body
 * text, and most brand accents fail BOTH as text on white. That is not a reason to change
 * the brand — it is a reason to have two values, one for fills and marks (the brand) and
 * one dark enough for text (the same hue, darker). `infographic` ended up with exactly
 * that: `accent` #ff6a3d for fills, `accentText` #c94112 for words.
 *
 * WHAT THIS CANNOT TELL YOU: whether the colours are *good*. It reports a ratio. A page
 * can pass every check here and still be ugly or unreadable for other reasons.
 */

'use strict';

const fs = require('fs');

// --- the math (WCAG 2.x relative luminance) ----------------------------------

function parseColor(c) {
  let s = String(c).trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map(ch => ch + ch).join('');
  if (/^[0-9a-f]{6}$/i.test(s)) {
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(String(c).trim());
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return null;
}

function luminance([r, g, b]) {
  const f = v => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function ratio(a, b) {
  const la = luminance(a), lb = luminance(b);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

// --- reporting ---------------------------------------------------------------

function verdict(r) {
  return {
    body: r >= 4.5,
    large: r >= 3,
    graphic: r >= 3,
  };
}

function line(label, fg, bg, need) {
  const a = parseColor(fg), b = parseColor(bg);
  if (!a || !b) return { ok: false, text: '  ?????  ' + label + '  — could not parse "'
    + (a ? bg : fg) + '"' };
  const r = ratio(a, b);
  const v = verdict(r);
  const threshold = need === 'graphic' ? 3 : need === 'large' ? 3 : 4.5;
  const pass = r >= threshold;
  return {
    ok: pass,
    r,
    text: '  ' + (pass ? 'PASS' : 'FAIL') + '  ' + r.toFixed(2).padStart(6)
      + '  (needs ' + threshold + ')  ' + label
      + (pass ? '' : '   <-- ' + (need === 'graphic'
          ? 'a mark this faint reads as absent'
          : 'unreadable as ' + (need === 'large' ? 'large text' : 'body text'))),
  };
}

function main(argv) {
  const out = [];
  let failures = 0;

  const pi = argv.indexOf('--pairs');
  const ci = argv.indexOf('--css');
  // Same defect class as tosvg.js and baseline.js: a flag's value must not become a
  // positional colour. (adversarial-code-review angle 8, 2026-09-16)
  const VALUED = new Set(['--pairs', '--css']);
  const plain = argv.filter((a, i) =>
    !a.startsWith('--') && !VALUED.has(argv[i - 1]));

  if (pi > -1) {
    // [{ label, fg, bg, need: "body"|"large"|"graphic" }, ...]
    let spec;
    try { spec = JSON.parse(fs.readFileSync(argv[pi + 1], 'utf8')); } catch (e) {
      process.stderr.write('cannot read pairs file: ' + e.message + '\n'); return 2;
    }
    for (const p of spec) {
      const l = line(p.label || (p.fg + ' on ' + p.bg), p.fg, p.bg, p.need || 'body');
      out.push(l.text); if (!l.ok) failures++;
    }
  } else if (ci > -1) {
    // Best effort: pull `--name: #hex` custom properties and report every pair against
    // whichever variable looks like a background. Deliberately dumb — it is a starting
    // point, not an authority. Name the pairs yourself with --pairs for a real audit.
    let css;
    try { css = fs.readFileSync(argv[ci + 1], 'utf8'); } catch (e) {
      process.stderr.write('cannot read css: ' + e.message + '\n'); return 2;
    }
    const vars = {};
    for (const m of css.matchAll(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,6}|rgba?\([^)]+\))/g)) {
      vars[m[1]] = m[2];
    }
    const bgName = Object.keys(vars).find(k => /^(bg|background|surface|paper)$/i.test(k))
      || Object.keys(vars).find(k => /bg|background/i.test(k));
    if (!bgName) {
      process.stderr.write('no background variable found (looked for --bg / --background / --surface)\n');
      return 2;
    }
    out.push('  background: --' + bgName + ' = ' + vars[bgName]);
    // SKIP OTHER SURFACES. A panel, an input or a button background is not SUPPOSED to
    // contrast with the page background — comparing them produced six false failures on
    // the first real stylesheet, and a check that cries wolf gets ignored. That is the
    // same lesson wiring-check learned when it reported 98.7% of references broken.
    const isSurface = k => /(^|[-_])(bg|background|surface|panel|card|fill|shadow|overlay|track)([-_]|$)/i.test(k);
    const skipped = [];
    for (const [k, v] of Object.entries(vars)) {
      if (k === bgName) continue;
      if (isSurface(k)) { skipped.push('--' + k); continue; }
      // A border or rule carries meaning only sometimes; judge it as a graphical object
      // and let the reader decide whether that particular one is decorative.
      const need = /accent|border|rule|icon|mark|bar|ring|divider/i.test(k) ? 'graphic' : 'body';
      const l = line('--' + k + ' on --' + bgName, v, vars[bgName], need);
      out.push(l.text); if (!l.ok) failures++;
    }
    if (skipped.length) {
      out.push('  (skipped ' + skipped.length + ' surface colour(s), which are not meant to '
        + 'contrast with the page: ' + skipped.slice(0, 6).join(', ')
        + (skipped.length > 6 ? ', …' : '') + ')');
      out.push('  To check text ON those surfaces — the pairing that actually matters — '
        + 'name the pairs with --pairs.');
    }
  } else if (plain.length >= 2) {
    const need = plain[2] || 'body';
    const l = line(plain[0] + ' on ' + plain[1], plain[0], plain[1], need);
    out.push(l.text); if (!l.ok) failures++;
  } else {
    process.stderr.write(
      'usage: node contrast.js <fg> <bg> [body|large|graphic]\n'
      + '       node contrast.js --pairs pairs.json\n'
      + '       node contrast.js --css styles.css\n');
    return 2;
  }

  console.log('WCAG 2.2 — text 4.5:1 (SC 1.4.3), large text 3:1, graphical objects 3:1 (SC 1.4.11)');
  console.log(out.join('\n'));
  console.log(failures ? '\n' + failures + ' FAILING pair(s).' : '\nAll pairs pass.');

  // Exit non-zero on failure so this can gate something. Reporting a failure with exit 0
  // is the silent-pass failure that keeps biting this codebase.
  return failures ? 1 : 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { ratio, parseColor, luminance };
