// What src/lib/planapp.ts uses of core.js, for the type check (22 December 2026).
export type Kind = { t: string; c?: string; f?: unknown; many?: boolean };
export type Scope = { c: string | null; up?: Scope | null; box?: boolean; vars?: Record<string, Kind> };
export type Num = number | { f: string };
export type Field = {
  id: string; label: string; k: string; opt: boolean; opts?: string[]; more?: boolean; from?: string; to?: string; when?: string; is?: string; usual?: unknown;
  f?: string; fmt?: string; lo?: number; hi?: number; step?: number; quick?: number[]; unit?: string; signed?: boolean; max?: number; ends?: string[]; hint?: string;
};
export type Shape = {
  k: string; n: Num[]; d?: string; r?: Num; words?: string; size?: Num; clip?: boolean; name?: string; fill?: [string, number];
  a: { stroke?: [string, number]; sw?: Num; move?: Num[]; turn?: Num[]; grow?: Num[]; op?: Num; show?: Num; lit?: Num; off?: [string, number]; clip?: string; anchor?: string; bold?: boolean; life?: string };
};
type Json = Record<string, unknown>;
export type Row = Json & { id: string; group: string; star: boolean };
export type KeepData = { one: string; many: string; name: string | null; day: string | null; ahead: boolean; icon: string; fields: Field[]; map: Record<string, Field>; row?: string[]; mark?: string; under?: string; page?: Json[]; from?: string; import?: string };
export type ListData = { cols: string[]; rows: Row[]; one?: string; row?: string[]; mark?: string; under?: string; page?: Json[] };
export type PlanData = {
  name: string; short: string; idea: string; look: Json; colors: Record<string, string>; art: Record<string, { w: number; h: number; at: string; shapes: unknown[] }>;
  set: Field[]; setMap: Record<string, Field>; ask: Json | null; keep: Record<string, KeepData>; lists: Record<string, ListData>; nums: Record<string, string>;
  screens: (Json & { id: string; title: string; lead: Json[]; blocks: Json[] })[]; cheer: string; foot: string;
  design?: Json; // one of the finished designs (src/lib/designs.ts), and what it is filled with
};
export const PlanCore: {
  Bad: new (why: string) => Error;
  bad: (why: string) => never;
  own: (o: object, k: string) => boolean;
  isObj: (v: unknown) => boolean;
  isDay: (v: unknown) => boolean;
  tidy: (v: unknown, max: number) => string;
  spaced: (id: string) => string;
  manyOf: (w: string) => string;
  capital: (s: string) => string;
  goodFmt: (s: string) => boolean;
  RESERVED: string[];
  treeOf: (src: string) => { a: unknown[]; e?: string };
  readTpl: (src: string) => { parts: (string | [unknown[], string])[]; e: string };
  readField: (id: string, src: unknown) => Field;
  readShape: (src: unknown) => Shape;
  kindOf: (tree: unknown[], P: PlanData, sc: Scope, seen: string[]) => Kind;
  fieldOf: (P: PlanData, c: string, id: string) => Field | null;
  fieldKind: (f: Field, P: PlanData, c: string | null, seen: string[]) => Kind;
};
