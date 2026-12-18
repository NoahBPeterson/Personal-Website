// Builds the Lox interpreter (vendor/csLox, a git submodule) to WebAssembly
// for the /loxInterpreter page and puts it in public/lox/, served as-is:
//
//   node scripts/lox-wasm/build.mjs  ->  public/lox/{lox.worker.js,_framework/}
//
// Needs the .NET 10 SDK and the submodule (`git submodule update --init`).
// With --if-missing it does nothing when public/lox/ already exists (for `dev`).
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, "../..");
const out = path.join(site, "public/lox");
const publishDir = path.join(here, "bin/publish");

if (process.argv.includes("--if-missing") && existsSync(path.join(out, "lox.worker.js"))) process.exit(0);

if (!existsSync(path.join(site, "vendor/csLox/Lox/Lox.cs"))) {
	console.error("vendor/csLox is empty: run `git submodule update --init`");
	process.exit(1);
}
try {
	execFileSync("dotnet", ["--version"], { stdio: "ignore" });
} catch {
	console.error("The .NET 10 SDK is needed to build the Lox interpreter (https://dot.net)");
	process.exit(1);
}

rmSync(publishDir, { recursive: true, force: true });
execFileSync("dotnet", ["publish", path.join(here, "LoxWasm.csproj"), "-c", "Release", "-o", publishDir, "-nologo", "-v", "quiet"], {
	stdio: "inherit",
});

rmSync(out, { recursive: true, force: true });
cpSync(path.join(publishDir, "wwwroot/_framework"), path.join(out, "_framework"), { recursive: true });
cpSync(path.join(here, "lox.worker.js"), path.join(out, "lox.worker.js"));
const commit = execFileSync("git", ["-C", path.join(site, "vendor/csLox"), "log", "-1", "--format=%h"], { encoding: "utf8" }).trim();
console.log(`built public/lox/ from csLox ${commit}`);
