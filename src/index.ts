import chalk from "chalk"
import { parseArgs, printHelp } from "./args.ts"
import { detectGlobals } from "./detect/index.ts"
import type { DetectedPackage, PackageManager } from "./types.ts"
import { mergeByHighestVersion, DEFAULT_EXCLUDES } from "./util.ts"
import { confirmProceed, selectManagers, selectPackages } from "./ui.ts"
import { installWithBunGlobal } from "./install.ts"

export async function main() {
  const flags = parseArgs(Bun.argv.slice(2))
  if (flags.help) {
    printHelp()
    return
  }

  // Choose managers
  const managers = await selectManagers(flags.from, flags.yes)
  const managersText = managers.join(", ")
  console.log(chalk.cyan(`Detecting global packages from: ${managersText}`))

  // Detect globals
  const allDetected = await detectGlobals(managers as PackageManager[], flags.verbose)

  // Filter excludes (safety)
  const filtered: DetectedPackage[] = allDetected.filter((p) => !DEFAULT_EXCLUDES.has(p.name))
  if (filtered.length === 0) {
    console.log("No eligible global packages found.")
    return
  }

  // Let user select (default all)
  const selected = await selectPackages(filtered, flags.yes)
  if (selected.length === 0) {
    console.log("No packages selected.")
    return
  }

  // Merge duplicates; prefer highest version
  const { merged, duplicates } = mergeByHighestVersion(selected)
  if (Object.keys(duplicates).length > 0) {
    console.log(chalk.gray("Duplicates detected across managers (installing once with highest version):"))
    for (const [name, sources] of Object.entries(duplicates)) {
      console.log(chalk.gray(`  - ${name} from ${sources.join(", ")}`))
    }
  }

  // Confirm
  const ok = await confirmProceed(merged.length, flags.yes)
  if (!ok) {
    console.log("Aborted.")
    return
  }

  // Install
  await installWithBunGlobal(merged, flags)
}
