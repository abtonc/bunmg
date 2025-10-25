# bunmg

Migrate all your global packages from npm, yarn, and pnpm to bun.

To install dependencies:

```bash
bun install
```

Usage

- List what would be migrated (no changes):
  - `bun index.ts --dry-run`
- Migrate global npm packages to Bun (prompt to confirm):
  - `bun index.ts`
- Skip confirmation and show verbose logs:
  - `bun index.ts --yes --verbose`

Interactive mode

- Choose managers (npm, pnpm) and select individual packages to migrate. Duplicates across managers are merged and the highest version is installed exactly once.
- Non-interactive options:
  - `--from npm,pnpm` to skip the manager prompt.
  - `--yes` selects all defaults (all packages) and proceeds without prompts.

Notes

- Yarn Berry (v2+) has no global installs, so it is intentionally excluded.
