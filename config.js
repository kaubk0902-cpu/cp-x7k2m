/* CLEAN PILLAR PRO - 設定・初期データ
 * 料金・計算の初期値はここに集約。Ver.1.1の値をそのまま引き継いでいます。 */
window.CP = {};
CP.VERSION = '1.3.0';
CP.KEYS = { state: 'cp-v1', undo: 'cp-v1-undo', corrupt: 'cp-v1-corrupt' };

CP.MENU_NAMES = ['経営計画・売上目標', '清掃料金表', '共用部清掃管理', '空室清掃管理', '業務用エアコン管理', '新築・リフォーム美装管理', '法人営業・新規顧客開拓', '公共入札', '経営戦略・新規事業'];
// Ver.1.1 の旧メニュー名(未編集の場合のみ新名称へ自動更新)
CP.OLD_MENU_NAMES = ['経営計画・売上目標', '清掃料金表', '共用部清掃', '空室清掃', '業務用エアコン', '新築・リフォーム美装', '法人営業', '公共入札', '経営戦略'];

// 月別売上計画（案）万円。合計1,500
CP.TARGETS = [85, 90, 125, 115, 115, 125, 135, 120, 130, 140, 155, 165];

// [0]床洗浄/㎡ [1]狭い階段 [2]普通の階段 [3]広い階段 [4]受注人工 [5]外注人工 [6]最低料金
CP.RATE_NAMES = ['床洗浄／㎡', '狭い階段／階分', '普通の階段／階分', '広い階段／階分', '受注人工', '外注人工', '最低料金'];
CP.RATE_DEFAULTS = [250, 4000, 5000, 7000, 45000, 30000, 30000];

CP.OUTLOOK_2026 = 830; // 2026年売上見込み（万円）

// 空室清掃 基本料金表の初期行（Ver.1.1の「清掃料金表」にあった3行をそのまま使用）
// order=受注単価 / out=外注単価（0は未確定） / draft=true は「案」
CP.VRATES_DEFAULT = [
  { name: '1K＋AC既存', order: 24000, out: 20000, draft: true },
  { name: '2LDK＋AC既存', order: 38000, out: 0, draft: false },
  { name: '1K案', order: 25000, out: 17500, draft: false }
];

CP.LISTS = {
  month: { title: '月次管理', items: ['売上実績', '翌月受注予定', '案件別利益', '外注費・経費', '新規営業10社', '既存先追加提案', '品質確認', '公共入札', '入金確認', '翌月目標'] },
  site: { title: '現地調査（共用部）', items: ['廊下・エントランス・踊り場面積', '階段幅・階数・系統', '床材・汚れ', '散水栓・ホース', '電源・排水', 'エレベーター', '駐車・搬入', '住民告知', '必要人工'] },
  vac: { title: '空室清掃の現地確認', items: ['間取り・面積', '水回り', 'エアコン', 'レンジフード', '床・ワックス', '窓・ベランダ', '残置物', '電気・水道', '駐車場', '引渡し日'] },
  ac: { title: '業務用エアコンの現地確認', items: ['型式・台数', '設置高さ', '電源', '汚れ', '洗浄場所・排水', '営業時間', '動作確認', '写真'] },
  build: { title: '美装の現地確認', items: ['図面・面積', '新築・改修', '窓・建具', '養生', '接着剤・粉じん', '残工事', '電気・水道', '駐車', '引渡し日'] },
  sales: { title: '営業管理', items: ['候補10社選定', '募集根拠・窓口確認', '重複確認', 'メール作成・確認', '返信・商談', '見積もり', 'フォロー'] },
  bid: { title: '公共入札の参加準備', items: ['参加資格', '個人事業主の条件', '納税証明', '実績資料', '申請書類', '電子入札環境', '申請・登録'] },
  bidjob: { title: '公共入札の案件確認', items: ['仕様書', '履行期間', '資格・人員', '再委託可否', '現地調査', '積算・利益', '提出期限'] },
  strategy: { title: '経営基盤', items: ['標準料金', '見積もり精度', '施工品質', '協力業者', '新規営業', '定期契約', '資金繰り', '採算検証'] }
};

CP.defaults = function () {
  return {
    rates: CP.RATE_DEFAULTS.slice(), actual: Array(12).fill(0), goal: 1500, month: 0,
    area: 100, stairs: 0, kind: 2, systems: 1, days: 1, heavy: 0,
    order: 45000, ratio: 70, labor: 1, mode: 0,
    vacant: 24000, vcost: 20000, ac: 30000, acost: 21000, units: 1,
    build: 500, bcost: 350, barea: 100, contacts: 0,
    checks: {}, menu: CP.MENU_NAMES.map(function (n, i) { return { id: i + 1, name: n, visible: true }; }),
    extra: {}, size: 18, own: 95, outs: 30, simrate: 30, simdays: 22,
    // Ver.1.2 追加項目
    plan: CP.TARGETS.slice(), lists: {}, targetMargin: 30, minMargin: 25, outRate: 70, lastBackup: 0,
    // Ver.1.3 追加項目
    vrates: JSON.parse(JSON.stringify(CP.VRATES_DEFAULT))
  };
};
