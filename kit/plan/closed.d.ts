// What src/lib/planapp.ts and the server use of closed.js, for the type check (22 December 2026).
export type Fault = { shape: string; say: string };
export const CALCS: Record<string, [string[], string[]]>;
export const WORKED: Record<string, [number, number]>;
export const SHAPES: string[];
export function closed(src: unknown): { d: Record<string, unknown>; faults: Fault[]; notes: string[] };
export function refused(src: unknown): string;
