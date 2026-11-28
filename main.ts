// Deal Scout hand-in: stage the static site and its screenshots in the
// grader's output directory, then write the dossier the scorer checks.
//
// Runs under Node 22 with the standard library only. No network, no clock,
// no randomness: the same repository always stages the same bytes, so the
// grader's two runs agree.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { buildDossier } from "./vendor/makefun-frontend.ts";

// The repository root is the directory this file lives in. In the grader
// that is the read-only /bot checkout; locally it is the working copy.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output.
const stageDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

// The dossier caps are this bounty's gate limits: the text cap shapes the
// dossier bytes, the rest only refuse an over-limit hand-in.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
};

function stageDirectory(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) {
    throw new Error(`missing ${name}/ in ${repoRoot}`);
  }
  cpSync(from, join(stageDir, name), { recursive: true });
}

function handIn(): void {
  // The grader hands us an empty writable output dir; just make sure it
  // exists. Never remove it: its parent directory is not writable by the
  // grader's user, so removing it fails and the whole run exits 1.
  mkdirSync(stageDir, { recursive: true });

  stageDirectory("app");
  stageDirectory("screenshots");

  // buildDossier reads only the staged files and returns the canonical
  // dossier bytes; write them exactly as returned, nothing added.
  const dossier = buildDossier(stageDir, dossierCaps);
  writeFileSync(join(stageDir, "dossier.json"), dossier);
}

try {
  handIn();
} catch (err) {
  console.error(`deal-scout hand-in failed: ${(err as Error).message}`);
  process.exit(1);
}
