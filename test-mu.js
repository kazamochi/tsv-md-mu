// node test-mu.js で実行
const assert = require("assert");
const { convert, parseTable } = require("./tsv-md-mu.js");

// TSV（Excelからコピーした形）
assert.strictEqual(
  convert("名前\t値段\nりんご\t100\nみかん\t80"),
  "| 名前 | 値段 |\n| --- | --- |\n| りんご | 100 |\n| みかん | 80 |"
);
// CSV（引用符の中のカンマと二重引用符）
assert.strictEqual(
  convert('a,b\n"x,y","say ""hi"""'),
  '| a | b |\n| --- | --- |\n| x,y | say "hi" |'
);
// パイプはエスケープする
assert.strictEqual(convert("a\nx|y"), "| a |\n| --- |\n| x\\|y |");
// 列数が足りない行は空セルで埋める
assert.strictEqual(
  convert("a\tb\tc\n1\t2"),
  "| a | b | c |\n| --- | --- | --- |\n| 1 | 2 |  |"
);
// 見出しなし
assert.strictEqual(
  convert("1\t2\n3\t4", { header: false }),
  "|  |  |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |"
);
// 中央寄せ・右寄せ
assert.strictEqual(convert("a\n1", { align: "center" }), "| a |\n| :---: |\n| 1 |");
assert.strictEqual(convert("a\n1", { align: "right" }), "| a |\n| ---: |\n| 1 |");
// CRLF と末尾の空行
assert.strictEqual(convert("a\tb\r\n1\t2\r\n\r\n"), "| a | b |\n| --- | --- |\n| 1 | 2 |");
// 空入力
assert.strictEqual(convert(""), "");
assert.strictEqual(convert("\n\n"), "");
assert.deepStrictEqual(parseTable(""), []);
// 前後の空白は落とす
assert.strictEqual(convert(" a \t b \n 1 \t 2 "), "| a | b |\n| --- | --- |\n| 1 | 2 |");

console.log("all tests passed");
