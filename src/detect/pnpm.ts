import { run } from "../run.ts"
import type { DetectedPackage } from "../types.ts"
import { DEFAULT_EXCLUDES, isValidPackageName } from "../util.ts"

// Attempt to parse pnpm JSON output across versions
function parsePnpmJson(text: string): { name: string; version?: string }[] {
  let data: any
  try {
    data = JSON.parse(text)
  } catch {
    return []
  }
  const acc: { name: string; version?: string }[] = []

  const pushDep = (name: string, version?: string) => {
    if (!name || DEFAULT_EXCLUDES.has(name) || !isValidPackageName(name)) return
    acc.push({ name, version })
  }

  if (Array.isArray(data)) {
    for (const item of data) {
      // Newer pnpm: array with objects; top level in each has dependencies as object
      if (item && typeof item === "object") {
        if (item.dependencies && typeof item.dependencies === "object") {
          for (const [name, meta] of Object.entries<any>(item.dependencies)) {
            const version = typeof meta === "string" ? meta : meta?.version
            pushDep(name, version)
          }
        }
        if (item.name) pushDep(item.name, item.version)
      }
    }
  } else if (data && typeof data === "object") {
    if (data.dependencies && typeof data.dependencies === "object") {
      for (const [name, meta] of Object.entries<any>(data.dependencies)) {
        const version = typeof meta === "string" ? meta : meta?.version
        pushDep(name, version)
      }
    }
  }

  return acc
}

function parsePnpmText(text: string): { name: string; version?: string }[] {
  const acc: { name: string; version?: string }[] = []
  const re = /(^|\s|[+├└─])([@a-z0-9_.\-\/]+)@((?:\d+\.){2}\d+(?:[-+][\w.]+)?)/gim
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    const name = m[2]
    const version = m[3]
    if (DEFAULT_EXCLUDES.has(name) || !isValidPackageName(name)) continue
    acc.push({ name, version })
  }
  return acc
}

export async function detectPnpmGlobals(verbose = false): Promise<DetectedPackage[]> {
  // Prefer JSON output
  const json = await run(["pnpm", "ls", "-g", "--depth=0", "--json"], { verbose, allowFail: true })
  const jsonParsed = parsePnpmJson(json.stdout)
  if (jsonParsed.length > 0) {
    return jsonParsed.map((p) => ({ ...p, source: "pnpm" as const }))
  }
  // Fallback to text parsing
  const text = await run(["pnpm", "ls", "-g", "--depth=0"], { verbose, allowFail: true })
  const textParsed = parsePnpmText(text.stdout)
  return textParsed.map((p) => ({ ...p, source: "pnpm" as const }))
}

