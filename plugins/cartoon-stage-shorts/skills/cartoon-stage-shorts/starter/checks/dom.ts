// A pretend `document`, so the same stage and puppets can be built in plain Node: no window, no pictures, no GPU.
// Import it before anything else.
/* eslint-disable @typescript-eslint/no-explicit-any */
const nothing: any = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "width" || k === "height" ? 64 : k === "data" ? new Uint8ClampedArray(64 * 64 * 4) : nothing), apply: () => nothing, set: () => true });
const element = () => ({ width: 64, height: 64, style: {}, getContext: () => nothing, addEventListener: () => {}, removeEventListener: () => {}, setAttribute: () => {} });
(globalThis as any).document = { createElement: element, createElementNS: element };
export {};
