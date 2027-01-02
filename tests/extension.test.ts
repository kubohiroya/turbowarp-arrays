import {expect, it, vi} from 'vitest';
import {ArraysExtension} from '../src/extension.js';
import {installArrays} from '../src/port.js';
import type {ScratchApi} from '../src/runtime-api.js';

function project(language = 'en') {
  const listeners = new Map<string, (() => void)[]>();
  const list = {name: 'numbers', type: 'list', value: [] as unknown[], _monitorUpToDate: true};
  const target = {
    id: 'cat', variables: {a: list, b: {name: 'score', type: '', value: 0}}, getCostumes: () => [{name: 'walk'}],
    getCostumeIndexByName: (name: string) => name === 'walk' ? 0 : -1,
    lookupVariableByNameAndType: (name: string, type: string) => name === 'numbers' && type === 'list' ? list : null
  };
  const runtime = {
    on: (event: string, listener: () => void) => listeners.set(event, [...listeners.get(event) ?? [], listener]),
    getTargetForStage: () => ({variables: {c: {...list, name: 'shared'}}}), runtimeOptions: {miscLimits: true}
  };
  const blocks = new ArraysExtension({
    vm: {runtime, editingTarget: target}, translate: Object.assign((text: string) => text, {language}), Cast: {toString: String},
    BlockType: {COMMAND: 'command', REPORTER: 'reporter', BOOLEAN: 'Boolean'}, ArgumentType: {STRING: 'string', NUMBER: 'number'}
  } as unknown as ScratchApi);
  const util = {thread: {}, target} as never;
  const error = () => blocks.lastError({}, util);
  /** Runs a block that has to work. */
  const ok = <T>(value: T): T => { expect(error()).toBe(''); return value; };
  const make = (NUMBERS: unknown, TYPE = 'f64') => ok(blocks.fromJson({NUMBERS, TYPE}, util));
  const json = (ARRAY: unknown) => ok(JSON.parse(blocks.toJson({ARRAY}, util)));
  return {blocks, util, error, ok, make, json, list, runtime, port: installArrays(runtime as never), stop: () => listeners.get('PROJECT_STOP_ALL')?.forEach((listener) => listener())};
}

it('makes arrays from lists in lists, with the rules of each type', () => {
  const {make, json, error, blocks, util} = project();
  expect(json(make('[1,"2",3.5]'))).toEqual([1, 2, 3.5]);
  expect(json(make('[[1,2],[3,4]]', 'i32'))).toEqual([[1, 2], [3, 4]]);
  expect(json(make([[[1, 2]], [[3, 4]]], 'u8'))).toEqual([[[1, 2]], [[3, 4]]]);
  expect(json(make('[300,-1,2.7]', 'u8'))).toEqual([44, 255, 2]);
  expect(json(make('[300,-1,2.7]', 'color'))).toEqual([255, 0, 3]);
  expect(json(make('[]'))).toEqual([]);
  for (const [NUMBERS, TYPE, message] of [['[1,"x"]', 'f64', 'INVALID_INPUT: Item 1'], ['[1,""]', 'f64', 'INVALID_INPUT: Item 1'], ['[[1,2],[3]]', 'f64', 'SHAPE: The list 1'],
    ['[1,[2]]', 'f64', 'INVALID_INPUT: Item 1'], ['[[[[1]]]]', 'f64', 'SHAPE'], ['5', 'f64', 'INVALID_INPUT: Give'], ['oops', 'f64', 'INVALID_INPUT: Give'], ['[1]', 'constructor', 'INVALID_INPUT: There is no type']]) {
    expect(blocks.fromJson({NUMBERS, TYPE}, util)).toBe('');
    expect(error()).toContain(message);
  }
});

it('fills, counts and copies', () => {
  const {blocks, util, make, json, ok, error} = project();
  expect(json(blocks.filled({ROWS: 2, COLUMNS: '3', TYPE: 'i16', VALUE: 7}, util))).toEqual([[7, 7, 7], [7, 7, 7]]);
  expect(json(blocks.range({START: 1, STEP: -0.5, COUNT: 4}, util))).toEqual([1, 0.5, 0, -0.5]);
  const ARRAY = make('[[1,2],[3,4],[5,6]]');
  const copy = blocks.copy({ARRAY}, util);
  ok(blocks.setItem({ARRAY, INDEX: 0, VALUE: 9}, util));
  expect([json(ARRAY)[0], json(copy)[0]]).toEqual([[9, 2], [1, 2]]);
  expect(json(blocks.copyRows({ARRAY, FROM: 1, COUNT: 2}, util))).toEqual([[3, 4], [5, 6]]);
  expect(json(blocks.convert({ARRAY: make('[1.9,-1.9,4294967297]'), TYPE: 'i32'}, util))).toEqual([1, -1, 1]);
  for (const wrong of [() => blocks.copyRows({ARRAY, FROM: 2, COUNT: 2}, util), () => blocks.filled({ROWS: 0, COLUMNS: 1, TYPE: 'f64', VALUE: 0}, util),
    () => blocks.range({START: 0, STEP: 1, COUNT: 1.5}, util), () => blocks.range({START: '', STEP: 1, COUNT: 1}, util)]) {
    expect(wrong()).toBe('');
    expect(error()).toMatch(/^INVALID_INPUT/);
  }
  blocks.filled({ROWS: 200000000, COLUMNS: 200000000, TYPE: 'f64', VALUE: 0}, util);
  expect(error()).toMatch(/^LIMIT/);
});

it('reads and changes single numbers, and says why it cannot', () => {
  const {blocks, util, make, json, error, ok} = project();
  const ARRAY = make('[[1,2,3],[4,5,6]]');
  expect([blocks.item({ARRAY, INDEX: 5}, util), blocks.at({ARRAY, ROW: 1, COLUMN: 0}, util)]).toEqual([6, 4]);
  ok(blocks.setAt({ARRAY, ROW: 0, COLUMN: 2, VALUE: '8'}, util));
  expect(json(ARRAY)).toEqual([[1, 2, 8], [4, 5, 6]]);
  expect(['length', 'rows', 'columns', 'type', 'state', 'bytes'].map((INFO) => blocks.info({ARRAY, INFO}, util))).toEqual([6, 2, 3, 'f64', 'ready', 48]);
  for (const INDEX of [6, -1, 0.5, '', 'x']) {
    expect(blocks.item({ARRAY, INDEX}, util)).toBe('');
    expect(error()).toMatch(/^INVALID_INPUT/);
  }
  blocks.setItem({ARRAY, INDEX: 0, VALUE: 'x'}, util);
  expect([error(), blocks.item({ARRAY, INDEX: 0}, util)]).toEqual(['INVALID_INPUT: The value is not a number.', 1]);
  blocks.at({ARRAY: make('[1]'), ROW: 0, COLUMN: 0}, util);
  expect(error()).toMatch(/^SHAPE/);
  blocks.remove({ARRAY}, util);
  expect([blocks.item({ARRAY, INDEX: 0}, util), error().slice(0, 9)]).toEqual(['', 'NOT_FOUND']);
});

it('treats the numbers as rows, columns and pictures', () => {
  const {blocks, util, make, json, error, ok} = project();
  const ARRAY = make('[1,2,3,4,5,6,7,8]', 'color');
  ok(blocks.reshape({ARRAY, ROWS: 4, COLUMNS: 2}, util));
  expect(json(ARRAY)).toEqual([[1, 2], [3, 4], [5, 6], [7, 8]]);
  ok(blocks.reshape({ARRAY, ROWS: 1, COLUMNS: 2}, util));
  expect(['red', 'green', 'blue', 'opacity'].map((CHANNEL) => blocks.pixel({PICTURE: ARRAY, X: 1, Y: 0, CHANNEL}, util))).toEqual([5, 6, 7, 8]);
  blocks.reshape({ARRAY, ROWS: 3, COLUMNS: 2}, util);
  expect(error()).toMatch(/^SHAPE/);
  blocks.pixel({PICTURE: ARRAY, X: 2, Y: 0, CHANNEL: 'red'}, util);
  expect(error()).toMatch(/^INVALID_INPUT/);
});

it('calculates with all numbers, by a number or an array', () => {
  const {blocks, util, make, json, error} = project();
  const by = (OPERATION: string, VALUE: unknown, type = 'f64') => {
    const ARRAY = make('[8,2]', type);
    blocks.apply({ARRAY, OPERATION, VALUE}, util);
    return json(ARRAY);
  };
  const operations = ['add', 'subtract', 'multiply', 'divide', 'min', 'max'];
  expect(operations.map((operation) => by(operation, 4))).toEqual([[12, 6], [4, -2], [32, 8], [2, 0.5], [4, 2], [8, 4]]);
  expect(operations.map((operation) => by(operation, make('[4,1]')))).toEqual([[12, 3], [4, 1], [32, 2], [2, 2], [4, 1], [8, 2]]);
  expect([by('add', 250, 'color'), by('add', 250, 'u8')]).toEqual([[255, 252], [2, 252]]);
  for (const [OPERATION, VALUE, message] of [['add', make('[[1,2]]'), 'SHAPE'], ['add', 'x', 'INVALID_INPUT'], ['power', 1, 'INVALID_INPUT']]) {
    blocks.apply({ARRAY: make('[8,2]'), OPERATION, VALUE}, util);
    expect(error()).toContain(message);
  }
});

it('leaves the opacity of pictures out', () => {
  const {blocks, util, make, json} = project();
  const ARRAY = make('[[[10,20,30,255],[40,50,60,255]]]', 'color');
  expect(['sum', 'mean', 'max', 'min', 'maxAt', 'minAt'].map((SUMMARY) => blocks.summary({ARRAY, SUMMARY}, util))).toEqual([210, 35, 60, 10, 6, 0]);
  blocks.apply({ARRAY, OPERATION: 'multiply', VALUE: 2}, util);
  blocks.apply({ARRAY, OPERATION: 'subtract', VALUE: ARRAY}, util);
  expect(json(ARRAY)).toEqual([[[0, 0, 0, 255], [0, 0, 0, 255]]]);
});

it('summarizes, compares and joins', () => {
  const {blocks, util, make, json, error, ok} = project();
  const ARRAY = make('[3,9,-2,9,-2]');
  expect(['sum', 'mean', 'max', 'min', 'maxAt', 'minAt'].map((SUMMARY) => blocks.summary({ARRAY, SUMMARY}, util))).toEqual([17, 3.4, 9, -2, 1, 2]);
  expect([blocks.summary({ARRAY: make('[]'), SUMMARY: 'sum'}, util), blocks.summary({ARRAY: make('[]'), SUMMARY: 'mean'}, util)]).toEqual([0, '']);
  expect([make('[3,9,-2,9,-2]'), make('[3,9,-2,9,-2]', 'f32'), make('[[3,9,-2,9,-2]]')].map((B) => blocks.same({A: ARRAY, B}, util))).toEqual([true, false, false]);
  const into = make('[[0,0],[0,0],[0,0]]');
  ok(blocks.writeRows({SOURCE: make('[[1,2]]', 'i8'), ARRAY: into, FROM: 2}, util));
  ok(blocks.writeRows({SOURCE: make('[3,4,5,6]'), ARRAY: into, FROM: 0}, util));
  expect(json(into)).toEqual([[3, 4], [5, 6], [1, 2]]);
  for (const [SOURCE, FROM, message] of [[make('[1]'), 0, 'SHAPE'], [make('[[1,2,3]]'), 0, 'SHAPE'], [make('[[1,2],[1,2]]'), 2, 'INVALID_INPUT'], [make('[1,2]'), 3, 'INVALID_INPUT']]) {
    blocks.writeRows({SOURCE, ARRAY: into, FROM}, util);
    expect(error()).toContain(message);
  }
});

it('goes to lists and comes back', () => {
  const {blocks, util, list, json, error, ok, make} = project();
  list.value = ['1', 2.5, ' 3 '];
  expect(json(blocks.fromList({LIST: 'numbers', TYPE: 'f64'}, util))).toEqual([1, 2.5, 3]);
  ok(blocks.toList({ARRAY: make('[[4,5],[6,7]]'), LIST: 'numbers'}, util));
  expect([list.value, list._monitorUpToDate]).toEqual([[4, 5, 6, 7], false]);
  blocks.toList({ARRAY: blocks.range({START: 0, STEP: 1, COUNT: 200_001}, util), LIST: 'numbers'}, util);
  expect([error().slice(0, 5), list.value.length]).toEqual(['LIMIT', 4]);
  list.value = [1, 'two'];
  expect([blocks.fromList({LIST: 'numbers', TYPE: 'f64'}, util), error()]).toEqual(['', 'INVALID_INPUT: Item 2 of the list is not a number.']);
  blocks.toList({ARRAY: make('[1]'), LIST: 'gone'}, util);
  expect(error()).toMatch(/^NOT_FOUND/);
  for (const ARRAY of [blocks.range({START: 0, STEP: 1, COUNT: 100_001}, util), blocks.filled({ROWS: 1, COLUMNS: 1, TYPE: 'f64', VALUE: 'Infinity'}, util)]) {
    expect(blocks.toJson({ARRAY}, util)).toBe('');
    expect(error()).toMatch(/^(LIMIT|INVALID_INPUT)/);
  }
});

it('respects other owners, and has nothing left after a stop', () => {
  const {blocks, util, port, make, error, stop} = project();
  const ARRAY = make('[1,2]');
  port.lend(port.parse(ARRAY));
  expect([blocks.item({ARRAY, INDEX: 0}, util), error().slice(0, 4), blocks.info({ARRAY, INFO: 'state'}, util)]).toEqual(['', 'LENT', 'lent']);
  blocks.item({ARRAY: JSON.stringify(port.adopt(new BigInt64Array(1))), INDEX: 0}, util);
  expect(error()).toMatch(/64-bit/);
  stop();
  expect([blocks.info({ARRAY, INFO: 'state'}, util), error().slice(0, 9)]).toEqual(['', 'NOT_FOUND']);
});

it('has menus, Japanese texts and a method for each block', async () => {
  const {blocks, util, error} = project('ja');
  const info = blocks.getInfo() as {name: string; blocks: (string | {opcode: string; text: string})[]; menus: Record<string, {items: unknown}>};
  const made = info.blocks.filter((block) => typeof block === 'object');
  expect([info.name, made.length]).toEqual(['配列データ', 25]);
  for (const {opcode, text} of made) {
    expect(Reflect.get(blocks, opcode), opcode).toBeTypeOf('function');
    expect(text).toMatch(/[ぁ-んァ-ヶ一-龠]/);
  }
  expect(info.menus.channels?.items).toEqual([['赤', 'red'], ['緑', 'green'], ['青', 'blue'], ['不透明度', 'opacity']].map(([text, value]) => ({text, value})));
  expect([blocks.listMenu(), blocks.costumeMenu()].map((items) => items.map(({value}) => value))).toEqual([['numbers', 'shared'], ['walk']]);
  expect([await blocks.costume({COSTUME: 'run', WIDTH: 10}, util), error()]).toEqual(['', 'NOT_FOUND: There is no costume run.']);
});

it('only reports an error without the VM', () => {
  const blocks = new ArraysExtension({translate: vi.fn(), Cast: {toString: String}} as never);
  const util = {thread: {}, target: {id: 'cat'}} as never;
  expect([blocks.copy({ARRAY: '{"$array":"a"}'}, util), blocks.lastError({}, util)]).toEqual(['', expect.stringMatching(/^UNAVAILABLE/)]);
});

it('leaves an error to the try of Named Functions', async () => {
  const {blocks, util, error, runtime} = project();
  let inTry = true;
  Object.assign(runtime, {[Symbol.for('@kubohiroya/turbowarp-named-functions/errors/v1')]: {catches: () => inTry}});
  expect(() => blocks.fromJson({NUMBERS: 'oops', TYPE: 'f64'}, util)).toThrow(expect.objectContaining({code: 'INVALID_INPUT'}));
  await expect(blocks.costume({COSTUME: 'none', WIDTH: 1}, util)).rejects.toMatchObject({code: 'NOT_FOUND'});
  expect(error()).toBe('');
  inTry = false;
  expect(blocks.fromJson({NUMBERS: 'oops', TYPE: 'f64'}, util)).toBe('');
  expect(error()).toContain('INVALID_INPUT');
});
