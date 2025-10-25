# AGENTS.md

Purpose
- `bunmg` is a small CLI to migrate globally installed npm packages to Bun’s global installs.
- Keep the tool minimal, fast, and dependency‑free using Bun primitives.

Scope & Conventions
- Use Bun at all times: run code with `bun`, spawn processes with `Bun.spawn`, and avoid Node‑specific shims.
- TypeScript, ESM only. Top‑level `await` is fine.
- No external runtime dependencies; prefer standard APIs and Bun’s built‑ins.
- Keep implementations small and readable. Avoid over‑engineering.

CLI Behavior
- Default action: detect globally installed npm packages and install them with Bun globally.
- Exclude package managers and env tooling by default: `npm`, `corepack`, `bun`, `yarn`, `pnpm`.
- Flags:
  - `--dry-run` (`-n`): print actions without installing
  - `--yes` (`-y`): skip confirmation
  - `--verbose` (`-v`): show underlying command output

Development
- Run locally:
  - `bun index.ts` (see `--help` for options)
- Implementation tips:
  - Use `Bun.spawn(["npm", "ls", "-g", "--depth=0", "--json"])` to enumerate global npm packages.
  - Install via a single `bun add --global ...` call when possible.
  - Parse and filter results defensively; skip malformed entries.

Code Style
- Keep functions short and single‑purpose.
- Prefer explicit names; avoid single‑letter vars.
- Log concise, user‑focused output. Don’t spam.

Testing
- Use `--dry-run` for safe, side‑effect‑free checks.
- Use `--verbose` when debugging shell interactions.

Out of Scope
- Yarn/pnpm migration is not implemented unless explicitly requested.
- Do not add CI, formatters, or extra tooling without a request.

