export const URL = globalThis.URL;
export const URLSearchParams = globalThis.URLSearchParams;
export function fileURLToPath(u) {
    const url = typeof u === 'string' ? new URL(u) : u;
    if (url.protocol !== 'file:') throw new TypeError('The URL must be of scheme file');
    return decodeURIComponent(url.pathname);
}
export function pathToFileURL(p) {
    return new URL('file://' + encodeURI(p.startsWith('/') ? p : '/' + p).replace(/[?#]/g, encodeURIComponent));
}
export default { URL, URLSearchParams, fileURLToPath, pathToFileURL };
