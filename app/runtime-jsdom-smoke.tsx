import { JSDOM } from 'jsdom';
import React from 'react';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost:3000/',
  pretendToBeVisual: true,
});

const browserGlobals = {
  window: dom.window,
  document: dom.window.document,
  navigator: dom.window.navigator,
  localStorage: dom.window.localStorage,
  sessionStorage: dom.window.sessionStorage,
  HTMLElement: dom.window.HTMLElement,
  HTMLVideoElement: dom.window.HTMLVideoElement,
  HTMLCanvasElement: dom.window.HTMLCanvasElement,
  Element: dom.window.Element,
  Node: dom.window.Node,
  MutationObserver: dom.window.MutationObserver,
  getComputedStyle: dom.window.getComputedStyle,
  requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window),
  cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window),
};
for (const [name, value] of Object.entries(browserGlobals)) {
  Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
}
Object.defineProperty(dom.window, 'innerWidth', { configurable: true, value: 1440 });
dom.window.localStorage.setItem('isAuthenticated', 'true');
dom.window.localStorage.setItem('warehouseDemoWorker', 'DOM Runtime Smoke Test');

class TestBroadcastChannel {
  onmessage: ((event: MessageEvent) => void) | null = null;
  postMessage() {}
  close() {}
}
Object.defineProperty(dom.window, 'BroadcastChannel', { configurable: true, value: TestBroadcastChannel });
Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: TestBroadcastChannel });

const errors: string[] = [];
process.on('uncaughtException', (error) => errors.push(`uncaughtException: ${error.stack ?? error.message}`));
process.on('unhandledRejection', (error) => errors.push(`unhandledRejection: ${String(error)}`));

const [{ createRoot }, { default: App }] = await Promise.all([
  import('react-dom/client'),
  import('./src/App.tsx'),
]);

createRoot(dom.window.document.getElementById('root')!).render(<App />);
await new Promise((resolve) => setTimeout(resolve, 1500));

const bodyText = dom.window.document.body.textContent?.replace(/\s+/g, ' ').trim() ?? '';
const result = {
  operationsVisible: bodyText.includes('Operations'),
  inventoryVisible: bodyText.includes('Inventory by Model'),
  machineVisible: bodyText.includes('AirSense 11 AutoSet'),
  rootChildCount: dom.window.document.getElementById('root')?.childElementCount ?? 0,
  bodyText: bodyText.slice(0, 1200),
  errors,
};
console.log(JSON.stringify(result, null, 2));
if (!result.operationsVisible || !result.inventoryVisible || !result.machineVisible || errors.length) process.exitCode = 1;
