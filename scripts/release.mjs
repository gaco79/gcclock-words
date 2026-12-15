// Cut a release: bump package.json, regenerate CHANGELOG.md with git-cliff,
// commit, create an annotated tag carrying the release notes, and push.
//
// Usage: pnpm release [version] [--dry-run] [--no-push]
// With no version, git-cliff works out the next one from conventional commits.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const dryRun = flags.has('--dry-run');
const push = !flags.has('--no-push');

const run = (cmd, cmdArgs, opts = {}) =>
  execFileSync(cmd, cmdArgs, {
    encoding: 'utf8',
    ...opts,
  }).trim();
const git = (...a) => run('git', a);
const cliff = (...a) => run('git', ['cliff', ...a], { stdio: ['ignore', 'pipe', 'ignore'] });

if (!dryRun && git('branch', '--show-current') === 'main') {
  console.error('Never release from main. Run this on the PR branch.');
  process.exit(1);
}
if (!dryRun && git('status', '--porcelain')) {
  console.error('Working tree is not clean. Commit or stash your changes first.');
  process.exit(1);
}

const version = args.find((a) => !a.startsWith('--')) ?? cliff('--bumped-version');
if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) {
  console.error(`Invalid version "${version}"`);
  process.exit(1);
}
if (git('tag', '--list', version)) {
  console.error(`Tag ${version} already exists.`);
  process.exit(1);
}

const notes = cliff('--unreleased', '--tag', version, '--strip', 'header');
console.log(`Releasing ${version}\n\n${notes}\n`);
if (dryRun) process.exit(0);

// Edit the version in place so the file's formatting and line endings are untouched.
const pkg = readFileSync('package.json', 'utf8');
writeFileSync('package.json', pkg.replace(/("version":\s*")[^"]*(")/, `$1${version}$2`));
cliff('--tag', version, '--output', 'CHANGELOG.md');
git('add', 'package.json', 'CHANGELOG.md');
git('commit', '-m', `chore: release ${version}`);

const msgFile = join(mkdtempSync(join(tmpdir(), 'release-')), 'msg.txt');
writeFileSync(msgFile, `Release ${version}\n\n${notes}\n`);
git('tag', '-a', version, '-F', msgFile);

if (push) {
  git('push', '--follow-tags');
  console.log(`Pushed ${version}; the release workflow will create a draft GitHub release.`);
} else {
  console.log(`Created ${version} locally. Run: git push --follow-tags`);
}
