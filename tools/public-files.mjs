// Review the tracked history without printing matching text or sending files elsewhere.
import { execFileSync } from 'node:child_process';
process.env.LC_ALL = 'C';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
const files = git('rev-list', '--objects', '--all').split('\n');
const suspicious = new Set();
const filename = /(^|\/)(\.env($|\.)|\.npmrc$|\.netrc$|\.wrangler\/|id_rsa$|id_ed25519$|credentials\.json$|secrets?\.(json|ya?ml)$)|\.(pem|pfx|p12|key|sqlite|db|ovpn|tfstate|kdbx)$/i;
for (const row of files) {
  const name = row.slice(row.indexOf(' ') + 1);
  if (filename.test(name)) suspicious.add(name);
}
// Match complete provider tokens. A prefix inside a base64 geometry buffer is not a token.
const patterns = [
  '-----BEGIN ([A-Z0-9 ]+ )?PRIVATE KEY-----',
  '(^|[^[:alnum:]_+/])(github_pat_[[:alnum:]_]{30,}|gh[pousr]_[[:alnum:]]{30,}|AKIA[A-Z0-9]{16})([^[:alnum:]_+/]|$)',
  '(^|[^[:alnum:]_+/])(sk-(proj-)?[a-zA-Z0-9_-]{32,}|AIza[[:alnum:]_-]{35}|xox[baprs]-[[:alnum:]-]{15,})([^[:alnum:]_+/]|$)',
  '(https?|postgres(ql)?|mysql|mongodb)://[^ /:@]+:[^ /@]{6,}@',
  '(api[_-]?key|secret[_-]?key|client[_-]?secret|auth[_-]?token|password)[[:space:]"\x27]*[:=][[:space:]]*["\x27][A-Za-z0-9.+/_=-]{15,}',
];
const commits = git('rev-list', '--all').trim().split('\n');
for (const revision of commits) {
  const paths = git('diff-tree', '--root', '-m', '-r', '--name-only', '--no-commit-id', '--diff-filter=AMT', '-z', revision).split('\0').filter(Boolean);
  for (let i = 0; i < paths.length; i += 900) {
    try {
      const hits = git('grep', '-IlEi', ...patterns.flatMap(s => ['-e', s]), revision, '--', ...paths.slice(i, i + 900));
      for (const hit of hits.trim().split('\n')) suspicious.add(hit.slice(41));
    } catch (e) { if (e.status !== 1) throw e; }
  }
}
console.log('Revisions checked:', commits.length);
if (suspicious.size) {
  for (const name of suspicious) console.log('Review file:', name);
  process.exitCode = 1;
}
