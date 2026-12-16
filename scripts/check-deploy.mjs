// `npm run deploy` publica lo que haya en esta carpeta, sin pasar por el CI: si
// no es exactamente `origin/main`, producción recibe algo que nadie revisó (FMC-0055).
import { execFileSync } from "node:child_process";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

if (process.env.FMC_DEPLOY_ANYWAY === "1") {
  console.warn("check-deploy: FMC_DEPLOY_ANYWAY=1, se publica sin comprobar.");
  process.exit(0);
}

const problems = [];

const branch = git("rev-parse", "--abbrev-ref", "HEAD");
if (branch !== "main") problems.push(`estás en "${branch}", no en main`);

if (git("status", "--porcelain") !== "") {
  problems.push("hay cambios sin commit");
}

try {
  git("fetch", "--quiet", "origin", "main");
  const [behind, ahead] = git(
    "rev-list",
    "--left-right",
    "--count",
    "origin/main...HEAD",
  )
    .split(/\s+/)
    .map(Number);
  if (behind > 0) problems.push(`faltan ${behind} commit(s) de origin/main`);
  if (ahead > 0)
    problems.push(`hay ${ahead} commit(s) que no están en origin/main`);
} catch (error) {
  problems.push(
    `no se pudo consultar origin/main (${error.message.split("\n")[0]})`,
  );
}

if (problems.length > 0) {
  console.error(
    "No se publica: el deploy tiene que salir de origin/main tal cual.",
  );
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error(
    "Haz `git switch main && git pull` y vuelve a intentarlo. En una emergencia: FMC_DEPLOY_ANYWAY=1 npm run deploy",
  );
  process.exit(1);
}

console.log("check-deploy: main limpio y al día con origin/main.");
