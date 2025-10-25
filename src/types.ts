export type PackageManager = "npm" | "pnpm"

export type DetectedPackage = {
  name: string
  version?: string
  source: PackageManager
}

export type InstallSpec = {
  name: string
  version?: string
}

export type Flags = {
  dryRun: boolean
  yes: boolean
  verbose: boolean
  from?: PackageManager[]
  help?: boolean
}

export type ManagersSelection = PackageManager[]

