/* CLEAN PILLAR PRO - 各ページの画面
 * ページを追加する場合: CP.pages[ID] = function(){ return 'HTML' } を追加し、
 * メニューのIDと対応させます。 */
(function () {
  var s = function () { return CP.s; };
  var yen = CP.yen, num = CP.num, esc = CP.esc, sec = CP.sec, table = CP.table, step = CP.step, sel = CP.sel,
    result = CP.result, b = CP.btn, check = CP.check, profit = CP.profit;
  CP.pages = {};

  // ---- トップ（目次） ----
  CP.renderTop = function () {
    var S = s(), warn = '';
    if (CP.loadWarning) warn += '<p class="warn">' + CP.loadWarning + '</p>';
    if (!S.lastBackup) warn += '<p class="note">バックアップ未実施です。「設定・変更」から書き出しておくと安心です。</p>';
    return result('2027年 年商目標', num(S.goal) + '万円') +
      '<p>年間実績 ' + num(CP.total()) + '万円 ／ 達成率 ' + num(CP.total() / S.goal * 100) + '%<br>月間平均目標 ' + num(S.goal / 12) + '万円</p>' + warn +
      '<nav>' + S.menu.filter(function (x) { return x.visible; }).map(function (x) { return b(esc(x.name), 'page|' + x.id); }).join('') + b('設定・メニュー編集', 'page|99') + '</nav>';
  };

  // ---- 1 経営計画・売上目標 ----
  CP.pages[1] = function () {
    var S = s();
    var planSum = S.plan.reduce(function (a, c) { return a + c; }, 0);
    var planNote = planSum !== S.goal ? '<p class="note">計画合計 ' + num(planSum) + '万円（年間目標との差 ' + num(S.goal - planSum) + '万円）。目標を変更した場合は月別計画も調整してください。</p>' : '';
    return result('年間売上実績', num(CP.total()) + '万円') +
      sec('売上目標・実績',
        step('goal', '年間目標', 10, 100, '万円', 10) +
        '<p>月間平均目標 ' + num(S.goal / 12) + '万円　／　2026年売上見込み ' + num(CP.OUTLOOK_2026) + '万円</p>' +
        sel('month', CP.TARGETS.map(function (_, i) { return i + 1 + '月'; }), '対象月') +
        step('a:' + S.month, '月間実績', 1, 10, '万円') +
        step('p:' + S.month, '月間計画（案）', 5, 10, '万円') +
        '<p>達成率 ' + num(CP.total() / S.goal * 100) + '%</p>' +
        table(['月', '計画案（万）', '実績（万）'], S.plan.map(function (t, i) { return [i + 1 + '月', t, S.actual[i]]; })) + planNote +
        b('実績コピー', 'copy|annual', true) + b('選択月リセット', 'zero', true)) +
      sec('事業別年間目標（案）', table(['事業', '万円'], [['空室', 450], ['共用部', 360], ['業務用AC', 300], ['美装', 240], ['その他', 150]])) +
      sec('月間シミュレーター',
        step('own', '自社売上', 5, 10, '万円') + step('outs', '外注売上', 5, 10, '万円') +
        step('simrate', '外注粗利益率', 1, 5, '%', 0, 100) + step('simdays', '自社施工日数', 1, 5, '日', 1, 31) +
        result('月商', num(S.own + S.outs) + '万円') +
        '<p>年商換算 ' + num((S.own + S.outs) * 12) + '万円<br>外注粗利益 ' + num(S.outs * S.simrate / 100) + '万円<br>自社日商 ' + yen(S.own * 10000 / S.simdays) + '</p>') +
      sec('四半期計画案', table(['期間', '万円'], [['1〜3月', 300], ['4〜6月', 355], ['7〜9月', 385], ['10〜12月', 460]])) +
      sec('月次管理', check('month'));
  };

  // ---- 2 清掃料金表 ----
  CP.pages[2] = function () {
    return sec('共用部料金表', CP.ratesTable()) +
      sec('空室清掃', table(['内容', '受注', '外注'], s().vrates.map(function (r) {
        return [esc(r.name), r.order ? yen(r.order) : '未確定', r.out ? yen(r.out) + (r.draft ? '（案）' : '') : '未確定'];
      })) + '<p class="note">料金の変更は「空室清掃管理」の基本料金表で行えます。</p>' + CP.unknown()) +
      sec('業務用AC・美装（案）', table(['内容', '受注', '外注'], [['天カセ4方向', '30,000円', '21,000円'], ['新築戸建／㎡', '500円', '350円']]) + CP.unknown()) +
      sec('特殊床（案）', table(['内容／㎡', '受注', '外注'], [['高圧洗浄', 400, 260], ['長尺床洗浄', 400, 260], ['洗浄＋ワックス', 450, 290], ['剥離＋ワックス', 900, 580]])) +
      sec('利益率基準', CP.judgment());
  };

  // ---- 3 共用部清掃管理（10項目） ----
  var KYOYO_JUMP = ['1 見積もり', '2 利益計算', '3 基本料金', '4 階段早見', '5 人工早見', '6 利益率', '7 現地調査', '8 受注ルール', '9 単価まとめ', '10 単価変更'];
  CP.pages[3] = function () {
    var S = s(), r = S.rates;
    var jump = '<div class="jump">' + KYOYO_JUMP.map(function (t, i) { return b(t, 'jump|k' + (i + 1)); }).join('') + '</div>';
    return jump +
      sec('1. 簡単見積もり',
        result('税別見積もり', yen(CP.quote())) + '<p>税込 ' + yen(CP.quote() * 1.1) + '</p>' +
        step('area', '床面積', 10, 50, '㎡') + step('r:0', '平米単価', 10, 50, '円') +
        sel('kind', ['選択なし', '狭い階段', '普通の階段', '広い階段'], '階段の種類') +
        step('stairs', '階段数', 1, 5, '階分') + step('systems', '階段系統数', 1, 2, '系統', 1) +
        sel('heavy', ['通常汚れ', '重度汚れ＋20%'], '汚れ') + step('days', '施工人工', .5, 1, '人工') +
        table(['基準', '金額'], [['面積・階段', yen(CP.base() * (S.heavy ? 1.2 : 1))], ['人工', yen(S.days * r[4])], ['最低料金', yen(r[6])]]) +
        b('外注計算に反映', 'reflect', true) + b('見積もりコピー', 'copy|quote', true) + b('見積もりリセット', 'reset|area,stairs,kind,systems,days,heavy', true), 'k1') +
      sec('2. 外注利益計算',
        step('order', '受注額', 1000, 10000, '円') + sel('mode', ['割合で計算', '人工で計算'], '計算方法') +
        (S.mode ? step('labor', '外注人工', .5, 1, '人工') : step('ratio', '外注割合', 5, 10, '%', 0, 100)) +
        profit(S.order, CP.payout()) + b('利益コピー', 'copy|profit', true) + b('リセット', 'reset|order,ratio,labor,mode', true), 'k2') +
      sec('3. 基本料金表', CP.ratesTable(), 'k3') +
      sec('4. 階段早見表', table(['階分', '狭い', '普通', '広い'], Array.from({ length: 10 }, function (_, i) { return [i + 1, yen((i + 1) * r[1]), yen((i + 1) * r[2]), yen((i + 1) * r[3])]; })), 'k4') +
      sec('5. 人工早見表', table(['人工', '受注', '外注'], [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(function (n) { return [n, yen(n * r[4]), yen(n * r[5])]; })), 'k5') +
      sec('6. 利益率基準', CP.judgment(), 'k6') +
      sec('7. 現地調査', check('site'), 'k7') +
      sec('8. 受注ルール', '面積・階段基準、人工基準、最低料金の最大値を採用。重度汚れは面積・階段基準を20%増し。外注粗利益率' + S.targetMargin + '%目標、' + S.minMargin + '%最低目安。特殊作業は別見積もり。', 'k8') +
      sec('9. 基本単価まとめ', CP.ratesTable(), 'k9') +
      sec('10. 単価変更設定', CP.ratesEditor(), 'k10');
  };

  // ---- 4 空室清掃 ----
  // 基本料金表（ボタンで変更・行の追加削除ができる）。0円は「未確定」として扱う
  CP.vacantEditor = function () {
    var S = s();
    var rows = S.vrates.map(function (r, i) {
      var info = r.order > 0 && r.out > 0
        ? '粗利益 ' + yen(r.order - r.out) + '（' + num(CP.margin(r.order, r.out)) + '%）'
        : '0円は未確定として表示されます';
      return '<div class="vrow"><h4>' + esc(r.name) + (r.draft ? ' <span class="tag">案</span>' : '') + '</h4>' +
        step('vo:' + i, '受注単価', 500, 5000, '円') + step('vc:' + i, '外注単価', 500, 5000, '円') +
        '<p class="note">' + info + '</p>' +
        '<div class="mbtns">' + b('計算に反映', 'vapply|' + i) + b(r.draft ? '確定にする' : '案にする', 'vdraft|' + i) + '</div>' +
        '<div class="mbtns">' + b('↑', 'vmove|' + i + '|-1') + b('↓', 'vmove|' + i + '|1') + b('名前', 'vrename|' + i) + b('削除', 'vdel|' + i) + '</div></div>';
    }).join('');
    return rows + '<input id="newvrow" type="text" placeholder="追加する内容（例：1LDK＋AC既存）">' + b('料金行を追加', 'vadd', true) + b('料金表を初期値に戻す', 'vreset', true);
  };

  CP.pages[4] = function () {
    var S = s();
    return sec('空室清掃 基本料金表', CP.vacantEditor() + CP.unknown()) +
      sec('空室清掃利益計算', step('vacant', '受注額', 1000, 5000, '円') + step('vcost', '外注額（初期値は案）', 1000, 5000, '円') + profit(S.vacant, S.vcost) + b('コピー', 'copy|vacant', true) + b('リセット', 'reset|vacant,vcost', true), 'vcalc') +
      sec('既存実績', '1K＋AC 24,000円（5〜6時間）<br>2LDK＋AC 38,000円' + CP.unknown()) +
      sec('現地確認', check('vac'));
  };

  // ---- 5 業務用エアコン ----
  CP.pages[5] = function () {
    var S = s();
    return sec('業務用エアコン計算（初期単価は案）', step('units', '台数', 1, 5, '台') + step('ac', '受注単価', 1000, 5000, '円') + step('acost', '外注単価', 1000, 5000, '円') + profit(S.units * S.ac, S.units * S.acost) + b('コピー', 'copy|ac', true) + b('リセット', 'reset|units,ac,acost', true)) +
      sec('現地確認', check('ac')) + CP.unknown();
  };

  // ---- 6 新築・リフォーム美装 ----
  CP.pages[6] = function () {
    var S = s();
    return sec('美装計算（初期単価は案）', step('barea', '面積', 1, 10, '㎡') + step('build', '受注平米単価', 10, 50, '円') + step('bcost', '外注平米単価', 10, 50, '円') + profit(S.barea * S.build, S.barea * S.bcost) + b('コピー', 'copy|build', true) + b('リセット', 'reset|barea,bcost,build', true)) +
      sec('現地確認', check('build')) + CP.unknown();
  };

  // ---- 7 法人営業 ----
  CP.pages[7] = function () {
    var S = s();
    return sec('月間営業目標10社', step('contacts', '営業済み', 1, 5, '社') + '<p>達成率 ' + S.contacts * 10 + '%</p>' + b('翌月リセット', 'reset|contacts', true)) +
      sec('重点営業先', '管理会社・不動産／工務店・建設会社／リフォーム会社／飲食・医療・保育') +
      sec('営業管理', check('sales'));
  };

  // ---- 8 公共入札 ----
  CP.pages[8] = function () {
    return sec('公共入札', '年間売上目標案150万円。川口市周辺を中心に検討。') +
      sec('参加準備', check('bid')) + sec('案件確認', check('bidjob')) +
      '<p><a href="https://www.city.kawaguchi.lg.jp/" target="_blank" rel="noopener">川口市公式サイト</a></p><p><a href="https://www.pref.saitama.lg.jp/" target="_blank" rel="noopener">埼玉県公式サイト</a></p>';
  };

  // ---- 9 経営戦略・新規事業 ----
  CP.pages[9] = function () {
    return sec('中長期目標', '2027年 1,500万円 → 3,000万円 → 5,000万円 → 1億円') +
      sec('経営戦略', '既存先維持・新規法人開拓・定期契約・外注体制・適正価格・顧客集中リスク低減') +
      sec('新規事業（検討段階）', '公衆トイレ管理受託、有料トイレ、未払い業者情報サービス。事業化・収益は未確定。') +
      sec('経営基盤', check('strategy'));
  };

  // ---- 自由メモ（追加メニュー） ----
  CP.pageMemo = function (page) {
    return sec('自由メモ', '<textarea rows="12" data-note="' + page + '">' + esc(s().extra[page] || '') + '</textarea><p>入力内容は自動保存します。</p>');
  };

  // ---- 99 設定・変更 ----
  CP.pages[99] = function () {
    var S = s();
    var menu = S.menu.map(function (x, i) {
      return '<div class="mrow"><b>' + esc(x.name) + (x.visible ? '' : '（非表示）') + '</b><div class="mbtns">' +
        b('↑', 'move|' + i + '|-1') + b('↓', 'move|' + i + '|1') + b('名前', 'rename|' + i) + b(x.visible ? '隠す' : '表示', 'toggle|' + i) + (x.id > 100 ? b('削除', 'delete|' + i) : '') + '</div></div>';
    }).join('');
    var ids = Object.keys(CP.LISTS), cur = CP.ui.list, items = CP.getList(cur);
    var listSel = '<label class="field"><b>編集するリスト</b><select data-ui="list">' + ids.map(function (id) { return '<option value="' + id + '"' + (id === cur ? ' selected' : '') + '>' + CP.LISTS[id].title + '</option>'; }).join('') + '</select></label>';
    var listRows = items.map(function (t, i) {
      return '<div class="mrow"><b>' + esc(t) + '</b><div class="mbtns">' + b('↑', 'lmove|' + i + '|-1') + b('↓', 'lmove|' + i + '|1') + b('編集', 'ledit|' + i) + b('削除', 'ldel|' + i) + '</div></div>';
    }).join('');
    var undo = CP.undoList().map(function (u, i) {
      return '<div class="mrow"><span>' + new Date(u.t).toLocaleString('ja-JP') + '　' + esc(u.reason) + '</span><div class="mbtns">' + b('この状態に戻す', 'undo|' + i) + '</div></div>';
    }).join('') || '<p class="note">まだありません。復元・リセットなどの前に自動で保管されます。</p>';
    return sec('文字サイズ', step('size', '本文サイズ', 1, 2, 'px', 15, 25)) +
      sec('目標・利益率', step('goal', '年間売上目標', 10, 100, '万円', 10) + '<p>月間平均目標 ' + num(S.goal / 12) + '万円（年間目標÷12）。月別の計画は「経営計画・売上目標」で変更できます。</p>' +
        step('targetMargin', '目標利益率', 1, 5, '%', 0, 100) + step('minMargin', '最低利益率（これ未満は赤）', 1, 5, '%', 0, 100) +
        step('outRate', '外注目安割合（料金表の外注目安）', 1, 5, '%', 0, 100)) +
      sec('単価変更', CP.ratesEditor()) +
      sec('メニュー編集', menu + '<input id="newname" type="text" placeholder="追加するメニュー名">' + b('メニュー追加', 'add', true)) +
      sec('チェックリスト編集', listSel + listRows + '<input id="newitem" type="text" placeholder="追加する項目">' + b('項目を追加', 'ladd', true) + b('このリストを初期項目に戻す', 'lreset', true)) +
      sec('バックアップ・復元',
        '<p>最終バックアップ：' + (S.lastBackup ? new Date(S.lastBackup).toLocaleString('ja-JP') : '未実施') + '</p>' +
        b('バックアップを書き出す（ファイルに保存）', 'export', true) + b('バックアップをテキストでコピー', 'copyBackup', true) +
        '<p>復元するJSONファイルを選択</p><input type="file" id="restore" accept=".json,application/json">' +
        '<p>またはコピーしたテキストを貼り付けて復元</p><textarea id="restoretext" rows="4" placeholder="ここに貼り付け"></textarea>' + b('テキストから復元', 'restoreText', true) +
        '<p><small>データはこの端末内だけに保存されます。機種変更・Safariのデータ消去の前に必ずバックアップしてください。</small></p>') +
      sec('直前の状態に戻す', undo) +
      sec('このアプリについて',
        '<p>CLEAN PILLAR PRO Ver.' + CP.VERSION + '<br>保存状態：' + (CP.storageOk === false ? '<span class="warnt">保存できません</span>' : '端末内に自動保存中') + '<br>' +
        '<small>Ver.1.1は試作版で、元Ver.2.1との完全一致は未確認です。金額は原則税別。料金案は正式決定ではありません。</small></p>');
  };
})();
