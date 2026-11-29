/* CLEAN PILLAR PRO - 計算式
 * Ver.1.1の計算式をそのまま維持しています（変更する場合は必ず報告・承認のうえで）。 */
(function () {
  var S = function () { return CP.s; };
  // 面積・階段基準
  CP.base = function () { var s = S(); return s.area * s.rates[0] + s.stairs * s.systems * s.rates[s.kind]; };
  // 見積もり（税別）= 面積・階段基準(重度汚れ+20%)、人工基準、最低料金 の最大値
  CP.quote = function () { var s = S(); return Math.round(Math.max(CP.base() * (s.heavy ? 1.2 : 1), s.days * s.rates[4], s.rates[6])); };
  // 外注額
  CP.payout = function () { var s = S(); return Math.round(s.mode ? s.labor * s.rates[5] : s.order * s.ratio / 100); };
  CP.total = function () { return S().actual.reduce(function (a, b) { return a + b; }, 0); };
  CP.margin = function (a, c) { return a ? (a - c) / a * 100 : 0; };
})();
