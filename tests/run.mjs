import ts from "typescript";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { spawnSync } from "node:child_process";
// Compile just the repository contract tests with the project's declared TS dependency.
const root = process.cwd();
const out = resolve(".test-build");
const visited = new Set();
function compile(file) {
  if (visited.has(file)) return;
  visited.add(file);
  let source = readFileSync(file, "utf8");
  source = source.replace(
    /import seed from[^\n]+/,
    `const seed = ${readFileSync(resolve(root, "src/lib/data/seed.json"), "utf8")};`,
  );
  source = source.replace(/(from\s+['"])([^'"]+)(['"])/g, (all, a, id, b) => {
    if (!id.startsWith(".") && !id.startsWith("@/")) return all;
    let target = id.startsWith("@/")
      ? resolve(root, "src", id.slice(2))
      : resolve(dirname(file), id);
    target = target.replace(/\.ts$/, "") + ".ts";
    compile(target);
    let link = relative(dirname(file), target).replace(/\.ts$/, ".mjs");
    if (!link.startsWith(".")) link = "./" + link;
    return a + link + b;
  });
  const output = resolve(out, relative(root, file).replace(/\.ts$/, ".mjs"));
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(
    output,
    ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    }).outputText,
  );
}
compile(resolve("tests/repository.test.ts"));
const r = spawnSync(process.execPath, ["--test", resolve(out, "tests/repository.test.mjs")], {
  stdio: "inherit",
});
process.exit(r.status ?? 1);
