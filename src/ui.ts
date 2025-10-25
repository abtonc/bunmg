import prompts from "prompts"
import chalk from "chalk"
import type { DetectedPackage, ManagersSelection, PackageManager } from "./types.ts"

export async function selectManagers(defaults?: ManagersSelection, nonInteractive = false): Promise<ManagersSelection> {
  const choices = [
    { title: "npm", value: "npm", selected: true },
    { title: "pnpm", value: "pnpm", selected: true },
  ] as const

  if (defaults && defaults.length) return defaults
  if (nonInteractive) return ["npm", "pnpm"]

  const res = await prompts(
    {
      type: "multiselect",
      name: "managers",
      message: chalk.cyan("Which package managers do you want to migrate from?"),
      choices: choices as any,
      hint: "Space to select, Enter to confirm",
      min: 1,
    },
    {
      onCancel: () => {
        process.stdout.write("Aborted.\n")
        process.exit(1)
      },
    },
  )
  return (res.managers ?? ["npm", "pnpm"]) as PackageManager[]
}

export async function selectPackages(pkgs: DetectedPackage[], nonInteractive = false): Promise<DetectedPackage[]> {
  if (nonInteractive) return pkgs

  const message = [
    chalk.cyan("Select packages to migrate"),
    chalk.gray("(duplicates merged; highest version will be installed once)"),
  ].join(" \n")

  const choices = pkgs.map((p) => ({
    title: `${p.name}${p.version ? chalk.gray("@" + p.version) : ""}${chalk.gray(" from " + p.source)}`,
    value: `${p.name}@@${p.version ?? ""}@@${p.source}`,
    selected: true,
  }))

  const res = await prompts(
    {
      type: "multiselect",
      name: "selected",
      message,
      choices,
      hint: "Space to select, Enter to confirm",
    },
    {
      onCancel: () => {
        process.stdout.write("Aborted.\n")
        process.exit(1)
      },
    },
  )

  const set = new Set<string>(res.selected || [])
  return pkgs.filter((p) => set.has(`${p.name}@@${p.version ?? ""}@@${p.source}`))
}

export async function confirmProceed(count: number, nonInteractive = false): Promise<boolean> {
  if (nonInteractive) return true
  const res = await prompts({
    type: "confirm",
    name: "ok",
    message: chalk.yellow(`Proceed to install ${count} package(s) globally with Bun?`),
    initial: true,
  })
  return !!res.ok
}

