// Runs Lox programs off the page's main thread. The page terminates this
// worker if a program runs too long (see src/views/examples/loxRunner.ts).
import { dotnet } from "./_framework/dotnet.js";

const { getAssemblyExports, getConfig } = await dotnet.create();
const exports = await getAssemblyExports(getConfig().mainAssemblyName);

self.onmessage = ({ data }) => {
	self.postMessage({ id: data.id, output: exports.LoxWasm.Program.Run(data.source) });
};
self.postMessage({ ready: true });
