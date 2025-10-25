import type { DetectedPackage, PackageManager } from "../types.ts"
import { detectNpmGlobals } from "./npm.ts"
import { detectPnpmGlobals } from "./pnpm.ts"

export async function detectGlobals(managers: PackageManager[], verbose = false): Promise<DetectedPackage[]> {
  const tasks = managers.map(async (m) => {
    if (m === "npm") return detectNpmGlobals(verbose)
    if (m === "pnpm") return detectPnpmGlobals(verbose)
    return [] as DetectedPackage[]
  })
  const lists = await Promise.all(tasks)
  return lists.flat()
}

