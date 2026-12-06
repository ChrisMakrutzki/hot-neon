#!/usr/bin/env node
// Builds every port of Hot Neon from the palettes in palette/.
//
//   node build.mjs           write all ports
//   node build.mjs --check   write nothing; fail if a port is out of date or stray, or a text colour misses WCAG AA
//   node build.mjs contrast  print the contrast table (Markdown)
//
// A palette is a W3C design-tokens file (DTCG): groups of { "$value": "#rrggbb" } tokens, where a value of "{group.token}"
// is an alias. Templates in templates/ refer to tokens as {{group.token}} ("#rrggbb") or {{group.token|filter}} (see
// FILTERS), and to the variant's names as {{meta.*}}. The version in package.json is written into the Obsidian manifest,
// the IntelliJ plugin.xml and the VS Code package.json; bump it there only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const AUTHOR = 'Christian Makrutzki';
const VARIANTS = ['hot-neon', 'hot-neon-soft', 'hot-neon-light'];
// Tokens allowed to carry an alpha channel (#rrggbbaa). Filters, contrast and the terminal formats need opaque colours.
const TRANSLUCENT = new Set(['ui.transparent']);

// --- palette -------------------------------------------------------------------------------------------------------

function loadPalette(slug) {
  const doc = JSON.parse(fs.readFileSync(path.join(root, 'palette', `${slug}.json`), 'utf8'));
  const raw = {};
  for (const [group, tokens] of Object.entries(doc)) {
    if (group.startsWith('$')) continue;
    for (const [name, token] of Object.entries(tokens)) {
      if (!name.startsWith('$')) raw[`${group}.${name}`] = token.$value;
    }
  }
  const colors = {};
  const resolve = (key, seen = []) => {
    if (key in colors) return colors[key];
    if (!(key in raw)) throw new Error(`${slug}: unknown token ${key}${seen.length ? ` (from ${seen.at(-1)})` : ''}`);
    if (seen.includes(key)) throw new Error(`${slug}: alias cycle ${[...seen, key].join(' → ')}`);
    const v = raw[key];
    const alias = v.match(/^\{(.+)\}$/);
    const value = alias ? resolve(alias[1], [...seen, key]) : v.toLowerCase();
    if (!/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(value)) throw new Error(`${slug}: ${key} is not a hex colour: ${v}`);
    if (value.length === 9 && !TRANSLUCENT.has(key)) throw new Error(`${slug}: ${key} has an alpha channel; only ${[...TRANSLUCENT]} may`);
    return (colors[key] = value);
  };
  for (const key of Object.keys(raw)) resolve(key);
  const m = doc.$extensions['dev.hotneon'];
  const suffix = m.variant ? ` ${m.variant}` : '';
  const meta = {
    ...m,
    author: AUTHOR,
    dark: String(m.appearance === 'dark'),
    claude_name: `Hot Neon${m.variant ? ` · ${m.variant}` : ''}`,
    intellij_name: `Hot Neon Islands${suffix}`,
    intellij_file: `HotNeon${m.variant}`,
    intellij_parent_theme: m.appearance === 'dark' ? 'Islands Dark' : 'Islands Light',
    intellij_parent_scheme: m.appearance === 'dark' ? 'Darcula' : 'Default',
  };
  return { slug, meta, colors };
}

// --- rendering -----------------------------------------------------------------------------------------------------

// Filters after a token: |bare "rrggbb", |rgb "r, g, b", |h |s |l the HSL parts ("223", "100%", "59%").
const FILTERS = {
  bare: (c) => rgb(c) && c.slice(1),
  rgb: (c) => rgb(c).map((x) => Math.round(x * 255)).join(', '),
  h: (c) => String(hsl(c)[0]),
  s: (c) => `${hsl(c)[1]}%`,
  l: (c) => `${hsl(c)[2]}%`,
};

function render(template, p) {
  return template.replace(/\{\{([\w.]+)(?:\|(\w+))?\}\}/g, (_, key, filter) => {
    if (key.startsWith('meta.')) {
      const v = p.meta[key.slice(5)];
      if (v === undefined) throw new Error(`unknown ${key}`);
      if (filter) throw new Error(`{{${key}|${filter}}}: filters apply to colours only`);
      return v;
    }
    const c = p.colors[key];
    if (!c) throw new Error(`${p.slug}: template uses unknown token ${key}`);
    if (filter && !FILTERS[filter]) throw new Error(`unknown filter |${filter}`);
    return filter ? FILTERS[filter](c) : c;
  });
}

const template = (file) => (p) => render(fs.readFileSync(path.join(root, 'templates', file), 'utf8'), p);

// The channels of an opaque colour, 0–1. Throws on #rrggbbaa: nothing that calls this can carry alpha.
const rgb = (hex) => {
  if (hex.length !== 7) throw new Error(`${hex}: an alpha channel can't be used here`);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
};

function hsl(hex) {
  const [r, g, b] = rgb(hex);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}
const real = (n) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

function iterm(p) {
  const c = p.colors;
  const keys = {
    'Background Color': c['terminal.bg'],
    'Badge Color': [c['terminal.badge'], 0.5],
    'Bold Color': c['terminal.fg'],
    'Cursor Color': c['terminal.cursor'],
    'Cursor Guide Color': [c['terminal.fg'], 0.08],
    'Cursor Text Color': c['terminal.cursor_text'],
    'Foreground Color': c['terminal.fg'],
    'Link Color': c['terminal.link'],
    'Selected Text Color': c['terminal.selection_fg'],
    'Selection Color': c['terminal.selection'],
  };
  ansi(c).forEach((v, i) => (keys[`Ansi ${i} Color`] = v));
  const entries = Object.entries(keys).sort(([a], [b]) => (a < b ? -1 : 1));
  const dict = entries.map(([k, value]) => {
    const [v, alpha] = Array.isArray(value) ? value : [value, 1];
    const [r, g, b] = rgb(v);
    return `\t<key>${k}</key>\n\t<dict>\n\t\t<key>Alpha Component</key>\n\t\t<real>${real(alpha)}</real>\n\t\t<key>Blue Component</key>\n\t\t<real>${real(b)}</real>\n\t\t<key>Color Space</key>\n\t\t<string>sRGB</string>\n\t\t<key>Green Component</key>\n\t\t<real>${real(g)}</real>\n\t\t<key>Red Component</key>\n\t\t<real>${real(r)}</real>\n\t</dict>\n`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n${dict.join('')}</dict>\n</plist>\n`;
}

function ghostty(p) {
  const c = p.colors;
  return [
    `# ${p.meta.name}. Generated from palette/${p.slug}.json by build.mjs.`,
    ...ansi(c).map((v, i) => `palette = ${i}=${v}`),
    `background = ${c['terminal.bg']}`,
    `foreground = ${c['terminal.fg']}`,
    `cursor-color = ${c['terminal.cursor']}`,
    `cursor-text = ${c['terminal.cursor_text']}`,
    `selection-background = ${c['terminal.selection']}`,
    `selection-foreground = ${c['terminal.selection_fg']}`,
    '',
  ].join('\n');
}

const ANSI = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];
const ansi = (c) => [...ANSI.map((n) => c[`ansi.${n}`]), ...ANSI.map((n) => c[`ansi.bright_${n}`])];

// Each target: [output path for a palette, renderer].
const targets = [
  [(p) => `intellij/themes/${p.meta.intellij_file}.theme.json`, template('intellij/theme.json')],
  [(p) => `intellij/themes/${p.meta.intellij_file}.xml`, template('intellij/scheme.xml')],
  [(p) => `claude/${p.slug}.json`, template('claude.json')],
  [(p) => `colors/${p.slug}.lua`, template('nvim/colors.lua')],
  [(p) => `lua/lualine/themes/${p.slug}.lua`, template('nvim/lualine.lua')],
  [(p) => `iterm2/${p.meta.name}.itermcolors`, iterm],
  [(p) => `ghostty/${p.meta.name}`, ghostty],
  [(p) => `vscode/themes/${p.slug}-color-theme.json`, template('vscode.json')],
  [(p) => `docs/${p.slug}.svg`, swatches],
];

// Obsidian has one theme with a dark and a light mode: Soft and Light, rendered into one file. The Style Settings plugin
// can switch dark mode to true black (Hot Neon) with a class on <body>; without the plugin, dark mode stays Soft.
function obsidian(bySlug) {
  const vars = template('obsidian/vars.css');
  const indent = (s) => s.trimEnd().split('\n').map((l) => (l ? `  ${l}` : l)).join('\n');
  return [
    '/* Hot Neon for Obsidian. Generated by build.mjs from palette/hot-neon-soft.json (dark), palette/hot-neon.json (dark,',
    '   true black) and palette/hot-neon-light.json (light); edit those or templates/obsidian/ instead. */',
    '',
    '/* @settings',
    'name: Hot Neon',
    'id: hot-neon',
    'settings:',
    '  - id: hot-neon-black',
    '    title: True black',
    '    description: In dark mode, use Hot Neon on true black instead of Soft.',
    '    type: class-toggle',
    '*/',
    '',
    `.theme-dark {\n${indent(vars(bySlug['hot-neon-soft']))}\n}`,
    '',
    `.theme-dark.hot-neon-black {\n${indent(vars(bySlug['hot-neon']))}\n}`,
    '',
    `.theme-light {\n${indent(vars(bySlug['hot-neon-light']))}\n}`,
    '',
    fs.readFileSync(path.join(root, 'templates/obsidian/rules.css'), 'utf8'),
  ].join('\n');
}

// The family's one version, from package.json, goes into every file that carries one.
const VERSION = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const versioned = (file) => () => fs.readFileSync(path.join(root, 'templates', file), 'utf8').replaceAll('{{version}}', VERSION);

// Targets built once from all palettes: [output path, renderer].
const familyTargets = [
  ['theme.css', obsidian],
  ['manifest.json', versioned('obsidian/manifest.json')],
  ['intellij/META-INF/plugin.xml', versioned('intellij/plugin.xml')],
  ['vscode/package.json', versioned('vscode-package.json')],
  ['vscode/LICENSE', () => fs.readFileSync(path.join(root, 'LICENSE'), 'utf8')],
  ['README.md', () => readme()],
];

// --- contrast ------------------------------------------------------------------------------------------------------

const luminance = (hex) =>
  rgb(hex).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Text colours that must reach 4.5:1 (WCAG AA) on every background code and UI text sits on. Line numbers, unused code and
// disabled text (base.subtle, syntax.unused) are exempt, as WCAG exempts incidental text and text in inactive controls.
const TEXT = ['base.fg', 'base.muted', 'base.comment', ...['keyword', 'string', 'escape', 'number', 'doc', 'function', 'function_call', 'type', 'constant', 'field', 'metadata', 'parameter', 'tag', 'attribute', 'link'].map((s) => `syntax.${s}`), 'ui.error', 'ui.warning', 'ui.success', 'ui.info'];
const BACKGROUNDS = ['base.bg', 'base.line', 'base.float'];
// Further text-on-background pairs the ports use: button and badge labels, selected items, and the lualine mode sections
// (mode colour on base.float, base.bg on the mode colour).
const MODES = ['syntax.type', 'accent.green', 'accent.magenta', 'accent.red', 'accent.yellow', 'accent.cyan'];
const PAIRS = [
  ['ui.on_accent', 'ui.accent'], ['ui.selection_fg', 'ui.selection'], ['base.fg', 'ui.selection_inactive'],
  ['base.fg', 'editor.selection'], ['terminal.selection_fg', 'terminal.selection'],
  ...MODES.flatMap((m) => [[m, 'base.float'], ['base.bg', m]]),
];

function contrastFailures(p) {
  const pairs = [...TEXT.flatMap((fg) => BACKGROUNDS.map((bg) => [fg, bg])), ...PAIRS];
  const out = [];
  for (const [fg, bg] of pairs) {
    const r = contrast(p.colors[fg], p.colors[bg]);
    if (r < 4.5) out.push(`${p.slug}: ${fg} ${p.colors[fg]} on ${bg} ${p.colors[bg]} is ${r.toFixed(2)}:1`);
  }
  return out;
}

const CONTRAST_ROWS = [
  ['Text', 'base.fg'], ['Muted text', 'base.muted'], ['Comments', 'syntax.comment'], ['Keywords', 'syntax.keyword'],
  ['Strings', 'syntax.string'], ['Numbers', 'syntax.number'], ['Functions', 'syntax.function'], ['Types', 'syntax.type'],
  ['Constants', 'syntax.constant'], ['Parameters', 'syntax.parameter'], ['Links', 'syntax.link'], ['Line numbers¹', 'base.subtle'],
];

function contrastTable(palettes) {
  const lines = [`| Role | Token | ${palettes.map((p) => p.meta.name).join(' | ')} |`, `|---|---|${palettes.map(() => '---|').join('')}`];
  lines.push(`| Background | \`base.bg\` | ${palettes.map((p) => `\`${p.colors['base.bg']}\``).join(' | ')} |`);
  for (const [label, t] of CONTRAST_ROWS) {
    lines.push(`| ${label} | \`${t}\` | ${palettes.map((p) => `\`${p.colors[t]}\` ${contrast(p.colors[t], p.colors['base.bg']).toFixed(1)}:1`).join(' | ')} |`);
  }
  return lines.join('\n');
}

// README.md is written by hand except for the block between these markers.
function readme() {
  const file = path.join(root, 'README.md');
  const text = fs.readFileSync(file, 'utf8');
  const [start, end] = ['<!-- contrast:start -->', '<!-- contrast:end -->'];
  const a = text.indexOf(start), b = text.indexOf(end);
  if (a < 0 || b < a) throw new Error('README.md: contrast markers missing');
  return `${text.slice(0, a + start.length)}\n${contrastTable(palettes)}\n${text.slice(b)}`;
}

// A swatch card per variant for the README: the greys from background to text, then the accents.
function swatches(p) {
  const c = p.colors;
  const rows = [
    ['base.bg', 'base.line', 'base.float', 'base.border', 'base.subtle', 'base.comment', 'base.muted', 'base.fg'],
    ['accent.red', 'accent.orange', 'accent.yellow', 'accent.green', 'accent.cyan', 'accent.blue', 'accent.blue_bright', 'accent.magenta'],
    ['accent.red_bright', 'accent.rose', 'accent.yellow_bright', 'accent.green_bright', 'accent.cyan_bright', 'accent.purple', 'accent.pink', 'accent.magenta_bright'],
  ];
  const W = 88, H = 52, GAP = 8, PAD = 24, LABEL = 18;
  const width = PAD * 2 + rows[0].length * W + (rows[0].length - 1) * GAP;
  const height = PAD * 2 + 28 + rows.length * (H + LABEL + GAP);
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">`,
    `  <rect width="${width}" height="${height}" rx="12" fill="${c['base.bg']}"/>`,
    `  <text x="${PAD}" y="${PAD + 14}" font-size="15" font-weight="bold" fill="${c['base.fg']}">${p.meta.name}</text>`,
  ];
  rows.forEach((row, r) => row.forEach((t, i) => {
    const x = PAD + i * (W + GAP), y = PAD + 28 + r * (H + LABEL + GAP);
    out.push(`  <rect x="${x}" y="${y}" width="${W}" height="${H}" rx="6" fill="${c[t]}" stroke="${c['base.border']}"/>`);
    out.push(`  <text x="${x}" y="${y + H + 13}" font-size="11" fill="${c['base.muted']}">${c[t]}</text>`);
  }));
  out.push('</svg>', '');
  return out.join('\n');
}

// --- main ----------------------------------------------------------------------------------------------------------

const args = process.argv.slice(2);
const mode = args[0];
if (args.length > 1 || (mode !== undefined && mode !== '--check' && mode !== 'contrast')) {
  console.error('usage: node build.mjs [--check | contrast]');
  process.exit(2);
}
const palettes = VARIANTS.map(loadPalette);
if (mode === 'contrast') {
  console.log(contrastTable(palettes));
  process.exit(0);
}
const check = mode === '--check';
const problems = palettes.flatMap(contrastFailures);
let stale = 0;
const bySlug = Object.fromEntries(palettes.map((p) => [p.slug, p]));
const outputs = [
  ...palettes.flatMap((p) => targets.map(([out, fn]) => [out(p), () => fn(p)])),
  ...familyTargets.map(([out, fn]) => [out, () => fn(bySlug)]),
];

// Folders that hold only generated files: anything else in them is left over from a renamed variant or target.
const GENERATED_DIRS = ['intellij/themes', 'claude', 'colors', 'lua/lualine/themes', 'iterm2', 'ghostty', 'vscode/themes', 'docs'];
const expected = new Set(outputs.map(([out]) => out));
for (const dir of GENERATED_DIRS) {
  for (const name of fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)) : []) {
    if (name !== '.DS_Store' && !expected.has(`${dir}/${name}`)) problems.push(`not generated by any target, delete it: ${dir}/${name}`);
  }
}

for (const [out, fn] of outputs) {
  const file = path.join(root, out);
  const text = fn();
  const leftover = text.match(/\{\{[^}]*\}\}/);
  if (leftover) throw new Error(`${out}: unreplaced placeholder ${leftover[0]}`);
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (current === text) continue;
  if (check) {
    problems.push(`out of date: ${out}`);
    stale++;
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    console.log(`wrote ${out}`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  if (stale) console.error('run `node build.mjs` and commit the result');
  process.exit(1);
}
if (check) console.log('all ports up to date, contrast ok');
