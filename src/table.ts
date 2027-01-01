import {ArrayError} from './errors.js';
import {checkShape, isNumberArray, isWhole, kindOf, type NumberArray, type Shape} from './types.js';

/** Stands for an array in variables, events and results. Two equal references are the same array. */
export type ArrayRef = Readonly<{$array: string}>;
export type ArrayState = 'ready' | 'lent' | 'moved' | 'lost';
export interface ArrayInfo {
  readonly state: ArrayState;
  readonly type: ReturnType<typeof kindOf>;
  readonly shape: Shape;
  readonly length: number;
  readonly byteLength: number;
}
export interface ShapedArray {
  readonly array: NumberArray;
  readonly shape: Shape;
}
export interface AdoptOptions {
  /** One dimension if left out. */
  readonly shape?: Shape | undefined;
  /** The id of a sprite or clone. The array goes together with it. */
  readonly owner?: string | undefined;
  /** `run`, the default, ends with the stop button and the green flag. `project` stays until another project is loaded. */
  readonly keep?: 'run' | 'project' | undefined;
}
/** Only who has borrowed an array can give it back, and only once. */
export interface Loan extends ShapedArray {
  /** Another array can come back. Without a shape it keeps the old one if the length is the same. */
  restore(array: NumberArray, shape?: Shape): void;
  /** The array will not come back. */
  lose(): void;
}

/** What other extensions use. Later versions only add to it. */
export interface ArraysPort {
  readonly version: 1;
  /** Takes the array over: the caller must not use it any more. A part of a larger memory is copied. */
  adopt(array: NumberArray, options?: AdoptOptions): ArrayRef;
  /** For reading at once. Do not change or keep it. */
  read(ref: ArrayRef): ShapedArray;
  /** For changing the numbers at once. Do not keep it. */
  edit(ref: ArrayRef): ShapedArray;
  reshape(ref: ArrayRef, shape: Shape): void;
  /** Undefined if there is no such array. Says what became of one that was given away. */
  info(ref: ArrayRef): ArrayInfo | undefined;
  /** Gives the array away for good. */
  take(ref: ArrayRef): ShapedArray;
  /** Gives the array away until the loan is ended. */
  lend(ref: ArrayRef): Loan;
  release(ref: ArrayRef): boolean;
  /** Reads what a block was given. */
  parse(value: unknown): ArrayRef;
}

interface Entry {
  owner: string;
  keep: 'run' | 'project';
  state: ArrayState;
  array: NumberArray | undefined;
  type: ArrayInfo['type'];
  shape: Shape;
  length: number;
  byteLength: number;
}

export const MAX_BYTES = 256 * 1024 * 1024;
export const MAX_ARRAYS = 4096;
/** Arrays that were given away and still explain what became of them. */
const MAX_REMEMBERED = 256;
const PROBLEMS = {
  lent: ['LENT', 'is lent to a task'],
  moved: ['MOVED', 'was handed over to a task'],
  lost: ['LOST', 'was lost together with the task it was lent to']
} as const;

/** An array has exactly one owner at a time: this table or whoever took or borrowed it. */
export class ArrayTable implements ArraysPort {
  public readonly version = 1;
  private readonly all = new Map<string, Entry>();
  private readonly gone = new Set<string>();
  /** Variables are saved with the project. So a reference of another visit must not name an array of this one. */
  private readonly visit = Math.random().toString(36).slice(2, 8).padEnd(6, '0');
  private used = 0;
  private nextId = 1;

  public constructor(private readonly maxBytes = MAX_BYTES) {}

  /** Bytes of all arrays that are here or lent. */
  public get bytes(): number {
    return this.used;
  }

  public get count(): number {
    return this.all.size - this.gone.size;
  }

  public adopt(given: NumberArray, {shape, owner = '', keep = 'run'}: AdoptOptions = {}): ArrayRef {
    if (!isNumberArray(given)) throw new ArrayError('INVALID_INPUT', 'Only typed arrays can be kept.');
    if (this.count >= MAX_ARRAYS) throw new ArrayError('LIMIT', `There are ${MAX_ARRAYS} arrays already. Delete some of them.`);
    if (this.used + given.byteLength > this.maxBytes) {
      throw new ArrayError('LIMIT', `All arrays together can take ${this.maxBytes} bytes. Delete some of them.`);
    }
    const checked = checkShape(shape ?? [given.length], given.length);
    const id = `a${this.nextId++}-${this.visit}`;
    this.all.set(id, {owner, keep, state: 'ready', ...measured(given, checked)});
    this.used += given.byteLength;
    return Object.freeze({$array: id});
  }

  public read(ref: ArrayRef): ShapedArray {
    const {array, shape} = this.ready(ref);
    return {array: array!, shape};
  }

  public edit(ref: ArrayRef): ShapedArray {
    return this.read(ref);
  }

  public reshape(ref: ArrayRef, shape: Shape): void {
    const entry = this.ready(ref);
    entry.shape = checkShape(shape, entry.length);
  }

  public info(ref: ArrayRef): ArrayInfo | undefined {
    const entry = this.all.get(ref?.$array);
    if (!entry) return undefined;
    const {state, type, shape, length, byteLength} = entry;
    return {state, type, shape, length, byteLength};
  }

  public take(ref: ArrayRef): ShapedArray {
    const entry = this.ready(ref);
    const {array, shape} = entry;
    this.useUp(ref.$array, entry, 'moved');
    return {array: array!, shape};
  }

  public lend(ref: ArrayRef): Loan {
    const id = ref?.$array;
    const entry = this.ready(ref);
    const {array, shape} = entry;
    entry.array = undefined;
    entry.state = 'lent';
    let open = true;
    /** False if the loan has ended or the array was deleted in the meantime. */
    const end = () => {
      const was = open;
      open = false;
      return was && this.all.get(id) === entry;
    };
    return {
      array: array!, shape,
      restore: (given, newShape) => {
        if (!isNumberArray(given)) throw new ArrayError('INVALID_INPUT', 'Only typed arrays can be given back.');
        const checked = checkShape(newShape ?? (given.length === entry.length ? shape : [given.length]), given.length);
        if (!end()) return;
        this.used += given.byteLength - entry.byteLength;
        Object.assign(entry, {state: 'ready'}, measured(given, checked));
      },
      lose: () => {
        if (end()) this.useUp(id, entry, 'lost');
      }
    };
  }

  public release(ref: ArrayRef): boolean {
    return this.remove(ref?.$array);
  }

  public parse(value: unknown): ArrayRef {
    let given = value;
    if (typeof value === 'string') try { given = JSON.parse(value); } catch { /* Reported below. */ }
    const id = typeof given === 'object' && given !== null ? (given as {$array?: unknown}).$array : undefined;
    if (typeof id !== 'string') throw new ArrayError('INVALID_INPUT', `${value === '' ? 'An empty value' : 'The value'} is not an array.`);
    return {$array: id};
  }

  public releaseOwner(owner: string): void {
    for (const [id, entry] of this.all) if (entry.owner === owner) this.remove(id);
  }

  public endRun(): void {
    for (const [id, {keep}] of this.all) if (keep === 'run') this.remove(id);
  }

  public clear(): void {
    this.all.clear();
    this.gone.clear();
    this.used = 0;
  }

  private ready(ref: ArrayRef): Entry {
    const entry = this.all.get(ref?.$array);
    if (!entry) throw new ArrayError('NOT_FOUND', `There is no array ${String(ref?.$array)}. It was deleted, or the project was stopped.`);
    if (entry.state !== 'ready') {
      const [code, text] = PROBLEMS[entry.state];
      throw new ArrayError(code, `The array ${ref.$array} ${text}.`);
    }
    return entry;
  }

  private useUp(id: string, entry: Entry, state: 'moved' | 'lost'): void {
    this.used -= entry.byteLength;
    entry.array = undefined;
    entry.state = state;
    this.gone.add(id);
    if (this.gone.size > MAX_REMEMBERED) this.remove(this.gone.values().next().value!);
  }

  private remove(id: string): boolean {
    const entry = this.all.get(id);
    if (!entry) return false;
    if (!this.gone.delete(id)) this.used -= entry.byteLength;
    return this.all.delete(id);
  }
}

function measured(given: NumberArray, shape: Shape) {
  const array = isWhole(given) ? given : given.slice() as NumberArray;
  return {array, shape, type: kindOf(array), length: array.length, byteLength: array.byteLength};
}
