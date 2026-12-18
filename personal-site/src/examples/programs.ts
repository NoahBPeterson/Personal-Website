// Example programs for the Lox and ucode demos. The dropdown names come from
// the file names at build time; each program's text is its own small file,
// fetched only when someone picks it (nothing lands in the main bundle).

export interface ExampleProgram {
	name: string;
	load: () => Promise<string>;
}

function toExamples(files: Record<string, () => Promise<string>>): ExampleProgram[] {
	return Object.entries(files)
		.map(([path, load]) => ({
			name: path.replace(/^.*\//, "").replace(/\.[^.]+$/, "").replace(/_/g, " "),
			load,
		}))
		.sort((a, b) => a.name.localeCompare(b.name));
}

export const loxExamples = toExamples(
	import.meta.glob<string>("./lox/*.lox", { query: "?raw", import: "default" })
);

export const ucodeExamples = toExamples(
	import.meta.glob<string>("./ucode/*.uc", { query: "?raw", import: "default" })
);
