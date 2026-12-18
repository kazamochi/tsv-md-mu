// tsv-md-mu: Excel / スプレッドシートからコピーした表（TSV）やCSVを Markdown 表に変換する
// ブラウザでも Node でも使えるように、変換ロジックだけをここに置く。
(function (global) {
  "use strict";

  // CSV の1行分を、引用符を考慮して分割する（"a,b","c""d" のような形に対応）
  function splitCsvLine(line) {
    var cells = [];
    var cur = "";
    var inQuotes = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (inQuotes) {
        if (ch === '"') {
          if (line[i + 1] === '"') { cur += '"'; i++; }
          else { inQuotes = false; }
        } else {
          cur += ch;
        }
      } else if (ch === '"' && cur === "") {
        inQuotes = true;
      } else if (ch === ",") {
        cells.push(cur); cur = "";
      } else {
        cur += ch;
      }
    }
    cells.push(cur);
    return cells;
  }

  // 入力テキストを行×列の配列にする。
  // タブが含まれていれば TSV（Excel等からのコピー）、なければ CSV として扱う。
  function parseTable(text) {
    if (typeof text !== "string") return [];
    var normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    // 末尾の空行だけ落とす（途中の空行は空の行として残す）
    var lines = normalized.split("\n");
    while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
    if (lines.length === 0) return [];
    var isTsv = normalized.indexOf("\t") !== -1;
    return lines.map(function (line) {
      return isTsv ? line.split("\t") : splitCsvLine(line);
    });
  }

  function escapeCell(cell) {
    return String(cell == null ? "" : cell)
      .trim()
      .replace(/\|/g, "\\|")
      .replace(/\n/g, "<br>");
  }

  // rows: parseTable の結果。options: { header: bool, align: "left"|"center"|"right" }
  function toMarkdown(rows, options) {
    var opts = options || {};
    var header = opts.header !== false;
    var align = opts.align || "left";
    if (!rows || rows.length === 0) return "";
    var cols = 0;
    rows.forEach(function (r) { if (r.length > cols) cols = r.length; });
    if (cols === 0) return "";

    function pad(row) {
      var out = [];
      for (var i = 0; i < cols; i++) out.push(escapeCell(row[i]));
      return out;
    }
    function line(cells) { return "| " + cells.join(" | ") + " |"; }

    var sepCell = align === "center" ? ":---:" : align === "right" ? "---:" : "---";
    var sep = [];
    for (var i = 0; i < cols; i++) sep.push(sepCell);

    var out = [];
    var bodyStart = 0;
    if (header) {
      out.push(line(pad(rows[0])));
      bodyStart = 1;
    } else {
      // 見出しなしでも Markdown 表には見出し行が要るので、空の見出しを置く
      var blank = [];
      for (var j = 0; j < cols; j++) blank.push("");
      out.push(line(blank));
    }
    out.push(line(sep));
    for (var k = bodyStart; k < rows.length; k++) out.push(line(pad(rows[k])));
    return out.join("\n");
  }

  function convert(text, options) {
    return toMarkdown(parseTable(text), options);
  }

  var api = { parseTable: parseTable, toMarkdown: toMarkdown, convert: convert, splitCsvLine: splitCsvLine };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.TsvMdMu = api;
})(typeof window !== "undefined" ? window : globalThis);
