import { run } from "../run.ts"
import type { DetectedPackage } from "../types.ts"
import { DEFAULT_EXCLUDES, isValidPackageName } from "../util.ts"

type NpmLsJson = {
  dependencies?: Record<string, { version?: string } | undefined>
}

export async function detectNpmGlobals(verbose = false): Promise<DetectedPackage[]> {
  const { stdout } = await run(["npm", "ls", "-g", "--depth=0", "--json"], { verbose })
  let parsed: NpmLsJson = {}
  try {
    parsed = JSON.parse(stdout || "{}")
  } catch {
    // ignore parse errors; return empty
    return []
  }
  const deps = parsed.dependencies || {}
  const out: DetectedPackage[] = []
  for (const [name, meta] of Object.entries(deps)) {
    if (DEFAULT_EXCLUDES.has(name)) continue
    if (!isValidPackageName(name)) continue
    out.push({ name, version: meta?.version, source: "npm" })
  }
  return out
}

