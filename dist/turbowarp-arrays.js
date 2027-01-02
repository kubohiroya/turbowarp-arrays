// Name: TurboWarp Arrays
// ID: kubohiroyaarrays
// Description: Typed arrays of numbers for blocks: make, calculate, turn costumes into pictures, and share them with other extensions.
// By: Hiroya Kubo
// License: MPL-2.0

(function (Scratch) {
  'use strict';

// src/config.ts
var extensionConfig = Object.freeze({
	id: "kubohiroyaarrays",
	slug: "turbowarp-arrays",
	name: "TurboWarp Arrays",
	description: "Typed arrays of numbers for blocks: make, calculate, turn costumes into pictures, and share them with other extensions.",
	author: "Hiroya Kubo",
	license: "MPL-2.0",
	unsandboxed: true,
	docsURI: "https://kubohiroya.github.io/turbowarp-arrays/",
	blockIconURI: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCI+PHJlY3Qgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4IiByeD0iMTIiIGZpbGw9IiMwQjdBNzUiLz48ZyBmaWxsPSJ3aGl0ZSI+PHJlY3QgeD0iOSIgeT0iOSIgd2lkdGg9IjgiIGhlaWdodD0iOCIgcng9IjIiLz48cmVjdCB4PSIyMCIgeT0iOSIgd2lkdGg9IjgiIGhlaWdodD0iOCIgcng9IjIiLz48cmVjdCB4PSIzMSIgeT0iOSIgd2lkdGg9IjgiIGhlaWdodD0iOCIgcng9IjIiIGZpbGw9IiNGRkQxNjYiLz48cmVjdCB4PSI5IiB5PSIyMCIgd2lkdGg9IjgiIGhlaWdodD0iOCIgcng9IjIiLz48cmVjdCB4PSIyMCIgeT0iMjAiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIHJ4PSIyIiBmaWxsPSIjRkZEMTY2Ii8+PHJlY3QgeD0iMzEiIHk9IjIwIiB3aWR0aD0iOCIgaGVpZ2h0PSI4IiByeD0iMiIvPjxyZWN0IHg9IjkiIHk9IjMxIiB3aWR0aD0iOCIgaGVpZ2h0PSI4IiByeD0iMiIgZmlsbD0iI0ZGRDE2NiIvPjxyZWN0IHg9IjIwIiB5PSIzMSIgd2lkdGg9IjgiIGhlaWdodD0iOCIgcng9IjIiLz48cmVjdCB4PSIzMSIgeT0iMzEiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIHJ4PSIyIi8+PC9nPjwvc3ZnPgo="
});
// node_modules/.pnpm/@kubohiroya+turbowarp-runtime-adapter@0.8.4/node_modules/@kubohiroya/turbowarp-runtime-adapter/dist/ports.js
var ERRORS_PORT = Symbol.for("@kubohiroya/turbowarp-named-functions/errors/v1");
/**
* Whether the `try` block of Named Functions 0.36.0 or later would catch an error of a block that this thread runs now.
* An extension that keeps its failures for a block such as `last error` throws the error instead, or rejects its
* promise, when this is true. Ask when the block fails: after a wait, the script can have left the `try`.
*/
function catchesErrors(runtime, thread) {
	const port = runtime && Reflect.get(runtime, ERRORS_PORT);
	return thread !== void 0 && port?.catches?.(thread) === true;
}
var block_definitions_default = {
	extensionName: "TurboWarp Arrays",
	blocks: [
		{
			"opcode": "fromJson",
			"blockType": "REPORTER",
			"text": "array of [NUMBERS] as [TYPE]",
			"ja": "[NUMBERS] から [TYPE] の配列データを作る",
			"description": "Makes an array from a JSON list. [[1,2],[3,4]] gives two rows and two columns. Every value must be a number.",
			"arguments": {
				"NUMBERS": {
					"type": "STRING",
					"defaultValue": "[1,2,3]"
				},
				"TYPE": {
					"type": "STRING",
					"defaultValue": "f64",
					"menu": "types"
				}
			}
		},
		{
			"opcode": "filled",
			"blockType": "REPORTER",
			"text": "array of [ROWS] rows and [COLUMNS] columns as [TYPE] filled with [VALUE]",
			"ja": "[ROWS] 行 [COLUMNS] 列の [TYPE] の配列データを [VALUE] で埋めて作る",
			"description": "Makes an array in which all numbers are the same.",
			"arguments": {
				"ROWS": {
					"type": "NUMBER",
					"defaultValue": 10
				},
				"COLUMNS": {
					"type": "NUMBER",
					"defaultValue": 10
				},
				"TYPE": {
					"type": "STRING",
					"defaultValue": "f64",
					"menu": "types"
				},
				"VALUE": {
					"type": "NUMBER",
					"defaultValue": 0
				}
			}
		},
		{
			"opcode": "range",
			"blockType": "REPORTER",
			"text": "array of [COUNT] numbers from [START] in steps of [STEP]",
			"ja": "[START] から [STEP] ずつ [COUNT] 個の配列データを作る",
			"description": "Makes an array of the type f64.",
			"arguments": {
				"START": {
					"type": "NUMBER",
					"defaultValue": 0
				},
				"STEP": {
					"type": "NUMBER",
					"defaultValue": 1
				},
				"COUNT": {
					"type": "NUMBER",
					"defaultValue": 100
				}
			}
		},
		{
			"opcode": "fromList",
			"blockType": "REPORTER",
			"text": "array of list [LIST] as [TYPE]",
			"ja": "リスト [LIST] から [TYPE] の配列データを作る",
			"description": "Every item of the list must be a number. The error names the first that is not.",
			"arguments": {
				"LIST": {
					"type": "STRING",
					"defaultValue": "",
					"menu": "lists"
				},
				"TYPE": {
					"type": "STRING",
					"defaultValue": "f64",
					"menu": "types"
				}
			}
		},
		{
			"opcode": "copy",
			"blockType": "REPORTER",
			"text": "copy of array [ARRAY]",
			"ja": "配列データ [ARRAY] を写す",
			"description": "A new array with the same numbers. Putting an array into another variable does not copy it.",
			"arguments": { "ARRAY": {
				"type": "STRING",
				"defaultValue": ""
			} }
		},
		{
			"opcode": "copyRows",
			"blockType": "REPORTER",
			"text": "copy of [COUNT] rows from row [FROM] (from 0) of array [ARRAY]",
			"ja": "配列データ [ARRAY] の [FROM] 行目（0から）から [COUNT] 行を写す",
			"description": "In an array of one dimension each number is a row.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"FROM": {
					"type": "NUMBER",
					"defaultValue": 0
				},
				"COUNT": {
					"type": "NUMBER",
					"defaultValue": 10
				}
			}
		},
		{
			"opcode": "convert",
			"blockType": "REPORTER",
			"text": "copy of array [ARRAY] as [TYPE]",
			"ja": "配列データ [ARRAY] を [TYPE] に変えて写す",
			"description": "Whole-number types drop the fraction and wrap around. The type color rounds and stops at 0 and 255.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"TYPE": {
					"type": "STRING",
					"defaultValue": "i32",
					"menu": "types"
				}
			}
		},
		{
			"opcode": "item",
			"blockType": "REPORTER",
			"text": "number [INDEX] (from 0) of array [ARRAY]",
			"ja": "配列データ [ARRAY] の [INDEX] 番（0から）",
			"description": "Counts through all rows. Empty if there is no such number; the error says why.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"INDEX": {
					"type": "NUMBER",
					"defaultValue": 0
				}
			}
		},
		{
			"opcode": "at",
			"blockType": "REPORTER",
			"text": "row [ROW] column [COLUMN] (from 0) of array [ARRAY]",
			"ja": "配列データ [ARRAY] の [ROW] 行 [COLUMN] 列（0から）",
			"description": "For arrays with rows and columns.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"ROW": {
					"type": "NUMBER",
					"defaultValue": 0
				},
				"COLUMN": {
					"type": "NUMBER",
					"defaultValue": 0
				}
			}
		},
		{
			"opcode": "setItem",
			"blockType": "COMMAND",
			"text": "set number [INDEX] (from 0) of array [ARRAY] to [VALUE]",
			"ja": "配列データ [ARRAY] の [INDEX] 番（0から）を [VALUE] にする",
			"description": "Changes the array itself, so every variable with this array sees it.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"INDEX": {
					"type": "NUMBER",
					"defaultValue": 0
				},
				"VALUE": {
					"type": "NUMBER",
					"defaultValue": 1
				}
			}
		},
		{
			"opcode": "setAt",
			"blockType": "COMMAND",
			"text": "set row [ROW] column [COLUMN] (from 0) of array [ARRAY] to [VALUE]",
			"ja": "配列データ [ARRAY] の [ROW] 行 [COLUMN] 列（0から）を [VALUE] にする",
			"description": "For arrays with rows and columns.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"ROW": {
					"type": "NUMBER",
					"defaultValue": 0
				},
				"COLUMN": {
					"type": "NUMBER",
					"defaultValue": 0
				},
				"VALUE": {
					"type": "NUMBER",
					"defaultValue": 1
				}
			}
		},
		{
			"opcode": "info",
			"blockType": "REPORTER",
			"text": "[INFO] of array [ARRAY]",
			"ja": "配列データ [ARRAY] の [INFO]",
			"description": "The state is ready, lent, moved or lost. Also works while the array is lent to a task.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"INFO": {
					"type": "STRING",
					"defaultValue": "length",
					"menu": "infos"
				}
			}
		},
		{
			"opcode": "reshape",
			"blockType": "COMMAND",
			"text": "treat array [ARRAY] as [ROWS] rows and [COLUMNS] columns",
			"ja": "配列データ [ARRAY] を [ROWS] 行 [COLUMNS] 列として扱う",
			"description": "No number moves. With four numbers for each place it becomes a picture of this height and width.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"ROWS": {
					"type": "NUMBER",
					"defaultValue": 10
				},
				"COLUMNS": {
					"type": "NUMBER",
					"defaultValue": 10
				}
			}
		},
		{
			"opcode": "remove",
			"blockType": "COMMAND",
			"text": "delete array [ARRAY]",
			"ja": "配列データ [ARRAY] を消す",
			"description": "Frees the memory. All arrays together can take 256 MiB.",
			"arguments": { "ARRAY": {
				"type": "STRING",
				"defaultValue": ""
			} }
		},
		{
			"opcode": "apply",
			"blockType": "COMMAND",
			"text": "[OPERATION] [VALUE] to all of array [ARRAY]",
			"ja": "配列データ [ARRAY] の全部に [OPERATION] [VALUE]",
			"description": "Changes the array itself. The value is a number or an array of the same shape. The opacity of a picture stays.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"OPERATION": {
					"type": "STRING",
					"defaultValue": "add",
					"menu": "operations"
				},
				"VALUE": {
					"type": "STRING",
					"defaultValue": "1"
				}
			}
		},
		{
			"opcode": "writeRows",
			"blockType": "COMMAND",
			"text": "write array [SOURCE] into array [ARRAY] from row [FROM] (from 0)",
			"ja": "配列データ [SOURCE] を [ARRAY] の [FROM] 行目（0から）から書き込む",
			"description": "Puts parts together that have arrived one by one.",
			"arguments": {
				"SOURCE": {
					"type": "STRING",
					"defaultValue": ""
				},
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"FROM": {
					"type": "NUMBER",
					"defaultValue": 0
				}
			}
		},
		{
			"opcode": "summary",
			"blockType": "REPORTER",
			"text": "[SUMMARY] of array [ARRAY]",
			"ja": "配列データ [ARRAY] の [SUMMARY]",
			"description": "Places count from 0. The first of several equal numbers counts. The opacity of a picture is left out.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"SUMMARY": {
					"type": "STRING",
					"defaultValue": "sum",
					"menu": "summaries"
				}
			}
		},
		{
			"opcode": "same",
			"blockType": "BOOLEAN",
			"text": "arrays [A] and [B] are the same?",
			"ja": "配列データ [A] と [B] は同じ？",
			"description": "Compares the type, the shape and all numbers.",
			"arguments": {
				"A": {
					"type": "STRING",
					"defaultValue": ""
				},
				"B": {
					"type": "STRING",
					"defaultValue": ""
				}
			}
		},
		{
			"opcode": "toList",
			"blockType": "COMMAND",
			"text": "put array [ARRAY] into list [LIST]",
			"ja": "配列データ [ARRAY] をリスト [LIST] に入れる",
			"description": "Replaces the items of the list. Lists can have 200,000 items.",
			"arguments": {
				"ARRAY": {
					"type": "STRING",
					"defaultValue": ""
				},
				"LIST": {
					"type": "STRING",
					"defaultValue": "",
					"menu": "lists"
				}
			}
		},
		{
			"opcode": "toJson",
			"blockType": "REPORTER",
			"text": "JSON of array [ARRAY]",
			"ja": "配列データ [ARRAY] の JSON",
			"description": "A list for each row. Up to 100,000 numbers.",
			"arguments": { "ARRAY": {
				"type": "STRING",
				"defaultValue": ""
			} }
		},
		{
			"opcode": "costume",
			"blockType": "REPORTER",
			"text": "costume [COSTUME] as picture with width [WIDTH]",
			"ja": "コスチューム [COSTUME] を幅 [WIDTH] の画像にする",
			"description": "Waits until the picture is read. The height follows. Each pixel has red, green, blue and opacity.",
			"arguments": {
				"COSTUME": {
					"type": "STRING",
					"defaultValue": "",
					"menu": "costumes"
				},
				"WIDTH": {
					"type": "NUMBER",
					"defaultValue": 320
				}
			}
		},
		{
			"opcode": "pixel",
			"blockType": "REPORTER",
			"text": "[CHANNEL] of picture [PICTURE] at x [X] y [Y] (from 0)",
			"ja": "画像 [PICTURE] の x [X] y [Y]（0から）の [CHANNEL]",
			"description": "Counts from the top left. Gives 0 to 255.",
			"arguments": {
				"PICTURE": {
					"type": "STRING",
					"defaultValue": ""
				},
				"X": {
					"type": "NUMBER",
					"defaultValue": 0
				},
				"Y": {
					"type": "NUMBER",
					"defaultValue": 0
				},
				"CHANNEL": {
					"type": "STRING",
					"defaultValue": "red",
					"menu": "channels"
				}
			}
		},
		{
			"opcode": "wear",
			"blockType": "COMMAND",
			"text": "look like picture [PICTURE]",
			"ja": "画像 [PICTURE] を見た目にする",
			"description": "Only for this sprite or clone. Choosing a costume or stopping brings the costume back. Nothing is saved.",
			"arguments": { "PICTURE": {
				"type": "STRING",
				"defaultValue": ""
			} }
		},
		{
			"opcode": "show",
			"blockType": "COMMAND",
			"text": "show picture [PICTURE] behind sprites from row [TOP]",
			"ja": "画像 [PICTURE] を背景の上に 上から [TOP] 行目に表示",
			"description": "As wide as the stage, also when its size changes. Parts of a picture can be shown one by one. Row 0 is the top.",
			"arguments": {
				"PICTURE": {
					"type": "STRING",
					"defaultValue": ""
				},
				"TOP": {
					"type": "NUMBER",
					"defaultValue": 0
				}
			}
		},
		{
			"opcode": "lastError",
			"blockType": "REPORTER",
			"text": "last array error",
			"ja": "配列データの最後のエラー",
			"description": "Of the last array block that this script ran. Empty if it worked. In `try` of Named Functions, an array block that fails goes to `if it fails` instead.",
			"arguments": {}
		}
	],
	menus: {
		"types": {
			"acceptReporters": true,
			"items": [
				{
					"text": "f64 number",
					"value": "f64"
				},
				{
					"text": "f32",
					"value": "f32"
				},
				{
					"text": "i32 whole number",
					"value": "i32"
				},
				{
					"text": "u32",
					"value": "u32"
				},
				{
					"text": "i16",
					"value": "i16"
				},
				{
					"text": "u16",
					"value": "u16"
				},
				{
					"text": "i8",
					"value": "i8"
				},
				{
					"text": "u8",
					"value": "u8"
				},
				{
					"text": "color 0–255",
					"value": "color"
				}
			]
		},
		"infos": {
			"acceptReporters": false,
			"items": [
				{
					"text": "length",
					"value": "length"
				},
				{
					"text": "rows",
					"value": "rows"
				},
				{
					"text": "columns",
					"value": "columns"
				},
				{
					"text": "type",
					"value": "type"
				},
				{
					"text": "state",
					"value": "state"
				},
				{
					"text": "bytes",
					"value": "bytes"
				}
			]
		},
		"operations": {
			"acceptReporters": false,
			"items": [
				{
					"text": "add",
					"value": "add"
				},
				{
					"text": "subtract",
					"value": "subtract"
				},
				{
					"text": "multiply by",
					"value": "multiply"
				},
				{
					"text": "divide by",
					"value": "divide"
				},
				{
					"text": "apply the smaller of it and",
					"value": "min"
				},
				{
					"text": "apply the larger of it and",
					"value": "max"
				}
			]
		},
		"summaries": {
			"acceptReporters": false,
			"items": [
				{
					"text": "sum",
					"value": "sum"
				},
				{
					"text": "mean",
					"value": "mean"
				},
				{
					"text": "largest number",
					"value": "max"
				},
				{
					"text": "smallest number",
					"value": "min"
				},
				{
					"text": "place of the largest",
					"value": "maxAt"
				},
				{
					"text": "place of the smallest",
					"value": "minAt"
				}
			]
		},
		"channels": {
			"acceptReporters": false,
			"items": [
				{
					"text": "red",
					"value": "red"
				},
				{
					"text": "green",
					"value": "green"
				},
				{
					"text": "blue",
					"value": "blue"
				},
				{
					"text": "opacity",
					"value": "opacity"
				}
			]
		},
		"lists": {
			"acceptReporters": true,
			"items": "listMenu"
		},
		"costumes": {
			"acceptReporters": true,
			"items": "costumeMenu"
		}
	}
};
// src/errors.ts
var ArrayError = class extends Error {
	constructor(code, message) {
		super(message);
		this.code = code;
		this.name = "ArrayError";
	}
};
var textOf = (error) => error instanceof ArrayError ? `${error.code}: ${error.message}` : `UNAVAILABLE: ${error instanceof Error ? error.message : String(error)}`;
/** Reads an argument that has to be a whole number in a range. */
function whole(value, least, most, name) {
	const number = typeof value === "string" && !value.trim() ? NaN : Number(value);
	if (!Number.isInteger(number) || number < least || number > most) throw new ArrayError("INVALID_INPUT", `${name} must be a whole number from ${least} to ${most}, not ${String(value) || "empty"}.`);
	return number;
}
// src/japanese-labels.ts
/** Chosen here because `Scratch.translate.setup` replaces the texts of other extensions. */
var japaneseMenuTexts = {
	"f64 number": "f64 数",
	"i32 whole number": "i32 整数",
	"color 0–255": "color 色 0〜255",
	length: "長さ",
	rows: "行数",
	columns: "列数",
	type: "型",
	state: "状態",
	bytes: "バイト数",
	add: "足す",
	subtract: "引く",
	"multiply by": "掛ける",
	"divide by": "割る",
	"apply the smaller of it and": "小さい方を残す",
	"apply the larger of it and": "大きい方を残す",
	sum: "合計",
	mean: "平均",
	"largest number": "最大",
	"smallest number": "最小",
	"place of the largest": "最大の番号",
	"place of the smallest": "最小の番号",
	red: "赤",
	green: "緑",
	blue: "青",
	opacity: "不透明度",
	"(no lists)": "（リストなし）",
	"(no costumes)": "（コスチュームなし）"
};
function isJapanese(translate) {
	return /^ja\b/iu.test(translate.language ?? "");
}
// src/types.ts
/** The kinds of numbers that blocks can read and write. */
var KINDS = {
	f64: Float64Array,
	f32: Float32Array,
	i32: Int32Array,
	u32: Uint32Array,
	i16: Int16Array,
	u16: Uint16Array,
	i8: Int8Array,
	u8: Uint8Array,
	color: Uint8ClampedArray
};
/** By tag and not by class, so that arrays of another window count as well. */
var NAMES = {
	...Object.fromEntries(Object.entries(KINDS).map(([kind, { name }]) => [name, kind])),
	BigInt64Array: "i64",
	BigUint64Array: "u64"
};
var tagOf = (array) => Object.prototype.toString.call(array).slice(8, -1);
var kindOf = (array) => NAMES[tagOf(array)];
var isNumberArray = (value) => ArrayBuffer.isView(value) && Object.hasOwn(NAMES, tagOf(value));
var isPlain = (array) => Object.hasOwn(KINDS, kindOf(array));
/** Whether the array is all there is in its memory, so that the memory can be handed on with it. */
var isWhole = ({ buffer, byteLength }) => tagOf(buffer) === "ArrayBuffer" && buffer.byteLength === byteLength;
function toKind(value) {
	if (typeof value === "string" && Object.hasOwn(KINDS, value)) return value;
	throw new ArrayError("INVALID_INPUT", `There is no type ${String(value)}. Use one of ${Object.keys(KINDS).join(", ")}.`);
}
function checkShape(shape, length) {
	if (!(shape.length >= 1 && shape.length <= 3 && shape.every((size) => Number.isSafeInteger(size) && size >= 0) && shape.reduce((product, size) => product * size, 1) === length)) throw new ArrayError("SHAPE", `${length} numbers do not have the shape ${shape.join(" x ")}.`);
	return Object.freeze([...shape]);
}
/** How many numbers a row has. In a one-dimensional array each number is a row. */
var rowSize = (shape) => shape.slice(1).reduce((product, size) => product * size, 1);
var isPicture = (shape) => shape.length === 3 && shape[2] === 4;
// src/numbers.ts
/** More would stop the project for too long, as all of it becomes text. */
var MAX_JSON = 1e5;
function plain({ array, shape }) {
	if (!isPlain(array)) throw new ArrayError("INVALID_INPUT", "Blocks cannot read 64-bit integers.");
	return {
		array,
		shape
	};
}
/** Empty text and other words are not taken for 0, as Scratch would do. */
function toNumber(value, name) {
	const number = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
	if (Number.isNaN(number)) throw new ArrayError("INVALID_INPUT", `${name} is not a number.`);
	return number;
}
/** Numbers that do not fit wrap around, and `color` stops at 0 and 255. It is how JavaScript fills typed arrays. */
var convert = (numbers, kind) => KINDS[kind].from(numbers);
/** Reads `[1,2]`, rows such as `[[1,2],[3,4]]`, or rows of rows. */
function fromJson(given, kind) {
	const shape = [];
	for (let level = given; Array.isArray(level); level = level[0]) shape.push(level.length);
	if (!shape.length) throw new ArrayError("INVALID_INPUT", "Give a list of numbers such as [1,2,3].");
	if (shape.length > 3) throw new ArrayError("SHAPE", "Lists can be at most three levels deep.");
	const numbers = [];
	const visit = (value, level, where) => {
		if (level === shape.length) numbers.push(toNumber(value, `Item ${where}`));
		else if (!Array.isArray(value) || value.length !== shape[level]) throw new ArrayError("SHAPE", `The list ${where} does not have ${shape[level]} items.`);
		else value.forEach((item, at) => visit(item, level + 1, where ? `${where},${at}` : String(at)));
	};
	visit(given, 0, "");
	return {
		array: convert(numbers, kind),
		shape
	};
}
function toJson({ array, shape }) {
	if (array.length > 1e5) throw new ArrayError("LIMIT", `${array.length} numbers are more than the ${MAX_JSON} that can become text.`);
	const wrong = array.findIndex((value) => !Number.isFinite(value));
	if (wrong >= 0) throw new ArrayError("INVALID_INPUT", `Number ${wrong} is ${array[wrong]}, which JSON does not have.`);
	const part = (from, level) => {
		const size = rowSize(shape.slice(level));
		return Array.from({ length: shape[level] }, (_, at) => level === shape.length - 1 ? array[from + at] : part(from + at * size, level + 1));
	};
	return JSON.stringify(part(0, 0));
}
function copyRows({ array, shape }, from, count) {
	const size = rowSize(shape);
	if (from + count > shape[0]) throw new ArrayError("INVALID_INPUT", `There are ${shape[0]} rows, so ${count} from row ${from} are too many.`);
	return {
		array: array.slice(from * size, (from + count) * size),
		shape: [count, ...shape.slice(1)]
	};
}
/** A one-dimensional source can fill several rows. */
function writeRows(into, source, from) {
	const size = rowSize(into.shape);
	if (!(source.shape.length === 1 ? source.array.length % size === 0 : String(source.shape.slice(1)) === String(into.shape.slice(1)))) throw new ArrayError("SHAPE", `Rows of ${source.shape.join(" x ")} do not fit into ${into.shape.join(" x ")}.`);
	if (from * size + source.array.length > into.array.length) throw new ArrayError("INVALID_INPUT", `There are ${into.shape[0]} rows, so ${source.array.length / size} from row ${from} are too many.`);
	into.array.set(source.array, from * size);
}
/** Every fourth number of a picture is its opacity. Calculations leave it out, as a picture would vanish. */
var opacityOf = (shape) => isPicture(shape) ? 3 : -1;
/** Changes the array. Each operation has a loop of its own, as a function call for each number would be slow. */
function apply({ array, shape }, operation, by) {
	const n = array.length;
	const skip = opacityOf(shape);
	if (typeof by === "number") {
		switch (operation) {
			case "add":
				for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] += by;
				break;
			case "subtract":
				for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] -= by;
				break;
			case "multiply":
				for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] *= by;
				break;
			case "divide":
				for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] /= by;
				break;
			case "min":
				for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] = Math.min(array[i], by);
				break;
			case "max":
				for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] = Math.max(array[i], by);
				break;
			default: throw new ArrayError("INVALID_INPUT", `There is no operation ${String(operation)}.`);
		}
		return;
	}
	if (String(by.shape) !== String(shape)) throw new ArrayError("SHAPE", `The shapes ${shape.join(" x ")} and ${by.shape.join(" x ")} are different.`);
	const other = by.array;
	switch (operation) {
		case "add":
			for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] += other[i];
			break;
		case "subtract":
			for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] -= other[i];
			break;
		case "multiply":
			for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] *= other[i];
			break;
		case "divide":
			for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] /= other[i];
			break;
		case "min":
			for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] = Math.min(array[i], other[i]);
			break;
		case "max":
			for (let i = 0; i < n; i++) if (i % 4 !== skip) array[i] = Math.max(array[i], other[i]);
			break;
		default: throw new ArrayError("INVALID_INPUT", `There is no operation ${String(operation)}.`);
	}
}
/** The first of several equal numbers counts for the places. */
function summarize({ array, shape }, what) {
	const skip = opacityOf(shape);
	if (what === "sum" || what === "mean") {
		let sum = 0;
		for (let i = 0; i < array.length; i++) if (i % 4 !== skip) sum += array[i];
		if (what === "sum") return sum;
		if (array.length) return sum / (skip < 0 ? array.length : array.length / 4 * 3);
	}
	if (!array.length) throw new ArrayError("INVALID_INPUT", "The array is empty.");
	const largest = what === "max" || what === "maxAt";
	let at = 0;
	for (let i = 1; i < array.length; i++) if (i % 4 !== skip && (largest ? array[i] > array[at] : array[i] < array[at])) at = i;
	return what === "max" || what === "min" ? array[at] : at;
}
function same(a, b) {
	return a.array.constructor === b.array.constructor && String(a.shape) === String(b.shape) && a.array.every((value, at) => value === b.array[at] || Number.isNaN(value) && Number.isNaN(b.array[at]));
}
// src/pictures.ts
/** Above the backdrop, and below the pen and the sprites. */
var LAYER = "video";
var MAX_SIDE = 4096;
var BITMAP_TYPES = {
	png: "image/png",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	gif: "image/gif",
	bmp: "image/bmp",
	webp: "image/webp"
};
function toImage({ array, shape }) {
	if (!isPicture(shape) || !(array instanceof Uint8ClampedArray || array instanceof Uint8Array)) throw new ArrayError("SHAPE", `An array of ${shape.join(" x ")} numbers is not a picture. A picture has the type color or u8 and four numbers for each pixel.`);
	const [height, width] = shape;
	if (!width || !height || width > 4096 || height > 4096) throw new ArrayError("LIMIT", `A picture can have 1 to ${MAX_SIDE} pixels on each side.`);
	return new ImageData(new Uint8ClampedArray(array), width, height);
}
/** Pictures on sprites and behind them. All of them are gone after a stop, and nothing is saved. */
var Pictures = class {
	constructor(runtime) {
		this.runtime = runtime;
		this.worn = /* @__PURE__ */ new Map();
		for (const event of ["PROJECT_STOP_ALL", "RUNTIME_DISPOSED"]) runtime.on?.(event, () => this.clear());
		runtime.on?.("targetWasRemoved", (target) => {
			if (target) this.undress(target);
		});
		runtime.on?.("STAGE_SIZE_CHANGED", () => this.fit());
	}
	/** The costume in the given width. Its height follows. */
	async read(costume, width) {
		const svg = costume.dataFormat === "svg";
		const drawn = svg ? this.runtime.renderer?._allSkins?.[costume.skinId]?._svgImage : void 0;
		const image = drawn ?? new Image();
		let url;
		try {
			if (!drawn) {
				if (!costume.asset?.data) throw new ArrayError("NOT_FOUND", `The costume ${costume.name} has no picture.`);
				url = URL.createObjectURL(new Blob([costume.asset.data], { type: svg ? "image/svg+xml" : BITMAP_TYPES[costume.dataFormat] ?? "image/png" }));
				image.src = url;
			}
			await image.decode().catch(() => {
				throw new ArrayError("INVALID_INPUT", `The costume ${costume.name} cannot be read.`);
			});
			if (!image.naturalWidth || !image.naturalHeight) throw new ArrayError("INVALID_INPUT", `The costume ${costume.name} is empty.`);
			const height = Math.max(1, Math.round(width * image.naturalHeight / image.naturalWidth));
			if (height > 4096) throw new ArrayError("LIMIT", `The picture would be ${height} pixels high. At most ${MAX_SIDE} are possible.`);
			const context = Object.assign(document.createElement("canvas"), {
				width,
				height
			}).getContext("2d", { willReadFrequently: true });
			context.drawImage(image, 0, 0, width, height);
			return {
				array: context.getImageData(0, 0, width, height).data,
				shape: [
					height,
					width,
					4
				]
			};
		} finally {
			if (url) URL.revokeObjectURL(url);
		}
	}
	/** One pixel is as large as one unit of the stage. The sprite turns around the middle. */
	dress(target, picture) {
		const image = toImage(picture);
		const renderer = this.needRenderer();
		for (const other of [...this.worn.keys()]) if (!this.wears(other)) this.undress(other);
		const centre = [image.width / 2, image.height / 2];
		let skin = this.worn.get(target);
		if (skin === void 0) this.worn.set(target, skin = renderer.createBitmapSkin(image, 1, centre));
		else renderer.updateBitmapSkin(skin, image, 1, centre);
		renderer.updateDrawableSkinId(target.drawableID, skin);
		target.emitVisualChange();
		this.runtime.requestRedraw?.();
	}
	/** As wide as the stage. The rows of a picture can arrive in parts. Rows below the stage are kept, as it can become higher. */
	show(picture, top) {
		const image = toImage(picture);
		const renderer = this.needRenderer();
		const { width } = image;
		if (this.behind?.canvas.width !== width) this.clearBehind();
		const old = this.behind?.canvas;
		const needed = Math.min(MAX_SIDE, Math.max(top + image.height, Math.ceil(this.rows(width))));
		const canvas = old && old.height >= needed ? old : Object.assign(document.createElement("canvas"), {
			width,
			height: Math.min(MAX_SIDE, Math.max(needed, 2 * (old?.height ?? 0)))
		});
		const context = canvas.getContext("2d", { willReadFrequently: true });
		if (old && old !== canvas) context.drawImage(old, 0, 0);
		context.putImageData(image, 0, top);
		if (this.behind) this.behind.canvas = canvas;
		else {
			const skin = renderer.createBitmapSkin(canvas, 1);
			const drawable = renderer.createDrawable(LAYER);
			renderer.updateDrawableSkinId(drawable, skin);
			this.behind = {
				canvas,
				skin,
				drawable
			};
		}
		this.fit();
	}
	clear() {
		for (const target of [...this.worn.keys()]) this.undress(target);
		this.clearBehind();
	}
	/** How many rows of a picture of this width the stage shows. */
	rows(width) {
		const { stageWidth = 480, stageHeight = 360 } = this.runtime;
		return width * stageHeight / stageWidth;
	}
	/** Row 0 is at the upper edge of the stage, whatever its size. */
	fit() {
		if (!this.behind) return;
		const { canvas, skin, drawable } = this.behind;
		const renderer = this.needRenderer();
		const scale = 100 * (this.runtime.stageWidth ?? 480) / canvas.width;
		renderer.updateBitmapSkin(skin, canvas, 1, [canvas.width / 2, this.rows(canvas.width) / 2]);
		renderer.updateDrawableScale(drawable, [scale, scale]);
		this.runtime.requestRedraw?.();
	}
	needRenderer() {
		const { renderer } = this.runtime;
		if (!renderer) throw new ArrayError("UNAVAILABLE", "There is no stage to draw on.");
		return renderer;
	}
	/** The VM has put the costume back by itself when one was chosen. */
	wears(target) {
		const { _allDrawables: drawables, _allSkins: skins } = this.needRenderer();
		const skin = this.worn.get(target);
		return skin !== void 0 && drawables?.[target.drawableID]?.skin === skins?.[skin];
	}
	undress(target) {
		const skin = this.worn.get(target);
		if (skin === void 0) return;
		if (this.wears(target)) target.updateAllDrawableProperties();
		this.worn.delete(target);
		this.runtime.renderer?.destroySkin(skin);
	}
	clearBehind() {
		if (!this.behind) return;
		const { drawable, skin } = this.behind;
		this.behind = void 0;
		this.runtime.renderer?.destroyDrawable(drawable, LAYER);
		this.runtime.renderer?.destroySkin(skin);
	}
};
// src/table.ts
var MAX_BYTES = 268435456;
var MAX_ARRAYS = 4096;
/** Arrays that were given away and still explain what became of them. */
var MAX_REMEMBERED = 256;
var PROBLEMS = {
	lent: ["LENT", "is lent to a task"],
	moved: ["MOVED", "was handed over to a task"],
	lost: ["LOST", "was lost together with the task it was lent to"]
};
/** An array has exactly one owner at a time: this table or whoever took or borrowed it. */
var ArrayTable = class {
	constructor(maxBytes = MAX_BYTES) {
		this.maxBytes = maxBytes;
		this.version = 1;
		this.all = /* @__PURE__ */ new Map();
		this.gone = /* @__PURE__ */ new Set();
		this.visit = Math.random().toString(36).slice(2, 8).padEnd(6, "0");
		this.used = 0;
		this.nextId = 1;
	}
	/** Bytes of all arrays that are here or lent. */
	get bytes() {
		return this.used;
	}
	get count() {
		return this.all.size - this.gone.size;
	}
	adopt(given, { shape, owner = "", keep = "run" } = {}) {
		if (!isNumberArray(given)) throw new ArrayError("INVALID_INPUT", "Only typed arrays can be kept.");
		if (this.count >= 4096) throw new ArrayError("LIMIT", `There are ${MAX_ARRAYS} arrays already. Delete some of them.`);
		if (this.used + given.byteLength > this.maxBytes) throw new ArrayError("LIMIT", `All arrays together can take ${this.maxBytes} bytes. Delete some of them.`);
		const checked = checkShape(shape ?? [given.length], given.length);
		const id = `a${this.nextId++}-${this.visit}`;
		this.all.set(id, {
			owner,
			keep,
			state: "ready",
			...measured(given, checked)
		});
		this.used += given.byteLength;
		return Object.freeze({ $array: id });
	}
	read(ref) {
		const { array, shape } = this.ready(ref);
		return {
			array,
			shape
		};
	}
	edit(ref) {
		return this.read(ref);
	}
	reshape(ref, shape) {
		const entry = this.ready(ref);
		entry.shape = checkShape(shape, entry.length);
	}
	info(ref) {
		const entry = this.all.get(ref?.$array);
		if (!entry) return void 0;
		const { state, type, shape, length, byteLength } = entry;
		return {
			state,
			type,
			shape,
			length,
			byteLength
		};
	}
	take(ref) {
		const entry = this.ready(ref);
		const { array, shape } = entry;
		this.useUp(ref.$array, entry, "moved");
		return {
			array,
			shape
		};
	}
	lend(ref) {
		const id = ref?.$array;
		const entry = this.ready(ref);
		const { array, shape } = entry;
		entry.array = void 0;
		entry.state = "lent";
		let open = true;
		/** False if the loan has ended or the array was deleted in the meantime. */
		const end = () => {
			const was = open;
			open = false;
			return was && this.all.get(id) === entry;
		};
		return {
			array,
			shape,
			restore: (given, newShape) => {
				if (!isNumberArray(given)) throw new ArrayError("INVALID_INPUT", "Only typed arrays can be given back.");
				const checked = checkShape(newShape ?? (given.length === entry.length ? shape : [given.length]), given.length);
				if (!end()) return;
				this.used += given.byteLength - entry.byteLength;
				Object.assign(entry, { state: "ready" }, measured(given, checked));
			},
			lose: () => {
				if (end()) this.useUp(id, entry, "lost");
			}
		};
	}
	release(ref) {
		return this.remove(ref?.$array);
	}
	parse(value) {
		let given = value;
		if (typeof value === "string") try {
			given = JSON.parse(value);
		} catch {}
		const id = typeof given === "object" && given !== null ? given.$array : void 0;
		if (typeof id !== "string") throw new ArrayError("INVALID_INPUT", `${value === "" ? "An empty value" : "The value"} is not an array.`);
		return { $array: id };
	}
	releaseOwner(owner) {
		for (const [id, entry] of this.all) if (entry.owner === owner) this.remove(id);
	}
	endRun() {
		for (const [id, { keep }] of this.all) if (keep === "run") this.remove(id);
	}
	clear() {
		this.all.clear();
		this.gone.clear();
		this.used = 0;
	}
	ready(ref) {
		const entry = this.all.get(ref?.$array);
		if (!entry) throw new ArrayError("NOT_FOUND", `There is no array ${String(ref?.$array)}. It was deleted, or the project was stopped.`);
		if (entry.state !== "ready") {
			const [code, text] = PROBLEMS[entry.state];
			throw new ArrayError(code, `The array ${ref.$array} ${text}.`);
		}
		return entry;
	}
	useUp(id, entry, state) {
		this.used -= entry.byteLength;
		entry.array = void 0;
		entry.state = state;
		this.gone.add(id);
		if (this.gone.size > MAX_REMEMBERED) this.remove(this.gone.values().next().value);
	}
	remove(id) {
		const entry = this.all.get(id);
		if (!entry) return false;
		if (!this.gone.delete(id)) this.used -= entry.byteLength;
		return this.all.delete(id);
	}
};
function measured(given, shape) {
	const array = isWhole(given) ? given : given.slice();
	return {
		array,
		shape,
		type: kindOf(array),
		length: array.length,
		byteLength: array.byteLength
	};
}
// src/port.ts
/** Other extensions find the arrays under this key of the VM's runtime. */
var ARRAYS_PORT = Symbol.for("@kubohiroya/turbowarp-arrays/arrays/v1");
/**
* Gives the one table of this VM, and makes it if there is none. Each extension that uses arrays carries this function
* and calls it, so the order in which they are loaded does not matter. Whoever makes the table also cleans it up.
*/
function installArrays(runtime) {
	const existing = Reflect.get(runtime, ARRAYS_PORT);
	if (existing) return existing;
	const table = new ArrayTable();
	Object.defineProperty(runtime, ARRAYS_PORT, {
		value: table,
		configurable: true
	});
	runtime.on?.("PROJECT_STOP_ALL", () => table.endRun());
	runtime.on?.("RUNTIME_DISPOSED", () => table.clear());
	runtime.on?.("targetWasRemoved", (target) => {
		if (target) table.releaseOwner(target.id);
	});
	return table;
}
// src/extension.ts
/** The palette has a gap before each of these. */
var GROUPS = /* @__PURE__ */ new Set([
	"item",
	"apply",
	"toList",
	"costume",
	"lastError"
]);
var CHANNELS = [
	"red",
	"green",
	"blue",
	"opacity"
];
var MAX_LENGTH = MAX_BYTES / Uint8Array.BYTES_PER_ELEMENT;
/** Of the VM, unless the project has turned off such limits. */
var MAX_LIST = 2e5;
/** Every public method but `getInfo` and the menus is a block. */
var ArraysExtension = class {
	constructor(scratch) {
		this.scratch = scratch;
		this.errors = /* @__PURE__ */ new WeakMap();
		this.run = 0;
		this.runtime = scratch.vm?.runtime;
		if (!this.runtime) return;
		this.arrays = installArrays(this.runtime);
		this.pictures = new Pictures(this.runtime);
		for (const event of ["PROJECT_STOP_ALL", "RUNTIME_DISPOSED"]) this.runtime.on?.(event, () => {
			this.run++;
		});
	}
	getInfo() {
		const { scratch } = this;
		const japanese = isJapanese(scratch.translate);
		return {
			id: extensionConfig.id,
			name: japanese ? "配列データ" : scratch.translate(block_definitions_default.extensionName),
			docsURI: extensionConfig.docsURI,
			blockIconURI: extensionConfig.blockIconURI,
			color1: "#0B7A75",
			color2: "#096661",
			color3: "#07524E",
			blocks: block_definitions_default.blocks.flatMap((block) => [...GROUPS.has(block.opcode) ? ["---"] : [], {
				opcode: block.opcode,
				blockType: scratch.BlockType[block.blockType],
				text: japanese ? block.ja : scratch.translate(block.text),
				...block.opcode === "lastError" ? { disableMonitor: true } : {},
				arguments: Object.fromEntries(Object.entries(block.arguments).map(([name, argument]) => [name, {
					...argument,
					type: scratch.ArgumentType[argument.type]
				}]))
			}]),
			menus: Object.fromEntries(Object.entries(block_definitions_default.menus).map(([name, { acceptReporters, items }]) => [name, {
				acceptReporters,
				items: typeof items === "string" ? items : items.map(({ text, value }) => ({
					value,
					text: this.label(text)
				}))
			}]))
		};
	}
	listMenu() {
		const stage = this.runtime?.getTargetForStage?.();
		const lists = [this.scratch.vm?.editingTarget, stage].flatMap((target) => Object.values(target?.variables ?? {})).filter(({ type }) => type === "list").map(({ name }) => name);
		return this.choices([...new Set(lists)], "(no lists)");
	}
	costumeMenu() {
		return this.choices(this.scratch.vm?.editingTarget?.getCostumes().map(({ name }) => name) ?? [], "(no costumes)");
	}
	fromJson({ NUMBERS, TYPE }, util) {
		return this.attempt(util, "", () => {
			let given = NUMBERS;
			if (typeof given !== "object") try {
				given = JSON.parse(this.text(given));
			} catch {}
			return this.keep(fromJson(given, toKind(TYPE)), util);
		});
	}
	filled({ ROWS, COLUMNS, TYPE, VALUE }, util) {
		return this.attempt(util, "", () => {
			const shape = [whole(ROWS, 1, MAX_LENGTH, "The number of rows"), whole(COLUMNS, 1, MAX_LENGTH, "The number of columns")];
			const array = this.empty(toKind(TYPE), shape[0] * shape[1]);
			const value = toNumber(VALUE, "The value");
			if (value !== 0) array.fill(value);
			return this.keep({
				array,
				shape
			}, util);
		});
	}
	range({ START, STEP, COUNT }, util) {
		return this.attempt(util, "", () => {
			const count = whole(COUNT, 1, MAX_LENGTH, "The number of items");
			const [start, step] = [toNumber(START, "The start"), toNumber(STEP, "The step")];
			const array = this.empty("f64", count);
			for (let i = 0; i < count; i++) array[i] = start + i * step;
			return this.keep({
				array,
				shape: [count]
			}, util);
		});
	}
	fromList({ LIST, TYPE }, util) {
		return this.attempt(util, "", () => {
			const kind = toKind(TYPE);
			const numbers = this.list(LIST, util).value.map((value, at) => toNumber(value, `Item ${at + 1} of the list`));
			return this.keep({
				array: convert(numbers, kind),
				shape: [numbers.length]
			}, util);
		});
	}
	copy({ ARRAY }, util) {
		return this.attempt(util, "", () => {
			const { array, shape } = this.read(ARRAY);
			return this.keep({
				array: array.slice(),
				shape
			}, util);
		});
	}
	copyRows({ ARRAY, FROM, COUNT }, util) {
		return this.attempt(util, "", () => {
			const given = this.read(ARRAY);
			const rows = given.shape[0];
			return this.keep(copyRows(given, whole(FROM, 0, Math.max(0, rows - 1), "The row"), whole(COUNT, 1, Math.max(1, rows), "The number of rows")), util);
		});
	}
	convert({ ARRAY, TYPE }, util) {
		return this.attempt(util, "", () => {
			const { array, shape } = this.read(ARRAY);
			return this.keep({
				array: convert(array, toKind(TYPE)),
				shape
			}, util);
		});
	}
	item({ ARRAY, INDEX }, util) {
		return this.attempt(util, "", () => {
			const given = this.read(ARRAY);
			return given.array[this.place(given, INDEX)];
		});
	}
	at({ ARRAY, ROW, COLUMN }, util) {
		return this.attempt(util, "", () => {
			const given = this.read(ARRAY);
			return given.array[this.cell(given, ROW, COLUMN)];
		});
	}
	setItem({ ARRAY, INDEX, VALUE }, util) {
		this.attempt(util, void 0, () => {
			const given = this.edit(ARRAY);
			given.array[this.place(given, INDEX)] = toNumber(VALUE, "The value");
		});
	}
	setAt({ ARRAY, ROW, COLUMN, VALUE }, util) {
		this.attempt(util, void 0, () => {
			const given = this.edit(ARRAY);
			given.array[this.cell(given, ROW, COLUMN)] = toNumber(VALUE, "The value");
		});
	}
	info({ ARRAY, INFO }, util) {
		return this.attempt(util, "", () => {
			const arrays = this.needArrays();
			const info = arrays.info(arrays.parse(ARRAY));
			if (!info) throw new ArrayError("NOT_FOUND", "There is no such array. It was deleted, or the project was stopped.");
			switch (INFO) {
				case "length": return info.length;
				case "rows": return info.shape[0];
				case "columns": return info.shape[1] ?? 1;
				case "type": return info.type;
				case "state": return info.state;
				case "bytes": return info.byteLength;
				default: throw new ArrayError("INVALID_INPUT", `There is no information ${this.text(INFO)}.`);
			}
		});
	}
	reshape({ ARRAY, ROWS, COLUMNS }, util) {
		this.attempt(util, void 0, () => {
			const arrays = this.needArrays();
			const ref = arrays.parse(ARRAY);
			const shape = [whole(ROWS, 1, MAX_LENGTH, "The number of rows"), whole(COLUMNS, 1, MAX_LENGTH, "The number of columns")];
			const { length } = arrays.read(ref).array;
			arrays.reshape(ref, length === shape[0] * shape[1] * 4 ? [...shape, 4] : shape);
		});
	}
	remove({ ARRAY }, util) {
		this.attempt(util, void 0, () => {
			const arrays = this.needArrays();
			arrays.release(arrays.parse(ARRAY));
		});
	}
	apply({ ARRAY, OPERATION, VALUE }, util) {
		this.attempt(util, void 0, () => {
			const number = typeof VALUE === "number" ? VALUE : typeof VALUE === "string" && VALUE.trim() ? Number(VALUE) : NaN;
			apply(this.edit(ARRAY), OPERATION, Number.isNaN(number) ? this.read(VALUE) : number);
		});
	}
	writeRows({ SOURCE, ARRAY, FROM }, util) {
		this.attempt(util, void 0, () => {
			const into = this.edit(ARRAY);
			writeRows(into, this.read(SOURCE), whole(FROM, 0, Math.max(0, into.shape[0] - 1), "The row"));
		});
	}
	summary({ ARRAY, SUMMARY }, util) {
		return this.attempt(util, "", () => summarize(this.read(ARRAY), SUMMARY));
	}
	same({ A, B }, util) {
		return this.attempt(util, false, () => same(this.read(A), this.read(B)));
	}
	toList({ ARRAY, LIST }, util) {
		this.attempt(util, void 0, () => {
			const { array } = this.read(ARRAY);
			const list = this.list(LIST, util);
			if (array.length > MAX_LIST && this.runtime?.runtimeOptions?.miscLimits !== false) throw new ArrayError("LIMIT", `${array.length} numbers are more than the ${MAX_LIST} items that a list can have.`);
			list.value = Array.from(array);
			list._monitorUpToDate = false;
		});
	}
	toJson({ ARRAY }, util) {
		return this.attempt(util, "", () => toJson(this.read(ARRAY)));
	}
	async costume({ COSTUME, WIDTH }, util) {
		const { run } = this;
		this.errors.delete(util.thread);
		try {
			const name = this.text(COSTUME);
			const costume = util.target.getCostumes()[util.target.getCostumeIndexByName(name)];
			if (!costume) throw new ArrayError("NOT_FOUND", `There is no costume ${name || "without a name"}.`);
			const picture = await this.needPictures().read(costume, whole(WIDTH, 1, MAX_SIDE, "The width"));
			return run === this.run ? this.keep(picture, util) : "";
		} catch (error) {
			return this.failed(util.thread, error, "");
		}
	}
	pixel({ PICTURE, X, Y, CHANNEL }, util) {
		return this.attempt(util, "", () => {
			const { array, shape } = this.read(PICTURE);
			if (!isPicture(shape)) throw new ArrayError("SHAPE", `An array of ${shape.join(" x ")} numbers is not a picture.`);
			const [height, width] = shape;
			const x = whole(X, 0, width - 1, "x");
			return array[(whole(Y, 0, height - 1, "y") * width + x) * 4 + CHANNELS.indexOf(this.text(CHANNEL))];
		});
	}
	wear({ PICTURE }, util) {
		this.attempt(util, void 0, () => this.needPictures().dress(util.target, this.read(PICTURE)));
	}
	show({ PICTURE, TOP }, util) {
		this.attempt(util, void 0, () => this.needPictures().show(this.read(PICTURE), whole(TOP, 0, 1e6, "The row")));
	}
	lastError(_args, { thread }) {
		return this.errors.get(thread) ?? "";
	}
	needArrays() {
		if (!this.arrays) throw new ArrayError("UNAVAILABLE", "Arrays need the VM. Load the extension without the sandbox.");
		return this.arrays;
	}
	needPictures() {
		this.needArrays();
		return this.pictures;
	}
	read(value) {
		const arrays = this.needArrays();
		return plain(arrays.read(arrays.parse(value)));
	}
	edit(value) {
		const arrays = this.needArrays();
		return plain(arrays.edit(arrays.parse(value)));
	}
	keep({ array, shape }, { target }) {
		return JSON.stringify(this.needArrays().adopt(array, {
			shape,
			owner: target.id
		}));
	}
	/** Asks before taking the memory, as the browser would end the page or throw its own error. */
	empty(kind, length) {
		if (length * KINDS[kind].BYTES_PER_ELEMENT > 268435456) throw new ArrayError("LIMIT", `${length} numbers of the type ${kind} take more than ${MAX_BYTES} bytes.`);
		return new KINDS[kind](length);
	}
	place({ array }, index) {
		if (!array.length) throw new ArrayError("INVALID_INPUT", "The array is empty.");
		return whole(index, 0, array.length - 1, "The place");
	}
	cell({ shape }, row, column) {
		if (shape.length !== 2) throw new ArrayError("SHAPE", `An array of ${shape.join(" x ")} numbers does not have rows and columns.`);
		return whole(row, 0, shape[0] - 1, "The row") * rowSize(shape) + whole(column, 0, shape[1] - 1, "The column");
	}
	list(name, { target }) {
		const list = target.lookupVariableByNameAndType(this.text(name), "list");
		if (!list) throw new ArrayError("NOT_FOUND", `There is no list ${this.text(name) || "without a name"}.`);
		return list;
	}
	choices(names, none) {
		return names.length ? names.map((name) => ({
			text: name,
			value: name
		})) : [{
			text: this.label(none),
			value: ""
		}];
	}
	label(text) {
		return (isJapanese(this.scratch.translate) ? japaneseMenuTexts[text] : void 0) ?? this.scratch.translate(text);
	}
	text(value) {
		return this.scratch.Cast.toString(value);
	}
	attempt({ thread }, otherwise, work) {
		this.errors.delete(thread);
		try {
			return work();
		} catch (error) {
			return this.failed(thread, error, otherwise);
		}
	}
	/** In the `try` of Named Functions the error goes there, and is not kept here. */
	failed(thread, error, otherwise) {
		if (catchesErrors(this.runtime, thread)) throw error;
		this.errors.set(thread, textOf(error));
		return otherwise;
	}
};
Object.freeze({
	formatVersion: 1,
	id: extensionConfig.id,
	unsandboxed: extensionConfig.unsandboxed ? "required" : "not-needed"
});
/** The caller owns initialization order and registration; this function does not register. */
function createExtension(scratch) {
	return new ArraysExtension(scratch);
}
// src/index.ts
if (extensionConfig.unsandboxed && !Scratch.extensions.unsandboxed) throw new Error(`${extensionConfig.name} must run unsandboxed.`);
Scratch.extensions.register(createExtension(Scratch));

})(Scratch);
