import {catchesErrors} from '@kubohiroya/turbowarp-runtime-adapter/ports';
import definitions from './block-definitions.json' with {type: 'json'};
import {extensionConfig} from './config.js';
import {ArrayError, textOf, whole} from './errors.js';
import {isJapanese, japaneseMenuTexts} from './japanese-labels.js';
import {apply, convert, copyRows, fromJson, plain, same, summarize, toJson, toNumber, writeRows, type Operation, type Plain, type Summary} from './numbers.js';
import {MAX_SIDE, Pictures} from './pictures.js';
import {installArrays} from './port.js';
import type {ListVariable, Runtime, ScratchApi, Target, TurboWarpExtension} from './runtime-api.js';
import {MAX_BYTES, type ArraysPort} from './table.js';
import {isPicture, KINDS, rowSize, toKind, type Kind} from './types.js';

type Args = Readonly<Record<string, unknown>>;
interface Util {
  readonly thread: object;
  readonly target: Target;
}
interface Argument {type: keyof ScratchApi['ArgumentType']; defaultValue: string | number; menu?: string}
interface Block {opcode: string; blockType: keyof ScratchApi['BlockType']; text: string; ja: string; arguments: Record<string, Argument>}
interface Menu {acceptReporters: boolean; items: string | {text: string; value: string}[]}

/** The palette has a gap before each of these. */
const GROUPS = new Set(['item', 'apply', 'toList', 'costume', 'lastError']);
const CHANNELS = ['red', 'green', 'blue', 'opacity'];
const MAX_LENGTH = MAX_BYTES / Uint8Array.BYTES_PER_ELEMENT;
/** Of the VM, unless the project has turned off such limits. */
const MAX_LIST = 200_000;

/** Every public method but `getInfo` and the menus is a block. */
export class ArraysExtension implements TurboWarpExtension {
  private readonly runtime: Runtime | undefined;
  private readonly arrays: ArraysPort | undefined;
  private readonly pictures: Pictures | undefined;
  private readonly errors = new WeakMap<object, string>();
  /** Changes with each stop. What was begun before must not leave an array behind. */
  private run = 0;

  public constructor(private readonly scratch: ScratchApi) {
    this.runtime = scratch.vm?.runtime;
    if (!this.runtime) return;
    this.arrays = installArrays(this.runtime);
    this.pictures = new Pictures(this.runtime);
    for (const event of ['PROJECT_STOP_ALL', 'RUNTIME_DISPOSED']) this.runtime.on?.(event, () => { this.run++; });
  }

  public getInfo(): Record<string, unknown> {
    const {scratch} = this;
    const japanese = isJapanese(scratch.translate);
    return {
      id: extensionConfig.id,
      name: japanese ? '配列データ' : scratch.translate(definitions.extensionName),
      docsURI: extensionConfig.docsURI,
      blockIconURI: extensionConfig.blockIconURI,
      color1: '#0B7A75', color2: '#096661', color3: '#07524E',
      blocks: (definitions.blocks as unknown as Block[]).flatMap((block) => [...(GROUPS.has(block.opcode) ? ['---'] : []), {
        opcode: block.opcode,
        blockType: scratch.BlockType[block.blockType],
        text: japanese ? block.ja : scratch.translate(block.text),
        // A monitor on the stage would read the error of another script.
        ...(block.opcode === 'lastError' ? {disableMonitor: true} : {}),
        arguments: Object.fromEntries(Object.entries(block.arguments).map(([name, argument]) =>
          [name, {...argument, type: scratch.ArgumentType[argument.type]}]))
      }]),
      menus: Object.fromEntries(Object.entries(definitions.menus as Record<string, Menu>).map(([name, {acceptReporters, items}]) => [name, {
        acceptReporters, items: typeof items === 'string' ? items : items.map(({text, value}) => ({value, text: this.label(text)}))
      }]))
    };
  }

  public listMenu(): {text: string; value: string}[] {
    const stage = this.runtime?.getTargetForStage?.();
    const lists = [this.scratch.vm?.editingTarget, stage].flatMap((target) => Object.values(target?.variables ?? {}))
      .filter(({type}) => type === 'list').map(({name}) => name);
    return this.choices([...new Set(lists)], '(no lists)');
  }

  public costumeMenu(): {text: string; value: string}[] {
    return this.choices(this.scratch.vm?.editingTarget?.getCostumes().map(({name}) => name) ?? [], '(no costumes)');
  }

  // Making arrays

  public fromJson({NUMBERS, TYPE}: Args, util: Util): string {
    return this.attempt(util, '', () => {
      let given = NUMBERS;
      if (typeof given !== 'object') try { given = JSON.parse(this.text(given)); } catch { /* Reported below. */ }
      return this.keep(fromJson(given, toKind(TYPE)), util);
    });
  }

  public filled({ROWS, COLUMNS, TYPE, VALUE}: Args, util: Util): string {
    return this.attempt(util, '', () => {
      const shape = [whole(ROWS, 1, MAX_LENGTH, 'The number of rows'), whole(COLUMNS, 1, MAX_LENGTH, 'The number of columns')];
      const array = this.empty(toKind(TYPE), shape[0]! * shape[1]!);
      const value = toNumber(VALUE, 'The value');
      if (value !== 0) array.fill(value);
      return this.keep({array, shape}, util);
    });
  }

  public range({START, STEP, COUNT}: Args, util: Util): string {
    return this.attempt(util, '', () => {
      const count = whole(COUNT, 1, MAX_LENGTH, 'The number of items');
      const [start, step] = [toNumber(START, 'The start'), toNumber(STEP, 'The step')];
      const array = this.empty('f64', count);
      for (let i = 0; i < count; i++) array[i] = start + i * step;
      return this.keep({array, shape: [count]}, util);
    });
  }

  public fromList({LIST, TYPE}: Args, util: Util): string {
    return this.attempt(util, '', () => {
      const kind = toKind(TYPE);
      const numbers = this.list(LIST, util).value.map((value, at) => toNumber(value, `Item ${at + 1} of the list`));
      return this.keep({array: convert(numbers, kind), shape: [numbers.length]}, util);
    });
  }

  public copy({ARRAY}: Args, util: Util): string {
    return this.attempt(util, '', () => {
      const {array, shape} = this.read(ARRAY);
      return this.keep({array: array.slice() as Plain['array'], shape}, util);
    });
  }

  public copyRows({ARRAY, FROM, COUNT}: Args, util: Util): string {
    return this.attempt(util, '', () => {
      const given = this.read(ARRAY);
      const rows = given.shape[0]!;
      return this.keep(copyRows(given, whole(FROM, 0, Math.max(0, rows - 1), 'The row'), whole(COUNT, 1, Math.max(1, rows), 'The number of rows')), util);
    });
  }

  public convert({ARRAY, TYPE}: Args, util: Util): string {
    return this.attempt(util, '', () => {
      const {array, shape} = this.read(ARRAY);
      return this.keep({array: convert(array, toKind(TYPE)), shape}, util);
    });
  }

  // Single numbers

  public item({ARRAY, INDEX}: Args, util: Util): number | '' {
    return this.attempt<number | ''>(util, '', () => {
      const given = this.read(ARRAY);
      return given.array[this.place(given, INDEX)]!;
    });
  }

  public at({ARRAY, ROW, COLUMN}: Args, util: Util): number | '' {
    return this.attempt<number | ''>(util, '', () => {
      const given = this.read(ARRAY);
      return given.array[this.cell(given, ROW, COLUMN)]!;
    });
  }

  public setItem({ARRAY, INDEX, VALUE}: Args, util: Util): void {
    this.attempt(util, undefined, () => {
      const given = this.edit(ARRAY);
      given.array[this.place(given, INDEX)] = toNumber(VALUE, 'The value');
    });
  }

  public setAt({ARRAY, ROW, COLUMN, VALUE}: Args, util: Util): void {
    this.attempt(util, undefined, () => {
      const given = this.edit(ARRAY);
      given.array[this.cell(given, ROW, COLUMN)] = toNumber(VALUE, 'The value');
    });
  }

  public info({ARRAY, INFO}: Args, util: Util): string | number {
    return this.attempt<string | number>(util, '', () => {
      const arrays = this.needArrays();
      const info = arrays.info(arrays.parse(ARRAY));
      if (!info) throw new ArrayError('NOT_FOUND', 'There is no such array. It was deleted, or the project was stopped.');
      switch (INFO) {
        case 'length': return info.length;
        case 'rows': return info.shape[0]!;
        case 'columns': return info.shape[1] ?? 1;
        case 'type': return info.type;
        case 'state': return info.state;
        case 'bytes': return info.byteLength;
        default: throw new ArrayError('INVALID_INPUT', `There is no information ${this.text(INFO)}.`);
      }
    });
  }

  public reshape({ARRAY, ROWS, COLUMNS}: Args, util: Util): void {
    this.attempt(util, undefined, () => {
      const arrays = this.needArrays();
      const ref = arrays.parse(ARRAY);
      const shape = [whole(ROWS, 1, MAX_LENGTH, 'The number of rows'), whole(COLUMNS, 1, MAX_LENGTH, 'The number of columns')];
      const {length} = arrays.read(ref).array;
      arrays.reshape(ref, length === shape[0]! * shape[1]! * 4 ? [...shape, 4] : shape);
    });
  }

  public remove({ARRAY}: Args, util: Util): void {
    this.attempt(util, undefined, () => {
      const arrays = this.needArrays();
      arrays.release(arrays.parse(ARRAY));
    });
  }

  // All numbers

  public apply({ARRAY, OPERATION, VALUE}: Args, util: Util): void {
    this.attempt(util, undefined, () => {
      const number = typeof VALUE === 'number' ? VALUE : typeof VALUE === 'string' && VALUE.trim() ? Number(VALUE) : NaN;
      apply(this.edit(ARRAY), OPERATION as Operation, Number.isNaN(number) ? this.read(VALUE) : number);
    });
  }

  public writeRows({SOURCE, ARRAY, FROM}: Args, util: Util): void {
    this.attempt(util, undefined, () => {
      const into = this.edit(ARRAY);
      writeRows(into, this.read(SOURCE), whole(FROM, 0, Math.max(0, into.shape[0]! - 1), 'The row'));
    });
  }

  public summary({ARRAY, SUMMARY}: Args, util: Util): number | '' {
    return this.attempt<number | ''>(util, '', () => summarize(this.read(ARRAY), SUMMARY as Summary));
  }

  public same({A, B}: Args, util: Util): boolean {
    return this.attempt(util, false, () => same(this.read(A), this.read(B)));
  }

  // Lists and text

  public toList({ARRAY, LIST}: Args, util: Util): void {
    this.attempt(util, undefined, () => {
      const {array} = this.read(ARRAY);
      const list = this.list(LIST, util);
      if (array.length > MAX_LIST && this.runtime?.runtimeOptions?.miscLimits !== false) {
        throw new ArrayError('LIMIT', `${array.length} numbers are more than the ${MAX_LIST} items that a list can have.`);
      }
      list.value = Array.from(array);
      list._monitorUpToDate = false;
    });
  }

  public toJson({ARRAY}: Args, util: Util): string {
    return this.attempt(util, '', () => toJson(this.read(ARRAY)));
  }

  // Pictures

  public async costume({COSTUME, WIDTH}: Args, util: Util): Promise<string> {
    const {run} = this;
    this.errors.delete(util.thread);
    try {
      const name = this.text(COSTUME);
      const costume = util.target.getCostumes()[util.target.getCostumeIndexByName(name)];
      if (!costume) throw new ArrayError('NOT_FOUND', `There is no costume ${name || 'without a name'}.`);
      const picture = await this.needPictures().read(costume, whole(WIDTH, 1, MAX_SIDE, 'The width'));
      return run === this.run ? this.keep(picture, util) : '';
    } catch (error) {
      return this.failed(util.thread, error, '');
    }
  }

  public pixel({PICTURE, X, Y, CHANNEL}: Args, util: Util): number | '' {
    return this.attempt<number | ''>(util, '', () => {
      const {array, shape} = this.read(PICTURE);
      if (!isPicture(shape)) throw new ArrayError('SHAPE', `An array of ${shape.join(' x ')} numbers is not a picture.`);
      const [height, width] = shape as [number, number];
      const x = whole(X, 0, width - 1, 'x'), y = whole(Y, 0, height - 1, 'y');
      return array[(y * width + x) * 4 + CHANNELS.indexOf(this.text(CHANNEL))]!;
    });
  }

  public wear({PICTURE}: Args, util: Util): void {
    this.attempt(util, undefined, () => this.needPictures().dress(util.target, this.read(PICTURE)));
  }

  public show({PICTURE, TOP}: Args, util: Util): void {
    this.attempt(util, undefined, () => this.needPictures().show(this.read(PICTURE), whole(TOP, 0, 1_000_000, 'The row')));
  }

  public lastError(_args: Args, {thread}: Util): string {
    return this.errors.get(thread) ?? '';
  }

  // Helpers

  private needArrays(): ArraysPort {
    if (!this.arrays) throw new ArrayError('UNAVAILABLE', 'Arrays need the VM. Load the extension without the sandbox.');
    return this.arrays;
  }

  private needPictures(): Pictures {
    this.needArrays();
    return this.pictures!;
  }

  private read(value: unknown): Plain {
    const arrays = this.needArrays();
    return plain(arrays.read(arrays.parse(value)));
  }

  private edit(value: unknown): Plain {
    const arrays = this.needArrays();
    return plain(arrays.edit(arrays.parse(value)));
  }

  private keep({array, shape}: Plain, {target}: Util): string {
    return JSON.stringify(this.needArrays().adopt(array, {shape, owner: target.id}));
  }

  /** Asks before taking the memory, as the browser would end the page or throw its own error. */
  private empty(kind: Kind, length: number): Plain['array'] {
    if (length * KINDS[kind].BYTES_PER_ELEMENT > MAX_BYTES) throw new ArrayError('LIMIT', `${length} numbers of the type ${kind} take more than ${MAX_BYTES} bytes.`);
    return new KINDS[kind](length) as Plain['array'];
  }

  private place({array}: Plain, index: unknown): number {
    if (!array.length) throw new ArrayError('INVALID_INPUT', 'The array is empty.');
    return whole(index, 0, array.length - 1, 'The place');
  }

  private cell({shape}: Plain, row: unknown, column: unknown): number {
    if (shape.length !== 2) throw new ArrayError('SHAPE', `An array of ${shape.join(' x ')} numbers does not have rows and columns.`);
    return whole(row, 0, shape[0]! - 1, 'The row') * rowSize(shape) + whole(column, 0, shape[1]! - 1, 'The column');
  }

  private list(name: unknown, {target}: Util): ListVariable {
    const list = target.lookupVariableByNameAndType(this.text(name), 'list');
    if (!list) throw new ArrayError('NOT_FOUND', `There is no list ${this.text(name) || 'without a name'}.`);
    return list;
  }

  private choices(names: readonly string[], none: string): {text: string; value: string}[] {
    return names.length ? names.map((name) => ({text: name, value: name})) : [{text: this.label(none), value: ''}];
  }

  private label(text: string): string {
    return (isJapanese(this.scratch.translate) ? japaneseMenuTexts[text] : undefined) ?? this.scratch.translate(text);
  }

  private text(value: unknown): string {
    return this.scratch.Cast.toString(value);
  }

  private attempt<T>({thread}: Util, otherwise: T, work: () => T): T {
    this.errors.delete(thread);
    try {
      return work();
    } catch (error) {
      return this.failed(thread, error, otherwise);
    }
  }

  /** In the `try` of Named Functions the error goes there, and is not kept here. */
  private failed<T>(thread: object, error: unknown, otherwise: T): T {
    if (catchesErrors(this.runtime, thread)) throw error;
    this.errors.set(thread, textOf(error));
    return otherwise;
  }
}
