import type { DetectedPackage, InstallSpec } from "./types.ts"
import semver from "semver"

export const DEFAULT_EXCLUDES = new Set([
  "npm",
  "corepack",
  "bun",
  "yarn",
  "pnpm",
])

export function isValidPackageName(name: string) {
  return /^[@a-z0-9_.\-]+\/?[a-z0-9_.\-]*$/i.test(name)
}

export function mergeByHighestVersion(items: DetectedPackage[]): { merged: InstallSpec[]; duplicates: Record<string, string[]> } {
  const map = new Map<string, { version?: string; sources: Set<string> }>()
  for (const it of items) {
    if (!isValidPackageName(it.name)) continue
    const prev = map.get(it.name)
    if (!prev) {
      map.set(it.name, { version: it.version, sources: new Set([it.source]) })
      continue
    }
    // Track sources
    prev.sources.add(it.source)
    // Decide version
    const a = prev.version
    const b = it.version
    if (!a) {
      prev.version = b
      continue
    }
    if (!b) continue

    const va = semver.valid(a)
    const vb = semver.valid(b)
    if (va && vb) {
      if (semver.gt(vb, va)) prev.version = b
    } else if (!va && vb) {
      prev.version = b
    } else if (va && !vb) {
      // keep a
    } else {
      // neither is semver-valid; keep the longer/lexicographically greater as a naive heuristic
      if (b.length > a.length || b > a) prev.version = b
    }
  }

  const duplicates: Record<string, string[]> = {}
  for (const [name, { sources }] of map) {
    if (sources.size > 1) duplicates[name] = Array.from(sources)
  }

  return {
    merged: Array.from(map, ([name, { version }]) => ({ name, version })),
    duplicates,
  }
}

