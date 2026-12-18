// Stands in for 'vscode-languageserver/node' in the web worker build: same API,
// but the connection talks to the page over postMessage instead of stdio.
import { createConnection as createBrowserConnection, BrowserMessageReader, BrowserMessageWriter } from 'vscode-languageserver/browser';
export * from 'vscode-languageserver/browser';

export function createConnection(...args) {
    const features = args.find((a) => a && typeof a === 'object' && !('listen' in a));
    return createBrowserConnection(features, new BrowserMessageReader(self), new BrowserMessageWriter(self));
}
