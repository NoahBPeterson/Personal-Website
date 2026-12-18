// Runs Lox programs in the visitor's browser: csLox compiled to WebAssembly
// (scripts/lox-wasm) inside a Web Worker. The worker, and the ~1.7 MB runtime
// it loads, start on the first run, not when the page opens.

const TIMEOUT_SECONDS = 5;
const WORKER_URL = `${import.meta.env.BASE_URL}lox/lox.worker.js`;

let ready: Promise<Worker> | null = null;
let nextId = 0;

function startWorker(): Promise<Worker> {
	if (!ready) {
		ready = new Promise<Worker>((resolve, reject) => {
			const worker = new Worker(WORKER_URL, { type: "module" });
			const onReady = ({ data }: MessageEvent) => {
				if (!data?.ready) return;
				worker.removeEventListener("message", onReady);
				resolve(worker);
			};
			worker.addEventListener("message", onReady);
			worker.addEventListener("error", (e) => {
				worker.terminate();
				ready = null;
				reject(new Error(e.message || "The Lox interpreter failed to load."));
			});
		});
	}
	return ready;
}

/** Runs `source` and resolves with everything it printed (errors included). */
export async function runLox(source: string): Promise<string> {
	const worker = await startWorker();
	const id = ++nextId;
	return new Promise<string>((resolve) => {
		// A program that never ends (`while (true) {}`) can't be interrupted
		// inside the worker, so the worker is thrown away and the next run
		// starts a fresh one (~100 ms once the runtime is cached).
		const timer = setTimeout(() => {
			worker.removeEventListener("message", onMessage);
			worker.terminate();
			ready = null;
			resolve(`Error: Program timed out after ${TIMEOUT_SECONDS} seconds.`);
		}, TIMEOUT_SECONDS * 1000);

		function onMessage({ data }: MessageEvent) {
			if (data?.id !== id) return;
			clearTimeout(timer);
			worker.removeEventListener("message", onMessage);
			resolve(data.output);
		}

		worker.addEventListener("message", onMessage);
		worker.postMessage({ id, source });
	});
}
