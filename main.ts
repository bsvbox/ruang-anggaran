// Ruang Anggaran — program entry (Node 22, standard library only).
// Menyerahkan situs ke /output: menyalin app/ dan screenshots/ dari repo
// lalu menulis /output/dossier.json dengan library make.fun yang divendor.
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Guard: jangan pernah mengosongkan direktori yang salah. Output harus
// berupa /output grader atau direktori khusus, bukan root repo, root
// filesystem, atau home — membersihkan salah satunya akan menghapus
// sumber situs atau data lain.
const resolvedOut = resolve(out);
const forbidden = new Set([resolve(here), "/", process.env.HOME ?? ""]);
if (forbidden.has(resolvedOut)) {
  throw new Error(`refusing unsafe output dir: ${resolvedOut}`);
}

// Jangan pernah menghapus /output itu sendiri (grader me-mount-nya):
// bersihkan hanya isinya, lalu tulis ulang.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), {
    recursive: true,
  });
}

writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
