# TurboWarp Arrays

<img src="assets/block-icon.svg" alt="" width="48" height="48">

English | [日本語](README.ja.md)

Blocks for large arrays of numbers. Read a costume as a picture, calculate with all of its numbers at once, and let a sprite look like the result.

[Open the sample in TurboWarp Plus Editor](https://kubohiroya.github.io/turbowarp-plus-editor/editor.html?lang=en&project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-arrays%2Fsamples%2Fphoto-negative.sb3) · [Download the SB3](https://kubohiroya.github.io/turbowarp-arrays/samples/photo-negative.sb3)

Click the green flag. The negative of the left picture appears on the right, and “mean before” and “mean after” add up to 255.

## What it does

- Adds to, sums up or searches a million numbers with one block.
- Arrays can have rows and columns, or be pictures.
- Converts from and to lists, JSON and costumes.
- Shares arrays with other extensions without copying them.

## Good to know

- **A variable holds a reference.** Two variables can name the same array. Use “copy of array” for another one.
- **Places count from 0**, unlike the lists of Scratch.
- **The stop button and the green flag delete all arrays.** They also go with the sprite or clone that made them, and are never saved. Put numbers into a list to keep them.
- **Delete large arrays that you no longer need.** All together can take 256 MiB, and there can be 4,096.
- **“last array error” says what went wrong**, beginning with a code such as `LIMIT`.

## Use from other extensions

```ts
import {installArrays} from '@kubohiroya/turbowarp-arrays/port';

const arrays = installArrays(Scratch.vm.runtime);
const ref = arrays.adopt(new Float64Array(1000), {shape: [10, 100], owner: util.target.id});
return JSON.stringify(ref);
```

There is one table of arrays for each VM, whatever the order in which extensions are loaded. See the [design, in Japanese](docs/design.ja.md).

## Requirements and safety

The extension runs without the sandbox, so load it only from a place you trust: `https://cdn.jsdelivr.net/npm/@kubohiroya/turbowarp-arrays@0.1.2/dist/turbowarp-arrays.js`. It is tested in Chromium, Firefox and WebKit, the engine of Safari, but not on phones or tablets.

## Block reference

<!-- BEGIN GENERATED BLOCKS -->

### `array of [NUMBERS] as [TYPE]`

Makes an array from a JSON list. [[1,2],[3,4]] gives two rows and two columns. Every value must be a number.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `fromJson` |
| `NUMBERS` | String, default: `[1,2,3]` |
| `TYPE` | String, default: `f64` |

### `array of [ROWS] rows and [COLUMNS] columns as [TYPE] filled with [VALUE]`

Makes an array in which all numbers are the same.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `filled` |
| `ROWS` | Number, default: `10` |
| `COLUMNS` | Number, default: `10` |
| `TYPE` | String, default: `f64` |
| `VALUE` | Number, default: `0` |

### `array of [COUNT] numbers from [START] in steps of [STEP]`

Makes an array of the type f64.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `range` |
| `START` | Number, default: `0` |
| `STEP` | Number, default: `1` |
| `COUNT` | Number, default: `100` |

### `array of list [LIST] as [TYPE]`

Every item of the list must be a number. The error names the first that is not.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `fromList` |
| `LIST` | String, default: `` |
| `TYPE` | String, default: `f64` |

### `copy of array [ARRAY]`

A new array with the same numbers. Putting an array into another variable does not copy it.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `copy` |
| `ARRAY` | String, default: `` |

### `copy of [COUNT] rows from row [FROM] (from 0) of array [ARRAY]`

In an array of one dimension each number is a row.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `copyRows` |
| `ARRAY` | String, default: `` |
| `FROM` | Number, default: `0` |
| `COUNT` | Number, default: `10` |

### `copy of array [ARRAY] as [TYPE]`

Whole-number types drop the fraction and wrap around. The type color rounds and stops at 0 and 255.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `convert` |
| `ARRAY` | String, default: `` |
| `TYPE` | String, default: `i32` |

### `number [INDEX] (from 0) of array [ARRAY]`

Counts through all rows. Empty if there is no such number; the error says why.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `item` |
| `ARRAY` | String, default: `` |
| `INDEX` | Number, default: `0` |

### `row [ROW] column [COLUMN] (from 0) of array [ARRAY]`

For arrays with rows and columns.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `at` |
| `ARRAY` | String, default: `` |
| `ROW` | Number, default: `0` |
| `COLUMN` | Number, default: `0` |

### `set number [INDEX] (from 0) of array [ARRAY] to [VALUE]`

Changes the array itself, so every variable with this array sees it.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `setItem` |
| `ARRAY` | String, default: `` |
| `INDEX` | Number, default: `0` |
| `VALUE` | Number, default: `1` |

### `set row [ROW] column [COLUMN] (from 0) of array [ARRAY] to [VALUE]`

For arrays with rows and columns.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `setAt` |
| `ARRAY` | String, default: `` |
| `ROW` | Number, default: `0` |
| `COLUMN` | Number, default: `0` |
| `VALUE` | Number, default: `1` |

### `[INFO] of array [ARRAY]`

The state is ready, lent, moved or lost. Also works while the array is lent to a task.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `info` |
| `ARRAY` | String, default: `` |
| `INFO` | String, default: `length` |

### `treat array [ARRAY] as [ROWS] rows and [COLUMNS] columns`

No number moves. With four numbers for each place it becomes a picture of this height and width.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `reshape` |
| `ARRAY` | String, default: `` |
| `ROWS` | Number, default: `10` |
| `COLUMNS` | Number, default: `10` |

### `delete array [ARRAY]`

Frees the memory. All arrays together can take 256 MiB.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `remove` |
| `ARRAY` | String, default: `` |

### `[OPERATION] [VALUE] to all of array [ARRAY]`

Changes the array itself. The value is a number or an array of the same shape. The opacity of a picture stays.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `apply` |
| `ARRAY` | String, default: `` |
| `OPERATION` | String, default: `add` |
| `VALUE` | String, default: `1` |

### `write array [SOURCE] into array [ARRAY] from row [FROM] (from 0)`

Puts parts together that have arrived one by one.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `writeRows` |
| `SOURCE` | String, default: `` |
| `ARRAY` | String, default: `` |
| `FROM` | Number, default: `0` |

### `[SUMMARY] of array [ARRAY]`

Places count from 0. The first of several equal numbers counts. The opacity of a picture is left out.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `summary` |
| `ARRAY` | String, default: `` |
| `SUMMARY` | String, default: `sum` |

### `arrays [A] and [B] are the same?`

Compares the type, the shape and all numbers.

| Property | Value |
|---|---|
| Type | Boolean |
| Opcode | `same` |
| `A` | String, default: `` |
| `B` | String, default: `` |

### `put array [ARRAY] into list [LIST]`

Replaces the items of the list. Lists can have 200,000 items.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `toList` |
| `ARRAY` | String, default: `` |
| `LIST` | String, default: `` |

### `JSON of array [ARRAY]`

A list for each row. Up to 100,000 numbers.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `toJson` |
| `ARRAY` | String, default: `` |

### `costume [COSTUME] as picture with width [WIDTH]`

Waits until the picture is read. The height follows. Each pixel has red, green, blue and opacity.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `costume` |
| `COSTUME` | String, default: `` |
| `WIDTH` | Number, default: `320` |

### `[CHANNEL] of picture [PICTURE] at x [X] y [Y] (from 0)`

Counts from the top left. Gives 0 to 255.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `pixel` |
| `PICTURE` | String, default: `` |
| `X` | Number, default: `0` |
| `Y` | Number, default: `0` |
| `CHANNEL` | String, default: `red` |

### `look like picture [PICTURE]`

Only for this sprite or clone. Choosing a costume or stopping brings the costume back. Nothing is saved.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `wear` |
| `PICTURE` | String, default: `` |

### `show picture [PICTURE] behind sprites from row [TOP]`

As wide as the stage, also when its size changes. Parts of a picture can be shown one by one. Row 0 is the top.

| Property | Value |
|---|---|
| Type | Command |
| Opcode | `show` |
| `PICTURE` | String, default: `` |
| `TOP` | Number, default: `0` |

### `last array error`

Of the last array block that this script ran. Empty if it worked. In `try` of Named Functions, an array block that fails goes to `if it fails` instead.

| Property | Value |
|---|---|
| Type | Reporter |
| Opcode | `lastError` |

<!-- END GENERATED BLOCKS -->

## Development

Use Node.js 24 or later and pnpm. Run `pnpm install --frozen-lockfile`, `pnpm run build`, `pnpm run docs` and `pnpm run samples:build`, commit, and then run `pnpm run check` and `pnpm run test:browser`. That test uses Chromium; set `BROWSER=firefox` or `BROWSER=webkit` for the others. The build writes `dist/turbowarp-arrays.js`.

## License

[MPL-2.0](LICENSE)
