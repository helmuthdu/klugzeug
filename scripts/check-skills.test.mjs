import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function withFixture(run) {
  const root = mkdtempSync(join(tmpdir(), 'klugzeug-skills-test-'));
  try {
    mkdirSync(join(root, 'scripts'));
    cpSync(join(ROOT, 'scripts', 'check-skills.mjs'), join(root, 'scripts', 'check-skills.mjs'));
    cpSync(join(ROOT, 'shared'), join(root, 'shared'), { recursive: true, verbatimSymlinks: true });
    cpSync(join(ROOT, 'skills'), join(root, 'skills'), { recursive: true, verbatimSymlinks: true });
    cpSync(join(ROOT, '.claude', 'skills'), join(root, '.claude', 'skills'), { recursive: true, verbatimSymlinks: true });
    cpSync(join(ROOT, 'docs'), join(root, 'docs'), { recursive: true });
    cpSync(join(ROOT, 'AGENTS.md'), join(root, 'AGENTS.md'));
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function check(root, ...args) {
  return spawnSync(process.execPath, [join(root, 'scripts', 'check-skills.mjs'), ...args], { encoding: 'utf8' });
}

function edit(path, change) {
  writeFileSync(path, change(readFileSync(path, 'utf8')));
}

function assertFails(root, pattern) {
  const result = check(root);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, pattern);
}

test('the repository passes its own checks', () => {
  const result = spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-skills.mjs')], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('reports profile keys that no rule reads', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-review', 'references', 'perf.md'), (text) => text.replaceAll('**Bundle budget**', 'Bundle budget'));
    assertFails(root, /profile key "Bundle budget" is not read/);
  });
});

test('reports reference files that cite sibling skills', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-review', 'references', 'consistency.md'), (text) =>
      text.replace('`references/reuse-check.md`', '`../kz-build/references/reuse-check.md`'),
    );
    assertFails(root, /cites a sibling skill/);
  });
});

test('accepts nested metadata in frontmatter', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-docs', 'SKILL.md'), (text) =>
      text.replace('name: kz-docs', 'name: kz-docs\nmetadata:\n  version: "1"'),
    );
    const result = check(root);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  });
});

test('reports reuse-check copy drift and --fix repairs it', () => {
  withFixture((root) => {
    const copy = join(root, 'skills', 'kz-review', 'references', 'reuse-check.md');
    edit(copy, (text) => `${text}\nDrift\n`);
    assertFails(root, /kz-review: references\/reuse-check\.md differs from shared\/reuse-check\.md/);
    const fixed = check(root, '--fix');
    assert.equal(fixed.status, 0, fixed.stdout + fixed.stderr);
  });
});

test('reports shared reference copies that differ from their source, and --fix repairs them', () => {
  withFixture((root) => {
    const contract = join(root, 'skills', 'kz-build', 'references', 'contract.md');
    edit(contract, (text) => `${text}\nChanged copy\n`);
    assertFails(root, /kz-build: references\/contract\.md differs from shared\/contract\.md/);
    const fixed = check(root, '--fix');
    assert.equal(fixed.status, 0, fixed.stdout + fixed.stderr);
    assert.equal(readFileSync(contract, 'utf8'), readFileSync(join(root, 'shared', 'contract.md'), 'utf8'));
  });
});

test('rejects shared references that cannot be packaged independently', () => {
  withFixture((root) => {
    const contract = join(root, 'skills', 'kz-build', 'references', 'contract.md');
    unlinkSync(contract);
    symlinkSync('../../../shared/contract.md', contract);
    assertFails(root, /kz-build: references\/contract\.md must be a regular file/);
  });
});

test('reports reference files that SKILL.md does not cite', () => {
  withFixture((root) => {
    writeFileSync(join(root, 'skills', 'kz-docs', 'references', 'unused.md'), '# Unused\n');
    assertFails(root, /kz-docs: references\/unused\.md is not cited by SKILL\.md/);
  });
});

test('reports cited files and sibling skills that do not exist', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-plan', 'SKILL.md'), (text) => text.replace('`../kz-review/SKILL.md`', '`../kz-reviewer/SKILL.md`'));
    assertFails(root, /kz-plan: cites sibling skill "kz-reviewer", which does not exist/);
    edit(join(root, 'skills', 'kz-build', 'SKILL.md'), (text) => `${text}\nSee \`references/missing.md\`.\n`);
    assertFails(root, /kz-build: cited file does not exist: references\/missing\.md/);
  });
});

test('reports markers and plan statuses outside the contract vocabulary', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-test', 'SKILL.md'), (text) => `${text}\nMark it [TODO] and \`— SHIPPED\`.\n`);
    const result = check(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /unknown marker \[TODO\]/);
    assert.match(result.stderr, /unknown plan status "— SHIPPED"/);
  });
});

test('reports descriptions that do not say when to use the skill', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-docs', 'SKILL.md'), (text) =>
      text.replace(/description: .*\n/, 'description: Writes documentation.\n'),
    );
    assertFails(root, /kz-docs: description must state when to use the skill/);
  });
});

test('reports a SKILL.md that does not cite the shared contract', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-test', 'SKILL.md'), (text) =>
      text.replace('Read `references/contract.md` next to this SKILL.md and', 'Read'),
    );
    assertFails(root, /kz-test: SKILL\.md must tell the agent to read `references\/contract\.md`/);
  });
});

test('reports a missing argument-hint', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-onboard', 'SKILL.md'), (text) =>
      text.replace(/^argument-hint: .*\n/m, ''),
    );
    assertFails(root, /kz-onboard: frontmatter argument-hint is missing/);
  });
});

test('reports delivery when kz-deliver drops a review verdict gate', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-deliver', 'SKILL.md'), (text) => text.replaceAll('Block', 'Stopped'));
    assertFails(root, /kz-deliver must gate on the "Block" verdict/);
  });
});

test('rejects angle brackets in skill descriptions', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-docs', 'SKILL.md'), (text) =>
      text.replace(/description: /, 'description: Use <scope> when '),
    );
    assertFails(root, /description must not contain angle brackets/);
  });
});

test('rejects nested reference directories', () => {
  withFixture((root) => {
    mkdirSync(join(root, 'skills', 'kz-docs', 'references', 'nested'));
    writeFileSync(join(root, 'skills', 'kz-docs', 'references', 'nested', 'extra.md'), '# Extra\n');
    assertFails(root, /references\/nested\/ must not nest/);
  });
});

test('reports kz-issue when auto-close is removed from SKILL.md', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-issue', 'SKILL.md'), (text) =>
      text.replace(/Never close, resolve, or transition an issue to a terminal state[^\n]*\n/, ''),
    );
    assertFails(root, /kz-issue: SKILL\.md must forbid auto-closing issues/);
  });
});

test('reports kz-pipeline stages that have no matching skill', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-pipeline', 'SKILL.md'), (text) => text.replace('**test**:', '**audit**:'));
    assertFails(root, /kz-pipeline: stage "audit" has no skills\/kz-audit/);
  });
});

test('rejects snippets that pre-approve breaking changes', () => {
  withFixture((root) => {
    edit(join(root, 'docs', 'snippets.md'), (text) => `${text}\nBreaking changes are acceptable.\n`);
    assertFails(root, /snippets must not pre-approve breaking changes/);
  });
});

test('rejects snippet text blocks that do not start with /kz-', () => {
  withFixture((root) => {
    edit(join(root, 'docs', 'snippets.md'), (text) =>
      text.replace(
        '/kz-review greenfield [path]',
        'Run a greenfield review on the path below.',
      ),
    );
    assertFails(root, /snippet text block must start with a \/kz- invocation/);
  });
});

test('enforces spec-valid frontmatter', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-docs', 'SKILL.md'), (text) => text.replace('name: kz-docs', 'name: kz-docs\ntrigger: always'));
    assertFails(root, /kz-docs: unknown frontmatter field "trigger"/);
  });
});

test('rejects unknown frontmatter keys with underscores', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-docs', 'SKILL.md'), (text) => text.replace('name: kz-docs', 'name: kz-docs\ntrigger_name: always'));
    assertFails(root, /kz-docs: unknown frontmatter field "trigger_name"/);
  });
});

test('enforces the SKILL.md word budget', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-deliver', 'SKILL.md'), (text) => `${text}\n${'word '.repeat(900)}\n`);
    assertFails(root, /kz-deliver: SKILL\.md body is \d+ words/);
  });
});

test('reports snippets that invoke unknown skills or modes', () => {
  withFixture((root) => {
    edit(join(root, 'docs', 'snippets.md'), (text) =>
      text.replace('/kz-review pr [', '/kz-review audit [').replace('/kz-test [path]', '/kz-tests [path]'),
    );
    const result = check(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /"audit" is not a mode in kz-review's argument-hint/);
    assert.match(result.stderr, /unknown skill \/kz-tests/);
  });
});

test('does not accept argument-hint placeholders as snippet modes', () => {
  withFixture((root) => {
    edit(join(root, 'docs', 'snippets.md'), (text) => `${text}\n/kz-test path\n`);
    const result = check(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /"path" is not a mode in kz-test's argument-hint/);
  });
});

test('accepts a standalone explicit argument-hint mode', () => {
  withFixture((root) => {
    edit(join(root, 'docs', 'snippets.md'), (text) => `${text}\n/kz-test audit-only\n`);
    const result = check(root);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  });
});

test('does not accept descriptive argument-hint alternatives as snippet modes', () => {
  withFixture((root) => {
    edit(join(root, 'docs', 'snippets.md'), (text) => `${text}\n/kz-build plan\n`);
    const result = check(root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /"plan" is not a mode in kz-build's argument-hint/);
  });
});

test('independently packaged skills contain their required shared references', () => {
  const output = mkdtempSync(join(tmpdir(), 'klugzeug-skills-package-'));
  try {
    for (const entry of readdirSync(join(ROOT, 'skills'), { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const source = join(ROOT, 'skills', entry.name);
      const dest = join(output, entry.name);
      cpSync(source, dest, {
        recursive: true,
        filter(path) {
          if (!lstatSync(path).isSymbolicLink()) return true;
          const target = relative(source, realpathSync(path));
          return target !== '..' && !target.startsWith(`..${sep}`) && !isAbsolute(target);
        },
      });
      assert.ok(existsSync(join(dest, 'references', 'contract.md')), `${entry.name} is missing its contract`);
      if (existsSync(join(source, 'references', 'browser-verification.md'))) {
        assert.ok(existsSync(join(dest, 'references', 'browser-verification.md')), `${entry.name} is missing browser verification`);
      }
      if (existsSync(join(source, 'references', 'reuse-check.md'))) {
        assert.ok(existsSync(join(dest, 'references', 'reuse-check.md')), `${entry.name} is missing reuse-check`);
      }
    }
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
});

test('reports AGENTS.md profile keys that the template does not define', () => {
  withFixture((root) => {
    edit(join(root, 'AGENTS.md'), (text) => text.replace('- **None**: ', '- **None**: Reactivity model, '));
    assertFails(root, /AGENTS\.md: profile key "Reactivity model" is not in profile-template\.md/);
    edit(join(root, 'AGENTS.md'), (text) =>
      text.replace('- **None**: Reactivity model, ', '- **None**: ').replace('| Test (all) |', '| Error types | `AppError` |\n| Test (all) |'),
    );
    assertFails(root, /AGENTS\.md: profile key "Error types" is not in profile-template\.md/);
  });
});

test('reports template keys missing from the AGENTS.md profile', () => {
  withFixture((root) => {
    edit(join(root, 'AGENTS.md'), (text) => text.replace(/^\| Commit convention \|.*\n/m, ''));
    assertFails(root, /AGENTS\.md: profile key "Commit convention" has no value and is not on the None line/);
  });
});

test('reports a composition cycle between skills', () => {
  withFixture((root) => {
    edit(join(root, 'skills', 'kz-review', 'SKILL.md'), (text) => `${text}\nFor a worklist, load \`../kz-plan/SKILL.md\`.\n`);
    assertFails(root, /composition cycle: .*kz-plan -> kz-review -> kz-plan|composition cycle: .*kz-review -> kz-plan -> kz-review/);
  });
});

test('reports project skill links that are missing, wrong, or stale', () => {
  withFixture((root) => {
    const links = join(root, '.claude', 'skills');
    unlinkSync(join(links, 'kz-build'));
    assertFails(root, /\.claude\/skills\/kz-build must be a symlink to \.\.\/\.\.\/skills\/kz-build/);
    symlinkSync('../../skills/kz-docs', join(links, 'kz-build'));
    assertFails(root, /\.claude\/skills\/kz-build must be a symlink/);
    unlinkSync(join(links, 'kz-build'));
    symlinkSync('../../skills/kz-build', join(links, 'kz-build'));
    symlinkSync('../../skills/kz-gone', join(links, 'kz-gone'));
    assertFails(root, /\.claude\/skills\/kz-gone matches no skill/);
  });
});

test('removed profile keys are not read anywhere', () => {
  const removed = [
    'Query helper', 'Interaction helper', 'Network helper', 'Visual baseline', 'Reactivity model',
    'Translation mechanism', 'Error types', 'Return-shape convention', 'Query key convention',
    'Large-list approach', 'PR template', 'Runtime and package manager',
  ];
  const files = [join(ROOT, 'README.md'), join(ROOT, 'docs', 'snippets.md')];
  for (const dir of [join(ROOT, 'shared'), ...readdirSync(join(ROOT, 'skills')).map((name) => join(ROOT, 'skills', name))]) {
    for (const entry of readdirSync(dir, { recursive: true })) if (String(entry).endsWith('.md')) files.push(join(dir, String(entry)));
  }
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const key of removed) assert.ok(!text.includes(`**${key}**`), `${relative(ROOT, file)} still reads **${key}**`);
  }
});
