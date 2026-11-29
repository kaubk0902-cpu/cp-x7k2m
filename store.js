/* CLEAN PILLAR PRO - データ保存・バックアップ・復元 */
(function () {
  var K = CP.KEYS;
  var warned = false;
  var isNum = function (x) { return typeof x === 'number' && isFinite(x); };
  var isObj = function (x) { return x && typeof x === 'object' && !Array.isArray(x); };

  CP.clone = function (x) { return JSON.parse(JSON.stringify(x)); };

  // 不正なデータなら理由を返す。問題なければ null
  CP.validate = function (d) {
    if (!isObj(d)) return '形式';
    var D = CP.defaults();
    if (!Array.isArray(d.rates) || d.rates.length !== 7 || !d.rates.every(function (x) { return isNum(x) && x >= 0; })) return '単価';
    if (!Array.isArray(d.actual) || d.actual.length !== 12 || !d.actual.every(isNum)) return '月次実績';
    if (d.plan !== undefined && (!Array.isArray(d.plan) || d.plan.length !== 12 || !d.plan.every(isNum))) return '月次計画';
    if (!Array.isArray(d.menu) || !d.menu.every(function (m) { return m && typeof m.name === 'string' && isNum(m.id); })) return 'メニュー';
    for (var k in D) if (typeof D[k] === 'number' && d[k] !== undefined && !isNum(d[k])) return k;
    if (d.checks !== undefined && !isObj(d.checks)) return 'チェック';
    if (d.extra !== undefined && !isObj(d.extra)) return 'メモ';
    if (d.vrates !== undefined && (!Array.isArray(d.vrates) || !d.vrates.every(function (r) {
      return r && typeof r.name === 'string' && isNum(r.order) && r.order >= 0 && isNum(r.out) && r.out >= 0;
    }))) return '空室料金表';
    if (d.lists !== undefined) {
      if (!isObj(d.lists)) return 'チェックリスト';
      for (var id in d.lists) if (!Array.isArray(d.lists[id]) || !d.lists[id].every(function (t) { return typeof t === 'string'; })) return 'チェックリスト';
    }
    return null;
  };

  // 初期値に重ねる（Ver.1.1のデータもそのまま引き継ぐ）
  CP.merge = function (d) {
    var s = Object.assign(CP.defaults(), CP.clone(d));
    s.vrates.forEach(function (r) { r.draft = !!r.draft; });
    s.menu.forEach(function (m) {
      m.visible = m.visible !== false;
      var i = CP.OLD_MENU_NAMES.indexOf(m.name);
      if (i >= 0 && m.id === i + 1) m.name = CP.MENU_NAMES[i];
    });
    return s;
  };

  CP.load = function () {
    var raw = null;
    try { raw = localStorage.getItem(K.state); } catch (e) { CP.storageOk = false; }
    if (!raw) return CP.defaults();
    try {
      var d = JSON.parse(raw), err = CP.validate(d);
      if (err) throw new Error(err);
      return CP.merge(d);
    } catch (e) {
      try { localStorage.setItem(K.corrupt, raw); } catch (_) {}
      CP.loadWarning = '保存データを読み込めなかったため、初期状態で起動しました。元データは端末内に退避しています。';
      return CP.defaults();
    }
  };

  CP.save = function () {
    try { localStorage.setItem(K.state, JSON.stringify(CP.s)); CP.storageOk = true; }
    catch (e) {
      CP.storageOk = false;
      if (!warned) { warned = true; alert('この環境では保存できません。Safariで公開URLを開き、ホーム画面に追加してお使いください。'); }
    }
  };

  // 破壊的操作の前に直前の状態を最大5件まで退避
  CP.snapshot = function (reason) {
    try {
      var u = CP.undoList();
      u.unshift({ t: Date.now(), reason: reason, data: CP.clone(CP.s) });
      localStorage.setItem(K.undo, JSON.stringify(u.slice(0, 5)));
    } catch (e) {}
  };
  CP.undoList = function () {
    try { var u = JSON.parse(localStorage.getItem(K.undo) || '[]'); return Array.isArray(u) ? u : []; }
    catch (e) { return []; }
  };

  CP.backupPayload = function () {
    return { app: 'CLEAN PILLAR PRO', version: 2, appVersion: CP.VERSION, exportedAt: new Date().toISOString(), data: CP.s };
  };

  // バックアップ文字列を解析。成功時は {data}、失敗時は {error}
  CP.parseBackup = function (text) {
    try {
      var o = JSON.parse(text);
      if (!isObj(o) || (o.version !== 1 && o.version !== 2) || !isObj(o.data)) return { error: 'バックアップ形式が正しくありません' };
      var err = CP.validate(o.data);
      if (err) return { error: 'バックアップの内容に問題があります（' + err + '）' };
      return { data: o.data };
    } catch (e) { return { error: 'バックアップ形式が正しくありません' }; }
  };

  CP.getList = function (id) {
    var custom = CP.s.lists[id];
    return Array.isArray(custom) ? custom : CP.LISTS[id].items;
  };

  CP.s = CP.load();
})();
