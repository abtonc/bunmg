import type { Flags, PackageManager } from "./types.ts"

const ALLOWED_MANAGERS: ReadonlySet<PackageManager> = new Set(["npm", "pnpm"]) as const

export function parseArgs(argv: string[]): Flags {
  let dryRun = false
  let yes = false
  let verbose = false
  let help = false
  let from: PackageManager[] | undefined

  for (const a of argv) {
    if (a === "--dry-run" || a === "-n") dryRun = true
    else if (a === "--yes" || a === "-y") yes = true
    else if (a === "--verbose" || a === "-v") verbose = true
    else if (a === "--help" || a === "-h") help = true
    else if (a.startsWith("--from")) {
      const [, value] = a.includes("=") ? a.split("=", 2) : [a, ""]
      const next = value || ""
      if (next) {
        const parts = next.split(",").map((s) => s.trim()).filter(Boolean)
        const selected = parts.filter((p): p is PackageManager => ALLOWED_MANAGERS.has(p as PackageManager))
        if (selected.length > 0) from = selected
      }
    }
  }
  return { dryRun, yes, verbose, help, from }
}

export function printHelp() {
  console.log(`bunmg - migrate global packages to Bun

Usage:
  bun index.ts [options]

Options:
  -n, --dry-run         Print actions without installing
  -y, --yes             Skip all prompts (accept defaults)
  -v, --verbose         Show underlying command output
  -h, --help            Show this help
      --from <list>     Comma-separated managers to migrate from (npm,pnpm)

Notes:
  - Yarn Berry (v2+) has no global installs, so it is not included.
`)
}

