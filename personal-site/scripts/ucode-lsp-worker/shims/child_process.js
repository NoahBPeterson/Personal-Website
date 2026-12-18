// No processes in a browser: git history and system module discovery report nothing.
function unavailable() { const e = new Error('child_process is not available in the browser'); e.code = 'ENOSYS'; throw e; }
export const execSync = unavailable, execFileSync = unavailable, spawnSync = unavailable, spawn = unavailable, exec = unavailable, execFile = unavailable;
export default { execSync, execFileSync, spawnSync, spawn, exec, execFile };
