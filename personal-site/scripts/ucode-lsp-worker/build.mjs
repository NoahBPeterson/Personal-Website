// Builds the ucode language server (vendor/ucode-lsp, a git submodule) as a
// Web Worker for the /ucode editor, so it runs in the visitor's browser with
// no backend. ucode-lsp itself is unchanged: its Node-only imports are swapped
// for the stand-ins in ./shims at bundle time.
//
//   node scripts/ucode-lsp-worker/build.mjs  ->  generated/ucode-lsp.worker.js
//
// Needs the submodule checked out (`git submodule update --init`); installs its
// runtime dependencies on first run.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, "../..");
const lsp = path.join(site, "vendor/ucode-lsp");
const out = path.join(site, "generated/ucode-lsp.worker.js");
const shim = (f) => path.join(here, "shims", f);

if (!existsSync(path.join(lsp, "src/server.ts"))) {
	console.error("vendor/ucode-lsp is empty: run `git submodule update --init`");
	process.exit(1);
}
if (!existsSync(path.join(lsp, "node_modules/vscode-languageserver"))) {
	// Runtime deps only (vscode-languageserver, effect, ...); skip its dev
	// tooling and its global-install postinstall hook.
	execFileSync("bun", ["install", "--frozen-lockfile", "--production", "--ignore-scripts"], {
		cwd: lsp,
		stdio: "inherit",
	});
}

const pathBrowserify = createRequire(import.meta.url).resolve("path-browserify");

const result = await build({
	entryPoints: [path.join(lsp, "src/server.ts")],
	outfile: out,
	bundle: true,
	format: "iife",
	platform: "browser",
	target: "es2022",
	minify: true,
	metafile: true,
	// The shims import vscode-languageserver/browser: resolve it from
	// ucode-lsp's own dependencies so the server and its connection share one copy.
	nodePaths: [path.join(lsp, "node_modules")],
	alias: {
		"vscode-languageserver/node": shim("lsp-node.js"),
		fs: shim("fs.js"), "node:fs": shim("fs.js"),
		child_process: shim("child_process.js"), "node:child_process": shim("child_process.js"),
		os: shim("os.js"), "node:os": shim("os.js"),
		url: shim("url.js"), "node:url": shim("url.js"),
		path: pathBrowserify, "node:path": pathBrowserify,
	},
	inject: [shim("process.js")],
	define: { __dirname: '"/"', __filename: '"/ucode-lsp.worker.js"', global: "self" },
	logLevel: "warning",
});

const bytes = Object.values(result.metafile.outputs)[0].bytes;
const commit = execFileSync("git", ["-C", lsp, "log", "-1", "--format=%h"], { encoding: "utf8" }).trim();
console.log(`built ${path.relative(site, out)} (${(bytes / 1024).toFixed(0)} KiB) from ucode-lsp ${commit}`);
