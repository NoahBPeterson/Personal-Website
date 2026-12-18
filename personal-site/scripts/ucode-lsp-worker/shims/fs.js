// A browser has no file system: every file "does not exist". The single-document
// features work unchanged; cross-file ones (imports, LuCI templates) find nothing.
function enoent(p) {
    const e = new Error(`ENOENT: no such file or directory, '${p}'`);
    e.code = 'ENOENT';
    return e;
}
export const existsSync = () => false;
export const accessSync = (p) => { throw enoent(p); };
export const readFileSync = (p) => { throw enoent(p); };
export const statSync = (p, o) => { if (o && o.throwIfNoEntry === false) return undefined; throw enoent(p); };
export const lstatSync = statSync;
export const realpathSync = (p) => { throw enoent(p); };
export const readdirSync = (p) => { throw enoent(p); };
export const openSync = (p) => { throw enoent(p); };
export const readSync = () => 0;
export const closeSync = () => {};
export const writeFileSync = () => {};
export const mkdtempSync = (p) => p;
const reject = (p) => Promise.reject(enoent(p));
export const promises = { readFile: reject, stat: reject, lstat: reject, readdir: reject, open: reject, access: reject };
const cb = (p, ...rest) => { const f = rest.pop(); if (typeof f === 'function') queueMicrotask(() => f(enoent(p))); };
export const readFile = cb, stat = cb, readdir = cb, access = cb;
export const watch = () => ({ close() {} });
export class Dirent {}
export default { existsSync, accessSync, readFileSync, statSync, lstatSync, realpathSync, readdirSync, openSync,
    readSync, closeSync, writeFileSync, mkdtempSync, promises, readFile, stat, readdir, access, watch, Dirent };
