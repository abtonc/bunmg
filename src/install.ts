import { run } from "./run.ts"
import type { Flags, InstallSpec } from "./types.ts"
import chalk from "chalk"

export async function installWithBunGlobal(pkgs: InstallSpec[], flags: Flags) {
  if (pkgs.length === 0) {
    console.log("No packages selected to migrate.")
    return
  }

  const specs = pkgs.map((p) => (p.version ? `${p.name}@${p.version}` : p.name))
  console.log(chalk.green(`Found ${specs.length} package(s):`))
  for (const s of specs) console.log(`  - ${s}`)

  if (flags.dryRun) {
    console.log("\n" + chalk.gray("Dry run: would execute:"))
    console.log(chalk.gray(`bun add --global ${specs.join(" ")}`))
    return
  }

  const { exitCode } = await run(["bun", "add", "--global", ...specs], { verbose: flags.verbose })
  if (exitCode === 0) {
    console.log("✅ Migration complete with Bun.")
  } else {
    console.error("Some installations may have failed. Check logs above.")
  }
}

