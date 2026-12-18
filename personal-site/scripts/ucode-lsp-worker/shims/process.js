// Minimal `process` for code that reads cwd/env/platform or logs to stderr.
const sink = { write() { return true; } };
export const process = {
    env: {}, argv: [], platform: 'browser', version: '', versions: {},
    cwd: () => '/', exit: () => {}, on: () => {}, nextTick: (f, ...a) => queueMicrotask(() => f(...a)),
    stdout: sink, stderr: sink, pid: 0,
};
