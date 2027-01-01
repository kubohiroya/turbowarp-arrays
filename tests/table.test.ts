import {expect, it, vi} from 'vitest';
import {ARRAYS_PORT, installArrays} from '../src/port.js';
import {ArrayTable} from '../src/table.js';

const code = (action: () => unknown) => {
  try {
    action();
  } catch (error) {
    return (error as {code?: string}).code;
  }
  return undefined;
};

it('owns whole arrays, copies parts, and keeps the shape', () => {
  const table = new ArrayTable();
  const whole = new Float64Array([1, 2, 3, 4]);
  const ref = table.adopt(whole, {shape: [2, 2]});
  expect(table.read(ref).array).toBe(whole);
  expect(table.info(ref)).toEqual({state: 'ready', type: 'f64', shape: [2, 2], length: 4, byteLength: 32});
  const part = table.adopt(whole.subarray(1));
  expect(table.read(part)).toMatchObject({shape: [3]});
  expect(table.read(part).array.buffer.byteLength).toBe(24);
  table.reshape(ref, [4, 1]);
  expect(table.read(ref).shape).toEqual([4, 1]);
  for (const shape of [[3], [], [1, 1, 1, 4], [-2, -2], [0.5, 8]]) expect(code(() => table.reshape(ref, shape))).toBe('SHAPE');
  expect(table.info(table.adopt(new BigInt64Array(2)))?.type).toBe('i64');
  for (const wrong of [new DataView(new ArrayBuffer(8)), [1], null]) expect(code(() => table.adopt(wrong as never))).toBe('INVALID_INPUT');
});

it('says what became of an array that was given away', () => {
  const table = new ArrayTable();
  const [moved, lent, lost] = [1, 2, 3].map((size) => table.adopt(new Uint8Array(size)));
  expect(table.take(moved!).array.length).toBe(1);
  table.lend(lent!);
  table.lend(lost!).lose();
  expect([moved, lent, lost].map((ref) => code(() => table.read(ref!)))).toEqual(['MOVED', 'LENT', 'LOST']);
  expect([moved, lent, lost].map((ref) => table.info(ref!)?.state)).toEqual(['moved', 'lent', 'lost']);
  expect(code(() => table.lend(lent!))).toBe('LENT');
  expect(table.bytes).toBe(2);
});

it('ends a loan once, and only for who has it', () => {
  const table = new ArrayTable();
  const ref = table.adopt(new Uint8Array(6), {shape: [2, 3]});
  const first = table.lend(ref);
  expect(code(() => first.restore(new Uint8Array(6), [5]))).toBe('SHAPE');
  first.restore(new Uint8Array(6).fill(1));
  expect(table.read(ref)).toMatchObject({shape: [2, 3], array: {0: 1}});
  const second = table.lend(ref);
  first.restore(new Uint8Array(6).fill(9));
  first.lose();
  expect(table.info(ref)?.state).toBe('lent');
  second.restore(new Uint8Array(4));
  expect([table.read(ref).shape, table.bytes]).toEqual([[4], 4]);
});

it('takes no array back that was deleted in the meantime', () => {
  const table = new ArrayTable();
  const ref = table.adopt(new Uint8Array(6));
  const loan = table.lend(ref);
  table.endRun();
  loan.restore(new Uint8Array(6));
  expect([table.bytes, table.count, table.info(ref)]).toEqual([0, 0, undefined]);
});

it('limits all arrays together, and deleting makes room', () => {
  const table = new ArrayTable(10);
  const ref = table.adopt(new Uint8Array(6), {owner: 'cat'});
  expect(code(() => table.adopt(new Uint8Array(5)))).toBe('LIMIT');
  table.releaseOwner('cat');
  expect([table.bytes, table.release(ref)]).toEqual([0, false]);
  const many = new ArrayTable();
  const refs = Array.from({length: 4096}, () => many.adopt(new Uint8Array(0)));
  expect(code(() => many.adopt(new Uint8Array(0)))).toBe('LIMIT');
  for (const one of refs) many.take(one);
  expect([many.count, code(() => many.read(refs[0]!)), code(() => many.read(refs[4095]!))]).toEqual([0, 'NOT_FOUND', 'MOVED']);
});

it('never takes a saved reference for an array of this visit', () => {
  const ref = new ArrayTable().adopt(new Uint8Array(1));
  const table = new ArrayTable();
  table.adopt(new Uint8Array(1));
  expect(code(() => table.read(ref))).toBe('NOT_FOUND');
});

it('reads references as text or objects', () => {
  const table = new ArrayTable();
  const ref = table.adopt(new Uint8Array(1));
  expect([table.parse(JSON.stringify(ref)), table.parse({...ref, mode: 'lend'})]).toEqual([ref, ref]);
  for (const wrong of ['', '5', 'null', '{"$buffer":"b1"}', undefined, 7]) expect(code(() => table.parse(wrong))).toBe('INVALID_INPUT');
});

it('is one table for each VM, which follows the project', () => {
  const listeners = new Map<string, (target?: {id: string}) => void>();
  const on = vi.fn((event: string, listener: (target?: {id: string}) => void) => listeners.set(event, listener));
  const runtime = {on};
  const port = installArrays(runtime);
  const calls = on.mock.calls.length;
  expect([installArrays(runtime) === port, on.mock.calls.length]).toEqual([true, calls]);
  const [run, project, own] = [port.adopt(new Uint8Array(1)), port.adopt(new Uint8Array(1), {keep: 'project'}), port.adopt(new Uint8Array(1), {owner: 'clone', keep: 'project'})];
  listeners.get('targetWasRemoved')!({id: 'clone'});
  listeners.get('PROJECT_STOP_ALL')!();
  expect([run, project, own].map((ref) => port.info(ref)?.state)).toEqual([undefined, 'ready', undefined]);
  listeners.get('RUNTIME_DISPOSED')!();
  expect(port.info(project)).toBeUndefined();
  expect(Reflect.get(runtime, ARRAYS_PORT)).toBe(port);
});
