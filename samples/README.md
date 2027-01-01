# サンプルの保守

`photo-negative/` の `project.json` と SVG を編集し、`pnpm run build` と `pnpm run samples:build` で SB3 を作り直します。`pnpm run samples:check` が更新漏れを調べます。

SB3 には `dist/turbowarp-arrays.js` をそのまま同梱します。npm に公開した版と同じ内容なら、TurboWarp Plus Editor は確認画面なしで開きます。
