// Regenerate the error messages shown in mastering-options.qmd.
//
// Each .qmd in _examples/mastering-options/errors/ is a document that should
// fail to render. This script renders each one and saves what Quarto prints
// to <name>.out.txt next to it. It also writes the Quarto version to
// _variables.yml as `error-messages-version`, which the chapter shows with the
// var shortcode.
//
// The errors folder has its own _quarto.yml, so each example renders as part
// of a small default project, not the book. A book project reads every
// chapter before it renders any file, so without it the book config would
// apply to the examples, and a render would fail if a chapter includes an
// .out.txt file that doesn't exist yet. That _quarto.yml also sets
// `render: []`, so the small project doesn't read the other examples (one bad
// front matter would break every render).
//
// Run with: quarto run scripts/update-error-output.ts
// Then review the changes with: git diff _examples/mastering-options/errors/

import { existsSync, walkSync } from "stdlib/fs";
import { basename, dirname, fromFileUrl, join, resolve } from "stdlib/path";

const projectDir = resolve(dirname(fromFileUrl(import.meta.url)), "..");
const examplesDir = join(projectDir, "_examples", "mastering-options", "errors");
const variablesFile = join(projectDir, "_variables.yml");
const versionKey = "error-messages-version";

const binPath = Deno.env.get("QUARTO_BIN_PATH");
const quarto = binPath ? join(binPath, "quarto") : "quarto";
const decoder = new TextDecoder();

function run(args: string[], cwd: string) {
  return new Deno.Command(quarto, {
    args,
    cwd,
    env: { NO_COLOR: "1" },
    stdout: "piped",
    stderr: "piped",
  }).outputSync();
}

function clean(text: string): string {
  const lines = text
    // deno-lint-ignore no-control-regex
    .replace(/\x1b\[[0-9;]*m/g, "")
    .replaceAll("\r\n", "\n")
    .split("\n");
  // The stack trace has local paths and changes between builds.
  const stack = lines.findIndex((line) => line.startsWith("Stack trace:"));
  const kept = stack === -1 ? lines : lines.slice(0, stack);
  return kept.join("\n").trimEnd() + "\n";
}

if (!existsSync(join(examplesDir, "_quarto.yml"))) {
  console.error(
    `Error: ${examplesDir}/_quarto.yml is missing. Without it, the ` +
      "examples render as part of the book.",
  );
  Deno.exit(1);
}

const version = decoder.decode(run(["--version"], projectDir).stdout).trim();
console.log(`Quarto ${version}`);

const failures: string[] = [];
const sources = [...walkSync(examplesDir, {
  exts: [".qmd"],
  includeDirs: false,
  maxDepth: 1,
})].map((entry) => basename(entry.path)).sort();

for (const source of sources) {
  const name = basename(source, ".qmd");
  const result = run(["render", source], examplesDir);

  // Remove any output, in case an example renders without an error.
  for (const output of [`${name}.html`, `${name}_files`]) {
    const path = join(examplesDir, output);
    if (existsSync(path)) Deno.removeSync(path, { recursive: true });
  }

  if (result.success) {
    failures.push(source);
    console.error(`  ${source}: rendered without an error.`);
    continue;
  }

  Deno.writeTextFileSync(
    join(examplesDir, `${name}.out.txt`),
    clean(decoder.decode(result.stderr)),
  );
  console.log(`  ${source} -> ${name}.out.txt`);
}

// Update the version line in _variables.yml, and keep all other lines.
const line = `${versionKey}: "${version}"`;
const current = existsSync(variablesFile)
  ? Deno.readTextFileSync(variablesFile)
  : "";
const pattern = new RegExp(`^${versionKey}:.*$`, "m");
const updated = pattern.test(current)
  ? current.replace(pattern, line)
  : current + (current === "" || current.endsWith("\n") ? "" : "\n") +
    line + "\n";
Deno.writeTextFileSync(variablesFile, updated);
console.log(`_variables.yml: ${line}`);

if (failures.length > 0) {
  console.error(
    `\nError: ${failures.length} example(s) no longer fail to render. ` +
      "Update the examples and the text in mastering-options.qmd.",
  );
  Deno.exit(1);
}
