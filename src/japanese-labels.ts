/** Chosen here because `Scratch.translate.setup` replaces the texts of other extensions. */
export const japaneseMenuTexts: Readonly<Record<string, string>> = {
  'f64 number': 'f64 数', 'i32 whole number': 'i32 整数', 'color 0–255': 'color 色 0〜255',
  length: '長さ', rows: '行数', columns: '列数', type: '型', state: '状態', bytes: 'バイト数',
  add: '足す', subtract: '引く', 'multiply by': '掛ける', 'divide by': '割る',
  'apply the smaller of it and': '小さい方を残す', 'apply the larger of it and': '大きい方を残す',
  sum: '合計', mean: '平均', 'largest number': '最大', 'smallest number': '最小',
  'place of the largest': '最大の番号', 'place of the smallest': '最小の番号',
  red: '赤', green: '緑', blue: '青', opacity: '不透明度',
  '(no lists)': '（リストなし）', '(no costumes)': '（コスチュームなし）'
};

export function isJapanese(translate: {readonly language?: string}): boolean {
  return /^ja\b/iu.test(translate.language ?? '');
}
