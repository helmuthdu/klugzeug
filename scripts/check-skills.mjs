#!/usr/bin/env node
// Validates every klugzeug skill and the shared files it depends on.
//   - frontmatter: spec-valid name equal to the directory, a bounded description that says when to
//     use the skill, known fields only
//   - context budget: SKILL.md words, and SKILL.md plus the contract it always reads
//   - references: every cited `references/...` or `../<skill>/...` path exists, and every file in
//     references/ is cited by its SKILL.md (one level deep, no orphans); each SKILL.md cites the contract
//   - shared copies: regular files identical to shared/, present exactly where cited
//   - vocabulary: bracket markers and plan statuses are the ones the contract defines
//   - profile keys: every key row in the onboard template is read as **Key** outside onboard, and the
//     repository's own AGENTS.md profile names every template key and no other
//   - composition: skills that load siblings (`../<skill>/...` in SKILL.md) form no cycle
//   - project links: .claude/skills links every skill, and nothing else, for Claude Code cloud sessions
// `--fix` rewrites shared file copies from shared/ before checking.
// Exits 1 on any failure so install.sh can refuse to link a broken set.

import { copyFileSync, existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = join(ROOT, 'skills');
const SHARED = join(ROOT, 'shared');
const PROJECT_LINKS = join(ROOT, '.claude', 'skills');
const CONTRACT = join(SHARED, 'contract.md');
const PROFILE_TEMPLATE = join(SKILLS, 'kz-onboard', 'references', 'profile-template.md');
const SHARED_FILES = ['contract.md', 'browser-verification.md', 'reuse-check.md'];

const MAX_DESCRIPTION = 400;
const MAX_SKILL_WORDS = 800;
const MAX_ACTIVATION_WORDS = 2000;
const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FRONTMATTER_FIELDS = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools',
  'argument-hint',
  'disable-model-invocation',
]);
const MARKERS = new Set(['BLOCKED', 'VERIFY', 'DEFERRED', 'VULN', 'CONCERN']);

const errors = [];
const fail = (message) => errors.push(message);
const read = (path) => readFileSync(path, 'utf8');
const words = (text) => text.split(/\s+/).filter(Boolean).length;
const rel = (path) => path.slice(ROOT.length + 1);

function parseFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split('\n')) {
    if (!line.trim() || /^\s*#/.test(line) || /^\s+/.test(line)) continue;
    const pair = line.match(/^([^:\s][^:]*):\s*(.*)$/);
    if (pair) fields[pair[1].trim()] = pair[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return { fields, body: text.slice(match[0].length) };
}

function markdownFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((entry) => entry.endsWith('.md'))
    .map((entry) => join(dir, entry));
}

const skillNames = [];
for (const entry of readdirSync(SKILLS, { withFileTypes: true })) {
  if (entry.isDirectory()) skillNames.push(entry.name);
  else fail(`skills/${entry.name} is not a directory; skills must be folders`);
}
if (skillNames.length === 0) fail('no skills found under skills/');
for (const file of SHARED_FILES) if (!existsSync(join(SHARED, file))) fail(`shared/${file} is missing`);

// A skill needs a shared copy when its SKILL.md or another reference cites it.
function citesShared(dir, file) {
  const needle = `\`references/${file}\``;
  const sources = [join(dir, 'SKILL.md'), ...markdownFiles(join(dir, 'references'))];
  return sources.some((path) => !path.endsWith(`/${file}`) && existsSync(path) && read(path).includes(needle));
}

if (process.argv.includes('--fix')) {
  for (const name of skillNames) {
    const dir = join(SKILLS, name);
    for (const file of SHARED_FILES) {
      const copy = join(dir, 'references', file);
      if (!citesShared(dir, file) || !existsSync(join(SHARED, file))) continue;
      const stat = lstatSync(copy, { throwIfNoEntry: false });
      if (stat && !stat.isFile()) continue;
      if (stat && read(copy) === read(join(SHARED, file))) continue;
      copyFileSync(join(SHARED, file), copy);
      console.log(`check-skills: wrote ${rel(copy)}`);
    }
  }
}

function syncCopy(name, file) {
  const copy = join(SKILLS, name, 'references', file);
  const source = join(SHARED, file);
  if (!lstatSync(copy, { throwIfNoEntry: false })) return fail(`${name}: references/${file} is missing; run --fix`);
  if (!lstatSync(copy).isFile()) return fail(`${name}: references/${file} must be a regular file`);
  if (existsSync(source) && read(copy) !== read(source)) fail(`${name}: references/${file} differs from shared/${file}; run --fix`);
}

function checkSkill(name) {
  const dir = join(SKILLS, name);
  const file = join(dir, 'SKILL.md');
  if (!existsSync(file)) return fail(`${name}: missing SKILL.md`);
  const text = read(file);
  const parsed = parseFrontmatter(text);
  if (!parsed) return fail(`${name}: SKILL.md has no frontmatter block`);
  const { fields, body } = parsed;

  if (fields.name !== name) fail(`${name}: frontmatter name "${fields.name}" must equal the directory name`);
  if (!NAME_PATTERN.test(name) || name.length > 64) fail(`${name}: name must be 1-64 lowercase letters, digits, and single hyphens`);
  if (!fields.description) fail(`${name}: frontmatter description is missing`);
  else if (fields.description.length > MAX_DESCRIPTION)
    fail(`${name}: description is ${fields.description.length} characters (max ${MAX_DESCRIPTION})`);
  if (fields.description && !fields.description.includes('Use when'))
    fail(`${name}: description must state when to use the skill ("Use when ...")`);
  if (fields.description && /[<>]/.test(fields.description))
    fail(`${name}: description must not contain angle brackets (reserved in frontmatter)`);
  if (!fields['argument-hint']) fail(`${name}: frontmatter argument-hint is missing; snippets validate against it`);
  for (const key of Object.keys(fields)) if (!FRONTMATTER_FIELDS.has(key)) fail(`${name}: unknown frontmatter field "${key}"`);

  const skillWords = words(body);
  if (skillWords > MAX_SKILL_WORDS) fail(`${name}: SKILL.md body is ${skillWords} words (max ${MAX_SKILL_WORDS}); move detail to references/`);
  if (existsSync(CONTRACT)) {
    const activation = skillWords + words(read(CONTRACT));
    if (activation > MAX_ACTIVATION_WORDS)
      fail(`${name}: SKILL.md plus contract is ${activation} words (max ${MAX_ACTIVATION_WORDS})`);
  }

  if (!body.includes('`references/contract.md`'))
    fail(`${name}: SKILL.md must tell the agent to read \`references/contract.md\``);

  const refDir = join(dir, 'references');
  if (existsSync(refDir)) {
    for (const entry of readdirSync(refDir, { withFileTypes: true })) {
      if (entry.isDirectory()) fail(`${name}: references/${entry.name}/ must not nest; keep references one level deep`);
    }
  }
  const referenceFiles = markdownFiles(refDir);
  const sources = [text, ...referenceFiles.filter((path) => existsSync(path)).map(read)];
  for (const source of sources) {
    for (const [, ref] of source.matchAll(/`(references\/[\w.-]+\.md)`/g)) {
      if (!existsSync(join(dir, ref)) || !statSync(join(dir, ref)).isFile()) fail(`${name}: cited file does not exist: ${ref}`);
    }
    for (const [, skill, path] of source.matchAll(/`\.\.\/([a-z0-9-]+)\/([\w./<>-]+)`/g)) {
      if (!skillNames.includes(skill)) fail(`${name}: cites sibling skill "${skill}", which does not exist`);
      else if (!path.includes('<') && !existsSync(join(SKILLS, skill, path))) fail(`${name}: cited file does not exist: ../${skill}/${path}`);
    }
  }

  // A placeholder such as `references/<lens>.md` covers files whose bare name SKILL.md names in backticks or bold.
  const placeholder = /`references\/<[\w-]+>\.md`/.test(text);
  const contractRef = join(dir, 'references', 'contract.md');
  const contractText = existsSync(contractRef) ? read(contractRef) : '';
  for (const path of referenceFiles) {
    if (/`\.\.\/[a-z0-9-]+\//.test(read(path))) {
      fail(`${name}: ${rel(path)} cites a sibling skill; only SKILL.md may compose siblings`);
    }
  }
  for (const path of referenceFiles) {
    const entry = path.slice(path.lastIndexOf('/') + 1);
    const base = entry.replace(/\.md$/, '');
    const named = text.includes(`\`references/${entry}\``);
    const covered = placeholder && (text.includes(`\`${base}\``) || text.includes(`**${base}**`));
    const citedInContract =
      SHARED_FILES.includes(entry) && entry !== 'contract.md' && contractText.includes(`\`references/${entry}\``);
    if (!named && !covered && !citedInContract) fail(`${name}: references/${entry} is not cited by SKILL.md`);
  }

  for (const shared of SHARED_FILES) {
    if (shared === 'contract.md' || citesShared(dir, shared)) syncCopy(name, shared);
  }
}

for (const name of skillNames) checkSkill(name);

// Markers and plan statuses are a closed vocabulary defined by the contract.
function contractStatuses(contract) {
  const line = contract.split('\n').find((text) => text.startsWith('- Item status'));
  return new Set([...(line ?? '').matchAll(/`— ([A-Z][A-Z ]*[A-Z])`/g)].map((match) => match[1]));
}

function checkVocabulary() {
  if (!existsSync(CONTRACT)) return fail('shared/contract.md is missing');
  const statuses = contractStatuses(read(CONTRACT));
  if (statuses.size === 0) fail('shared/contract.md defines no plan item statuses');
  const files = [...SHARED_FILES.map((file) => join(SHARED, file))];
  for (const name of skillNames) files.push(join(SKILLS, name, 'SKILL.md'), ...markdownFiles(join(SKILLS, name, 'references')));
  for (const path of files.filter((file) => existsSync(file))) {
    const text = read(path);
    for (const [, marker] of text.matchAll(/\[([A-Z]{3,})(?:[ \]])/g)) {
      if (!MARKERS.has(marker)) fail(`${rel(path)}: unknown marker [${marker}]`);
    }
    for (const [, status] of text.matchAll(/`— ([A-Z][A-Z ]*[A-Z])`/g)) {
      if (!statuses.has(status)) fail(`${rel(path)}: unknown plan status "— ${status}"`);
    }
  }
}

checkVocabulary();

// Profile keys: the onboard template's `| Key | Value |` tables are the canonical list. A key that
// no rule reads as **Key** outside onboard changes no behaviour.
function profileKeys(template) {
  const keys = [];
  let inKeyTable = false;
  for (const line of template.split('\n')) {
    if (!line.startsWith('|')) {
      inKeyTable = false;
      continue;
    }
    const cell = line.split('|')[1].trim();
    if (cell === 'Key') inKeyTable = true;
    else if (inKeyTable && !/^-+$/.test(cell)) keys.push(cell);
  }
  return keys;
}

function checkProfileKeys() {
  if (!existsSync(PROFILE_TEMPLATE)) return fail('skills/kz-onboard/references/profile-template.md is missing');
  const keys = profileKeys(read(PROFILE_TEMPLATE));
  if (keys.length === 0) return fail('profile-template.md lists no profile keys');
  const sources = SHARED_FILES.map((file) => join(SHARED, file));
  for (const name of skillNames.filter((skill) => skill !== 'kz-onboard')) {
    sources.push(join(SKILLS, name, 'SKILL.md'));
    sources.push(...markdownFiles(join(SKILLS, name, 'references')).filter((path) => !SHARED_FILES.some((file) => path.endsWith(`/${file}`))));
  }
  const text = sources.filter((path) => existsSync(path)).map(read).join('\n');
  for (const key of keys) if (!text.includes(`**${key}**`)) fail(`profile key "${key}" is not read by any rule outside onboard`);
}

checkProfileKeys();

// The repository's own profile must use exactly the template keys: a removed key must not linger where
// agents would still read it, and a template key must not silently go missing.
function checkOwnProfile() {
  const path = join(ROOT, 'AGENTS.md');
  if (!existsSync(path) || !existsSync(PROFILE_TEMPLATE)) return;
  const text = read(path);
  const start = text.indexOf('## Project profile');
  if (start === -1) return;
  const rest = text.slice(start + 1);
  const end = rest.search(/^## /m);
  const profile = end === -1 ? rest : rest.slice(0, end);
  const known = new Set(profileKeys(read(PROFILE_TEMPLATE)));
  const used = profileKeys(profile);
  const none = profile.match(/^- \*\*None\*\*:(.*)$/m);
  if (none) used.push(...none[1].split(',').map((key) => key.trim()).filter(Boolean));
  for (const key of used) if (!known.has(key)) fail(`AGENTS.md: profile key "${key}" is not in profile-template.md`);
  for (const key of known) if (!used.includes(key)) fail(`AGENTS.md: profile key "${key}" has no value and is not on the None line`);
}

checkOwnProfile();

// Skills compose siblings by citing `../<skill>/...` from SKILL.md. A cycle would let one skill load
// itself through another, so the graph must stay acyclic.
function checkComposition() {
  const edges = new Map();
  for (const name of skillNames) {
    const file = join(SKILLS, name, 'SKILL.md');
    const text = existsSync(file) ? read(file) : '';
    const targets = [...text.matchAll(/`\.\.\/([a-z0-9-]+)\//g)].map((match) => match[1]).filter((skill) => skill !== name);
    edges.set(name, new Set(targets.filter((skill) => skillNames.includes(skill))));
  }
  const state = new Map();
  const visit = (name, path) => {
    if (state.get(name) === 'done') return;
    if (state.get(name) === 'active') return fail(`composition cycle: ${[...path, name].join(' -> ')}`);
    state.set(name, 'active');
    for (const next of edges.get(name) ?? []) visit(next, [...path, name]);
    state.set(name, 'done');
  };
  for (const name of skillNames) visit(name, []);
}

checkComposition();

// Claude Code cloud sessions load skills only from the repository's .claude/skills. The links are
// relative so they resolve in any clone.
function checkProjectLinks() {
  for (const name of skillNames) {
    const link = join(PROJECT_LINKS, name);
    const target = `../../skills/${name}`;
    const stat = lstatSync(link, { throwIfNoEntry: false });
    if (!stat?.isSymbolicLink() || readlinkSync(link) !== target) fail(`.claude/skills/${name} must be a symlink to ${target}`);
  }
  if (!existsSync(PROJECT_LINKS)) return;
  for (const entry of readdirSync(PROJECT_LINKS)) {
    if (!skillNames.includes(entry)) fail(`.claude/skills/${entry} matches no skill under skills/`);
  }
}

checkProjectLinks();

// Snippets invoke skills as `/kz-<skill> <mode words> [slots]`. Each skill must exist, and each mode
// word must appear among that skill's explicit argument-hint choices.
function modesFromHint(hint) {
  const modes = new Set();
  const addChoices = (choices) => {
    for (const choice of choices.split('|')) {
      const value = choice.replace(/^\s*[a-z-]+:\s*/, '').trim();
      const match = value.match(/^([a-z0-9][a-z0-9-]*)(?:\s+<[^<>]+>)?$/);
      if (match) modes.add(match[1]);
    }
  };
  for (const [, choices] of hint.matchAll(/\[([^\[\]]*\|[^\[\]]*)\]/g)) addChoices(choices);
  for (const [, choices] of hint.matchAll(/<([^<>]*\|[^<>]*)>/g)) addChoices(choices);
  for (const [, choice] of hint.matchAll(/\[([^\[\]<>|]+)\]/g)) {
    const value = choice.trim();
    if (/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(value)) modes.add(value);
  }
  return modes;
}

const FORBIDDEN_SNIPPET_APPROVAL = /Breaking changes are (acceptable|permitted)/i;

function checkSnippets() {
  const path = join(ROOT, 'docs', 'snippets.md');
  if (!existsSync(path)) return;
  const snippetText = read(path);
  snippetText.split('\n').forEach((line, index) => {
    if (FORBIDDEN_SNIPPET_APPROVAL.test(line)) {
      fail(`docs/snippets.md:${index + 1}: snippets must not pre-approve breaking changes; use a Breaking changes: [approved | not approved] slot`);
    }
  });
  const lines = snippetText.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() !== '```text') continue;
    let j = i + 1;
    while (j < lines.length && lines[j].trim() !== '```') j++;
    if (j >= lines.length) continue;
    const body = lines.slice(i + 1, j);
    const first = body.find((line) => line.trim().length > 0);
    if (!first?.trimStart().startsWith('/kz-')) {
      fail(`docs/snippets.md:${i + 1}: snippet text block must start with a /kz- invocation`);
    }
  }
  const modes = new Map();
  for (const name of skillNames) {
    const file = join(SKILLS, name, 'SKILL.md');
    const hint = existsSync(file) ? (parseFrontmatter(read(file))?.fields['argument-hint'] ?? '') : '';
    modes.set(name, modesFromHint(hint));
  }
  read(path)
    .split('\n')
    .forEach((line, index) => {
      if (!line.startsWith('/')) return;
      const [command, ...rest] = line.replace(/\[[^\]]*\]/g, ' ').trim().split(/\s+/);
      const skill = command.slice(1);
      if (!modes.has(skill)) return fail(`docs/snippets.md:${index + 1}: unknown skill ${command}`);
      for (const word of rest.filter((token) => !token.includes('/'))) {
        if (!modes.get(skill).has(word)) fail(`docs/snippets.md:${index + 1}: "${word}" is not a mode in ${skill}'s argument-hint`);
      }
    });
}

checkSnippets();

function checkDeliveryGate() {
  const review = read(join(SKILLS, 'kz-review', 'SKILL.md'));
  const deliver = read(join(SKILLS, 'kz-deliver', 'SKILL.md'));
  if (!/Verdict: Ready.*Needs work.*Block/.test(review)) fail('kz-review must define verdict vocabulary (Ready, Needs work, Block)');
  for (const verdict of ['Needs work', 'Block']) {
    if (!deliver.includes(verdict)) fail(`kz-deliver must gate on the "${verdict}" verdict`);
  }
}

checkDeliveryGate();

function checkPipelineStages() {
  const pipeline = read(join(SKILLS, 'kz-pipeline', 'SKILL.md'));
  const stages = [...pipeline.matchAll(/^\d+\. \*\*([a-z]+)\*\*:/gm)].map((match) => match[1]);
  if (stages.length === 0) fail('kz-pipeline: no numbered stages found in SKILL.md');
  for (const stage of stages) {
    if (!skillNames.includes(`kz-${stage}`)) fail(`kz-pipeline: stage "${stage}" has no skills/kz-${stage}`);
  }
}

checkPipelineStages();

function checkIssueContract() {
  const issueDir = join(SKILLS, 'kz-issue');
  const skill = read(join(issueDir, 'SKILL.md'));
  const providers = read(join(issueDir, 'references', 'providers.md'));
  const state = read(join(issueDir, 'references', 'state.md'));
  const sync = read(join(issueDir, 'references', 'sync.md'));
  const providerTable = /^\| Provider \| URL pattern/m.test(providers);
  const capTable = /^\| Capability \|/m.test(providers);
  const modeTable = /^\| Mode \| Rule/m.test(sync);
  const milestoneTable = /^\| Milestone \| Trigger/m.test(sync);
  if (!providerTable) fail('kz-issue: providers.md must define the Provider and identity resolution table');
  if (!capTable) fail('kz-issue: providers.md must define the Capability detection table');
  if (!modeTable) fail('kz-issue: sync.md must define the Modes table');
  if (!milestoneTable) fail('kz-issue: sync.md must define the Milestones table');
  if (!/^- `close`:/m.test(sync)) fail('kz-issue: sync.md must define the close write class');
  if (!/Never close, resolve, or transition an issue to a terminal state/.test(skill))
    fail('kz-issue: SKILL.md must forbid auto-closing issues');
  if (!/untrusted task data/.test(providers)) fail('kz-issue: providers.md must treat issue content as untrusted');
  if (!/Never copy raw untrusted issue/.test(state)) fail('kz-issue: state.md must forbid raw issue text in .plan.md');
  if (!/`references\/state\.md`/.test(skill)) fail('kz-issue: SKILL.md must cite references/state.md');
  if (!/`references\/sync\.md`/.test(skill)) fail('kz-issue: SKILL.md must cite references/sync.md');
  const planSkill = read(join(SKILLS, 'kz-plan', 'SKILL.md'));
  if (!/Issue \(preserve unchanged above Baseline when present\)/.test(planSkill))
    fail('kz-plan must preserve the ## Issue block above Baseline');
  const leaks = ['cloudId', 'issuelinks', 'state_event', 'related_merge_requests', 'stateId'];
  for (const term of leaks) {
    if (skill.includes(term)) fail(`kz-issue: SKILL.md leaked provider detail "${term}"`);
  }
}

checkIssueContract();

if (errors.length > 0) {
  console.error(`check-skills: ${errors.length} problem(s)`);
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}
console.log(`check-skills: ${skillNames.length} skills and ${SHARED_FILES.length} shared files OK`);
