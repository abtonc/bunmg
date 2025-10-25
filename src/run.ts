export async function run(cmd: string[], opts?: { allowFail?: boolean; verbose?: boolean }) {
  const p = Bun.spawn(cmd, {
    stdout: "pipe",
    stderr: "pipe",
  })
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(p.stdout).text(),
    new Response(p.stderr).text(),
    p.exited,
  ])
  if (opts?.verbose) {
    console.error(`$ ${cmd.join(" ")}`)
    if (stdout.trim()) console.error(stdout.trim())
    if (stderr.trim()) console.error(stderr.trim())
  }
  if (exitCode !== 0 && !opts?.allowFail) {
    throw new Error(`Command failed (${exitCode}): ${cmd.join(" ")}${stderr ? "\n" + stderr : ""}`)
  }
  return { stdout, stderr, exitCode }
}

