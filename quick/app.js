/* TAVEN 공간 배치 - Vue 3 */
const { createApp, reactive, ref, computed, nextTick, onMounted, onBeforeUnmount, watch } = Vue;

/* ===== 운영 설정 (사장님만 수정) ===== */
const CONFIG = {
  /* 공공 API 키는 서버(_worker.js 환경변수)에만 있음. 화면 코드에는 키가 없음 */
  api: /taven-office\.pages\.dev$/.test(location.hostname) ? '/api' : 'https://taven-office.pages.dev/api',
  shop: 'https://taven.co.kr',
  phone: ['3824', '3189', '010'],
  board: 'https://taven.co.kr/board/product/write.html?board_no=6',
  pageUrl: location.protocol.startsWith('http') ? location.origin + location.pathname : 'https://taven.co.kr/quick.html'
};

/* ---------- 가구 목록 (규격만, 제품명·가격 없음) ---------- */
const PT_FULL = 45, PT_HALF = 30; /* 풀커버 두께 45mm (TAVEN FX1 45T 기준), 반커버(책상 위에 올림) 두께 mm */
/* 세트: ['set', 가로, 세로, 이름, [[종류, x, y, w, h, 이름], ...]]  (규격은 실제 판매 가구 사이즈를 종류별로 묶은 대표값) */
const D1 = (x, y) => [['desk', x, y, 1400, 800, '책상 1400×800']];
const C1 = (x, y) => [['chair', x, y, 620, 620, '업무 의자']];
const G1 = (x, y) => [['gchair', x, y, 520, 520, '회의·손님 의자']];
const SETS = [
  ['set', 1400, 1480, '1인 책상 세트', [...D1(0, 0), ...C1(390, 860)]],
  ['set', 1400, 2960, '2인 마주보기', [...C1(390, 0), ...D1(0, 680), ...D1(0, 1480), ...C1(390, 2340)]],
  ['set', 2800, 2960, '4인 그룹', [...C1(390, 0), ...C1(1790, 0), ...D1(0, 680), ...D1(1400, 680), ...D1(0, 1480), ...D1(1400, 1480), ...C1(390, 2340), ...C1(1790, 2340)]],
  ['set', 1400, 1940, '4인 회의 세트', [...G1(90, 0), ...G1(790, 0), ['mtable', 0, 570, 1400, 800, '회의 테이블 1400×800'], ...G1(90, 1420), ...G1(790, 1420)]],
  ['set', 1800, 2040, '6인 회의 세트', [...G1(40, 0), ...G1(640, 0), ...G1(1240, 0), ['mtable', 0, 570, 1800, 900, '회의 테이블 1800×900'], ...G1(40, 1520), ...G1(640, 1520), ...G1(1240, 1520)]],
  ['set', 2040, 2040, '원형 상담 세트', [['round', 570, 570, 900, 900, '원형 테이블 Ø900'], ...G1(760, 0), ...G1(760, 1520), ...G1(0, 760), ...G1(1520, 760)]],
  ['set', 3700, 1900, '소파 응접 세트', [['sofa', 950, 0, 1800, 800, '3인 소파'], ['side', 1250, 1200, 1200, 600, '소파 테이블'], ['sofa', 0, 1100, 800, 800, '1인 소파'], ['sofa', 2900, 1100, 800, 800, '1인 소파']]]
];
const CAT = [
  ['추천 세트', SETS],
  ['책상', [['desk', 1200, 600], ['desk', 1200, 800], ['desk', 1400, 800], ['desk', 1600, 800], ['desk', 1800, 800], ['ceodesk', 1800, 900, '중역 책상'], ['ceodesk', 2000, 1000, '중역 책상 큰'], ['drawer', 400, 550, '이동서랍']]],
  ['의자', [['chair', 620, 620, '업무 의자'], ['chair', 680, 680, '업무 의자 큰'], ['gchair', 520, 520, '회의·손님 의자'], ['gchair', 450, 450, '보조 의자']]],
  ['테이블', [['mtable', 800, 600, '작은 테이블'], ['mtable', 1400, 800], ['mtable', 1800, 900], ['mtable', 2100, 900], ['mtable', 2400, 1200], ['round', 900, 900, '원형 테이블 Ø900'], ['round', 1200, 1200, '원형 테이블 Ø1200']]],
  ['수납', [['cabinet', 400, 400, '수납장 좁은'], ['cabinet', 800, 400, '수납장'], ['cabinet', 1200, 400, '수납장 넓은'], ['locker', 900, 500, '사물함·옷장']]],
  ['소파', [['sofa', 800, 800, '1인 소파'], ['sofa', 1300, 800, '2인 소파'], ['sofa', 1800, 800, '3인 소파'], ['side', 1200, 600, '소파 테이블'], ['side', 600, 600, '사이드 테이블']]],
  ['파티션', [...[600, 800, 1000, 1200, 1400, 1600, 1800].map(w => ['wall', w, PT_FULL, '풀커버 ' + w]), ...[600, 800, 1000, 1200, 1400, 1600, 1800].map(w => ['hwall', w, PT_HALF, '반커버 ' + w])]]
];
const KNAME = { desk: '책상', mtable: '회의 테이블', side: '보조테이블', ceodesk: '대표 책상' };
const nameOf = (k, w, h, n) => n || ((KNAME[k] || k) + ' ' + w + '×' + h);
const COL = {
  desk: ['#e8dfd2', '#8a6f4e'], ceodesk: ['#cdb894', '#6b5339'], side: ['#efe7db', '#a08a6c'], chair: ['#3a3a3a', '#3a3a3a'], gchair: ['#7a7067', '#7a7067'],
  cabinet: ['#d4c9b9', '#8a7a66'], locker: ['#c9c2b8', '#7d756b'], mtable: ['#d9c7ad', '#8a6f4e'], round: ['#d9c7ad', '#8a6f4e'], wall: ['#555', '#555'],
  iwall: ['#2b2b2b', '#2b2b2b'], col: ['#5f5a53', '#2b2b2b'], hwall: ['#8a7f73', '#8a7f73'], sofa: ['#b9ad9c', '#7d705f'], drawer: ['#ddd3c4', '#8a7a66']
};
const isW = t => t.k === 'wall' || t.k === 'iwall' || t.k === 'hwall';
const isStr = t => t.k === 'iwall' || t.k === 'door' || t.k === 'col'; /* 건물 구조(벽·문·기둥) */
const isBlk = t => t.k === 'iwall' || t.k === 'col';
const isP = t => t.k === 'wall' || t.k === 'hwall';
const ov = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
const chairOK = (a, b) => (/chair|drawer/.test(a.k) && /desk|table|side|round/.test(b.k)) || (/chair|drawer/.test(b.k) && /desk|table|side|round/.test(a.k));
const sn = v => Math.round(v / 50) * 50;
const MT = { 4: [1200, 800], 6: [1800, 900], 8: [2400, 1000], 10: [3000, 1200] };
const TYPES = { A: '일자형', B: '마주보기', C: '4인 그룹' };
const chairName = cs => cs <= 550 ? '의자 컴팩트' : cs >= 700 ? '의자 중역' : '의자 표준';
const P = 800;
/* 업종·인원별 빠른 시작 템플릿: [이름, 설명, 고를 가구 수] */
const TPLS = [
  ['1~2인 소호', '책상 2 · 상담 테이블', { d1: 2, rd: 1, cb: 1 }],
  ['스타트업 8인', '4인 그룹 2 · 6인 회의', { d4: 2, m6: 1, cb: 2, lk: 1 }],
  ['세무·회계 6인', '마주보기 3 · 상담 · 수납', { d2: 3, rd: 1, cb: 4 }],
  ['영업팀 12인', '4인 그룹 3 · 회의 · 응접', { d4: 3, m6: 1, sf: 1, cb: 3, lk: 1 }],
  ['상담 위주', '1인 2 · 상담 2 · 응접', { d1: 2, rd: 2, sf: 1, cb: 2 }]
];

/* ---------- 도면 라이브러리: 상가·사무실에서 많이 쓰는 형태의 표준 도면 (특정 건물의 실측 도면 아님) ----------
   walls·cols: [x, y, 가로, 세로] mm / doors: [가로벽이면 1, 벽 위치, 문 가운데, 문 폭, 안쪽 벽이면 1, 열리는 쪽(+1 아래·오른쪽, -1 위·왼쪽)]
   picks: 이 도면에 맞춘 추천 가구 수 (자동 배치에 사용) */
const LIB = [
  { id: 's12', kind: '상가 1층', name: '소형 매장형 사무실', W: 8400, D: 4700, note: '앞면 유리·출입문 1개, 기둥 없음', walls: [], cols: [], doors: [[1, 4700, 6800, 1000, 0]],
    rec: ['1~2인 상담 사무실', '책상 2 · 원형 상담 · 수납', { d1: 2, rd: 1, cb: 2 }] },
  { id: 's20', kind: '상가 2층', name: '계단 출입 사무실', W: 10500, D: 6300, note: '옆 계단실 쪽 출입문, 벽 기둥 2개', walls: [], cols: [[4950, 0, 600, 450], [4950, 5850, 600, 450]], doors: [[0, 0, 1100, 900, 0]],
    rec: ['6인 사무실', '4인 그룹 · 2인 마주보기 · 4인 회의', { d4: 1, d2: 1, m4: 1, cb: 2 }] },
  { id: 's30', kind: '상가 3층', name: '방 2개 사무실', W: 12000, D: 8400, note: '작은 방 2개(회의·대표 등), 가운데 기둥 1개',
    walls: [[4425, 0, 150, 3675], [0, 3525, 2600, 150], [3500, 3525, 1075, 150], [7925, 4925, 4075, 150], [7925, 4925, 150, 675], [7925, 6500, 150, 1900]],
    cols: [[5800, 4000, 600, 600]], doors: [[1, 8400, 6500, 1000, 0], [1, 3600, 3050, 900, 1, 1], [0, 8000, 6050, 900, 1, 1]],
    rec: ['8인 사무실 + 방 2개', '4인 그룹 2 · 6인 회의 · 원형 상담 · 대표 책상 · 소파', { d4: 2, m6: 1, rd: 1, cb: 5, lk: 1 }], best: 1,
    /* 직접 맞춘 추천 배치 (의자 뒤 통로 1m 이상 확인) */
    recItems: [['chair', 5090, 1000, 620, 620, '의자 표준', 'r30a', '4인 그룹'], ['chair', 6490, 1000, 620, 620, '의자 표준', 'r30a', '4인 그룹'], ['desk', 4700, 1680, 1400, 800, '책상 1400×800', 'r30a', '4인 그룹'], ['desk', 6100, 1680, 1400, 800, '책상 1400×800', 'r30a', '4인 그룹'], ['desk', 4700, 2480, 1400, 800, '책상 1400×800', 'r30a', '4인 그룹'], ['desk', 6100, 2480, 1400, 800, '책상 1400×800', 'r30a', '4인 그룹'], ['chair', 5090, 3340, 620, 620, '의자 표준', 'r30a', '4인 그룹'], ['chair', 6490, 3340, 620, 620, '의자 표준', 'r30a', '4인 그룹'], ['chair', 1000, 5090, 620, 620, '의자 표준', 'r30b', '4인 그룹'], ['chair', 1000, 6490, 620, 620, '의자 표준', 'r30b', '4인 그룹'], ['desk', 1680, 4700, 800, 1400, '책상 1400×800', 'r30b', '4인 그룹'], ['desk', 2480, 4700, 800, 1400, '책상 1400×800', 'r30b', '4인 그룹'], ['desk', 1680, 6100, 800, 1400, '책상 1400×800', 'r30b', '4인 그룹'], ['desk', 2480, 6100, 800, 1400, '책상 1400×800', 'r30b', '4인 그룹'], ['chair', 3340, 5090, 620, 620, '의자 표준', 'r30b', '4인 그룹'], ['chair', 3340, 6490, 620, 620, '의자 표준', 'r30b', '4인 그룹'], ['gchair', 1190, 900, 520, 520, '회의·손님 의자', 'r30m', '6인 회의 세트'], ['gchair', 1190, 1500, 520, 520, '회의·손님 의자', 'r30m', '6인 회의 세트'], ['gchair', 1190, 2100, 520, 520, '회의·손님 의자', 'r30m', '6인 회의 세트'], ['mtable', 1760, 860, 900, 1800, '회의 테이블 1800×900', 'r30m', '6인 회의 세트'], ['gchair', 2710, 900, 520, 520, '회의·손님 의자', 'r30m', '6인 회의 세트'], ['gchair', 2710, 1500, 520, 520, '회의·손님 의자', 'r30m', '6인 회의 세트'], ['gchair', 2710, 2100, 520, 520, '회의·손님 의자', 'r30m', '6인 회의 세트'], ['cabinet', 1600, 0, 1200, 400, '수납장 넓은'], ['round', 9470, 1970, 900, 900, '원형 테이블 Ø900', 'r30r', '원형 상담 세트'], ['gchair', 9660, 1400, 520, 520, '회의·손님 의자', 'r30r', '원형 상담 세트'], ['gchair', 9660, 2920, 520, 520, '회의·손님 의자', 'r30r', '원형 상담 세트'], ['gchair', 8900, 2160, 520, 520, '회의·손님 의자', 'r30r', '원형 상담 세트'], ['gchair', 10420, 2160, 520, 520, '회의·손님 의자', 'r30r', '원형 상담 세트'], ['cabinet', 3200, 8000, 800, 400, '수납장'], ['cabinet', 4000, 8000, 800, 400, '수납장'], ['cabinet', 4800, 8000, 800, 400, '수납장'], ['locker', 0, 7900, 900, 500, '사물함·옷장'], ['ceodesk', 9700, 5300, 1800, 900, '대표 책상'], ['chair', 10260, 6260, 680, 680, '의자 중역'], ['cabinet', 11600, 6800, 400, 1200, '수납장 넓은'], ['sofa', 8300, 7600, 1300, 800, '2인 소파']] },
  { id: 'k25', kind: '지식산업센터', name: '복도형 호실', W: 13800, D: 6000, note: '복도 쪽 출입문, 창가 기둥 1개', walls: [], cols: [[6600, 0, 600, 500]], doors: [[1, 6000, 1200, 1000, 0]],
    rec: ['8인 사무실', '4인 그룹 2 · 6인 회의 · 사물함', { d4: 2, m6: 1, cb: 3, lk: 1 }] },
  { id: 's50', kind: '상가 통층', name: '한 층 전체 사무실', W: 15000, D: 11000, note: '양개문 출입, 기둥 4개, 작은 창고 1개',
    walls: [[11925, 0, 150, 2575], [11925, 2425, 575, 150], [13400, 2425, 1600, 150]], cols: [[4700, 3400, 600, 600], [9700, 3400, 600, 600], [4700, 7000, 600, 600], [9700, 7000, 600, 600]],
    doors: [[1, 11000, 1600, 1800, 0], [1, 2500, 12950, 900, 1, -1]],
    rec: ['14인 사무실', '4인 그룹 3 · 2인 마주보기 · 6인 회의 · 응접', { d4: 3, d2: 1, m6: 1, sf: 1, cb: 4, lk: 2 }] }
];
const libPy = p => +(p.W * p.D / 1e6 / 3.3058).toFixed(1);
/* 좌우·상하 뒤집기 적용한 [x,y,w,h] */
const flipR = (r, p, fx, fy) => [fx ? p.W - r[0] - r[2] : r[0], fy ? p.D - r[1] - r[3] : r[1], r[2], r[3]];
/* ---------- 자동 배치 (기존 검증 로직 그대로) ---------- */
function roomSize(o) {
  if (o.manual && o.mW > 0 && o.mD > 0) return [Math.round(o.mW * 20) * 50, Math.round(o.mD * 20) * 50];
  const A = o.area * 0.9 * 1e6, W = Math.sqrt(A * o.ratio);
  return [Math.round(W / 50) * 50, Math.round(A / W / 50) * 50];
}
function placeDesks(type, R, n, o) {
  const it = []; let c = 0; const { dw, dd, cs } = o; const dn = nameOf('desk', dw, dd), cn = chairName(cs);
  const desk = (x, y, up) => { it.push({ k: 'desk', x, y, w: dw, h: dd, n: dn }); it.push({ k: 'chair', x: x + dw / 2 - cs / 2, y: up ? y + dd + 60 : y - cs - 60, w: cs, h: cs, n: cn }); c++; };
  const A = o.aisle, back = cs + 60 + A, m = cs + 60 + A, fr = R.free || 0;
  if (type === 'A') { for (let y = R.y; y + dd + m <= R.y + R.h + fr && c < n; y += dd + back) for (let x = R.x; x + dw <= R.x + R.w && c < n; x += dw) desk(x, y, 1); }
  else if (type === 'B') {
    for (let y = R.y + m; y + 2 * dd + m <= R.y + R.h + fr && c < n; y += 2 * dd + 2 * cs + 120 + A) {
      let x = R.x;
      while (x + dw <= R.x + R.w && c < n) { for (let k = 0; k < 3 && x + dw <= R.x + R.w && c < n; k++, x += dw) { desk(x, y, 0); if (c < n) desk(x, y + dd, 1); } x += 1000; }
    }
  } else {
    for (let y = R.y + m; y + 2 * dd + m <= R.y + R.h + fr && c < n; y += 2 * dd + 2 * cs + 120 + A) for (let x = R.x; x + 2 * dw <= R.x + R.w && c < n; x += 2 * dw + 1500) {
      desk(x, y, 0); if (c < n) desk(x + dw, y, 0); if (c < n) desk(x, y + dd, 1); if (c < n) desk(x + dw, y + dd, 1);
    }
  }
  return { it, c };
}
function generate(type, o) {
  const [W, D] = roomSize(o); const it = [], warn = [];
  if (W < 1800 || D < 1800) return { W, D, it, warn: ['공간이 너무 작아요. 평수를 확인해 주세요.'], seats: 0, cap: 0 };
  let rightW = 0, ceo = null, meet = null;
  if (o.ceo) { const h = Math.round(Math.min(4200, Math.max(3200, D * 0.45)) / 50) * 50; if (W < 8600 || D < h + 3000) warn.push('공간이 좁아 대표실은 빼고 배치했어요.'); else { ceo = { h }; rightW = 3600; } }
  if (o.meet > 0) {
    const [tw, th] = MT[o.meet]; const zw = tw + 2000, zh = th + 2 * Math.max(1000, 570 + o.aisle);
    if (W < zw + 4500 || D < zh + (ceo ? ceo.h : 2000)) warn.push('공간이 좁아 회의 테이블은 빼고 배치했어요.'); else { meet = { zw, zh, tw, th }; rightW = Math.max(rightW, zw); }
  }
  if (ceo) {
    const x = W - rightW, w = rightW, h = ceo.h, dx = x + (w - 1800) / 2;
    it.push({ k: 'wall', x, y: 0, w: 60, h, n: '파티션' }); it.push({ k: 'wall', x: x + 900, y: h - 60, w: w - 900, h: 60, n: '파티션' });
    const sh = Math.max(0, o.aisle - 250); it.push({ k: 'chair', x: dx + 550, y: 250 + sh, w: 700, h: 700, n: '의자 중역' }); it.push({ k: 'ceodesk', x: dx, y: 1000 + sh, w: 1800, h: 800, n: '대표 책상 1800×800' });
    if (h - 60 - (2470 + sh) >= o.aisle) { it.push({ k: 'gchair', x: dx + 300, y: 1950 + sh, w: 520, h: 520, n: '손님·회의 의자' }); it.push({ k: 'gchair', x: dx + 1000, y: 1950 + sh, w: 520, h: 520, n: '손님·회의 의자' }); }
    const bh = h - 60 - 100 - 2000; if (bh >= 800) it.push({ k: 'cabinet', x: W - 400, y: 2000, w: 400, h: bh >= 1200 ? 1200 : 800, n: bh >= 1200 ? '책장' : '수납장' });
  }
  if (meet) {
    const x = W - rightW, y = D - meet.zh, tx = x + (rightW - meet.tw) / 2, ty = y + (meet.zh - meet.th) / 2;
    it.push({ k: 'mtable', x: tx, y: ty, w: meet.tw, h: meet.th, n: nameOf('mtable', meet.tw, meet.th) });
    const per = Math.ceil(o.meet / 2), g = meet.tw / per; let m = 0;
    for (let s = 0; s < 2; s++) for (let k = 0; k < per && m < o.meet; k++, m++) it.push({ k: 'gchair', x: tx + g * k + g / 2 - 260, y: s ? ty + meet.th + 50 : ty - 570, w: 520, h: 520, n: '손님·회의 의자' });
  }
  let R2 = null; if (rightW && (!ceo || !meet)) { const u = ceo ? ceo.h + 200 : 0, e = meet ? D - meet.zh : D - 1000; if (e - u >= 1600) R2 = { x: W - rightW, y: u, w: rightW, h: e - u, free: meet ? o.aisle : 0 }; }
  let x0 = 0;
  if (o.storage && W - (rightW ? rightW + 1000 : 900) >= 4200) {
    const n = Math.min(Math.max(2, Math.ceil(o.people / 3)), Math.floor((D - 2000) / 800));
    for (let k = 0; k < n; k++) it.push({ k: 'cabinet', x: 0, y: k * 800, w: 400, h: 800, n: '수납장' }); x0 = 1200;
  }
  const bot = D >= 4500 ? 1000 : 0; const R = { x: x0, y: 0, w: W - x0 - (rightW ? rightW + 1000 : (W >= 4500 ? 900 : 0)), h: D - bot, free: bot }; const regs = R2 ? [R, R2] : [R];
  let cap = 0; for (const g of regs) cap += placeDesks(type, g, 1e9, o).c;
  let c = 0; for (const g of regs) { const r = placeDesks(type, g, o.people - c, o); it.push(...r.it); c += r.c; }
  if (c < o.people) warn.push(`이 배치로는 최대 ${cap}명까지 들어가요. 다른 배치안이나 책상 크기를 바꿔보세요.`);
  if (window.innerWidth < 700 && !o.manual) { it.forEach(t => { const nx = D - (t.y + t.h), ny = t.x;[t.w, t.h] = [t.h, t.w]; t.x = nx; t.y = ny; }); return { W: D, D: W, it, warn, seats: c, cap, rot: true }; }
  return { W, D, it, warn, seats: c, cap };
}

/* ---------- 주소 검색 ---------- */
function parseQuery(q) {
  let k = ' ' + q + ' ', ho = null, dong = null, floor = null;
  const mh = k.match(/\s(B?\d+)\s*호(?=\s)/i); if (mh) { ho = mh[1]; k = k.replace(mh[0], ' '); }
  const md = k.match(/\s(\d+|[A-Za-z])\s*동(?=\s)/); if (md) { dong = md[1]; k = k.replace(md[0], ' '); }
  const mf = k.match(/\s(지하\s*\d+|B\d+|\d+)\s*층(?=\s)/i); if (mf) { floor = mf[1].replace(/\s/g, ''); k = k.replace(mf[0], ' '); }
  return { keyword: k.replace(/\s+/g, ' ').trim(), ho, dong, floor };
}
async function bld(op, params, page = 1, withTotal = false) {
  const qs = Object.entries(params).filter(([, v]) => v != null && v !== '').map(([a, b]) => a + '=' + encodeURIComponent(b)).join('&');
  const j = await (await fetch(`${CONFIG.api}/bld/${op}?${qs}&numOfRows=100&pageNo=${page}`)).json();
  if (j.OpenAPI_ServiceResponse) throw new Error('key');
  const it = j.response?.body?.items?.item, list = !it ? [] : Array.isArray(it) ? it : [it];
  return withTotal ? { list, total: +(j.response?.body?.totalCount || list.length) } : list;
}
/* 큰 건물(지식산업센터 등)은 호실 행이 수천 개라 여러 페이지를 한 번에 받음 (API가 한 번에 100행까지만 줘서 최대 40페이지) */
async function bldAll(op, params) {
  const first = await bld(op, params, 1, true), pages = Math.min(40, Math.ceil(first.total / 100));
  if (pages <= 1) return first.list;
  const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, i) => bld(op, params, i + 2).catch(() => [])));
  return first.list.concat(...rest);
}
/* ---------- TAVEN 쇼핑몰(taven.co.kr) 제품 연결: 도면 가구 종류 → 쇼핑몰 카테고리 ---------- */
const PROD = {
  desk: { n: '업무용 책상', c: [242, 243] }, ceodesk: { n: '중역·대표 책상', c: [246, 245] }, drawer: { n: '이동서랍', c: [248] },
  chair: { n: '업무 의자', c: [148, 149] }, gchair: { n: '회의·손님 의자', c: [150] }, mtable: { n: '회의 테이블', c: [156, 157, 158] },
  round: { n: '원형·상담 테이블', c: [159] }, cabinet: { n: '책장·수납장', c: [162, 163, 164] }, locker: { n: '옷장·락카', c: [166] },
  sofa: { n: '소파', c: [170] }, side: { n: '소파 탁자·협탁', c: [171] }, wall: { n: '파티션', c: [177, 173] }, hwall: { n: '책상 가림판·스크린', c: [179] }
};
const prodUrl = no => `${CONFIG.shop}/product/detail.html?product_no=${no}`;
const cateUrl = k => `${CONFIG.shop}/product/list.html?cate_no=${PROD[k].c[0]}`;
const dg = s => String(s || '').replace(/[^0-9A-Za-z]/g, '').replace(/^0+/, '').toUpperCase();

/* ---------- 의자 자리(가이드) ---------- */
const isTbl = o => /desk|table|side/.test(o.k) || o.k === 'round';
function chairSlots(o, cw, chh) {
  const gap = 60, out = [], add = (cx, cy) => out.push({ x: Math.round(cx - cw / 2), y: Math.round(cy - chh / 2), w: cw, h: chh });
  if (o.k === 'round') {
    const r = o.w / 2 + gap + chh / 2, n = Math.max(2, Math.min(8, Math.floor(Math.PI * (o.w + chh) / (cw + 150)))), cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / n; add(cx + r * Math.cos(a), cy + r * Math.sin(a)); } return out;
  }
  const horiz = o.w >= o.h, L = horiz ? o.w : o.h, Sd = horiz ? o.h : o.w;
  const n = /desk/.test(o.k) ? 1 : Math.max(1, Math.floor(L / (cw + 80)));
  for (let k = 0; k < n; k++) { const p = (k + 0.5) * L / n;
    if (horiz) { add(o.x + p, o.y - gap - chh / 2); add(o.x + p, o.y + o.h + gap + chh / 2); }
    else { add(o.x - gap - cw / 2, o.y + p); add(o.x + o.w + gap + cw / 2, o.y + p); } }
  if (!/desk/.test(o.k) && Sd >= 1000) { const m = Math.max(1, Math.floor(Sd / (cw + 80)));
    for (let k = 0; k < m; k++) { const p = (k + 0.5) * Sd / m;
      if (horiz) { add(o.x - gap - cw / 2, o.y + p); add(o.x + o.w + gap + cw / 2, o.y + p); }
      else { add(o.x + p, o.y - gap - chh / 2); add(o.x + p, o.y + o.h + gap + chh / 2); } } }
  return out;
}

/* ---------- 앱 ---------- */
createApp({
  template: '#tpl',
  setup() {
    const f = reactive({ py: 20, area: 66.1, ratio: 1.5, manual: false, mW: null, mD: null, people: 8, meet: 6, deskW: 1400, deskD: 800, chairS: 620, ceo: false, storage: true, aisle: 1 });
    const S = reactive({ W: 0, D: 0, items: [], sel: -1, layout: 'B', bg: null, bgT: null, addr: '', rot: false, warn: [], dirty: false, mode: 'select', vb: null, placing: null, ghost: null, draft: null, guides: [], target: null, dragI: -1, push: null, wguide: null, wallHov: null });
    const auto = reactive({});
    const srch = reactive({ q: '', msg: '', list: [], floors: [], hos: [], floor: null, base: null, stage: '', busy: false, query: null });
    const ui = reactive({ blank: false, bq: '', bpy: '', map: false, libOpen: false, libTab: 'plan', libq: '', libfx: false, libfy: false, cal: null, detect: null, prod: null, prodT: null, prodOne: false, ppl: 8, v3d: null, msheet: false, left: 'space', cat: 0, toast: '', toastOn: false, lead: false, badge: { x: 0, y: 0 }, coarse: window.matchMedia('(pointer:coarse)').matches, help: false, mag: true, menu: null, guide: false, restored: false, aisle: null, step: 1, done: [false, false, false], fin: false, fitKey: null, picks: {}, custom: false });
    const lead = reactive({ name: '', tel: '', type: 'VR 증강현실 체험 (방문)', when: '', memo: '', agree: false });
    const svg = ref(null);
    const HIST = [], FUT = [];
    let toastT = null;
    const toast = t => { ui.toast = t; ui.toastOn = true; clearTimeout(toastT); toastT = setTimeout(() => ui.toastOn = false, /되돌리기|↶/.test(t) ? 4500 : 2200); };

    /* --- 배치 생성 --- */
    const opts = () => ({ area: +f.area || 0, ratio: +f.ratio, manual: f.manual, mW: +f.mW || 0, mD: +f.mD || 0, people: Math.min(200, Math.max(1, +f.people || 1)), dw: +f.deskW, dd: +f.deskD, cs: +f.chairS, aisle: Math.max(0, Math.round((+f.aisle || 0) * 1000)), meet: +f.meet, ceo: f.ceo, storage: f.storage });
    function update(reset) {
      const o = opts(); for (const t in TYPES) auto[t] = generate(t, o);
      if (!auto[S.layout].seats) { const best = Object.keys(TYPES).find(t => auto[t].seats); if (best) S.layout = best; }
      if (reset) pick(S.layout);
    }
    function snapH() { HIST.push(JSON.stringify(S.items)); if (HIST.length > 80) HIST.shift(); FUT.length = 0; }
    function pick(t) {
      ui.blank = false; if (S.placing) cancelPlace(); if (S.items.length) snapH();
      S.vb = null; S.layout = t; const L = auto[t]; const same = S.W === L.W && S.D === L.D && S.rot === !!L.rot;
      const keep = same ? S.items.filter(o => isStr(o)) : [], furn = same ? S.items.filter(o => !isStr(o)) : [], dirty0 = S.dirty;
      S.W = L.W; S.D = L.D; S.rot = !!L.rot; S.sel = -1; S.dirty = false; S.warn = [];
      S.items = keep; if (!keep.some(o => o.k === 'door')) S.items.push(defaultDoor());
      /* 가구는 사용자가 고르기 전까지 자동으로 넣지 않음 */
      if (ui.step > 1 && furn.length) { S.items = [...furn, ...S.items]; S.dirty = dirty0; if (ui.custom && pickTotal.value) relayout(true); }
    }
    /* ---------- 단계: 1 벽 → 2 가구 배치(벽에 맞춘 추천) → 3 파티션 ---------- */
    const STEPS = ['벽', '가구 배치', '파티션 배치'], PCAT = CAT.findIndex(c => c[0] === '파티션');
    const structKey = () => S.W + 'x' + S.D + (S.rot ? 'r' : '') + '|' + S.items.filter(o => isStr(o)).map(o => [o.k, o.x, o.y, o.w, o.h].join(',')).join(';') + '|' + f.aisle;
    const fitCache = new Map();
    function fitLayout(L, struct) {
      const A = Math.max(0, Math.round((+f.aisle || 0) * 1000)), W = L.W, D = L.D, it = JSON.parse(JSON.stringify(L.it));
      const walls = struct.filter(isBlk).map(o => ({ x: o.x - 20, y: o.y - 20, w: o.w + 40, h: o.h + 40 }));
      const doors = struct.filter(o => o.k === 'door').map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h }));
      const gapR = (a, b) => Math.hypot(Math.max(0, a.x - (b.x + b.w), b.x - (a.x + a.w)), Math.max(0, a.y - (b.y + b.h), b.y - (a.y + a.h)));
      const tb = it.map((o, i) => i).filter(i => isTbl(it[i])), par = {}; tb.forEach(i => par[i] = i);
      const fd = i => par[i] === i ? i : (par[i] = fd(par[i]));
      tb.forEach(i => tb.forEach(j => { if (i < j && gapR(it[i], it[j]) < 30) par[fd(i)] = fd(j); }));
      const G = new Map(), gOf = {}; const add = (key, i) => { if (!G.has(key)) G.set(key, { m: [], ch: [] }); G.get(key).m.push(i); gOf[i] = key; };
      it.forEach((o, i) => { if (isTbl(o)) add('t' + fd(i), i); });
      it.forEach((o, i) => { if (isTbl(o)) return;
        if (/chair/.test(o.k)) { let best = -1, bd = 450; tb.forEach(j => { const g = gapR(o, it[j]); if (g < bd) { bd = g; best = j; } }); if (best >= 0) { add('t' + fd(best), i); G.get('t' + fd(best)).ch.push([i, best]); return; } }
        add('o' + i, i); });
      const strip = (c, t, dx, dy) => { const x = c.x + dx, y = c.y + dy, tx = t.x + dx, ty = t.y + dy, cx = x + c.w / 2, cy = y + c.h / 2;
        return cy >= ty + t.h ? { x: x + 30, y: y + c.h, w: c.w - 60, h: A } : cy <= ty ? { x: x + 30, y: y - A, w: c.w - 60, h: A } : cx >= tx + t.w ? { x: x + c.w, y: y + 30, w: A, h: c.h - 60 } : cx <= tx ? { x: x - A, y: y + 30, w: A, h: c.h - 60 } : null; };
      const kept = [], strips = [], out = []; let dropped = 0;
      const inRoom = r => r.x >= -1 && r.y >= -1 && r.x + r.w <= W + 1 && r.y + r.h <= D + 1;
      const okAt = (g, dx, dy) => {
        for (const i of g.m) { const o = it[i], r = { x: o.x + dx, y: o.y + dy, w: o.w, h: o.h };
          if (!inRoom(r) || walls.some(w => ov(w, r)) || doors.some(w => ov(w, r)) || kept.some(k => ov(k, r) && !chairOK(k, o)) || strips.some(s => ov(s, r))) return null; }
        const ss = []; if (A > 0) for (const [ci, ti] of g.ch) { const s = strip(it[ci], it[ti], dx, dy); if (!s) continue;
          if (!inRoom(s) || walls.some(w => ov(w, s)) || kept.some(k => ov(k, s))) return null; ss.push(s); }
        return ss;
      };
      for (const g of G.values()) {
        let ok = null, dx = 0, dy = 0; const tries = [[0, 0]]; for (let d = 50; d <= 2500; d += 50) tries.push([0, -d], [0, d], [-d, 0], [d, 0]);
        for (const [a, b] of tries) { const r = okAt(g, a, b); if (r) { ok = r; dx = a; dy = b; break; } }
        if (!ok) { dropped += g.m.filter(i => it[i].k === 'desk').length; continue; }
        g.m.forEach(i => { const o = it[i]; o.x += dx; o.y += dy; kept.push(o); out.push(o); }); strips.push(...ok);
      }
      return { it: out, seats: out.filter(o => o.k === 'desk').length, dropped };
    }
    function fitFor(t) {
      const L = auto[t]; if (!L) return { it: [], seats: 0, warn: [] }; const key = t + '#' + structKey() + '#' + JSON.stringify(opts());
      if (fitCache.has(key)) return fitCache.get(key);
      const struct = S.items.filter(o => isStr(o)), r = fitLayout(L, struct), warn = [...L.warn];
      if (r.dropped && struct.some(o => o.k === 'iwall')) warn.push(`벽에 맞추느라 책상 ${r.dropped}개는 빠졌어요. 다른 배치안도 눌러보세요.`);
      r.warn = warn; if (fitCache.size > 60) fitCache.clear(); fitCache.set(key, r); return r;
    }
    const fitSeats = computed(() => { const o = {}; if (ui.step === 1) return o; structKey(); for (const t in TYPES) o[t] = auto[t] ? fitFor(t).seats : 0; return o; });
    function applyRec() {
      let best = S.layout, n = -1; for (const t in TYPES) { const s = fitFor(t).seats; if (s > n || (s === n && t === S.layout)) { n = s; best = t; } }
      pick(best); setTimeout(() => toast(n ? `벽에 맞춰 추천 배치를 넣었어요 · ${TYPES[best]} ${n}석` : '공간이 좁아 추천 배치를 못 넣었어요. 오른쪽에서 직접 넣어주세요'), 30);
    }
    const canGo = n => n <= ui.step || ui.done[n - 2] || (n === ui.step + 1);
    function goStep(n) {
      if (n === ui.step || n < 1 || n > 3) return; if (S.placing) cancelPlace(); setMode('select'); ui.fin = false; ui.menu = null;
      if (n > ui.step) { for (let k = ui.step; k < n; k++) ui.done[k - 1] = true; }
      const from = ui.step; ui.step = n;
      if (from === 1 && n >= 2) {
        const hasF = S.items.some(o => !isStr(o)); if (!ui.picks || !Object.keys(ui.picks).length) { const p = {}; UNITS.forEach(u => p[u[0]] = 0); ui.picks = p; }
        if (hasF && pickTotal.value && ui.custom && ui.fitKey !== structKey() && confirm('벽이 바뀌었어요. 고른 가구로 다시 배치할까요?')) relayout();
        /* 빈 도면 안내는 도면 가운데 안내 카드가 대신함 (토스트 겹침 방지) */
        ui.ppl = Math.max(1, Math.min(120, +f.people || 8));
      }
      ui.left = n === 1 ? 'space' : n === 2 ? 'auto' : ui.left;
      if (n === 3) ui.cat = PCAT; else if (ui.cat === PCAT) ui.cat = 0;
      if (window.innerWidth < 1000) nextTick(() => { const c = document.querySelector('.steps'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    }
    /* ---------- 가구 고르기 → 공간에 맞게 재배치 ---------- */
    const UNITS = [['d1', '1인 책상 세트', 1], ['d2', '2인 마주보기', 2], ['d4', '4인 그룹', 4], ['ceo', '대표 책상 세트', 1], ['m4', '4인 회의 세트', 0], ['m6', '6인 회의 세트', 0], ['m8', '8인 회의 세트', 0], ['rd', '원형 상담 세트', 0], ['t2', '2인 상담 테이블', 0], ['sf', '소파 응접 세트', 0], ['s2', '2인 소파 세트', 0], ['cb', '수납장 800×400', 0], ['cw', '수납장 1200×400', 0], ['lk', '사물함·옷장', 0], ['xd', '이동서랍', 0]];
    function buildUnit(key) {
      const dw = +f.deskW, dd = +f.deskD, cs = +f.chairS, dn = nameOf('desk', dw, dd), cn = chairName(cs), P = [];
      const dk = (x, y) => P.push({ k: 'desk', x, y, w: dw, h: dd, n: dn }), ch = (x, y) => P.push({ k: 'chair', x, y, w: cs, h: cs, n: cn });
      const fromSet = i => SETS[i][4].map(a => ({ k: a[0], x: a[1], y: a[2], w: a[3], h: a[4], n: a[5] }));
      if (key === 'd1') { dk(0, 0); ch((dw - cs) / 2, dd + 60); }
      else if (key === 'd2' || key === 'd4') { const n = key === 'd2' ? 1 : 2; for (let c = 0; c < n; c++) { const x = c * dw; ch(x + (dw - cs) / 2, 0); dk(x, cs + 60); dk(x, cs + 60 + dd); ch(x + (dw - cs) / 2, cs + 120 + 2 * dd); } }
      else if (key === 'm4') P.push(...fromSet(3)); else if (key === 'm6') P.push(...fromSet(4)); else if (key === 'rd') P.push(...fromSet(5)); else if (key === 'sf') P.push(...fromSet(6));
      else if (key === 'ceo') { /* 대표 책상 1800×900 + 대표 의자 + 앞쪽 손님 의자 2 + 이동서랍 */ P.push({ k: 'gchair', x: 380, y: 0, w: 520, h: 520, n: '회의·손님 의자' }, { k: 'gchair', x: 900, y: 0, w: 520, h: 520, n: '회의·손님 의자' }, { k: 'ceodesk', x: 0, y: 580, w: 1800, h: 900, n: '대표 책상' }, { k: 'chair', x: 560, y: 1540, w: 680, h: 680, n: '업무 의자 큰' }, { k: 'drawer', x: 1400, y: 1540, w: 400, h: 550, n: '이동서랍' }); }
      else if (key === 'm8') { for (let i = 0; i < 4; i++) P.push({ k: 'gchair', x: 40 + i * 600, y: 0, w: 520, h: 520, n: '회의·손님 의자' }); P.push({ k: 'mtable', x: 0, y: 570, w: 2400, h: 1200, n: '회의 테이블 2400×1200' }); for (let i = 0; i < 4; i++) P.push({ k: 'gchair', x: 40 + i * 600, y: 1820, w: 520, h: 520, n: '회의·손님 의자' }); }
      else if (key === 't2') P.push({ k: 'gchair', x: 140, y: 0, w: 520, h: 520, n: '회의·손님 의자' }, { k: 'mtable', x: 0, y: 570, w: 800, h: 600, n: '작은 테이블' }, { k: 'gchair', x: 140, y: 1220, w: 520, h: 520, n: '회의·손님 의자' });
      else if (key === 's2') P.push({ k: 'sofa', x: 0, y: 0, w: 1300, h: 800, n: '2인 소파' }, { k: 'side', x: 150, y: 1200, w: 1000, h: 500, n: '소파 테이블' });
      else if (key === 'cw') P.push({ k: 'cabinet', x: 0, y: 0, w: 1200, h: 400, n: '수납장 넓은' });
      else if (key === 'xd') P.push({ k: 'drawer', x: 0, y: 0, w: 400, h: 550, n: '이동서랍' });
      else if (key === 'cb') P.push({ k: 'cabinet', x: 0, y: 0, w: 800, h: 400, n: '수납장' }); else if (key === 'lk') P.push({ k: 'locker', x: 0, y: 0, w: 900, h: 500, n: '사물함·옷장' });
      const w = Math.max(...P.map(p => p.x + p.w)), h = Math.max(...P.map(p => p.y + p.h)); return { key, parts: P, w, h };
    }
    const unitSize = key => { const u = buildUnit(key); return (u.w / 1000).toFixed(1) + '×' + (u.h / 1000).toFixed(1) + 'm'; };
    const pickSeats = computed(() => UNITS.reduce((a, u) => a + (ui.picks[u[0]] || 0) * u[2], 0));
    const pickTotal = computed(() => UNITS.reduce((a, u) => a + (ui.picks[u[0]] || 0), 0));
    function addPick(k, d) { ui.picks[k] = Math.max(0, Math.min(40, (ui.picks[k] || 0) + d)); }
    function setPicks(m) { const p = {}; UNITS.forEach(u => p[u[0]] = +(m[u[0]] || 0)); ui.picks = p; }
    function useTpl(t) { setPicks(t[2]); ui.restored = false; relayout(); }
    function byPeople() {
      const n = Math.max(1, Math.min(120, +ui.ppl || 1)), area = S.W * S.D / 1e6, m = {};
      m.d4 = Math.floor(n / 4); const r = n % 4; m.d2 = Math.floor(r / 2); m.d1 = r % 2;
      if (n >= 5) m.m6 = Math.max(1, Math.floor(n / 15)); else if (n >= 3) m.m4 = 1; else m.rd = 1;
      if (area >= 60 && n >= 4) m.sf = 1; m.cb = Math.ceil(n / 3); if (n >= 8) m.lk = 1;
      setPicks(m); ui.restored = false; relayout();
    }
    function setPpl(d) { ui.ppl = Math.max(1, Math.min(120, (+ui.ppl || 0) + d)); }
    function initPicks(saved) {
      if (saved && typeof saved === 'object' && Object.keys(saved).length) { const p = {}; UNITS.forEach(u => p[u[0]] = +saved[u[0]] || 0); ui.picks = p; return; }
      { /* 실제로 놓인 세트 이름으로 세기 (새로고침 후 수량이 바뀌던 문제) */
        const p = {}, seen = new Set(); let any = false; UNITS.forEach(u => p[u[0]] = 0);
        S.items.forEach(o => { if (!o.g || seen.has(o.g)) return; seen.add(o.g); const u = UNITS.find(v => v[1] === o.gn); if (u) { p[u[0]]++; any = true; } });
        S.items.forEach(o => { if (o.g || !o.u) return; if (o.k === 'cabinet' && o.n === '수납장') { p.cb++; any = true; } if (o.k === 'cabinet' && o.n === '수납장 넓은') { p.cw++; any = true; } if (o.k === 'drawer') { p.xd++; any = true; } if (o.k === 'locker') { p.lk++; any = true; } });
        if (any) { ui.picks = p; return; } }
      const it = S.items, d = it.filter(o => o.k === 'desk').length, p = {}; UNITS.forEach(u => p[u[0]] = 0);
      if (S.layout === 'C') { p.d4 = Math.floor(d / 4); const r = d % 4; p.d2 = Math.floor(r / 2); p.d1 = r % 2; }
      else if (S.layout === 'B') { p.d2 = Math.floor(d / 2); p.d1 = d % 2; } else p.d1 = d;
      it.forEach(o => { if (o.k === 'mtable') o.w >= 1800 || o.h >= 1800 ? p.m6++ : p.m4++; if (o.k === 'round') p.rd++; if (o.k === 'cabinet') p.cb++; if (o.k === 'locker') p.lk++; });
      p.sf = it.filter(o => o.n === '3인 소파').length; ui.picks = p;
    }
    /* 공간(방) 나누기: 그린 벽으로 막힌 영역을 100mm 격자로 찾아냄 */
    function findRooms() {
      const G = 100, nx = Math.ceil(S.W / G), ny = Math.ceil(S.D / G), blk = new Uint8Array(nx * ny), id = new Int32Array(nx * ny).fill(-1);
      S.items.filter(isBlk).forEach(o => { for (let y = Math.max(0, Math.floor((o.y - 40) / G)); y < Math.min(ny, Math.ceil((o.y + o.h + 40) / G)); y++) for (let x = Math.max(0, Math.floor((o.x - 40) / G)); x < Math.min(nx, Math.ceil((o.x + o.w + 40) / G)); x++) blk[y * nx + x] = 1; });
      const rooms = [];
      for (let s = 0; s < nx * ny; s++) { if (blk[s] || id[s] >= 0) continue; const r = rooms.length, st = [s]; id[s] = r; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
        while (st.length) { const c = st.pop(), cx = c % nx, cy = (c - cx) / nx; n++; x0 = Math.min(x0, cx); y0 = Math.min(y0, cy); x1 = Math.max(x1, cx); y1 = Math.max(y1, cy);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ax = cx + dx, ay = cy + dy; if (ax < 0 || ay < 0 || ax >= nx || ay >= ny) continue; const a = ay * nx + ax; if (!blk[a] && id[a] < 0) { id[a] = r; st.push(a); } } }
        if (n >= 9) rooms.push({ x: x0 * G, y: y0 * G, w: Math.min(S.W, (x1 + 1) * G) - x0 * G, h: Math.min(S.D, (y1 + 1) * G) - y0 * G, n }); }
      return rooms.sort((a, b) => b.n - a.n);
    }
    function packUnits(list, center, mode = 'max') {
      const A = Math.max(0, Math.round((+f.aisle || 0) * 1000)), W = S.W, D = S.D;
      const walls = S.items.filter(isBlk).map(o => ({ x: o.x - 20, y: o.y - 20, w: o.w + 40, h: o.h + 40 }));
      const doors = S.items.filter(o => o.k === 'door').map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h }));
      const rooms = findRooms(), recs = [], miss = {};
      const inRoom = r => r.x >= -1 && r.y >= -1 && r.x + r.w <= W + 1 && r.y + r.h <= D + 1;
      const inR = (r, R) => r.x >= R.x - 1 && r.y >= R.y - 1 && r.x + r.w <= R.x + R.w + 1 && r.y + r.h <= R.y + R.h + 1;
      const hit = (arr, r) => arr.some(a => ov(a, r));
      const rotU = u => ({ key: u.key, w: u.h, h: u.w, parts: u.parts.map(a => ({ ...a, x: u.h - (a.y + a.h), y: a.x, w: a.h, h: a.w })) });
      const relStrips = u => { const T = u.parts.filter(a => isTbl(a)), out2 = [];
        u.parts.forEach(c => { if (!/chair/.test(c.k) || !T.length || A <= 0) return; let t = T[0], bd = 1e9; T.forEach(o => { const g = Math.hypot(o.x + o.w / 2 - c.x - c.w / 2, o.y + o.h / 2 - c.y - c.h / 2); if (g < bd) { bd = g; t = o; } });
          const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
          const e = 150, x0 = Math.min(c.x - e, t.x), x1 = Math.max(c.x + c.w + e, t.x + t.w), y0 = Math.min(c.y - e, t.y), y1 = Math.max(c.y + c.h + e, t.y + t.h);
          const s = cy >= t.y + t.h ? { x: x0, y: c.y + c.h, w: x1 - x0, h: A } : cy <= t.y ? { x: x0, y: c.y - A, w: x1 - x0, h: A } : cx >= t.x + t.w ? { x: c.x + c.w, y: y0, w: A, h: y1 - y0 } : cx <= t.x ? { x: c.x - A, y: y0, w: A, h: y1 - y0 } : null; if (s) out2.push(s); });
        if (/^(sf|s2)$/.test(u.key)) out2.push({ x: 0, y: u.h, w: u.w, h: 600 }); return out2; };
      const isCab = u => ['cb', 'cw', 'lk', 'xd'].includes(u.key), padOf = u => isCab(u) ? 0 : /^d/.test(u.key) ? (mode === 'rand' ? 250 : 0) : 300;
      /* rec: {u, x, y, ss(rel strips), room} */
      const boxOf = (rc, dx = 0, dy = 0) => ({ x: rc.x + dx, y: rc.y + dy, w: rc.u.w, h: rc.u.h });
      const stripsOf = (rc, dx = 0, dy = 0) => rc.ss.map(s => ({ x: s.x + rc.x + dx, y: s.y + rc.y + dy, w: s.w, h: s.h }));
      const okRec = (rc, others, dx = 0, dy = 0) => {
        const r = boxOf(rc, dx, dy), p = padOf(rc.u), rp = { x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p }, R = rooms[rc.room];
        if (!inRoom(r) || (R && !inR(r, R)) || hit(walls, r) || hit(doors, r)) return false;
        for (const o of others) { const ob = boxOf(o), op = padOf(o.u); if (ov(rp, ob) || (op && ov(r, { x: ob.x - op, y: ob.y - op, w: ob.w + 2 * op, h: ob.h + 2 * op }))) return false; if (hit(stripsOf(o), r)) return false; }
        for (const s of stripsOf(rc, dx, dy)) { if (!inRoom(s) || hit(walls, s) || others.some(o => ov(boxOf(o), s))) return false; }
        return true;
      };
      const cabStrip = (u, x, y) => { const fr = 600; return y <= 0 ? [{ x: 0, y: u.h, w: u.w, h: fr }] : y + u.h >= D ? [{ x: 0, y: -fr, w: u.w, h: fr }] : x <= 0 ? [{ x: u.w, y: 0, w: fr, h: u.h }] : x + u.w >= W ? [{ x: -fr, y: 0, w: fr, h: u.h }] : null; };
      let nextRoom = 0;
      const roomOrder = () => { const n = Math.max(1, rooms.length), idx = [...Array(n).keys()];
        if (mode === 'each') return idx.map(k => (k + nextRoom) % n);
        if (mode === 'rand') { const w = idx.map(k => rooms[k] ? rooms[k].n : 1), out2 = []; while (w.some(v => v > 0)) { let t = Math.random() * w.reduce((a, b) => a + b, 0), k = 0; while (t > w[k] || w[k] === 0) { t -= w[k]; k++; if (k >= n) { k = w.findIndex(v => v > 0); break; } } out2.push(k); w[k] = 0; } return out2; }
        return idx; };
      const place = u0 => {
        let ors = u0.w === u0.h ? [u0] : [u0, rotU(u0)]; if (mode === 'rand' && Math.random() < 0.5) ors = ors.reverse();
        for (const ri of roomOrder()) { const R = rooms[ri] || { x: 0, y: 0, w: W, h: D };
          if (mode === 'rand') for (const u of ors) { const rs = relStrips(u); /* 방 안 무작위 자리 */
            for (let k = 0; k < 500; k++) { const x = sn(R.x + Math.random() * Math.max(0, R.w - u.w)), y = sn(R.y + Math.random() * Math.max(0, R.h - u.h));
              let ss = rs; if (isCab(u)) { const xx = Math.random() < .5 ? R.x : R.x + R.w - u.w; ss = cabStrip(u, xx, y); if (!ss) continue; const rc0 = { u, x: xx, y, ss, room: rooms.length ? ri : -1 }; if (okRec(rc0, recs)) { recs.push(rc0); nextRoom = ri + 1; return true; } continue; }
              const rc = { u, x, y, ss, room: rooms.length ? ri : -1 }; if (okRec(rc, recs)) { recs.push(rc); nextRoom = ri + 1; return true; } } }
          for (const u of ors) { const rs = relStrips(u), xs = [], ys = [];
            for (let x = R.x; x + u.w <= R.x + R.w; x += 100) xs.push(x); xs.push(R.x + R.w - u.w); for (let y = R.y; y + u.h <= R.y + R.h; y += 100) ys.push(y); ys.push(R.y + R.h - u.h);
            for (const y of ys) for (const x of xs) {
              let ss = rs; if (isCab(u)) { ss = cabStrip(u, x, y); if (!ss) continue; }
              const rc = { u, x, y, ss, room: rooms.length ? ri : -1 }; if (okRec(rc, recs)) { recs.push(rc); nextRoom = ri + 1; return true; } } } }
        return false;
      };
      const desks = list.filter(u => /^d/.test(u.key)), rest = list.filter(u => !/^d/.test(u.key));
      desks.forEach(u => { if (!place(u)) miss[u.key] = (miss[u.key] || 0) + 1; });
      if (center) rooms.forEach((R, ri) => { /* 책상은 공간 가운데로 */
        const mine = recs.filter(rc => rc.room === ri); if (!mine.length) return; const others = recs.filter(rc => rc.room !== ri);
        const bx0 = Math.min(...mine.map(rc => rc.x)), by0 = Math.min(...mine.map(rc => rc.y)), bx1 = Math.max(...mine.map(rc => rc.x + rc.u.w)), by1 = Math.max(...mine.map(rc => rc.y + rc.u.h));
        const DX = sn(R.x + (R.w - (bx1 - bx0)) / 2 - bx0), DY = sn(R.y + (R.h - (by1 - by0)) / 2 - by0);
        for (const t of [1, 0.75, 0.5, 0.25]) { const dx = sn(DX * t), dy = sn(DY * t); const moved = mine.map(rc => ({ ...rc, x: rc.x + dx, y: rc.y + dy }));
          if (moved.every((rc, k) => okRec(rc, [...others, ...moved.filter((_, j) => j !== k)]))) { mine.forEach(rc => { rc.x += dx; rc.y += dy; }); break; } } });
      rest.forEach(u => { if (!place(u)) miss[u.key] = (miss[u.key] || 0) + 1; });
      if (mode === 'each') rooms.forEach((R, ri) => { const mine = recs.filter(rc => rc.room === ri && !isCab(rc.u)); if (!mine.length) return; const others = recs.filter(rc => !mine.includes(rc));
        const bx0 = Math.min(...mine.map(rc => rc.x)), by0 = Math.min(...mine.map(rc => rc.y)), bx1 = Math.max(...mine.map(rc => rc.x + rc.u.w)), by1 = Math.max(...mine.map(rc => rc.y + rc.u.h));
        const DX = sn(R.x + (R.w - (bx1 - bx0)) / 2 - bx0), DY = sn(R.y + (R.h - (by1 - by0)) / 2 - by0);
        for (const t of [1, 0.75, 0.5, 0.25]) { const dx = sn(DX * t), dy = sn(DY * t), moved = mine.map(rc => ({ ...rc, x: rc.x + dx, y: rc.y + dy }));
          if (moved.every((rc, k) => okRec(rc, [...others, ...moved.filter((_, j) => j !== k)]))) { mine.forEach(rc => { rc.x += dx; rc.y += dy; }); break; } } });
      const out = [], stamp = Date.now().toString(36); let gi = 0;
      recs.forEach(rc => { const g = rc.u.parts.length > 1 ? stamp + '-' + (gi++) : null; const gn = g ? (UNITS.find(v => v[0] === rc.u.key) || [])[1] : null; rc.u.parts.forEach(a => out.push({ ...a, x: a.x + rc.x, y: a.y + rc.y, u: 1, ...(g ? { g, gn } : {}) })); });
      const used = new Set(recs.filter(rc => /^d/.test(rc.u.key)).map(rc => rc.room)).size;
      return { out, miss, rooms: rooms.length, used, placed: recs.length };
    }
    function relayout(silent, mode) { if (typeof silent === 'string') { mode = silent; silent = false; } mode = mode || ui.packMode || 'each'; ui.packMode = mode;
      if (!pickTotal.value) return silent ? 0 : toast('넣을 가구를 하나 이상 골라주세요');
      const order = ['d4', 'd2', 'd1', 'ceo', 'm8', 'm6', 'm4', 'rd', 't2', 'sf', 's2', 'lk', 'cw', 'cb', 'xd'], list = [];
      order.forEach(k => { for (let i = 0; i < (ui.picks[k] || 0); i++) list.push(buildUnit(k)); });
      const t0 = performance.now(); let r;
      if (mode === 'max') { r = packUnits(list, true, 'max'); const r2 = packUnits(list, false, 'max'); if (r2.placed > r.placed) r = r2; }
      else if (mode === 'rand') { r = packUnits(list, false, 'rand'); for (let k = 0; k < 3 && Object.keys(r.miss).length; k++) { const r2 = packUnits(list, false, 'rand'); if (r2.placed > r.placed) r = r2; } }
      else r = packUnits(list, false, 'each'); if (silent !== true) snapH();
      S.items = [...r.out, ...S.items.filter(o => isStr(o))]; S.sel = -1; S.dirty = true; ui.custom = true; ui.fitKey = structKey();
      const mk = Object.entries(r.miss).map(([k, n]) => { const u = UNITS.find(v => v[0] === k), tot = ui.picks[k] || 0; return u[1] + ' ' + tot + '개 중 ' + (tot - n) + '개'; });
      S.warn = mk.length ? ['들어갈 자리가 있는 만큼만 놓았어요: ' + mk.join(', ') + ' 배치' + (r.rooms > 1 ? ` (나뉜 공간 ${r.rooms}곳 중 ${r.used}곳에 책상 배치)` : '') + '. 수를 줄이거나 책상 크기를 바꿔보세요.'] : [];
      const ML = { each: '방마다 1개씩', rand: '랜덤', max: '최대한 많이' }[mode];
      ui.restored = false;
      if (silent !== true) toast('[' + ML + '] ' + (mk.length ? `${pickTotal.value - Object.values(r.miss).reduce((a, b) => a + b, 0)}묶음을 놓았어요 · ${mk.length}종은 자리가 부족해요` : `고른 가구 ${pickTotal.value}묶음을 공간에 맞게 놓았어요`));
      if (window.innerWidth < 1000) nextTick(() => { const c = document.querySelector('.canvas'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      window.__packMs = Math.round(performance.now() - t0);
    }
    function onSize() { if (ui.custom && pickTotal.value) { snapH(); relayout(true); toast('바뀐 크기로 다시 배치했어요'); } }
    function nextStep() { if (ui.step === 2 && !S.items.some(o => !isStr(o))) return toast('가구를 먼저 골라서 놓아주세요'); if (ui.step < 3) goStep(ui.step + 1); else { ui.done[2] = true; ui.fin = true; toast('배치가 완성됐어요'); } }
    function rebuild() { if (!S.dirty || confirm('직접 옮긴 배치가 처음 상태로 돌아가요. 다시 배치할까요?')) update(true); }
    const ratioLabel = computed(() => f.ratio < 1.2 ? '정사각형에 가까움' : f.ratio > 2.2 ? '길쭉함' : '보통');
    function onPy() { f.area = +(f.py * 3.3058).toFixed(1); update(true); }
    function onArea() { f.py = +(f.area / 3.3058).toFixed(1); update(true); }

    /* --- 검색 --- */
    async function search() {
      const q = srch.q; if (!q.trim()) return; srch.query = parseQuery(q); srch.list = []; srch.floors = []; srch.stage = '';
      srch.msg = '주소를 찾고 있어요...'; srch.busy = true;
      try {
        const j = await (await fetch(`${CONFIG.api}/juso?keyword=${encodeURIComponent(srch.query.keyword)}`)).json();
        const c = j.results.common; if (c.errorCode !== '0') { srch.msg = c.errorMessage; return; }
        const list = j.results.juso || []; if (!list.length) { srch.msg = '주소를 찾지 못했어요. 도로명 주소나 정확한 건물명으로 다시 검색해 주세요.'; return; }
        srch.list = list; srch.stage = 'addr'; srch.msg = '건물을 선택하세요';
      } catch (e) { srch.msg = '검색이 잠시 안 돼요. 평수를 직접 넣어주세요.'; } finally { srch.busy = false; }
    }
    async function pickAddr(a) {
      const q = srch.query;
      const base = { sigunguCd: a.admCd.slice(0, 5), bjdongCd: a.admCd.slice(5, 10), platGbCd: a.mtYn === '1' ? '1' : '0', bun: String(a.lnbrMnnm).padStart(4, '0'), ji: String(a.lnbrSlno || 0).padStart(4, '0') };
      srch.base = base; S.addr = (a.bdNm ? a.bdNm + ' ' : '') + '(' + a.roadAddr + ')'; srch.list = []; srch.stage = ''; srch.msg = '면적을 불러오고 있어요...'; srch.busy = true;
      try {
        if (q.ho) {
          let rows = []; const hv = [q.ho + '호', q.ho], dv = q.dong ? [q.dong + '동', q.dong, '제' + q.dong + '동'] : [''];
          outer: for (const d of dv) for (const h of hv) { rows = await bld('getBrExposPubuseAreaInfo', { ...base, dongNm: d, hoNm: h }); if (rows.length) break outer; }
          if (!rows.length) rows = (await bldAll('getBrExposPubuseAreaInfo', base)).filter(r => dg(r.hoNm) === dg(q.ho) && (!q.dong || dg(r.dongNm) === dg(q.dong)));
          const ex = rows.filter(r => String(r.exposPubuseGbCd) === '1'); const area = ex.reduce((s, r) => s + Number(r.area || 0), 0);
          if (!area) { srch.msg = '해당 호실 면적을 찾지 못했어요. 평수를 직접 넣어주세요.'; return; }
          S.addr += ` ${ex[0].dongNm || ''} ${ex[0].hoNm || ''}`; setArea(area);
        } else {
          const fl = (await bldAll('getBrFlrOulnInfo', base)).filter(x => Number(x.area) > 0);
          const c = q.floor ? fl.filter(x => dg(x.flrNoNm) === dg(q.floor.replace('지하', 'B')) || dg(x.flrNo) === dg(q.floor)) : [];
          const show = c.length ? c : fl;
          if (!show.length) { srch.msg = '건축물대장에 면적 정보가 없어요. 평수를 직접 넣어주세요.'; return; }
          if (show.length === 1) { pickFloor(show[0]); return; }
          srch.floors = show; srch.stage = 'floor'; srch.msg = '층을 선택하세요';
        }
      } catch (e) { srch.msg = '면적 조회가 잠시 안 돼요. 평수를 직접 넣어주세요.'; } finally { srch.busy = false; }
    }
    /* 층을 고르면 그 층의 호실(전유면적) 목록을 보여줌. 없으면 층 전체 면적 */
    async function pickFloor(x) {
      srch.floor = x; srch.stage = ''; srch.floors = []; srch.msg = '호실을 찾고 있어요...'; srch.busy = true; let hos = [];
      try { if (srch.base) { const rows = await bldAll('getBrExposPubuseAreaInfo', srch.base), m = new Map();
        rows.filter(r => String(r.exposPubuseGbCd) === '1' && dg(r.flrNo) === dg(x.flrNo) && (!x.flrGbCd || !r.flrGbCd || String(r.flrGbCd) === String(x.flrGbCd)) && (!x.dongNm || !r.dongNm || dg(r.dongNm) === dg(x.dongNm)))
          .forEach(r => { const k = (r.dongNm || '') + '|' + r.hoNm, o = m.get(k); m.set(k, { dongNm: r.dongNm, hoNm: r.hoNm, area: (o ? o.area : 0) + Number(r.area || 0) }); });
        hos = [...m.values()].filter(h => h.area > 0 && h.hoNm).sort((a, b) => String(a.hoNm).localeCompare(String(b.hoNm), 'ko', { numeric: true })); } } catch (e) { }
      srch.busy = false;
      if (hos.length > 1) { srch.hos = hos; srch.stage = 'ho'; srch.msg = '호실을 고르세요 (층을 통째로 쓰면 맨 위 ‘층 전체’)'; return; }
      if (hos.length === 1) return pickHo(hos[0]);
      pickHo(null);
    }
    function pickHo(h) { const x = srch.floor || {}, dn = x.dongNm && !S.addr.includes(x.dongNm) ? x.dongNm : '', fl = /^\d+$/.test(String(x.flrNoNm || '')) ? x.flrNoNm + '층' : (x.flrNoNm || ''), ho = h ? (/호$/.test(h.hoNm) ? h.hoNm : h.hoNm + '호') : '(층 전체)';
      S.addr = (S.addr + ` ${dn} ${fl} ${ho}`).replace(/\s+/g, ' '); setArea(h ? h.area : Number(x.area), !h); }
    function setArea(a, whole) {
      f.area = +a.toFixed(1); f.py = +(a / 3.3058).toFixed(1); ui.restored = false;
      f.people = Math.min(200, Math.max(1, Math.round(a * (whole ? 0.55 : 0.9) / 8))); ui.ppl = Math.min(120, f.people); if (a >= 50 && +f.meet === 0) f.meet = 6;
      srch.stage = ''; srch.floors = []; srch.list = []; srch.hos = []; srch.msg = '';
      update(true); toast(whole && a > 330 ? `층 전체 ${f.py}평(복도·화장실 등 공용 포함)이에요. 일부만 쓰시면 평수를 고쳐주세요` : `면적 ${f.py}평을 불러왔어요`);
    }
    function blankPy() { const v = +ui.bpy; if (!(v >= 2)) { toast('평수를 숫자로 적어주세요 (예: 25)'); return; } f.py = v; onPy(); ui.blank = false; toast(v + '평 방을 만들었어요. 이제 벽·문을 맞춰주세요'); }
    function blankSearch() { srch.q = ui.bq || srch.q; if (!srch.q.trim()) { toast('주소나 건물명을 적어주세요'); return; } window.scrollTo({ top: 0, behavior: 'smooth' }); search(); }
    function closeSearch() { srch.stage = ''; srch.list = []; srch.floors = []; srch.hos = []; srch.msg = ''; }

    /* --- 그리기 계산 --- */
    const VB = computed(() => S.vb || { x: -P, y: -P, w: S.W + 2 * P, h: S.D + 2 * P });
    const viewBox = computed(() => `${VB.value.x} ${VB.value.y} ${VB.value.w} ${VB.value.h}`);
    const bad = computed(() => {
      const b = new Set(), it = S.items, W = S.W, D = S.D;
      it.forEach((a, i) => {
        if (a.x < -1 || a.y < -1 || a.x + a.w > W + 1 || a.y + a.h > D + 1) b.add(i);
        if (isW(a)) return;
        for (let j = i + 1; j < it.length; j++) { const c = it[j]; if (!isW(c) && ov(a, c) && !chairOK(a, c)) { b.add(i); b.add(j); } }
      });
      return b;
    });
    const gridX = computed(() => { const a = []; for (let x = 1000; x < S.W; x += 1000) a.push(x); return a; });
    const gridY = computed(() => { const a = []; for (let y = 1000; y < S.D; y += 1000) a.push(y); return a; });
    const doorX = computed(() => S.items.some(t => t.n === '수납장' && (S.rot ? t.y < 10 : t.x < 10)) ? 1500 : 600);
    const seats = computed(() => S.items.filter(t => t.k === 'desk' || t.k === 'ceodesk').length);
    const rep = computed(() => { const m2 = S.W * S.D / 1e6, n = seats.value, per = n ? m2 / n : 0; const lv = !n ? '' : per < 5 ? '빽빽해요' : per < 9 ? '적당해요' : '여유 있어요'; const pos = !n ? 0 : Math.max(3, Math.min(97, (per - 3) / (13 - 3) * 100)); return { m2, py: m2 / 3.3058, n, per, perPy: per / 3.3058, lv, pos, cls: per < 5 ? 'd' : per < 9 ? 'e' : 's', free: Math.max(0, 100 - fp.value) }; });
    const fp = computed(() => S.W ? S.items.reduce((a, t) => a + (isW(t) || t.k === 'door' || t.k === 'col' ? 0 : t.w * t.h), 0) / (S.W * S.D) * 100 : 0);
    const groups = computed(() => { const g = {}; S.items.forEach(t => { if (t.k === 'door' || t.k === 'col') return; const key = t.k === 'wall' ? '풀커버 파티션' : t.k === 'hwall' ? '반커버 파티션' : t.k === 'iwall' ? '벽' : t.n; g[key] = (g[key] || 0) + (isW(t) ? Math.max(t.w, t.h) / 1000 : 1); }); return g; });
    const added = computed(() => { const g = {}; S.items.forEach(t => { if (!t.u || isStr(t)) return; const key = t.k === 'iwall' ? '벽' : t.n; g[key] = (g[key] || 0) + 1; }); return g; });
    const addedTotal = computed(() => Object.values(added.value).reduce((a, b) => a + b, 0));
    const fmtQty = (n, c) => (/파티션$/.test(n) || n === '벽') ? c.toFixed(1) + 'm' : c + '개';
    const sel = computed(() => S.sel >= 0 ? S.items[S.sel] : null);
    const ghostState = computed(() => {
      const g = S.ghost; if (!g) return null;
      const out = g.x < 0 || g.y < 0 || g.x + g.w > S.W || g.y + g.h > S.D;
      const hit = !isW(g) && S.items.some(o => !isW(o) && ov(g, o) && !chairOK(g, o));
      return { out, hit, col: out || hit ? '#b5482a' : '#c08a3e', label: out ? '벽 밖이에요' : hit ? '다른 가구와 겹쳐요' : (S.target && g.k === 'hwall') ? '책상 위에 올려요' : (S.target && g.k === 'wall') ? (S.push ? '책상을 밀고 사이에 설치' : '책상에 맞춰 자동 정렬') : '여기에 놓기' };
    });
    const fill = k => (COL[k] || ['#ddd', '#999'])[0];
    /* 고른 TAVEN 제품이 있으면 그 제품 색으로 칠하기 */
    /* 가구마다 따로 고른 제품(t.p)이 있으면 그것, 없으면 종류 전체에 고른 제품 */
    const pickOf = t => t && (t.p || prodPick[t.k]) || null;
    const lookOf = k => { const p = typeof k === 'string' ? prodPick[k] : pickOf(k); return p && window.TAVEN_LOOK && window.TAVEN_LOOK[p.no] || null; };
    const fillOf = t => { const L = lookOf(t); return L ? L[0] : fill(t.k); };
    const darkOf = t => { const L = lookOf(t); if (!L) return false; const n = parseInt(L[0].slice(1), 16); return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) < 120; };
    const inSelG = i => { const s = sel.value; return !!(s && s.g && S.items[i] && S.items[i].g === s.g); };
    const strokeOf = (t, i) => bad.value.has(i) ? '#b5482a' : i === S.sel || inSelG(i) ? '#c08a3e' : (COL[t.k] || ['#ddd', '#999'])[1];
    const swOf = i => bad.value.has(i) || i === S.sel ? 45 : inSelG(i) ? 30 : 18;
    const groupOf = i => { const g = S.items[i] && S.items[i].g; return g ? S.items.map((o, j) => j).filter(j => j !== i && S.items[j].g === g) : []; };
    const selGroup = computed(() => { const s = sel.value; if (!s || !s.g) return null; const m = S.items.filter(o => o.g === s.g); if (m.length < 2) return null;
      const x0 = Math.min(...m.map(o => o.x)), y0 = Math.min(...m.map(o => o.y)), x1 = Math.max(...m.map(o => o.x + o.w)), y1 = Math.max(...m.map(o => o.y + o.h)); return { n: m.length, gn: s.gn, x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; });
    /* 의자 등받이 방향: 가장 가까운 책상·테이블 반대쪽 */
    const chairBack = computed(() => { const m = {}, tb = S.items.filter(o => isTbl(o));
      S.items.forEach((c, i) => { if (!/chair/.test(c.k)) return; const cx = c.x + c.w / 2, cy = c.y + c.h / 2; let best = null, bd = 1800;
        tb.forEach(o => { const d = Math.hypot(Math.max(0, o.x - cx, cx - (o.x + o.w)), Math.max(0, o.y - cy, cy - (o.y + o.h))); if (d < bd) { bd = d; best = o; } });
        let dir = 't'; if (best) { const ox = best.x + best.w / 2, oy = best.y + best.h / 2, dx = ox - cx, dy = oy - cy; dir = cy >= best.y + best.h ? 'b' : cy <= best.y ? 't' : cx >= best.x + best.w ? 'r' : cx <= best.x ? 'l' : (Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 't' : 'b') : (dx > 0 ? 'l' : 'r')); }
        const T = c.h * 0.26, s = c.w * 0.08; m[i] = dir === 't' ? { x: c.x + s, y: c.y + s * 0.6, w: c.w - 2 * s, h: T } : dir === 'b' ? { x: c.x + s, y: c.y + c.h - T - s * 0.6, w: c.w - 2 * s, h: T } : dir === 'l' ? { x: c.x + s * 0.6, y: c.y + s, w: T, h: c.h - 2 * s } : { x: c.x + c.w - T - s * 0.6, y: c.y + s, w: T, h: c.h - 2 * s }; });
      return m; });
    /* 선택한 가구에서 벽까지 거리(mm) */
    const dims = computed(() => {
      if (S.placing || S.mode !== 'select') return []; const i = S.dragI >= 0 ? S.dragI : S.sel, t = S.items[i]; if (!t || t.k === 'door' || (isW(t) && t.k !== 'iwall')) return []; if (ui.step < 2 && !isBlk(t)) return [];
      let b = { x: t.x, y: t.y, w: t.w, h: t.h }; if (t.g) { const m = S.items.filter(o => o.g === t.g); const x0 = Math.min(...m.map(o => o.x)), y0 = Math.min(...m.map(o => o.y)); b = { x: x0, y: y0, w: Math.max(...m.map(o => o.x + o.w)) - x0, h: Math.max(...m.map(o => o.y + o.h)) - y0 }; }
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2, iw = S.items.filter((o, j) => isBlk(o) && j !== i);
      let L = 0, R = S.W, T = 0, B = S.D;
      iw.forEach(o => { if (cy >= o.y && cy <= o.y + o.h) { if (o.x + o.w <= b.x + 1) L = Math.max(L, o.x + o.w); if (o.x >= b.x + b.w - 1) R = Math.min(R, o.x); }
        if (cx >= o.x && cx <= o.x + o.w) { if (o.y + o.h <= b.y + 1) T = Math.max(T, o.y + o.h); if (o.y >= b.y + b.h - 1) B = Math.min(B, o.y); } });
      const out = [], add = (x1, y1, x2, y2, d, hz) => { if (d >= 50) out.push({ x1, y1, x2, y2, d: Math.round(d), hz, tx: (x1 + x2) / 2, ty: (y1 + y2) / 2 }); };
      add(L, cy, b.x, cy, b.x - L, 1); add(b.x + b.w, cy, R, cy, R - b.x - b.w, 1); add(cx, T, cx, b.y, b.y - T, 0); add(cx, b.y + b.h, cx, B, B - b.y - b.h, 0);
      return out; });
    const dimFs = computed(() => { const r = svg.value ? svg.value.clientWidth || 800 : 800; return Math.max(110, Math.round(VB.value.w / r * (r < 600 ? 13 : 15))); });
    function ungroup() { const s = sel.value; if (!s || !s.g) return; snapH(); const g = s.g; S.items.forEach(o => { if (o.g === g) { delete o.g; delete o.gn; } }); S.dirty = true; toast('세트를 풀었어요. 이제 하나씩 움직여요'); }
    const rxOf = t => /chair/.test(t.k) ? t.w * 0.22 : t.k === 'sofa' ? 120 : 15;
    const showLabel = t => ((/desk|table|side|sofa/.test(t.k) || t.k === 'round') && Math.min(t.w, t.h) >= 450) || (/cabinet|locker|drawer/.test(t.k) && Math.min(t.w, t.h) >= 380);
    const SHORT = { chair: '의자', gchair: '회의의자', wall: '풀커버', hwall: '반커버', iwall: '벽' };
    const leadOf = computed(() => { const m = {}; S.items.forEach((o, i) => { if (!o.g) return; if (!(o.g in m) || (isTbl(o) && !isTbl(S.items[m[o.g]]))) m[o.g] = i; }); return m; });
    const typeName = (t, i) => (t.g && t.gn && !/chair/.test(t.k)) ? (leadOf.value[t.g] === i ? t.gn : '') : SHORT[t.k] || String(t.n || KNAME[t.k] || '').replace(/\s*Ø?\d{3,4}(×\d{3,4})?$/, '').trim();
    const lblFs = t => Math.max(70, Math.min(170, Math.max(t.w, t.h) / 7, Math.min(t.w, t.h) / 3.2));
    const sizeText = t => t.w >= t.h ? t.w + '×' + t.h : t.h + '×' + t.w;

    /* --- 팔레트 아이콘 --- */
    const partsOf = p => p[0] === 'set' ? p[4].map(a => ({ k: a[0], x: a[1], y: a[2], w: a[3], h: a[4], n: a[5] })) : [{ k: p[0], x: 0, y: 0, w: p[1], h: p[2], n: nameOf(p[0], p[1], p[2], p[3]) }];
    function icon(p) {
      const s = 40 / Math.max(p[1], p[2]), ox = 24 - p[1] * s / 2, oy = 24 - p[2] * s / 2;
      return partsOf(p).map(a => { const iw = Math.max(3, a.w * s), ih = Math.max(3, a.h * s); return { k: a.k, x: ox + a.x * s, y: oy + a.y * s, w: iw, h: ih, fill: fill(a.k), stroke: (COL[a.k] || ['', '#999'])[1], rx: /chair/.test(a.k) ? iw * 0.22 : a.k === 'sofa' ? 3 : 1 }; });
    }
    const palName = p => (p[3] || (KNAME[p[0]] || p[0])).replace(/\s*Ø?\d{3,4}(×\d{3,4})?$/, '');
    const palSize = p => isP({ k: p[0] }) ? '가로 ' + p[1] : p[0] === 'set' ? '약 ' + (p[1] / 1000).toFixed(1) + '×' + (p[2] / 1000).toFixed(1) + 'm' : p[0] === 'round' ? 'Ø' + p[1] : p[1] + '×' + p[2];

    /* --- 조작 --- */
    function clearFurn() { const part = ui.step === 3, keep = o => isStr(o) || (part && !(o.k === 'wall' || o.k === 'hwall')); if (!S.items.some(o => !keep(o))) return toast(part ? '지울 파티션이 없어요' : '지울 가구가 없어요'); if (S.placing) cancelPlace(); snapH(); S.items = S.items.filter(keep); S.sel = -1; S.warn = []; S.dirty = true; toast((part ? '파티션을' : '가구를') + ' 모두 지웠어요 · 잘못 눌렀으면 ↶ 되돌리기'); }
    function undo() { if (!HIST.length) return toast('되돌릴 게 없어요'); FUT.push(JSON.stringify(S.items)); S.items = JSON.parse(HIST.pop()); S.sel = -1; S.dirty = true; }
    function redo() { if (!FUT.length) return; HIST.push(JSON.stringify(S.items)); S.items = JSON.parse(FUT.pop()); S.sel = -1; S.dirty = true; }

    /* --- 문 --- */
    const DW = 900;
    function nearestWallAt(px, py) {
      const c = [['top', 0, Math.abs(py)], ['bottom', S.D, Math.abs(py - S.D)], ['left', 0, Math.abs(px)], ['right', S.W, Math.abs(px - S.W)]].map(([side, L, d]) => ({ side, L, d, outer: true }));
      S.items.forEach(t => { if (t.k !== 'iwall') return; const hz = t.w >= t.h;
        if (hz && px >= t.x - 200 && px <= t.x + t.w + 200) c.push({ side: 'h', L: t.y + t.h / 2, d: Math.abs(py - (t.y + t.h / 2)), a: t.x, b: t.x + t.w, s: py >= t.y + t.h / 2 ? 1 : -1 });
        if (!hz && py >= t.y - 200 && py <= t.y + t.h + 200) c.push({ side: 'v', L: t.x + t.w / 2, d: Math.abs(px - (t.x + t.w / 2)), a: t.y, b: t.y + t.h, s: px >= t.x + t.w / 2 ? 1 : -1 }); });
      return c.sort((a, b) => a.d - b.d)[0];
    }
    function setDoorAt(t, px, py) {
      const n = nearestWallAt(px, py); if (!n) return false; const w = t.dw || DW;
      const hz = n.side === 'top' || n.side === 'bottom' || n.side === 'h';
      const s = n.side === 'top' ? 1 : n.side === 'bottom' ? -1 : n.side === 'left' ? 1 : n.side === 'right' ? -1 : n.s;
      const lo = n.outer ? 0 : n.a, hi = n.outer ? (hz ? S.W : S.D) : n.b;
      const pos = Math.min(Math.max(sn((hz ? px : py) - w / 2), lo), Math.max(lo, hi - w));
      Object.assign(t, { dw: w, hz, L: n.L, s, io: !n.outer, x: hz ? pos : (s > 0 ? n.L : n.L - w), y: hz ? (s > 0 ? n.L : n.L - w) : pos, w, h: w });
      return n.d;
    }
    function doorPath(t) {
      const w = t.dw, m = t.m ? 1 : 0;
      if (t.hz) { const a = m ? t.x + w : t.x, b = m ? t.x : t.x + w, sw = ((t.s > 0 ? 0 : 1) ^ m); return `M${a} ${t.L} L${a} ${t.L + t.s * w} A${w} ${w} 0 0 ${sw} ${b} ${t.L}`; }
      const a = m ? t.y + w : t.y, b = m ? t.y : t.y + w, sw = ((t.s > 0 ? 1 : 0) ^ m); return `M${t.L} ${a} L${t.L + t.s * w} ${a} A${w} ${w} 0 0 ${sw} ${t.L} ${b}`;
    }
    function doorGap(t) { const g = t.io ? 80 : 95; return t.hz ? { x: t.x, y: t.L - g, w: t.dw, h: g * 2 } : { x: t.L - g, y: t.y, w: g * 2, h: t.dw }; }
    function defaultDoor() {
      const d = { k: 'door', n: '문' }, dx = S.items.some(t => t.n === '수납장' && (S.rot ? t.y < 10 : t.x < 10)) ? 1500 : 600;
      if (S.rot) setDoorAt(d, 10, dx + 450); else setDoorAt(d, dx + 450, S.D - 10); return d;
    }
    /* 벽 가이드: 그 자리에서 가로/세로로 양쪽 벽(바깥벽·그린 벽)까지의 폭 */
    function spanH(x, y) { let lo = 0, hi = S.W; S.items.forEach(t => { if (t.k !== 'iwall' || t.w >= t.h || y < t.y || y > t.y + t.h) return; const c = t.x + t.w / 2; if (c <= x - 10) lo = Math.max(lo, c); else if (c >= x + 10) hi = Math.min(hi, c); }); return [lo, hi]; }
    function spanV(x, y) { let lo = 0, hi = S.D; S.items.forEach(t => { if (t.k !== 'iwall' || t.w < t.h || x < t.x || x > t.x + t.w) return; const c = t.y + t.h / 2; if (c <= y - 10) lo = Math.max(lo, c); else if (c >= y + 10) hi = Math.min(hi, c); }); return [lo, hi]; }
    function wallHover(e) { if (!/^wall/.test(S.mode) || S.draft || e.pointerType !== 'mouse') { if (S.wallHov) S.wallHov = null; return; } const p = pt(e); const x = Math.min(S.W, Math.max(0, sn(p.x))), y = Math.min(S.D, Math.max(0, sn(p.y))); S.wallHov = { x, y, h: spanH(x, y), v: spanV(x, y) }; }
    function setMode(m) { ui.blank = false; if (S.placing) cancelPlace(); S.mode = m; S.sel = -1; S.wallHov = null; S.wguide = null; }
    function zoomBy(k, cx, cy) {
      const v = VB.value, full = { w: S.W + 2 * P, h: S.D + 2 * P }; let w = v.w * k, h = v.h * k;
      if (w > full.w * 1.6) { w = full.w * 1.6; h = full.h * 1.6; } if (w < 1500) { h = h * 1500 / w; w = 1500; }
      if (cx == null) { cx = v.x + v.w / 2; cy = v.y + v.h / 2; } const rx = (cx - v.x) / v.w, ry = (cy - v.y) / v.h; S.vb = { x: cx - rx * w, y: cy - ry * h, w, h };
    }
    const fitView = () => S.vb = null;
    function findFree(w, h) {
      const g = 100; for (const m of [450, 250, 100]) for (let y = 150; y + h <= S.D - 150; y += g) for (let x = 150; x + w <= S.W - 150; x += g) {
        const r = { x: x - m, y: y - m, w: w + 2 * m, h: h + 2 * m }; if (!S.items.some(t => ov(r, t))) return [x, y];
      } return null;
    }
    /* 자석 배치: 의자는 책상·테이블 앞자리로, 가구는 벽·다른 가구 옆에 딱 붙게 */
    const mmpp = () => { const r = svg.value.getBoundingClientRect(), v = VB.value; return Math.max(v.w / (r.width || 1), v.h / (r.height || 1)); };
    function magnet(t, i, skip) {
      S.guides = []; S.target = null; if (!ui.mag) return;
      const R = Math.max(150, 24 * mmpp()); const sk = new Set(skip || []);
      const others = S.items.filter((o, j) => j !== i && !sk.has(j) && o.k !== 'door');
      if (/chair/.test(t.k)) {
        let best = null;
        for (const o of others) {
          if (!isTbl(o)) continue;
          for (const p of chairSlots(o, t.w, t.h)) {
            const d = Math.hypot(p.x - t.x, p.y - t.y); if (d > Math.max(R * 3, 700) || (best && d >= best.d)) continue;
            if (p.x < 0 || p.y < 0 || p.x + p.w > S.W || p.y + p.h > S.D) continue;
            if (others.some(q => !isW(q) && q.k !== 'door' && ov(p, q))) continue;
            best = { ...p, d, o };
          }
        }
        if (best) { t.x = Math.round(best.x); t.y = Math.round(best.y); S.target = { x: best.o.x, y: best.o.y, w: best.o.w, h: best.o.h }; return; }
      }
      S.push = null;
      if (isP(t) && !(t.parts && t.parts.length > 1)) {
        const half = t.k === 'hwall';
        /* 파티션: 책상 가로/세로 길이와 비슷하면 그 면에 맞게 자동 회전해서 붙이기 */
        const len = Math.max(t.w, t.h), T = Math.min(t.w, t.h), cx = t.x + t.w / 2, cy = t.y + t.h / 2; let best = null;
        for (const d of others) {
          if (!/desk|table|side|drawer/.test(d.k) && d.k !== 'cabinet') continue;
          const tol = e => Math.abs(len - e) <= Math.max(150, e * 0.2);
          const c = [];
          const isD = o => /desk|table|side|drawer/.test(o.k) || o.k === 'cabinet';
          const touch = side => others.some(o => o !== d && isD(o) && (side === 't' ? Math.abs(o.y + o.h - d.y) < 30 && o.x < d.x + d.w - 50 && d.x < o.x + o.w - 50
            : side === 'b' ? Math.abs(o.y - (d.y + d.h)) < 30 && o.x < d.x + d.w - 50 && d.x < o.x + o.w - 50
            : side === 'l' ? Math.abs(o.x + o.w - d.x) < 30 && o.y < d.y + d.h - 50 && d.y < o.y + o.h - 50
            : Math.abs(o.x - (d.x + d.w)) < 30 && o.y < d.y + d.h - 50 && d.y < o.y + o.h - 50));
          const tb = touch('t'), bb = touch('b'), lb = touch('l'), rb = touch('r');
          if (half) {
            /* 반커버: 책상 위에 올림. 맞닿은 면이면 경계선 가운데, 아니면 책상 안쪽 가장자리 */
            if (tol(d.w)) c.push(tb ? { x: d.x, y: d.y - T / 2, w: len, h: T } : { x: d.x, y: d.y, w: len, h: T }, bb ? { x: d.x, y: d.y + d.h - T / 2, w: len, h: T } : { x: d.x, y: d.y + d.h - T, w: len, h: T });
            if (tol(d.h)) c.push(lb ? { x: d.x - T / 2, y: d.y, w: T, h: len } : { x: d.x, y: d.y, w: T, h: len }, rb ? { x: d.x + d.w - T / 2, y: d.y, w: T, h: len } : { x: d.x + d.w - T, y: d.y, w: T, h: len });
            c.forEach(p => p.seam = 1);
          } else {
            /* 풀커버: 바닥부터 서는 판. 맞닿은 책상 사이면 두께만큼 건너편 책상을 밀어냄 */
            if (tol(d.w)) c.push({ x: d.x, y: d.y - T, w: len, h: T, seam: tb ? 1 : 0, push: tb ? { dir: 't', T } : null }, { x: d.x, y: d.y + d.h, w: len, h: T, seam: bb ? 1 : 0, push: bb ? { dir: 'b', T } : null });
            if (tol(d.h)) c.push({ x: d.x - T, y: d.y, w: T, h: len, seam: lb ? 1 : 0, push: lb ? { dir: 'l', T } : null }, { x: d.x + d.w, y: d.y, w: T, h: len, seam: rb ? 1 : 0, push: rb ? { dir: 'r', T } : null });
          }
          for (const p of c) {
            if (p.w > p.h) p.x = d.x + (d.w - len) / 2; else p.y = d.y + (d.h - len) / 2;
            const dd = Math.hypot(p.x + p.w / 2 - cx, p.y + p.h / 2 - cy); if (dd > Math.max(R * 3, 900) || (best && dd >= best.dd)) continue;
            if (others.some(o => o !== d && !isW(o) && o.k !== 'door' && !(p.seam && isD(o)) && ov(p, o))) continue;
            if (others.some(o => o.k === t.k && Math.abs(o.x - p.x) < 5 && Math.abs(o.y - p.y) < 5 && Math.abs(o.w - p.w) < 5)) continue;
            delete p.seam; best = { ...p, dd, d };
          }
        }
        if (best) {
          const turned = (best.w > best.h) !== (t.w > t.h);
          t.x = Math.round(best.x); t.y = Math.round(best.y); t.w = best.w; t.h = best.h; S.push = best.push ? { ...best.push, d: { x: best.d.x, y: best.d.y, w: best.d.w, h: best.d.h } } : null;
          if (t.parts && t.parts.length === 1) { t.parts[0].w = t.w; t.parts[0].h = t.h; }
          S.target = { x: best.d.x, y: best.d.y, w: best.d.w, h: best.d.h }; S.autoRot = turned || S.autoRot; return;
        }
      }
      let bx = null, by = null, dx = R, dy = R, gx = null, gy = null;
      const tryX = (v, e) => { const d = Math.abs(v - t.x); if (d < dx) { dx = d; bx = v; gx = e; } };
      const tryY = (v, e) => { const d = Math.abs(v - t.y); if (d < dy) { dy = d; by = v; gy = e; } };
      tryX(0, 0); tryX(S.W - t.w, S.W); tryY(0, 0); tryY(S.D - t.h, S.D);
      for (const o of others) {
        if (/chair/.test(o.k) && !/chair/.test(t.k)) continue;
        const nearY = t.y < o.y + o.h + R && o.y < t.y + t.h + R, nearX = t.x < o.x + o.w + R && o.x < t.x + t.w + R;
        if (nearY) { tryX(o.x + o.w, o.x + o.w); tryX(o.x - t.w, o.x); }
        if (nearX) { tryY(o.y + o.h, o.y + o.h); tryY(o.y - t.h, o.y); }
        if (Math.abs(o.y - t.y) < 4000) { tryX(o.x, o.x); tryX(o.x + o.w - t.w, o.x + o.w); }
        if (Math.abs(o.x - t.x) < 4000) { tryY(o.y, o.y); tryY(o.y + o.h - t.h, o.y + o.h); }
      }
      if (bx != null) { t.x = bx; S.guides.push({ v: 'x', at: gx }); }
      if (by != null) { t.y = by; S.guides.push({ v: 'y', at: gy }); }
    }
    function kidsOf(i) {
      const d = S.items[i]; if (!/desk|table|side/.test(d.k) && d.k !== 'round') return [];
      const r = { x: d.x - 250, y: d.y - 250, w: d.w + 500, h: d.h + 500 };
      const tb = S.items.filter(o => /desk|table|side/.test(o.k) || o.k === 'round');
      const gap = (a, b) => Math.hypot(Math.max(0, a.x - (b.x + b.w), b.x - (a.x + a.w)), Math.max(0, a.y - (b.y + b.h), b.y - (a.y + a.h)));
      return S.items.map((c, j) => { if (!/chair/.test(c.k) || !ov(r, c)) return -1; const g0 = gap(c, d); return tb.every(o => o === d || gap(c, o) >= g0) ? j : -1; }).filter(j => j >= 0);
    }
    /* 이동경로 확보: 의자 뒤로 사람이 지나갈 공간(f.aisle m)이 모자란 곳 */
    const aisleList = computed(() => {
      const A = Math.round((+f.aisle || 0) * 1000), out = []; if (A <= 0) return out;
      S.items.forEach((d, i) => { if (!isTbl(d) || d.k === 'round') return; const kids = kidsOf(i);
        kids.forEach(j => { const c = S.items[j], cx = c.x + c.w / 2, cy = c.y + c.h / 2;
          const dir = cy >= d.y + d.h ? 'b' : cy <= d.y ? 't' : cx >= d.x + d.w ? 'r' : cx <= d.x ? 'l' : ''; if (!dir) return;
          const hz = dir === 't' || dir === 'b', back = dir === 'b' ? c.y + c.h : dir === 't' ? c.y : dir === 'r' ? c.x + c.w : c.x;
          const lo = (hz ? c.x : c.y) + 20, hi = (hz ? c.x + c.w : c.y + c.h) - 20;
          let free = dir === 'b' ? S.D - back : dir === 't' ? back : dir === 'r' ? S.W - back : back, by = -1;
          S.items.forEach((o, k) => { if (k === i || o.k === 'door' || kids.includes(k)) return;
            const olo = hz ? o.x : o.y, ohi = hz ? o.x + o.w : o.y + o.h; if (ohi <= lo || olo >= hi) return; let dist;
            if (dir === 'b') { if (o.y + o.h <= back + 1) return; dist = o.y - back; } else if (dir === 't') { if (o.y >= back - 1) return; dist = back - (o.y + o.h); }
            else if (dir === 'r') { if (o.x + o.w <= back + 1) return; dist = o.x - back; } else { if (o.x >= back - 1) return; dist = back - (o.x + o.w); }
            dist = Math.max(0, dist); if (dist < free) { free = dist; by = k; } });
          free = Math.max(0, free);
          if (free < A - 5) { const L = Math.max(free, 120);
            out.push({ d: i, c: j, by, free, A, r: dir === 'b' ? { x: c.x, y: back, w: c.w, h: L } : dir === 't' ? { x: c.x, y: back - L, w: c.w, h: L } : dir === 'r' ? { x: back, y: c.y, w: L, h: c.h } : { x: back - L, y: c.y, w: L, h: c.h } }); } }); });
      return out;
    });
    function aisleAfter(idx) {
      const A = Math.round((+f.aisle || 0) * 1000); if (A <= 0) return; const set = new Set(idx);
      const bad = aisleList.value.filter(v => set.has(v.d) || set.has(v.c) || set.has(v.by)); if (!bad.length) return;
      ui.aisle = { free: Math.min(...bad.map(v => v.free)), need: A, n: bad.length };
    }
    function setAisle(d) { let v = Math.round(((+f.aisle || 0) + d) * 10) / 10; v = Math.min(3, Math.max(0, v)); f.aisle = v;
      if (!S.dirty) update(true); nextTick(() => toast(v <= 0 ? '이동경로 확보 검사를 껐어요' : aisleList.value.length ? `의자 뒤 통로 ${v}m 기준: 부족한 곳 ${aisleList.value.length}군데 (빨간 표시)` : `의자 뒤 통로 ${v}m 기준: 모두 충분해요`)); }
    function undoAisle() { ui.aisle = null; undo(); }
    /* 지금 배치에 맞는 추천 사이즈 */
    const mostOf = a => { const c = {}; a.forEach(v => c[v] = (c[v] || 0) + 1); return +Object.entries(c).sort((x, y) => y[1] - x[1])[0][0]; };
    const recs = computed(() => {
      const cat = CAT[ui.cat][0], out = [];
      const desks = S.items.filter(t => t.k === 'desk' || t.k === 'ceodesk');
      const dW = desks.length ? mostOf(desks.map(t => Math.max(t.w, t.h))) : +f.deskW;
      const dD = desks.length ? mostOf(desks.map(t => Math.min(t.w, t.h))) : +f.deskD;
      const ppl = Math.max(1, desks.length || +f.people || 1);
      const tables = S.items.filter(t => t.k === 'mtable' || t.k === 'round');
      const area = (S.W * S.D) / 1e6, per = area / ppl;
      const MTS = { 4: [1400, 800], 6: [1800, 900], 8: [2400, 1200], 10: [3000, 1200] };
      const meet = +f.meet || (ppl >= 8 ? 8 : ppl >= 5 ? 6 : 4);
      if (cat === '추천 세트') {
        if (ppl >= 4) out.push([SETS[2], `${ppl}명 기준 ${Math.ceil(ppl / 4)}세트면 돼요`]);
        else if (ppl >= 2) out.push([SETS[1], `${ppl}명이면 마주보기가 공간을 아끼요`]);
        else out.push([SETS[0], '1인 사무실에 맞아요']);
        out.push([meet >= 6 ? SETS[4] : SETS[3], `${meet}인 회의에 맞아요`]);
        if (area >= 60) out.push([SETS[6], '넓은 공간이라 응접 공간도 넣을 수 있어요']); else out.push([SETS[5], '작은 상담 공간으로 좋아요']);
      } else if (cat === '책상') {
        const w = per >= 9 ? 1600 : per >= 6.5 ? 1400 : 1200, d = w >= 1400 ? 800 : 600;
        out.push([['desk', w, d], `1인당 공간 약 ${per.toFixed(1)}㎡에 맞는 크기`]);
        if (desks.length) out.push([['drawer', 400, 550, '이동서랍'], `책상 ${desks.length}개 → 책상 아래 하나씩`]);
        if (ppl >= 5) out.push([['ceodesk', 1800, 900, '중역 책상'], '대표·팀장 자리용']);
      } else if (cat === '의자') {
        if (desks.length) out.push([['chair', 620, 620, '업무 의자'], `책상 ${desks.length}개 → ${desks.length}개 필요`]);
        if (tables.length) out.push([['gchair', 520, 520, '회의·손님 의자'], `테이블 ${tables.length}개에 맞춰 놓아요`]);
        if (!out.length) out.push([['chair', 620, 620, '업무 의자'], '보통 사무실 의자 크기']);
      } else if (cat === '테이블') {
        const [tw, td] = MTS[meet] || MTS[6]; out.push([['mtable', tw, td], `${meet}인 회의에 맞는 크기`]);
        out.push([['round', 900, 900, '원형 테이블 Ø900'], '2~4명 상담용']);
      } else if (cat === '수납') {
        const n = Math.max(1, Math.ceil(ppl / 3));
        out.push([['cabinet', 800, 400, '수납장'], `${ppl}명 기준 ${n}개 정도`]);
        if (ppl >= 6) out.push([['locker', 900, 500, '사물함·옷장'], '개인 소지품 보관용']);
      } else if (cat === '소파') {
        out.push(area >= 60 ? [['sofa', 1800, 800, '3인 소파'], '넓은 공간 응접용'] : [['sofa', 1300, 800, '2인 소파'], '작은 공간에 맞아요']);
        out.push([['side', 1200, 600, '소파 테이블'], '소파 앞에 두는 크기']);
      } else if (cat === '파티션') {
        out.push([['hwall', dW, PT_HALF, '반커버 ' + dW], `책상 위 앞가림 · 가로 ${dW}에 맞춤`]);
        out.push([['wall', dW, PT_FULL, '풀커버 ' + dW], `바닥부터 막는 판 · 책상 사이에 넣으면 자동으로 벌려요`]);
        out.push([['wall', dD, PT_FULL, '풀커버 ' + dD], `책상 옆면 막기 · 깊이 ${dD}에 맞춤`]);
      }
      return out.slice(0, 3);
    });
    function startRec(i) { const r = recs.value[i]; if (r) startItem(r[0], 'r' + ui.cat + '-' + i); }
    function startPlace(ci, pi) { startItem(CAT[ci][1][pi], ci + '-' + pi); }
    function startItem(p, key) {
      if (S.placing && S.placing.key === key) return cancelPlace(); if (ui.guide) closeGuide();
      if (window.innerWidth < 1000) nextTick(() => { const c = document.querySelector('.canvas'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      if (/^wall/.test(S.mode)) S.mode = 'select';
      S.placing = { key, k: p[0], w: p[1], h: p[2], n: nameOf(p[0], p[1], p[2], p[3]) }; S.sel = -1;
      const v = VB.value, cx = Math.min(Math.max(v.x + v.w / 2, 0), S.W), cy = Math.min(Math.max(v.y + v.h / 2, 0), S.D);
      S.ghost = { k: p[0], w: p[1], h: p[2], x: sn(cx - p[1] / 2), y: sn(cy - p[2] / 2), parts: partsOf(p) };
      toast(ui.coarse ? '도면에서 놓을 곳을 눌러주세요' : '마우스를 따라와요. 원하는 곳을 클릭하세요');
    }
    /* 풀커버 파티션을 맞닿은 책상 사이에 넣으면 건너편 책상 줄(의자 포함)을 두께만큼 밀기 */
    function applyPush(pp) {
      if (!pp) return 0; const d = pp.d, T = pp.T, hz = pp.dir === 't' || pp.dir === 'b';
      const isD = o => /desk|table|side|drawer/.test(o.k) || o.k === 'cabinet';
      const far = S.items.findIndex(o => isD(o) && (pp.dir === 'b' ? Math.abs(o.y - (d.y + d.h)) < 30 && o.x < d.x + d.w - 50 && d.x < o.x + o.w - 50
        : pp.dir === 't' ? Math.abs(o.y + o.h - d.y) < 30 && o.x < d.x + d.w - 50 && d.x < o.x + o.w - 50
        : pp.dir === 'r' ? Math.abs(o.x - (d.x + d.w)) < 30 && o.y < d.y + d.h - 50 && d.y < o.y + o.h - 50
        : Math.abs(o.x + o.w - d.x) < 30 && o.y < d.y + d.h - 50 && d.y < o.y + o.h - 50));
      if (far < 0) return 0;
      const row = new Set([far]); let grow = true;
      while (grow) { grow = false; S.items.forEach((o, j) => { if (row.has(j) || !isD(o)) return; for (const k of row) { const q = S.items[k];
        const adj = hz ? (Math.abs(o.y - q.y) < 30 && (Math.abs(o.x - (q.x + q.w)) < 30 || Math.abs(o.x + o.w - q.x) < 30)) : (Math.abs(o.x - q.x) < 30 && (Math.abs(o.y - (q.y + q.h)) < 30 || Math.abs(o.y + o.h - q.y) < 30));
        if (adj) { row.add(j); grow = true; break; } } }); }
      const move = new Set(row); [...row].forEach(j => kidsOf(j).forEach(k => move.add(k)));
      S.items.forEach((o, j) => { if (o.k === 'hwall' && [...row].some(k => ov(o, S.items[k]))) move.add(j); });
      const dx = pp.dir === 'r' ? T : pp.dir === 'l' ? -T : 0, dy = pp.dir === 'b' ? T : pp.dir === 't' ? -T : 0;
      move.forEach(j => { S.items[j].x += dx; S.items[j].y += dy; }); return row.size;
    }
    function cancelPlace() { S.placing = null; S.ghost = null; S.guides = []; S.target = null; }
    function placeGhost(keep) {
      const g = S.ghost, p = S.placing; if (!g || !p) return; snapH();
      const pushed = S.push && g.parts.length === 1 && g.k === 'wall' ? applyPush(S.push) : 0; S.push = null;
      const n0 = S.items.length, gid = g.parts.length > 1 ? 'p' + Date.now().toString(36) : null; g.parts.forEach(a => S.items.push({ k: a.k, w: a.w, h: a.h, n: a.n, x: g.x + a.x, y: g.y + a.y, u: 1, ...(gid ? { g: gid, gn: p.n } : {}) })); aisleAfter(S.items.map((o, j) => j).filter(j => j >= n0)); if (pushed) setTimeout(() => toast(`파티션 두께(${PT_FULL}mm)만큼 책상 ${pushed}개를 밀었어요`), 50); S.sel = g.parts.length === 1 ? S.items.length - 1 : n0; S.dirty = true; S.guides = []; S.target = null;
      if (keep) { S.ghost = { ...g, x: g.x + (g.w >= g.h ? g.w : 0), y: g.y + (g.w >= g.h ? 0 : g.h) }; magnet(S.ghost, -1); toast('놓았어요. Shift를 누른 채 계속 놓을 수 있어요'); }
      else { cancelPlace(); toast('놓았어요. 끌어서 위치를 바꿀 수 있어요'); }
    }
    function moveGhost(p, e) { const g = S.ghost; if (!g) return; g.x = sn(p.x - g.w / 2); g.y = sn(p.y - g.h / 2); if (!e || !e.altKey) magnet(g, -1); else { S.guides = []; S.target = null; } }
    function rotateGhost() { const g = S.ghost; const cx = g.x + g.w / 2, cy = g.y + g.h / 2; g.parts = g.parts.map(a => ({ ...a, x: g.h - (a.y + a.h), y: a.x, w: a.h, h: a.w }));[g.w, g.h] = [g.h, g.w]; g.x = sn(cx - g.w / 2); g.y = sn(cy - g.h / 2); magnet(g, -1); }
    function toggleMag() { ui.mag = !ui.mag; S.guides = []; S.target = null; toast(ui.mag ? '자석 켰어요. 가까이 가져가면 자동으로 붙어요' : '자석 껐어요. 원하는 곳에 자유롭게 놓을 수 있어요'); }
    /* 도면 전체를 시계 방향 90° 돌리기 (벽·문·가구 모두 함께) */
    function rotatePlan() { if (S.placing) cancelPlace(); snapH(); const W0 = S.W, D0 = S.D, doors = [];
      S.items.forEach(t => { if (t.k === 'door') { const w = t.dw || t.w; const px = t.hz ? t.x + w / 2 : t.L, py = t.hz ? t.L : t.y + w / 2; doors.push([t, D0 - py, px]); return; } const nx = D0 - (t.y + t.h), ny = t.x; [t.w, t.h] = [t.h, t.w]; t.x = nx; t.y = ny; });
      S.W = D0; S.D = W0; doors.forEach(([t, x, y]) => setDoorAt(t, x, y)); S.sel = -1; S.vb = null; S.dirty = true; ui.tapPick = null; nextTick(() => { try { fitView(); } catch (e) { } }); toast('도면을 90° 돌렸어요 · 한 번 더 누르면 또 돌아가요 · 원래대로는 ↶'); }
    function rotateSel() { const t = sel.value; if (!t) return; snapH();
      if (t.g && selGroup.value) { const b = selGroup.value, cx = b.x + b.w / 2, cy = b.y + b.h / 2, nx0 = sn(cx - b.h / 2), ny0 = sn(cy - b.w / 2); S.items.forEach(o => { if (o.g !== t.g) return; const rx = o.x - b.x, ry = o.y - b.y; const nx = b.h - (ry + o.h), ny = rx;[o.w, o.h] = [o.h, o.w]; o.x = nx0 + nx; o.y = ny0 + ny; }); S.dirty = true; aisleAfter(S.items.map((o, j) => j).filter(j => S.items[j].g === t.g)); return; } if (t.k === 'door') { t.m = t.m ? 0 : 1; S.dirty = true; return; } const cx = t.x + t.w / 2, cy = t.y + t.h / 2;[t.w, t.h] = [t.h, t.w]; t.x = sn(cx - t.w / 2); t.y = sn(cy - t.h / 2); S.dirty = true; aisleAfter([S.sel]); }
    function dupSel() {
      const t = sel.value; if (!t) return; if (t.g && selGroup.value) { const b = selGroup.value, m = S.items.filter(o => o.g === t.g), free = (x, y) => x >= 0 && y >= 0 && x + b.w <= S.W && y + b.h <= S.D && !S.items.some(o => !isW(o) && o.k !== 'door' && ov({ x, y, w: b.w, h: b.h }, o));
        let off = [[b.w + 100, 0], [0, b.h + 100], [-b.w - 100, 0], [0, -b.h - 100]].find(([dx, dy]) => free(b.x + dx, b.y + dy)); if (!off) { const fr = findFree(b.w, b.h); off = fr ? [fr[0] - b.x, fr[1] - b.y] : [400, 400]; }
        snapH(); const ng = t.g + 'c' + Date.now().toString(36).slice(-4); m.forEach(o => S.items.push({ ...o, x: o.x + off[0], y: o.y + off[1], g: ng, u: 1 })); S.sel = S.items.length - m.length; S.dirty = true; toast('세트를 복제했어요'); return; }
      snapH(); if (t.k === 'door') { const c = { ...t, u: 1 }; setDoorAt(c, t.hz ? t.x + t.dw * 1.5 + 100 : t.L, t.hz ? t.L : t.y + t.dw * 1.5 + 100); S.items.push(c); S.sel = S.items.length - 1; S.dirty = true; return; } const c = { ...t };
      const cand = isW(t) ? [[t.x + (t.w >= t.h ? 0 : 400), t.y + (t.w >= t.h ? 400 : 0)]] : [[t.x + t.w, t.y], [t.x, t.y + t.h], [t.x - t.w, t.y], [t.x, t.y - t.h]];
      let ok = cand.find(([x, y]) => x >= 0 && y >= 0 && x + t.w <= S.W && y + t.h <= S.D && !S.items.some(o => !isW(o) && !/chair/.test(o.k) && ov({ x, y, w: t.w, h: t.h }, o)));
      if (!ok) { const fr = isW(t) ? null : findFree(t.w, t.h); ok = fr || cand[0]; }
      c.x = ok[0]; c.y = ok[1]; S.items.push(c); S.sel = S.items.length - 1; S.dirty = true;
    }
    function delSel() { if (S.sel < 0) return; snapH(); const g = S.items[S.sel].g; if (g) { S.items = S.items.filter(o => o.g !== g); toast('세트를 통째로 삭제했어요 · 되돌리기 가능'); } else S.items.splice(S.sel, 1); S.sel = -1; S.dirty = true; }
    function removeOne(n) { for (let j = S.items.length - 1; j >= 0; j--) { const t = S.items[j]; if (t.u && (t.k === 'iwall' ? '벽' : t.n) === n) { snapH(); S.items.splice(j, 1); S.sel = -1; S.dirty = true; return; } } }
    const selLen = computed({ get: () => sel.value ? (isW(sel.value) ? Math.max(sel.value.w, sel.value.h) : sel.value.w) : 0, set: v => setSize(v, null) });
    const selDep = computed({ get: () => sel.value ? sel.value.h : 0, set: v => setSize(null, v) });
    function setSize(wv, hv) {
      const t = sel.value; if (!t) return; snapH();
      if (wv != null) { const v = Math.max(50, Math.round((+wv || 0) / 10) * 10); if (isW(t)) { if (t.w >= t.h) t.w = v; else t.h = v; } else t.w = v; }
      if (hv != null && !isW(t)) t.h = Math.max(50, Math.round((+hv || 0) / 10) * 10);
      S.dirty = true;
    }

    /* --- 포인터 --- */
    let drag = null, pan = null, wall = null, pinch = null, lpT = null; const ptrs = new Map();
    const pt = e => { const s = svg.value, p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(s.getScreenCTM().inverse()); };
    function down(e) {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); svg.value.setPointerCapture(e.pointerId);
      if (ptrs.size === 2) { clearTimeout(lpT); drag = pan = wall = null; S.draft = null; const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; return; }
      const p = pt(e);
      if (S.placing) { if (e.pointerType !== 'mouse' || !S.ghost) moveGhost(p, e); placeGhost(e.shiftKey); return; }
      if (S.mode === 'door') { const d = { k: 'door', n: '문', u: 1 }; const dist = setDoorAt(d, p.x, p.y); if (dist === false || dist > 1500) { toast('벽 가까이를 눌러주세요'); return; } snapH(); S.items.push(d); S.sel = S.items.length - 1; S.dirty = true; S.mode = 'select'; toast('문을 달았어요. 끌면 벽을 따라 움직여요'); return; }
      if (S.mode === 'col') { const w0 = 600, x = Math.min(Math.max(0, sn(p.x - w0 / 2)), S.W - w0), y = Math.min(Math.max(0, sn(p.y - w0 / 2)), S.D - w0); snapH(); S.items.push({ k: 'col', n: '기둥', x, y, w: w0, h: w0, u: 1 }); S.sel = S.items.length - 1; S.dirty = true; S.mode = 'select'; toast('기둥을 넣었어요. 위 칸에서 가로·세로를 mm로 고치세요'); return; }
      if (/^wall/.test(S.mode)) { wall = { x0: Math.min(S.W, Math.max(0, sn(p.x))), y0: Math.min(S.D, Math.max(0, sn(p.y))) }; S.draft = null; return; }
      const sl = e.target.closest('[data-slot]'); if (sl) { clickSlot(+sl.dataset.slot); return; }
      const g = e.target.closest('g[data-i]');
      if (!g) { const had = S.sel >= 0 || !!ui.tapPick; S.sel = -1; ui.tapPick = null; tapS = had ? null : { cx: e.clientX, cy: e.clientY, p, t: Date.now() }; pan = { cx: e.clientX, cy: e.clientY, vb: { ...VB.value } }; return; }
      const i = +g.dataset.i, t = S.items[i]; S.sel = i; const kids = t.g ? groupOf(i) : ui.mag ? kidsOf(i) : [];
      drag = { i, dx: p.x - t.x, dy: p.y - t.y, moved: false, sx: e.clientX, sy: e.clientY, kids, kp: kids.map(j => [S.items[j].x - t.x, S.items[j].y - t.y]) };
      clearTimeout(lpT); const cx0 = e.clientX, cy0 = e.clientY; lpT = setTimeout(() => { if (drag && !drag.moved && ptrs.size === 1) { drag = null; openMenu(i, cx0, cy0); try { navigator.vibrate && navigator.vibrate(25); } catch (er) { } } }, 480);
    }
    function move(e) {
      if (/^wall/.test(S.mode) && !wall) wallHover(e);
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 0 && Math.abs(d / pinch.d - 1) > 0.03) { const m = pt({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }); zoomBy(pinch.d / d, m.x, m.y); pinch.d = d; } return; }
      if (S.placing && ptrs.size <= 1) { moveGhost(pt(e), e); return; }
      if (wall) {
        const p = pt(e); const x1 = Math.min(S.W, Math.max(0, sn(p.x))), y1 = Math.min(S.D, Math.max(0, sn(p.y))), T = 120, SN = Math.max(400, 26 * mmpp());
        const hz = S.mode === 'wallH'; wall.hz = hz; wall.moved = wall.moved || Math.hypot(x1 - wall.x0, y1 - wall.y0) >= 100;
        const [lo, hi] = hz ? spanH(wall.x0, wall.y0) : spanV(wall.x0, wall.y0);
        const sp = v => Math.abs(v - lo) < SN ? lo : Math.abs(v - hi) < SN ? hi : v;
        let a = sp(Math.min(hz ? wall.x0 : wall.y0, hz ? x1 : y1)), b = sp(Math.max(hz ? wall.x0 : wall.y0, hz ? x1 : y1));
        S.draft = hz ? { x: a, y: wall.y0 - T / 2, w: b - a, h: T } : { x: wall.x0 - T / 2, y: a, w: T, h: b - a };
        S.wguide = { hz, at: hz ? wall.y0 : wall.x0, a: lo, b: hi };
        return;
      }
      if (pan) { const r = svg.value.getBoundingClientRect(), v = pan.vb, k = Math.max(v.w / r.width, v.h / r.height); S.vb = { ...v, x: v.x - (e.clientX - pan.cx) * k, y: v.y - (e.clientY - pan.cy) * k }; return; }
      if (!drag) return;
      if (!drag.moved) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < (e.pointerType === 'mouse' ? 4 : 10)) return; drag.moved = true; clearTimeout(lpT); snapH(); S.dragI = drag.i; }
      const p = pt(e), t = S.items[drag.i]; if (t.k === 'door') { setDoorAt(t, p.x, p.y); S.dirty = true; return; } t.x = sn(p.x - drag.dx); t.y = sn(p.y - drag.dy); if (!e.altKey) magnet(t, drag.i, drag.kids); else { S.guides = []; S.target = null; }
      drag.kids.forEach((j, n) => { S.items[j].x = t.x + drag.kp[n][0]; S.items[j].y = t.y + drag.kp[n][1]; }); S.dirty = true;
    }
    /* 도구모음을 잡고 끌면 선택한 가구(의자 포함)가 같이 움직임 */
    function barDown(e) {
      if (e.target.closest('button,input,select') || S.sel < 0) return; e.preventDefault();
      const i = S.sel, t = S.items[i]; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); svg.value.setPointerCapture(e.pointerId);
      const p = pt(e), kids = ui.mag ? kidsOf(i) : [];
      drag = { i, dx: p.x - t.x, dy: p.y - t.y, moved: false, sx: e.clientX, sy: e.clientY, kids, kp: kids.map(j => [S.items[j].x - t.x, S.items[j].y - t.y]), bar: true };
    }
    function up(e) {
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; clearTimeout(lpT);
      if (wall) { let d = S.draft; const T = 120;
        if (!d || Math.max(d.w, d.h) < 600) { /* 짧게 끌거나 탭하면 가이드선 폭 전체로 벽 생성 */
          const hz = S.mode === 'wallH', [lo, hi] = hz ? spanH(wall.x0, wall.y0) : spanV(wall.x0, wall.y0);
          d = hz ? { x: lo, y: wall.y0 - T / 2, w: hi - lo, h: T } : { x: wall.x0 - T / 2, y: lo, w: T, h: hi - lo }; }
        S.draft = null; S.wguide = null; wall = null;
        if (d) { const hz2 = d.w >= d.h, at = hz2 ? d.y + d.h / 2 : d.x + d.w / 2, edge = hz2 ? S.D : S.W, M = 350;
          if (at < M || at > edge - M) { toast('외벽에는 이미 벽이 있어요. 안쪽에 그려주세요'); d = null; }
          else if (S.items.some(t => t.k === 'iwall' && (t.w >= t.h) === hz2 && Math.abs((hz2 ? t.y + t.h / 2 : t.x + t.w / 2) - at) < 200 && (hz2 ? t.x < d.x + d.w - 100 && d.x < t.x + t.w - 100 : t.y < d.y + d.h - 100 && d.y < t.y + t.h - 100))) { toast('이미 같은 자리에 벽이 있어요'); d = null; } }
        if (d && Math.max(d.w, d.h) >= 300) { snapH(); S.items.push({ k: 'iwall', n: '벽', x: d.x, y: d.y, w: d.w, h: d.h, u: 1 }); S.dirty = true; toast('벽을 추가했어요 (' + (Math.max(d.w, d.h) / 1000).toFixed(2) + 'm)'); } }
      if (drag && drag.moved && S.push && S.items[drag.i] && S.items[drag.i].k === 'wall') { const n2 = applyPush(S.push); if (n2) toast(`파티션 두께만큼 책상 ${n2}개를 밀었어요`); } S.push = null;
      if (drag && drag.moved) aisleAfter([drag.i, ...(drag.kids || [])]);
      /* 빈 곳을 톡 누르면(끌지 않고) 그 자리에 놓을 가구 고르기 */
      if (tapS && pan && ptrs.size === 0 && Math.hypot(e.clientX - tapS.cx, e.clientY - tapS.cy) < 10 && Date.now() - tapS.t < 600 && S.mode === 'select' && (ui.step === 2 || ui.step === 3) && tapS.p.x > 0 && tapS.p.y > 0 && tapS.p.x < S.W && tapS.p.y < S.D) ui.tapPick = { x: e.clientX, y: e.clientY, p: tapS.p };
      tapS = null;
      drag = null; pan = null; S.dragI = -1; if (!S.placing) { S.guides = []; S.target = null; }
    }
    let tapS = null;
    const TAPQ = { 2: [['자주 쓰는 세트', [[0, 0], [0, 2], [0, 3], [0, 5], [0, 6]]], ['책상', [[1, 2], [1, 3], [1, 5], [1, 7]]], ['의자', [[2, 0], [2, 2]]], ['테이블', [[3, 2], [3, 5]]], ['수납', [[4, 1], [4, 3]]], ['소파', [[5, 0], [5, 2], [5, 3]]]], 3: [['풀커버 · 바닥부터 막기', [[6, 1], [6, 3], [6, 4], [6, 5]]], ['반커버 · 책상 위에 올리기', [[6, 10], [6, 11], [6, 12]]]] };
    const tapList = computed(() => (TAPQ[ui.step] || []).map(([h, arr]) => ({ h, items: arr.filter(([c, i]) => CAT[c] && CAT[c][1][i]).map(([c, i]) => { const q = CAT[c][1][i]; return { ci: c, pi: i, w: q[1], d: q[2], n: q[3] || ({ desk: '책상', mtable: '회의 테이블' }[q[0]] || q[0]), s: (q[1] / 1000).toFixed(1) + '×' + (q[2] / 1000).toFixed(1) + 'm' }; }) })));
    const tapFits = o => { const t = ui.tapPick; return !t || (o.w <= S.W && o.d <= S.D); };

    /* ===== 휴대폰 앱처럼: 뒤로가기(안드로이드 뒤로 버튼·아이폰 밀어서 뒤로)로 열린 창부터 닫기 ===== */
    const LAYERS = [
      [() => ui.menu, () => { ui.menu = null; }],
      [() => ui.tapPick, () => { ui.tapPick = null; }],
      [() => ui.aisle, () => { ui.aisle = null; }],
      [() => ui.prod, () => { ui.prod = null; }],
      [() => ui.lead, () => { ui.lead = false; }],
      [() => ui.map, () => { ui.map = false; }],
      [() => ui.libOpen, () => { ui.libOpen = false; }],
      [() => ui.cal, () => { ui.cal = null; }],
      [() => S.placing, () => cancelPlace()],
      [() => ui.v3d, () => { ui.v3d = null; }],
    ];
    let backDepth = 0, popping = false, skipPop = 0;
    watch(() => LAYERS.filter(l => !!l[0]()).length, n => {
      if (popping) { backDepth = n; return; }
      if (n > backDepth) { for (let k = backDepth; k < n; k++) history.pushState({ tvb: k + 1 }, ''); backDepth = n; }
      else if (n < backDepth) { const d = backDepth - n; backDepth = n; skipPop++; history.go(-d); }
    });
    window.addEventListener('popstate', () => { if (skipPop > 0) { skipPop--; return; } const top = LAYERS.find(l => !!l[0]()); if (!top) return; popping = true; top[1](); nextTick(() => { popping = false; }); });
    /* 아래에서 올라온 창은 위쪽 손잡이를 아래로 쓸어내리면 닫기 */
    (() => { let sw = null;
      document.addEventListener('touchstart', e => { if (window.innerWidth > 760) return; const sh = e.target.closest('.modal .sheet, .tappick'); if (!sh) return; const t = e.touches[0], r = sh.getBoundingClientRect(); if (t.clientY - r.top > 64 || e.target.closest('input,select,textarea,button')) return; sw = { sh, y0: t.clientY, dy: 0 }; sh.style.transition = 'none'; }, { passive: true });
      document.addEventListener('touchmove', e => { if (!sw) return; sw.dy = Math.max(0, e.touches[0].clientY - sw.y0); sw.sh.style.transform = 'translateY(' + sw.dy + 'px)'; }, { passive: true });
      document.addEventListener('touchend', () => { if (!sw) return; const { sh, dy } = sw; sw = null; sh.style.transition = 'transform .2s'; sh.style.transform = ''; if (dy > 90) history.back(); }, { passive: true });
    })();
    const tapStyle = computed(() => { const t = ui.tapPick; if (!t) return {}; const W0 = window.innerWidth, H0 = window.innerHeight, L = t.x + 28 + 340 < W0 - 8 ? t.x + 28 : Math.max(8, t.x - 28 - 340); return { left: L + 'px', top: Math.max(8, Math.min(t.y - 170, H0 - 470)) + 'px' }; });
    function tapPlace(ci, pi) { const t = ui.tapPick; ui.tapPick = null; ui.tapHov = null; if (!t) return; startItem(CAT[ci][1][pi], ci + '-' + pi); const g = S.ghost; if (!g) return; g.x = sn(Math.min(Math.max(0, t.p.x - g.w / 2), Math.max(0, S.W - g.w))); g.y = sn(Math.min(Math.max(0, t.p.y - g.h / 2), Math.max(0, S.D - g.h))); try { magnet(g, -1); } catch (er) { } placeGhost(false); setTimeout(() => toast('놓았어요 · 끌어서 옮기고, 회전으로 방향을 바꿔요 · 잘못 놓았으면 ↶'), 60); }
    function wheel(e) { const p = pt(e); zoomBy(e.deltaY > 0 ? 1.15 : 0.87, p.x, p.y); }
    function dbl(e) { if (S.mode === 'select' && !e.target.closest('g[data-i]')) { if (ui.coarse) { const p = pt(e); zoomBy(0.55, p.x, p.y); } else fitView(); } }
    function ctx(e) { e.preventDefault(); if (S.placing) { cancelPlace(); return; } const g = e.target.closest('g[data-i]'); if (g && S.mode === 'select') { clearTimeout(lpT); drag = null; openMenu(+g.dataset.i, e.clientX, e.clientY); } }
    const onDocMove = e => { ui.badge.x = e.clientX + 16; ui.badge.y = e.clientY + 18; };
    function onKey(e) {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || ui.lead || ui.prod || ui.cal) return; const k = e.key;
      if ((e.ctrlKey || e.metaKey) && /^[zZ]$/.test(k)) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if ((e.ctrlKey || e.metaKey) && /^[yY]$/.test(k)) { e.preventDefault(); redo(); return; }
      if (S.placing && /^[rR]$/.test(k)) { rotateGhost(); return; }
      if (k === 'Escape') { if (S.placing) cancelPlace(); else if (S.mode !== 'select') setMode('select'); else S.sel = -1; return; }
      if (/^[wWhH]$/.test(k)) { if (ui.step !== 1) return; setMode(S.mode === 'wallH' ? 'select' : 'wallH'); return; }
      if (/^[vV]$/.test(k)) { if (ui.step !== 1) return; setMode(S.mode === 'wallV' ? 'select' : 'wallV'); return; }
      if (/^[mM]$/.test(k)) { toggleMag(); return; }
      if (/^[dD]$/.test(k) && !e.ctrlKey && !e.metaKey) { if (ui.step !== 1) return; setMode(S.mode === 'door' ? 'select' : 'door'); return; }
      const t = sel.value; if (!t) return;
      if ((e.ctrlKey || e.metaKey) && /^[dD]$/.test(k)) { e.preventDefault(); dupSel(); return; }
      if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); delSel(); return; }
      if (/^[rR]$/.test(k)) { rotateSel(); return; }
      const st = e.shiftKey ? 200 : 50, mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[k];
      if (mv) { e.preventDefault(); if (!e.repeat) snapH(); (t.g ? S.items.filter(o => o.g === t.g) : [t]).forEach(o => { o.x += mv[0]; o.y += mv[1]; }); S.dirty = true; }
    }
    /* --- 문: 폭·위치를 mm로 정확하게 --- */
    function doorSpan(t) {
      let lo = 0, hi = t.hz ? S.W : S.D; if (!t.io) return [lo, hi];
      const c = (t.hz ? t.x : t.y) + t.dw / 2, w = S.items.find(o => o.k === 'iwall' && (o.w >= o.h) === t.hz && Math.abs((t.hz ? o.y + o.h / 2 : o.x + o.w / 2) - t.L) < 5 && (t.hz ? c >= o.x - 1 && c <= o.x + o.w + 1 : c >= o.y - 1 && c <= o.y + o.h + 1));
      return w ? (t.hz ? [w.x, w.x + w.w] : [w.y, w.y + w.h]) : [lo, hi];
    }
    const doorPosV = computed(() => { const t = sel.value; if (!t || t.k !== 'door') return 0; return Math.round((t.hz ? t.x : t.y) - doorSpan(t)[0]); });
    function doorNum(kind, v) {
      const t = sel.value; if (!t || t.k !== 'door') return; v = Math.round(+v || 0); const [lo, hi] = doorSpan(t); snapH();
      let pos = (t.hz ? t.x : t.y) - lo, w = t.dw; if (kind === 'w') w = Math.max(500, Math.min(v, hi - lo)); else pos = Math.max(0, v);
      const p = Math.min(lo + pos, hi - w); t.dw = w; t.w = w; t.h = w;
      if (t.hz) { t.x = p; t.y = t.s > 0 ? t.L : t.L - w; } else { t.y = p; t.x = t.s > 0 ? t.L : t.L - w; } S.dirty = true;
    }

    /* --- 도면 사진: 방 모서리 2곳을 찍어 실제 크기에 맞추고, 벽·문·기둥을 자동으로 찾음 --- */
    function onBg(e) { ui.blank = false;
      const file = e.target.files[0]; e.target.value = ''; if (!file) return; const r = new FileReader();
      r.onload = () => { const im = new Image(); im.onload = () => { ui.cal = { src: r.result, iw: im.naturalWidth, ih: im.naturalHeight, pts: [], W: 0, D: 0, auto: true }; }; im.src = r.result; };
      r.readAsDataURL(file);
    }
    function calClick(e) {
      const c = ui.cal; if (!c || c.pts.length >= 2) return; const b = e.currentTarget.getBoundingClientRect();
      c.pts.push([(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]);
      if (c.pts.length === 2) { const [a, z] = c.pts; if (Math.abs(z[0] - a[0]) < 0.03 || Math.abs(z[1] - a[1]) < 0.03) { c.pts = []; toast('두 점이 너무 가까워요. 다시 찍어주세요'); return; }
        if (z[0] < a[0]) [a[0], z[0]] = [z[0], a[0]]; if (z[1] < a[1]) [a[1], z[1]] = [z[1], a[1]];
        const rp = ((z[0] - a[0]) * c.iw) / ((z[1] - a[1]) * c.ih), A = (+f.area || 33) * 1e6; c.W = Math.round(Math.sqrt(A * rp) / 50) * 50; c.D = Math.round(A / c.W / 50) * 50; }
    }
    const calRatio = () => { const c = ui.cal, [a, z] = c.pts; return ((z[0] - a[0]) * c.iw) / ((z[1] - a[1]) * c.ih); };
    function calLen(which, v) { const c = ui.cal; if (!c || c.pts.length < 2) return; const mm = Math.round((+v || 0) * 1000 / 50) * 50; if (mm < 1000) return; if (which === 'W') { c.W = mm; c.D = Math.round(mm / calRatio() / 50) * 50; } else { c.D = mm; c.W = Math.round(mm * calRatio() / 50) * 50; } }
    function calPlain() { const c = ui.cal; S.bg = c.src; S.bgT = null; ui.cal = null; toast('사진을 깔았어요 (크기는 맞추지 않았어요)'); }
    async function calApply() {
      const c = ui.cal; if (!c || c.pts.length < 2 || !c.W || !c.D) return; const [a, z] = c.pts;
      f.manual = true; f.mW = c.W / 1000; f.mD = c.D / 1000; f.area = +(c.W * c.D / 1e6).toFixed(1); f.py = +(f.area / 3.3058).toFixed(1); update(true);
      const sx = S.W / ((z[0] - a[0]) * c.iw), sy = S.D / ((z[1] - a[1]) * c.ih);
      S.bg = c.src; S.bgT = { x: -a[0] * c.iw * sx, y: -a[1] * c.ih * sy, w: c.iw * sx, h: c.ih * sy, mmpp: Math.max(sx, sy) }; const doAuto = c.auto; ui.cal = null; S.vb = null;
      if (doAuto) await detectPlan(); else toast(`도면을 ${(S.W / 1000).toFixed(2)}×${(S.D / 1000).toFixed(2)}m로 맞췄어요`);
    }
    async function detectPlan() {
      const T = S.bgT; if (!S.bg || !T) return toast('먼저 도면 사진을 맞춰주세요'); ui.detect = null;
      /* 해상도가 낮으면(사진 1픽셀이 45mm보다 크면) 벽 두께·문 표시를 구분할 수 없어 잘못 찾기 쉬움 → 자동 찾기 안 함 */
      if (T.mmpp > 45) { ui.detect = { low: true, mmpp: Math.round(T.mmpp) }; return toast('도면 사진 해상도가 낮아 자동으로 찾지 않았어요. 사진을 크게 확대해 캡처하거나, 사진 위에 벽·문을 직접 그려주세요'); }
      const im = new Image(); im.src = S.bg; await im.decode();
      const G = 50, M = 600, K = 4, nx = Math.ceil((S.W + 2 * M) / G), ny = Math.ceil((S.D + 2 * M) / G);
      const cv = document.createElement('canvas'); cv.width = nx * K; cv.height = ny * K; const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
      cx.drawImage(im, (T.x + M) / G * K, (T.y + M) / G * K, T.w / G * K, T.h / G * K);
      const px = cx.getImageData(0, 0, cv.width, cv.height).data, lum = new Float32Array(nx * ny);
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { let s = 0; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const o = ((y * K + j) * cv.width + x * K + i) * 4; s += 0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2]; } lum[y * nx + x] = s / (K * K); }
      const inR = []; for (let y = Math.floor(M / G) + 6; y < ny - Math.floor(M / G) - 6; y++) for (let x = Math.floor(M / G) + 6; x < nx - Math.floor(M / G) - 6; x++) inR.push(lum[y * nx + x]); inR.sort((p, q) => p - q);
      const srt = Array.from(lum).sort((p, q) => p - q), hi = inR.length ? inR[Math.floor(inR.length * 0.5)] : srt[Math.floor(srt.length * 0.9)], lo = srt[Math.floor(srt.length * 0.01)], thr = hi - (hi - lo) * 0.5, faint = hi - Math.max(18, (hi - lo) * 0.12);
      if (hi - lo < 60) return toast('사진이 흐려서 벽을 찾지 못했어요. 가로 벽·세로 벽으로 직접 그려주세요');
      const dk = new Uint8Array(nx * ny); for (let i = 0; i < nx * ny; i++) dk[i] = lum[i] < thr ? 1 : 0;
      const runH = new Uint16Array(nx * ny), runV = new Uint16Array(nx * ny);
      for (let y = 0; y < ny; y++) { let x = 0; while (x < nx) { if (!dk[y * nx + x]) { x++; continue; } let e2 = x; while (e2 < nx && dk[y * nx + e2]) e2++; for (let k = x; k < e2; k++) runH[y * nx + k] = e2 - x; x = e2; } }
      for (let x = 0; x < nx; x++) { let y = 0; while (y < ny) { if (!dk[y * nx + x]) { y++; continue; } let e2 = y; while (e2 < ny && dk[e2 * nx + x]) e2++; for (let k = y; k < e2; k++) runV[k * nx + x] = e2 - y; y = e2; } }
      const MINR = 5, THK = 7, hm = new Uint8Array(nx * ny), vm = new Uint8Array(nx * ny), bm = new Uint8Array(nx * ny);
      for (let i = 0; i < nx * ny; i++) { if (!dk[i]) continue; const h = runH[i], v = runV[i]; if (h >= MINR && v <= THK && h >= v * 2) hm[i] = 1; else if (v >= MINR && h <= THK && v >= h * 2) vm[i] = 1; else if (h > THK && v > THK) bm[i] = 1; }
      const comps = m => { const seen = new Uint8Array(nx * ny), out = []; for (let s = 0; s < nx * ny; s++) { if (!m[s] || seen[s]) continue; const st = [s]; seen[s] = 1; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
        while (st.length) { const c = st.pop(), X = c % nx, Y = (c - X) / nx; n++; x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ax = X + dx, ay = Y + dy; if (ax < 0 || ay < 0 || ax >= nx || ay >= ny) continue; const q = ay * nx + ax; if (m[q] && !seen[q]) { seen[q] = 1; st.push(q); } } }
        out.push({ x: x0 * G - M, y: y0 * G - M, w: (x1 - x0 + 1) * G, h: (y1 - y0 + 1) * G, n }); } return out; };
      const inkAt = (x, y, w, h) => { let n = 0, t = 0; for (let Y = Math.max(0, Math.floor((y + M) / G)); Y < Math.min(ny, Math.ceil((y + h + M) / G)); Y++) for (let X = Math.max(0, Math.floor((x + M) / G)); X < Math.min(nx, Math.ceil((x + w + M) / G)); X++) { t++; if (lum[Y * nx + X] < faint) n++; } return t ? n / t : 0; };
      const E = 300, walls = [], doors = [], cols = [];
      /* 안쪽 벽: 외벽 띠(가장자리 300mm)는 빼고, 같은 줄에 끊긴 통로(600~1600mm)는 문으로 */
      for (const hz of [true, false]) {
        const segs = comps(hz ? hm : vm).filter(c => (hz ? c.w : c.h) >= 250).map(c => { const at = hz ? c.y + c.h / 2 : c.x + c.w / 2, a = Math.max(0, hz ? c.x : c.y), b = Math.min(hz ? S.W : S.D, hz ? c.x + c.w : c.y + c.h), t = Math.max(100, Math.min(250, hz ? c.h : c.w)); return { at, a, b, t }; })
          .filter(s => s.b - s.a >= 250 && s.at > E && s.at < (hz ? S.D : S.W) - E);
        segs.sort((p, q) => p.at - q.at || p.a - q.a); const lines = [];
        segs.forEach(s => { const L = lines.find(l => Math.abs(l.at - s.at) < 150); if (L) L.s.push(s); else lines.push({ at: s.at, s: [s] }); });
        lines.forEach(l => { const ss = l.s.sort((p, q) => p.a - q.a), at = Math.round(l.at / 10) * 10, merged = []; if (!ss.some(s => s.b - s.a >= 900)) return;
          ss.forEach(s => { const m = merged[merged.length - 1]; if (m && s.a - m.b < 300) { m.b = Math.max(m.b, s.b); m.t = Math.max(m.t, s.t); } else merged.push({ ...s }); });
          const len = hz ? S.W : S.D, cand = []; merged.forEach((m, k) => { const prev = k ? merged[k - 1].b : 0; if (m.a - prev >= 600 && m.a - prev <= 1600) cand.push([prev, m.a]); }); const last = merged[merged.length - 1]; if (len - last.b >= 600 && len - last.b <= 1600) cand.push([last.b, len]);
          merged.forEach(m => walls.push(hz ? { k: 'iwall', n: '벽', x: sn(m.a), y: at - m.t / 2, w: sn(m.b) - sn(m.a), h: m.t, u: 1 } : { k: 'iwall', n: '벽', x: at - m.t / 2, y: sn(m.a), w: m.t, h: sn(m.b) - sn(m.a), u: 1 }));
          cand.forEach(([g0, g1]) => { const w = g1 - g0, ink = hz ? Math.max(inkAt(g0, at - w, w, w - 150), inkAt(g0, at + 150, w, w - 150)) : Math.max(inkAt(at - w, g0, w - 150, w), inkAt(at + 150, g0, w - 150, w)); if (ink > 0.02) doors.push({ hz, io: true, at, g0, g1, up: hz ? inkAt(g0, at - w, w, w - 150) >= inkAt(g0, at + 150, w, w - 150) : inkAt(at - w, g0, w - 150, w) >= inkAt(at + 150, g0, w - 150, w) }); }); });
      }
      /* 바깥 벽: 벽이 끊긴 곳 중 안쪽에 문 열림 표시(호)가 있는 곳만 문으로 */
      [['top', true, 0], ['bottom', true, S.D], ['left', false, 0], ['right', false, S.W]].forEach(([side, hz, L]) => {
        const len = hz ? S.W : S.D, cov = []; for (let v = 0; v < len; v += G) { let hit = 0; for (let d = -350; d <= 50; d += G) { const yy = hz ? (L === 0 ? d : L - d) : v, xx = hz ? v : (L === 0 ? d : L - d), X = Math.floor((xx + M) / G), Y = Math.floor((yy + M) / G); if (X >= 0 && Y >= 0 && X < nx && Y < ny && dk[Y * nx + X]) { hit = 1; break; } } cov.push(hit); }
        if (cov.reduce((p, q) => p + q, 0) < cov.length * 0.4) return; let v = 0;
        while (v < cov.length) { if (cov[v]) { v++; continue; } let e2 = v; while (e2 < cov.length && !cov[e2]) e2++; const g0 = v * G, g1 = e2 * G, w = g1 - g0;
          if (w >= 650 && w <= 2000 && g0 > 0 && g1 < len) { const ink = hz ? inkAt(g0, L === 0 ? 120 : L - w, w, w - 120) : inkAt(L === 0 ? 120 : L - w, g0, w - 120, w); if (ink > 0.02) doors.push({ hz, io: false, at: L, g0, g1 }); } v = e2; } });
      /* 기둥·막힌 곳: 가로·세로 모두 두꺼운 검은 덩어리 */
      comps(bm).forEach(c => { const x0 = Math.max(0, c.x), y0 = Math.max(0, c.y), x1 = Math.min(S.W, c.x + c.w), y1 = Math.min(S.D, c.y + c.h); if (x1 - x0 < 300 || y1 - y0 < 300 || c.n * G * G < 0.55 * c.w * c.h) return; cols.push({ k: 'col', n: '기둥', x: sn(x0), y: sn(y0), w: sn(x1) - sn(x0), h: sn(y1) - sn(y0), u: 1 }); });
      /* 너무 많이 찾으면 글씨·가구선·치수선을 벽으로 잘못 본 것 → 적용하지 않음 */
      const area = S.W * S.D / 1e6; if (walls.length > 4 + area / 8 || doors.length > 3 + area / 15 || cols.length > 2 + area / 20) { ui.detect = { noisy: true }; return toast('도면에 글씨·가구 선이 많아 벽을 확실히 구분하지 못했어요. 사진 위에 벽·문을 직접 그려주세요'); }
      snapH(); S.items = S.items.filter(o => !isStr(o)); S.items.push(...walls, ...cols);
      doors.forEach(d => { const w = Math.max(700, Math.min(d.g1 - d.g0, 1800)), t = { k: 'door', n: '\ubb38', u: 1, dw: w, w, h: w };
        if (d.io) { const s = d.up ? -1 : 1, p = Math.round((d.g0 + d.g1) / 2 - w / 2); Object.assign(t, { hz: d.hz, L: d.at, s, io: true, x: d.hz ? p : (s > 0 ? d.at : d.at - w), y: d.hz ? (s > 0 ? d.at : d.at - w) : p }); }
        else setDoorAt(t, d.hz ? (d.g0 + d.g1) / 2 : (d.at === 0 ? 10 : d.at - 10), d.hz ? (d.at === 0 ? 10 : d.at - 10) : (d.g0 + d.g1) / 2);
        S.items.push(t); });
      if (!S.items.some(o => o.k === 'door')) S.items.push(defaultDoor());
      S.dirty = true; ui.detect = { w: walls.length, d: doors.length, c: cols.length };
      /* 이미 놓인 가구가 있으면 새로 찾은 벽·문에 맞춰 다시 배치 (벽과 겹치지 않게) */
      const reFurn = S.items.some(o => !isStr(o)) && pickTotal.value > 0; if (reFurn) relayout(true);
      toast(walls.length || doors.length || cols.length ? `도면에서 벽 ${walls.length}·문 ${doors.length}·기둥 ${cols.length}개를 찾았어요${reFurn ? ' · 가구도 새 벽에 맞춰 다시 놓았어요' : ''}. 틀린 곳은 눌러서 고쳐주세요` : '자동으로 찾지 못했어요. 사진 위에 벽·문을 직접 그려주세요');
    }
    const planQuery = computed(() => (S.addr || '').split(' (')[0].trim());
    const bgRect = computed(() => S.bgT ? { x: S.bgT.x, y: S.bgT.y, width: S.bgT.w, height: S.bgT.h } : { x: 0, y: 0, width: S.W, height: S.D });

    /* --- 도면 라이브러리 · 추천 배치 --- */
    function libDoor(p, d, fx, fy) {
      let [hz, at, c, w, io, s] = d; hz = !!hz; io = !!io; s = s || 1; let m = 0;
      if (hz) { if (fx) { c = p.W - c; m = 1; } if (fy) { at = p.D - at; s = -s; } } else { if (fy) { c = p.D - c; m = 1; } if (fx) { at = p.W - at; s = -s; } }
      const t = { k: 'door', n: '문', u: 1, dw: w, w, h: w };
      if (io) Object.assign(t, { hz, L: at, s, io: true, m, x: hz ? c - w / 2 : (s > 0 ? at : at - w), y: hz ? (s > 0 ? at : at - w) : c - w / 2 });
      else { const L = at === 0 ? 0 : (hz ? p.D : p.W), s2 = at === 0 ? 1 : -1; Object.assign(t, { hz, L, s: s2, io: false, m, x: hz ? c - w / 2 : (s2 > 0 ? L : L - w), y: hz ? (s2 > 0 ? L : L - w) : c - w / 2 }); }
      return t;
    }
    function libItems(p, fx, fy) {
      const r = [];
      p.walls.forEach(a => { const [x, y, w, h] = flipR(a, p, fx, fy); r.push({ k: 'iwall', n: '벽', x, y, w, h, u: 1 }); });
      p.cols.forEach(a => { const [x, y, w, h] = flipR(a, p, fx, fy); r.push({ k: 'col', n: '기둥', x, y, w, h, u: 1 }); });
      p.doors.forEach(d => r.push(libDoor(p, d, fx, fy)));
      return r;
    }
    const libList = computed(() => { const q = (ui.libq || '').trim(), a = +f.area || 0;
      return LIB.filter(p => !q || (p.kind + p.name + p.note + libPy(p) + '평').includes(q)).slice().sort((x, y) => S.addr && a ? Math.abs(x.W * x.D / 1e6 - a) - Math.abs(y.W * y.D / 1e6 - a) : x.W * x.D - y.W * y.D).sort((x, y) => ui.libTab === 'rec' ? (y.best || 0) - (x.best || 0) : 0); });
    /* 미리보기 그림: 벽·기둥·문(+추천 가구) */
    function libThumb(p, withF) {
      const fx = !!ui.libfx, fy = !!ui.libfy, out = libItems(p, fx, fy).map(t => t.k === 'door' ? { k: 'door', ...doorGap(t) } : t);
      if (withF && p.recItems) p.recItems.forEach(a => { const [x, y, w, h] = flipR([a[1], a[2], a[3], a[4]], p, fx, fy); out.unshift({ k: a[0], x, y, w, h }); });
      return out;
    }
    const thumbFill = t => t.k === 'door' ? '#fffdf8' : (COL[t.k] || ['#ddd'])[0];
    function loadLib(p, quiet) { ui.blank = false;
      const fx = !!ui.libfx, fy = !!ui.libfy; if (S.placing) cancelPlace(); if (S.items.length) snapH();
      if (ui.step !== 1) { ui.step = 1; ui.done = [false, false, false]; ui.left = 'space'; if (ui.cat === PCAT) ui.cat = 0; }
      S.bg = null; S.bgT = null; ui.detect = null; ui.custom = false; ui.fitKey = null; setPicks({});
      f.manual = true; f.mW = p.W / 1000; f.mD = p.D / 1000; f.area = +(p.W * p.D / 1e6).toFixed(1); f.py = libPy(p); update(true);
      S.W = p.W; S.D = p.D; S.rot = false; S.items = libItems(p, fx, fy); S.sel = -1; S.vb = null; S.warn = []; S.dirty = true; ui.restored = false;
      ui.libOpen = false; if (!quiet) ui.ppl = Math.max(1, Math.min(120, Math.round(p.W * p.D / 1e6 / 10))); if (!quiet) toast(`${p.kind} ${p.name} 도면을 불러왔어요 · 벽·문은 눌러서 옮길 수 있어요`);
    }
    function useRec(p) {
      loadLib(p, true); goStep(2); setPicks(p.rec[2]);
      if (p.recItems) { const fx = !!ui.libfx, fy = !!ui.libfy;
        const furn = p.recItems.map(a => { const [x, y, w, h] = flipR([a[1], a[2], a[3], a[4]], p, fx, fy), o = { k: a[0], x, y, w, h, n: a[5] }; if (a[6]) { o.g = a[6]; o.gn = a[7]; } return o; });
        S.items = [...furn, ...S.items.filter(o => isStr(o))]; ui.custom = true; ui.fitKey = structKey(); S.dirty = true; }
      else relayout(true);
      setTimeout(() => toast(`추천 배치를 넣었어요 · ${p.rec[0]} · 옮기거나 지워서 바꿔보세요`), 80);
    }    /* --- 가장 쉬운 시작: 평수·인원만 넣으면 가까운 표준 도면을 그 면적으로 맞추고 인원에 맞게 배치 --- */
    function scaledPlan(p, area) {
      const k = Math.sqrt(area * 1e6 / (p.W * p.D)); if (Math.abs(k - 1) < 0.02) return p;
      const W = sn(p.W * k), D = sn(p.D * k), sx = W / p.W, sy = D / p.D;
      const walls = p.walls.map(([x, y, w, h]) => w >= h ? [sn(x * sx), Math.round((y + h / 2) * sy - h / 2), sn((x + w) * sx) - sn(x * sx), h] : [Math.round((x + w / 2) * sx - w / 2), sn(y * sy), w, sn((y + h) * sy) - sn(y * sy)]);
      const cols = p.cols.map(([x, y, w, h]) => [Math.min(W - w, Math.max(0, Math.round((x + w / 2) * sx - w / 2))), Math.min(D - h, Math.max(0, Math.round((y + h / 2) * sy - h / 2))), w, h]);
      const doors = p.doors.map(([hz, at, c, w, io, s]) => [hz, at === 0 ? 0 : (!io ? (hz ? D : W) : Math.round(at * (hz ? sy : sx))), Math.round(c * (hz ? sx : sy)), w, io, s]);
      /* 안쪽 문: 같은 줄의 벽 끝을 문 폭에 딱 맞춤 */
      doors.forEach(([hz, at, c, w, io]) => { if (!io) return; const a0 = c - w / 2, a1 = c + w / 2;
        walls.forEach(r => { const isH = r[2] >= r[3]; if (isH !== !!hz || Math.abs((isH ? r[1] + r[3] / 2 : r[0] + r[2] / 2) - at) > 150) return;
          const i = isH ? 0 : 1, j = isH ? 2 : 3, s0 = r[i], s1 = r[i] + r[j];
          if (Math.abs(s1 - a0) < 700 && s0 < a0) r[j] = a0 - s0; else if (Math.abs(s0 - a1) < 700 && s1 > a1) { r[i] = a1; r[j] = s1 - a1; } }); });
      return { ...p, W, D, walls, cols, doors, recItems: null };
    }
    /* --- 말·글로 시작 (Planner 5D 방식): "30평에 12명, 회의실 하나" → 평수·인원·요청 가구를 읽어 바로 배치 --- */
    const nl = reactive({ t: '', on: false, msg: '', mic: /Android/i.test(navigator.userAgent) && !!(window.SpeechRecognition || window.webkitSpeechRecognition) }); /* 마이크는 안드로이드 휴대폰에서만 */ let NLR = null;
    function nlParse(s) {
      s = (s || '').replace(/,/g, ' '); const o = {}; let m;
      m = s.match(/(\d+(?:\.\d+)?)\s*평/); if (m) o.py = +m[1];
      m = s.match(/(\d+(?:\.\d+)?)\s*(?:㎡|m2|m²|제곱미터|제곱|헤베)/i); if (m && !o.py) o.py = +m[1] / 3.3058;
      m = s.match(/(\d+)\s*(?:명|인(?!치)|사람)/); if (m) o.n = +m[1];
      const kn = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 스무: 20 };
      if (!o.n) { m = s.match(/(스무|열|아홉|여덟|일곱|여섯|다섯|한|두|세|네)\s*(?:명|사람)/); if (m) o.n = kn[m[1]]; }
      o.noMeet = /회의(?:실|테이블)?\s*(?:은|는)?\s*(?:없|필요\s*없|안\s*필요|빼)/.test(s);
      o.meet = !o.noMeet && /회의/.test(s); o.sofa = /응접|소파|손님|접견|대기/.test(s); o.consult = /상담/.test(s);
      o.lock = /사물함|옷장|락커|라커/.test(s); o.store = /수납|서류|캐비닛|캐비넷|문서/.test(s);
      return o;
    }
    function nlStart() {
      const o = nlParse(nl.t);
      if (!o.py && !o.n) { nl.msg = '평수나 인원을 넣어주세요. 예: 30평에 12명, 회의실 하나'; return; }
      const n = Math.max(1, Math.min(120, o.n || Math.round(o.py * 3.3058 / 9))), py = o.py || Math.max(5, Math.round(n * 9 / 3.3058));
      f.py = +(+py).toFixed(1); f.area = +(f.py * 3.3058).toFixed(1); ui.ppl = n;
      const r = quickStart(p => {
        if (o.meet && !p.m4 && !p.m6) p.m6 = 1; if (o.noMeet) { p.m4 = 0; p.m6 = 0; }
        if (o.sofa) p.sf = 1; if (o.consult && !p.rd) p.rd = 1; if (o.lock) p.lk = 1; if (o.store) p.cb = (p.cb || 0) + 2; return p;
      }, true);
      const add = [o.meet && '회의', o.sofa && ui.picks.sf && '응접', o.consult && '상담', o.lock && ui.picks.lk && '사물함', o.store && '수납'].filter(Boolean);
      const drop = [o.sofa && !ui.picks.sf && '응접 소파', o.lock && !ui.picks.lk && '사물함'].filter(Boolean);
      nl.msg = `${f.py}평 · ${n}명` + (add.length ? ' · ' + add.join('·') + ' 포함' : '') + '으로 배치했어요'
        + (r.seats < n ? ` · 이 넓이에는 ${r.seats}석까지 들어가요` : '') + (drop.length ? ` · 자리가 부족해 ${drop.join('·')}는 뺐어요` : '')
        + (o.py ? '' : ' (평수는 1인당 약 9㎡로 잡았어요)') + (o.n ? '' : ' (인원은 평수에 맞췄어요)');
      toast(nl.msg); if (ui.coarse) setTimeout(goCanvas, 150);
    }
    /* 휴대폰: 아래 막대의 '글로 시작'을 누르면 입력칸으로 바로 이동 */
    function goEasy() { ui.left = 'space'; nextTick(() => { const el = document.querySelector('.nlbox'); if (!el) return; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => { const i = el.querySelector('input'); i && i.focus(); }, 450); }); }
    function nlVoice() {
      const R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!R) { nl.msg = '이 브라우저는 음성 입력이 안 돼요. 글로 적어주세요'; return; }
      if (nl.on && NLR) { NLR.stop(); return; }
      const r = new R(); r.lang = 'ko-KR'; r.interimResults = true; nl.t = '';
      r.onresult = e => { nl.t = [...e.results].map(x => x[0].transcript).join(''); };
      r.onerror = () => { nl.on = false; nl.msg = '음성을 듣지 못했어요. 마이크 권한을 확인하거나 글로 적어주세요'; };
      r.onend = () => { nl.on = false; if (nl.t.trim()) nlStart(); };
      NLR = r; nl.on = true; nl.msg = '듣고 있어요. 말이 끝나면 바로 배치해요'; r.start();
    }
    function quickStart(extra, quiet) { ui.blank = false;
      if (typeof extra !== 'function') extra = null;
      const area = Math.max(10, +f.area || (+f.py || 20) * 3.3058), n = Math.max(1, Math.min(120, +ui.ppl || 1));
      const bases = LIB.slice().sort((x, y) => Math.abs(Math.log(x.W * x.D / 1e6 / area)) - Math.abs(Math.log(y.W * y.D / 1e6 / area))).slice(0, 3);
      const keepAddr = S.addr; let best = null;
      /* 자리가 모자라면: 4인 그룹 → 2인 마주보기 → 1인 책상 순으로 잘게 나누고, 6인 회의 → 4인 회의, 그래도 모자라면 다른 도면 형태로 다시 시도해 가장 많이 앉는 배치를 고름 */
      const variants = p0 => { const v = [p0]; if (p0.d4) v.push({ ...p0, d2: (p0.d2 || 0) + p0.d4 * 2, d4: 0 }); if (p0.d4 || p0.d2) v.push({ ...p0, d1: (p0.d1 || 0) + (p0.d4 || 0) * 4 + (p0.d2 || 0) * 2, d2: 0, d4: 0 }); if (p0.m6) v.slice().forEach(x => v.push({ ...x, m6: 0, m4: 1 })); return v; };
      outer: for (const base of bases) {
        loadLib(scaledPlan(base, area), true); S.addr = keepAddr; goStep(2); ui.ppl = n; byPeople();
        if (extra) { ui.picks = extra({ ...ui.picks }); relayout(true); }
        for (const k of ['sf', 'lk']) if (S.warn.length && ui.picks[k]) { ui.picks[k] = 0; relayout(true); }
        const p0 = { ...ui.picks };
        for (const p of variants(p0)) {
          if (p !== p0) { ui.picks = { ...p }; relayout(true); }
          const sc = Math.min(seats.value, n) * 10 - (S.warn.length ? 1 : 0) + (base === bases[0] ? 0.5 : 0);
          if (!best || sc > best.sc) best = { sc, s: seats.value, base, p: { ...ui.picks } };
          if (seats.value >= n && !S.warn.length) break outer;
        }
      }
      loadLib(scaledPlan(best.base, area), true); S.addr = keepAddr; goStep(2); ui.ppl = n; ui.picks = { ...best.p }; ui.restored = false; relayout(true);
      const short = seats.value < n ? ` · 이 넓이에는 ${seats.value}석까지 들어가요` : '';
      if (!quiet) setTimeout(() => toast(`${(+f.py).toFixed(1)}평 · ${n}명에 맞춰 배치했어요${short} (${best.base.kind} ${best.base.name} 도면 기준) · 벽·문은 눌러서 옮길 수 있어요`), 90);
      return { base: best.base, seats: seats.value, n };
    }   /* --- 지도에서 건물 찾기 (OpenStreetMap 지도, 키 불필요) --- */
    const mp = reactive({ q: '', list: [], pick: null, msg: '', busy: false });
    let LMAP = null, LMK = null; const NOM = 'https://nominatim.openstreetmap.org';
    function loadLeaflet() { if (window.L) return Promise.resolve(); return new Promise((ok, no) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
    async function openMap() {
      ui.map = true; mp.pick = null; mp.list = []; mp.msg = '지도를 불러오고 있어요...';
      try { await loadLeaflet(); } catch (e) { mp.msg = '지도를 불러오지 못했어요. 위 검색창에 주소를 넣어주세요'; return; }
      await nextTick(); const el = document.getElementById('tmap'); if (!el) return; if (LMAP) { LMAP.remove(); LMAP = null; LMK = null; }
      LMAP = window.L.map(el).setView([35.1696, 129.1300], 15);
      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(LMAP);
      LMAP.on('click', e => mapPick(e.latlng.lat, e.latlng.lng)); setTimeout(() => LMAP && LMAP.invalidateSize(), 200);
      mp.msg = '지도에서 사무실 건물을 눌러주세요. 위에서 건물명으로 찾아도 돼요.';
      if (S.addr) { mp.q = planQuery.value; mapSearch(); }
    }
    async function mapSearch() {
      const q = mp.q.trim(); if (!q || !LMAP) return; mp.busy = true; mp.msg = '찾는 중...';
      try { /* 건물명은 정부 도로명주소(건물명 포함)에서 먼저 찾고, 지도(OSM) 결과는 뒤에 붙이기 */
        const kw = parseQuery(q).keyword || q;
        const [jr, nr] = await Promise.allSettled([fetch(`${CONFIG.api}/juso?keyword=${encodeURIComponent(kw)}`).then(r => r.json()), fetch(`${NOM}/search?format=jsonv2&addressdetails=1&countrycodes=kr&accept-language=ko&limit=4&q=${encodeURIComponent(q)}`).then(r => r.json())]);
        const jl = jr.status === 'fulfilled' && jr.value && jr.value.results && jr.value.results.juso || [], nl = nr.status === 'fulfilled' && Array.isArray(nr.value) ? nr.value : [];
        mp.list = [...jl.slice(0, 8).map(a => ({ j: a, name: a.bdNm || '', label: a.roadAddr + (a.jibunAddr ? ' (지번 ' + a.jibunAddr.replace(/^\S+\s\S+\s/, '') + ')' : ''), addr: a.roadAddr })), ...nl.map(r => ({ lat: +r.lat, lon: +r.lon, name: r.name || '', label: r.display_name, addr: nomAddr(r.address || {}) }))];
        mp.msg = jl.length ? '건물을 누르면 면적을 바로 불러와요' : mp.list.length ? '목록에서 고르거나 지도에서 건물을 직접 눌러주세요' : '못 찾았어요. 도로명 주소(예: 센텀동로 99)로 찾거나 지도에서 건물을 눌러주세요';
        const fl = mp.list.find(r => r.lat); if (fl && !jl.length) LMAP.setView([fl.lat, fl.lon], 18);
      } catch (e) { mp.msg = '검색이 잠시 안 돼요. 지도에서 직접 눌러주세요'; } finally { mp.busy = false; }
    }
    const nomAddr = a => [a.city || a.province || a.state || '', a.borough || a.county || a.city_district || '', a.road || '', a.house_number || ''].filter(Boolean).join(' ');
    /* 목록에서 고르면 그 결과(건물명·주소)를 그대로 사용 (주변 가게 주소로 바뀌지 않게) */
    function mapGo(r) { if (r.j) { const q0 = mp.q.trim(); ui.map = false; mp.list = []; srch.q = (r.j.bdNm || r.j.roadAddr) + (parseQuery(q0).floor ? ' ' + parseQuery(q0).floor + '층' : '') + (parseQuery(q0).ho ? ' ' + parseQuery(q0).ho + '호' : ''); srch.query = parseQuery(q0); ui.bq = srch.q; pickAddr(r.j); toast((r.j.bdNm || '이 건물') + ' 면적을 불러오고 있어요'); return; } LMAP.setView([r.lat, r.lon], 18); mp.list = []; if (LMK) LMK.remove(); LMK = window.L.marker([r.lat, r.lon]).addTo(LMAP); mp.pick = { lat: r.lat, lon: r.lon, name: r.name, addr: r.addr, label: (r.name ? r.name + ' · ' : '') + (r.addr || r.label) }; }
    async function mapPick(lat, lon) {
      if (LMK) LMK.remove(); LMK = window.L.marker([lat, lon]).addTo(LMAP); mp.pick = { lat, lon, label: '주소를 찾는 중...', addr: '', name: '' };
      try { const r = await (await fetch(`${NOM}/reverse?format=jsonv2&accept-language=ko&zoom=18&layer=address&addressdetails=1&lat=${lat}&lon=${lon}`)).json(), a = r.address || {};
        const addr = nomAddr(a);
        const name = a.building || r.name || '';
        mp.pick = { lat, lon, name, addr, label: (name ? name + ' · ' : '') + (addr || r.display_name || '주소 없음') };
      } catch (e) { mp.pick = { lat, lon, name: '', addr: '', label: '주소를 찾지 못했어요. 옆 건물을 눌러보세요' }; }
    }
    function mapUse() { const p = mp.pick; if (!p || (!p.addr && !p.name)) return; srch.q = p.name && !/\d+$/.test(p.addr || '') ? p.name : (p.addr && /\d/.test(p.addr) ? p.addr : (p.name || p.addr)); ui.map = false; search(); toast('이 건물 주소로 찾았어요. 위 목록에서 건물·층·호수를 골라주세요'); }    /* --- 공유 코드 --- */
    function planCode() { const d = { W: S.W, D: S.D, r: S.rot ? 1 : 0, a: S.addr, i: S.items.map(t => t.k === 'door' ? [t.k, t.x, t.y, t.w, t.h, t.n, t.u ? 1 : 0, { dw: t.dw, hz: t.hz, L: t.L, s: t.s, io: t.io, m: t.m || 0 }] : t.g ? [t.k, t.x, t.y, t.w, t.h, t.n, t.u ? 1 : 0, { g: t.g, gn: t.gn }] : [t.k, t.x, t.y, t.w, t.h, t.n, t.u ? 1 : 0]) }; return btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/=+$/, ''); }
    function loadCode(c) { try { const d = JSON.parse(decodeURIComponent(escape(atob(c)))); S.W = d.W; S.D = d.D; S.rot = !!d.r; S.addr = d.a || ''; S.items = d.i.map(a => ({ k: a[0], x: a[1], y: a[2], w: a[3], h: a[4], n: a[5], u: a[6] || 0, ...(a[7] || {}) })); if (!S.items.some(t => t.k === 'door')) S.items.push(defaultDoor()); S.warn = []; return true; } catch (e) { return false; } }

    /* --- 상담 --- */
    function callNow() { if (typeof window.tavenCall === 'function') return window.tavenCall(); location.href = 'tel:' + CONFIG.phone.slice().reverse().join(''); }
    function summary() {
      return `[TAVEN 공간 배치 상담 요청]\n이름/회사: ${lead.name}\n연락처: ${lead.tel}\n상담 방식: ${lead.type}\n희망 일시: ${lead.when}\n요청 사항: ${lead.memo}\n\n공간: ${S.addr || '(직접 입력)'} · 약 ${f.py}평 · 추정 ${(S.W / 1000).toFixed(1)}m×${(S.D / 1000).toFixed(1)}m\n가구:\n` +
        Object.entries(groups.value).map(([n, c]) => `- ${n} ${fmtQty(n, c)}`).join('\n') + prodLines() + `\n\n배치도 보기: ${CONFIG.pageUrl}#p=${planCode()}`;
    }
    /* --- TAVEN 제품 고르기 --- */
    let savedProd = {}; try { localStorage.removeItem('taven_prod'); } catch (e) { } /* 다시 들어오면 처음부터: 고른 제품도 비움 */
    const prodPick = reactive(savedProd), prodData = reactive({});
    watch(prodPick, v => { try { localStorage.setItem('taven_prod', JSON.stringify(v)); } catch (e) { } }, { deep: true });
    const planKinds = computed(() => { const s = new Set(S.items.map(t => t.k)); return Object.keys(PROD).filter(k => s.has(k)); });
    const prodSheet = computed(() => { const k = ui.prod; if (!k || !PROD[k]) return null; const d = prodData[k]; return { k, n: PROD[k].n, list: d && d.list || [], busy: !d || d.busy, err: d && d.err, all: cateUrl(k) }; });
    /* 도면에서 고른 가구만 바꿀지(ui.prodOne), 같은 종류 전부 바꿀지. 처음 고를 때는 전부 통일 */
    function prodTargets(k) { const t = sel.value; if (!t) return null; if (selGroup.value) { const ix = S.items.map((o, j) => j).filter(j => S.items[j].g === t.g && S.items[j].k === k); return ix.length ? ix : null; } return t.k === k ? [S.sel] : null; }
    async function openProd(k, fromSel) {
      if (!PROD[k]) return; ui.prodT = fromSel ? prodTargets(k) : null; ui.prodOne = !!(ui.prodT && (prodPick[k] || S.items.some(o => o.k === k && o.p))); ui.prod = k; closeMenu(); if (prodData[k] && !prodData[k].err) return;
      prodData[k] = { busy: true, list: [] };
      try {
        const j = await (await fetch(`${CONFIG.api}/products?cate=${PROD[k].c.join(',')}`)).json(), seen = new Set(), list = [];
        PROD[k].c.forEach(c => (j[c] || []).forEach(p => { if (!seen.has(p.no)) { seen.add(p.no); list.push(p); } }));
        prodData[k] = { busy: false, list, err: !list.length };
      } catch (e) { prodData[k] = { busy: false, list: [], err: true }; }
    }
    window.addEventListener('message', e => { const d = e.data && e.data.tavenPick; if (!d || !PROD[d.k] || !d.all || !d.p) return; prodPick[d.k] = { no: d.p.no, name: d.p.name, img: d.p.img }; S.items.forEach(t => { if (t.k === d.k) delete t.p; }); S.dirty = true; });
    const prodOfSel = computed(() => { const t = sel.value; if (!t) return ''; if (selGroup.value) { const ks = S.items.filter(o => o.g === t.g).map(o => o.k); return ['desk', 'mtable', 'round', 'sofa'].find(k => ks.includes(k)) || ''; } return PROD[t.k] ? t.k : ''; });
    const curPick = () => { const k = ui.prod; if (ui.prodOne && ui.prodT && ui.prodT.length) return pickOf(S.items[ui.prodT[0]]); return prodPick[k] || null; };
    const isCur = p => { const c = curPick(); return !!c && c.no === p.no; };
    const mixedKind = k => { const ns = new Set(S.items.filter(o => o.k === k).map(o => (pickOf(o) || {}).no || 0)); return ns.size > 1; };
    function choose(k, p) { const v = { no: p.no, name: p.name, img: p.img };
      if (ui.prodOne && ui.prodT && ui.prodT.length) { snapH(); const same = isCur(p); ui.prodT.forEach(j => { const t = S.items[j]; if (!t) return; if (same) delete t.p; else t.p = v; }); S.dirty = true; toast(same ? '고른 가구의 제품 선택을 뺐어요' : `고른 ${PROD[k].n} ${ui.prodT.length}개만 ${p.name}(으)로 바꿨어요`); return; }
      S.items.forEach(o => { if (o.k === k && o.p) delete o.p; });
      if (prodPick[k] && prodPick[k].no === p.no) { delete prodPick[k]; toast('선택을 뺐어요'); } else { prodPick[k] = v; toast(`${PROD[k].n} 전부 ${p.name}(으)로 통일했어요`); } }
    const prodLines = () => { const out = []; planKinds.value.forEach(k => { const m = {}; S.items.filter(o => o.k === k).forEach(o => { const p = pickOf(o); if (p) { m[p.no] = m[p.no] || { p, n: 0 }; m[p.no].n++; } }); Object.values(m).forEach(({ p, n }) => out.push(`- ${PROD[k].n}: ${p.name} ×${n} (${prodUrl(p.no)})`)); }); return out.length ? '\n\n고른 TAVEN 제품:\n' + out.join('\n') : ''; };
    function sendLead() {
      if (!lead.name.trim() || !/\d{3,}/.test(lead.tel)) return toast('이름과 연락처를 넣어주세요');
      if (!lead.agree) return toast('개인정보 수집·이용에 동의해 주세요');
      const t = summary(); try { navigator.clipboard && navigator.clipboard.writeText(t).catch(() => { }); } catch (e) { }
      const w = window.open(CONFIG.board, '_blank'); ui.lead = false;
      if (!w) { prompt('아래 내용을 복사한 뒤 문의 게시판에 붙여넣어 주세요', t); location.href = CONFIG.board; return; }
      toast('내용을 복사했어요. 게시판에 붙여넣고 비밀글로 등록해 주세요');
    }

    onMounted(() => {
      update(false);
      if (!(location.hash.startsWith('#p=') && loadCode(location.hash.slice(3)))) pick(S.layout); else { ui.step = 2; ui.done = [true, false, false]; ui.fitKey = structKey(); ui.left = 'auto'; }
      document.addEventListener('keydown', onKey); document.addEventListener('pointermove', onDocMove);
      /* PC 편의: 도면 그림을 Ctrl+V로 붙여넣거나 화면에 끌어다 놓으면 바로 도면 사진으로 올림 */
      const takeImg = fl => { if (!fl || !/^image\//.test(fl.type)) return false; onBg({ target: { files: [fl], value: '' } }); toast('도면 사진을 받았어요. 방 모서리를 맞춰주세요'); return true; };
      document.addEventListener('paste', e => { const fl = [...((e.clipboardData && e.clipboardData.files) || [])].find(x => /^image\//.test(x.type)); if (fl) { e.preventDefault(); takeImg(fl); } });
      document.addEventListener('dragover', e => { if ([...((e.dataTransfer && e.dataTransfer.items) || [])].some(i => i.kind === 'file')) { e.preventDefault(); document.body.classList.add('dropping'); } });
      document.addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('dropping'); });
      document.addEventListener('drop', e => { document.body.classList.remove('dropping'); const fl = [...((e.dataTransfer && e.dataTransfer.files) || [])].find(x => /^image\//.test(x.type)); if (fl) { e.preventDefault(); takeImg(fl); } });
      svg.value.addEventListener('wheel', e => { e.preventDefault(); wheel(e); }, { passive: false });
      window.__S = S;
      try {
        if (!location.hash.startsWith('#p=')) {
          try { localStorage.removeItem('taven_plan'); } catch (e) { } const sv = null; /* 다시 들어오면 항상 처음 화면에서 시작 */
          if (sv && sv.c && sv.c.length && loadCode(sv.c)) { Object.assign(f, sv.f || {}); update(false); ui.restored = true;
            const hasF = S.items.some(o => !isStr(o));
            if (sv.st) { ui.step = sv.st.s || 1; ui.done = sv.st.d || [false, false, false]; ui.fitKey = sv.st.k || null; } else if (hasF) { ui.step = 2; ui.done = [true, false, false]; ui.fitKey = structKey(); }
            if (ui.step === 3) ui.cat = PCAT; ui.left = ui.step === 1 ? 'space' : 'auto'; if (ui.step > 1) initPicks(sv.st && sv.st.p); ui.ppl = Math.max(1, Math.min(120, +f.people || 8)); }
        }
        ui.guide = false;
        if (!location.hash.startsWith('#p=') && !ui.restored) { ui.blank = true; nextTick(() => { const bi = document.querySelector('.blankcard input'); if (bi && !ui.coarse) bi.focus(); }); }
      } catch (e) { }
      watch(() => [S.items, S.W, S.D, S.addr, ui.step, ui.done, ui.picks], () => { try { if (S.dirty || S.addr || ui.step > 1 || S.items.some(o => o.k === 'iwall')) localStorage.setItem('taven_plan', JSON.stringify({ c: planCode(), f: { ...f }, st: { s: ui.step, d: ui.done, k: ui.fitKey, p: ui.picks } })); } catch (e) { } }, { deep: true });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.v3d) ui.v3d = null; });
      const q0 = new URLSearchParams(location.search).get('q'); if (q0) { srch.q = q0; ui.bq = q0; search(); }
    });

    /* 3D로 보기: 지금 배치를 3D 플래너 형식으로 바꿔서 열기 */
    function to3D() { ui.blank = false;
      let n = 0; const id = () => 'q' + (n++).toString(36);
      const W = S.W, D = S.D, pts = [[0, 0], [W, 0], [W, D], [0, D]], walls = [], ids = [];
      for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4], wid = id(); walls.push({ id: wid, x1: a[0], y1: a[1], x2: b[0], y2: b[1], t: 150, h: 2700 }); ids.push(wid); }
      const openings = [], iw = [];
      S.items.filter(t => t.k === 'door' && !t.io).forEach(t => { const c = (t.hz ? t.x : t.y) + t.dw / 2;
        const [wi, tt] = t.hz ? (t.L < 1 ? [0, c / W] : [2, 1 - c / W]) : (t.L < 1 ? [3, 1 - c / D] : [1, c / D]);
        openings.push({ id: id(), wall: ids[wi], t: tt, kind: 'door', w: t.dw, h: 2100, sill: 0 }); });
      const ww = S.rot ? ids[1] : ids[0], wl = S.rot ? D : W, nWin = Math.max(1, Math.floor(wl / 4000));
      for (let i = 0; i < nWin; i++) openings.push({ id: id(), wall: ww, t: (i + 0.5) / nWin, kind: 'window', w: Math.min(1800, wl / nWin - 800), h: 1300, sill: 900 });
      /* 기본 색도 TAVEN 판매 색상 중에서 */
      const M = { desk: ['desk', 720, '#d6b06a'], ceodesk: ['execdesk', 750, '#4a2c22'], chair: ['chair', 1050, '#3a3a3a'], gchair: ['gchair', 820, '#2a2a2a'], cabinet: ['cabinet', 1200, '#efefed'], locker: ['locker', 1800, '#eeeeec'], mtable: ['mtable', 720, '#d6a96a'], round: ['round', 720, '#d6a96a'], wall: ['partition', 1150, '#d6d6d2'], hwall: ['partition', 400, '#eeeeee'], sofa: ['sofa', 780, '#d8d2c2'], drawer: ['drawer', 600, '#efefed'], side: ['side', 720, '#d6a96a'] };
      const tables = S.items.filter(t => /desk|table|side|round/.test(t.k));
      const items = [];
      S.items.forEach(t => {
        const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
        if (t.k === 'door') return;
        if (t.k === 'col') { const hz = t.w >= t.h; walls.push(hz ? { id: id(), x1: t.x, y1: t.y + t.h / 2, x2: t.x + t.w, y2: t.y + t.h / 2, t: t.h, h: 2700 } : { id: id(), x1: t.x + t.w / 2, y1: t.y, x2: t.x + t.w / 2, y2: t.y + t.h, t: t.w, h: 2700 }); return; }
        if (t.k === 'iwall') { const hz = t.w >= t.h; const wid = id(); S.items.filter(dd => dd.k === 'door' && dd.io && dd.hz === hz && Math.abs(dd.L - (hz ? cy : cx)) < 5).forEach(dd => { const c = (hz ? dd.x - t.x : dd.y - t.y) + dd.dw / 2, len = hz ? t.w : t.h; if (c > 0 && c < len) openings.push({ id: id(), wall: wid, t: c / len, kind: 'door', w: dd.dw, h: 2100, sill: 0 }); }); walls.push(hz ? { id: wid, x1: t.x, y1: cy, x2: t.x + t.w, y2: cy, t: 100, h: 2700 } : { id: wid, x1: cx, y1: t.y, x2: cx, y2: t.y + t.h, t: 100, h: 2700 }); return; }
        let m = M[t.k] || ['cabinet', 720, 'white']; if (t.k === 'side' && /소파|사이드/.test(t.n)) m = ['coffee', 420, '#1b1b1b'];
        let rot = 0;
        if (/chair/.test(t.k)) {
          let best = null, bd = 1e9; tables.forEach(o => { const d = Math.hypot(o.x + o.w / 2 - cx, o.y + o.h / 2 - cy); if (d < bd) { bd = d; best = o; } });
          if (best && bd < 2500) { const ox = best.x + best.w / 2, oy = best.y + best.h / 2, ddx = ox - cx, ddy = oy - cy;
            rot = Math.abs(ddy) * best.w >= Math.abs(ddx) * best.h ? (ddy > 0 ? 180 : 0) : (ddx > 0 ? 90 : 270); }
        } else if (t.k === 'sofa') {
          /* 소파는 가장 가까운 소파 테이블을 바라보게 (등받이가 바깥쪽) */
          let best = null, bd = 1e9; tables.forEach(o => { const d = Math.hypot(o.x + o.w / 2 - cx, o.y + o.h / 2 - cy); if (d < bd) { bd = d; best = o; } });
          if (best && bd < 3000) { const ddx = best.x + best.w / 2 - cx, ddy = best.y + best.h / 2 - cy; rot = Math.abs(ddy) >= Math.abs(ddx) ? (ddy > 0 ? 0 : 180) : (ddx > 0 ? 270 : 90); }
          else if (t.h > t.w) rot = 90;
        } else if (t.h > t.w) rot = 90;
        if (t.k === 'desk' || t.k === 'ceodesk') { const ch = S.items.find(c => c.k === 'chair' && Math.abs(c.x + c.w / 2 - cx) < t.w / 2 + 200 && Math.abs(c.y + c.h / 2 - cy) < t.h / 2 + 900); if (ch && ch.y + ch.h / 2 < cy && t.w >= t.h) rot = 180; }
        const sw = rot % 180 !== 0;
        const it3 = { id: id(), model: m[0], name: t.n.replace(/\s*Ø?\d{3,4}(×\d{3,4})?$/, ''), x: cx, y: cy, w: sw ? t.h : t.w, d: sw ? t.w : t.h, h: m[1], rot, color: m[2], elev: t.k === 'hwall' ? 720 : 0 };
        /* 고른 TAVEN 제품 느낌으로 모형 바꾸기 (색·다리 모양·재질) */
        const lk = lookOf(t);
        { const pk = pickOf(t); if (pk) { it3.pn = pk.name; it3.pno = pk.no; it3.pimg = pk.img || ''; } }
        if (it3.model === 'coffee') { it3.st = 'glass'; it3.fc = '#b8b8b8'; }
        if (it3.model === 'partition') it3.fc = '#8a877f';
        if (lk) { it3.color = lk[0]; it3.fc = lk[1]; if (lk[2]) it3.st = lk[2]; it3.pn = pickOf(t).name; it3.pno = pickOf(t).no; it3.pimg = pickOf(t).img || ''; it3.name = pickOf(t).name.replace(/\s*[-·]\s*$/, '');
          if (t.k === 'chair' && lk[2] === 'exec') it3.model = 'execchair';
          if (t.k === 'cabinet' && /open|frame/.test(lk[2] || '')) it3.model = 'bookcase'; }
        items.push(it3);
      });
      const P3 = { v: 1, name: S.addr ? S.addr.slice(0, 40) : '내 사무실', walls, openings, rooms: [{ id: id(), name: '사무실', pts, floor: 'carpet', walls: ids }], items, wallColor: 'white', bg: null, addr: S.addr || '' };
      const code = 'j' + btoa(unescape(encodeURIComponent(JSON.stringify(P3)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const url = new URL('../3d/?v=122', location.href).href + '#d=' + code;
      ui.v3d = url; S.sel = -1; /* 새 창 대신 같은 화면 위에 3D를 열기 */
    }
    function open3DTab() { const u = ui.v3d; if (u) window.open(u, '_blank'); }

    /* 배치도 링크 공유 */
    const shareUrl = () => CONFIG.pageUrl + '#p=' + planCode();
    async function copyLink() {
      const u = shareUrl();
      if (ui.coarse && navigator.share) { try { await navigator.share({ title: 'TAVEN 사무실 배치도', text: (S.addr || '우리 사무실') + ' 배치도', url: u }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(u); toast('배치도 링크를 복사했어요. 카톡·문자에 붙여넣으세요'); } catch (e) { prompt('아래 링크를 복사하세요', u); }
    }
    /* 품목리스트 + 배치도 인쇄·PDF 저장 */
    function printPlan() {
      const w = window.open('', '_blank'); if (!w) return toast('팝업이 막혔어요. 팝업을 허용해 주세요');
      S.sel = -1; nextTick(() => {
        const sv = svg.value.cloneNode(true); sv.removeAttribute('class'); sv.setAttribute('viewBox', `${-P} ${-P} ${S.W + 2 * P} ${S.D + 2 * P}`); sv.querySelectorAll('.slots,.aisle').forEach(n => n.remove());
        const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
        const rows = Object.entries(groups.value).map(([n, c], i) => `<tr><td>${i + 1}</td><td>${esc(n)}</td><td>${fmtQty(n, c)}</td></tr>`).join('');
        const d = new Date(), ds = `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
        w.document.write(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TAVEN 배치도 · 품목리스트</title><style>body{font-family:Pretendard,-apple-system,'Malgun Gothic',sans-serif;color:#26241f;margin:24px;max-width:900px}h1{font-family:Georgia,serif;font-weight:400;letter-spacing:.3em;font-size:22px;margin:0}.meta{color:#857b6f;font-size:13px;margin:6px 0 16px}svg{width:100%;height:auto;max-height:62vh;border:1px solid #e2d8ca;border-radius:10px;background:#faf7f2}table{width:100%;border-collapse:collapse;margin-top:16px;font-size:14px}th,td{border-bottom:1px solid #e2d8ca;padding:8px;text-align:left}th{background:#f4efe7}td:last-child,th:last-child{text-align:right}.note{font-size:12px;color:#857b6f;margin-top:14px;line-height:1.6}.pbtn{margin-top:16px;padding:12px 18px;border:0;border-radius:10px;background:#26241f;color:#fff;font-size:15px}@media print{.pbtn{display:none}body{margin:0}}</style></head><body><h1>TAVEN</h1><div class="meta">사무실 배치도 · ${esc(S.addr || '직접 입력한 공간')} · 약 ${f.py}평 · ${(S.W / 1000).toFixed(1)}×${(S.D / 1000).toFixed(1)}m · 좌석 ${seats.value}석 · ${ds}</div>${sv.outerHTML}<table><thead><tr><th>#</th><th>품목</th><th>수량</th></tr></thead><tbody>${rows}</tbody></table>${planKinds.value.some(k => prodPick[k]) ? `<table><thead><tr><th>가구</th><th>고른 TAVEN 제품</th><th>보기</th></tr></thead><tbody>${planKinds.value.filter(k => prodPick[k]).map(k => `<tr><td>${esc(PROD[k].n)}</td><td>${esc(prodPick[k].name)}</td><td><a href="${prodUrl(prodPick[k].no)}">taven.co.kr</a></td></tr>`).join('')}</tbody></table>` : ''}<p class="note">규격은 대표 사이즈예요. 실제 제품·금액은 현장 조건에 따라 상담으로 안내해 드려요.<br>배치도 다시 열기: ${esc(shareUrl()).slice(0, 80)}…</p><button class="pbtn" onclick="print()">PDF로 저장 · 인쇄</button></body></html>`);
        w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) { } }, 400);
      });
    }

    /* 길게 누르기 메뉴: 복사·회전·삭제 (책상·테이블은 의자까지 함께) */
    function openMenu(i, x, y) {
      S.sel = i; const t = S.items[i], kids = t.g ? groupOf(i) : kidsOf(i);
      ui.menu = { i, kids, grp: !!t.g, name: t.g ? '세트' : isW(t) ? (t.k === 'iwall' ? '벽' : t.k === 'hwall' ? '반커버 파티션' : '풀커버 파티션') : t.n.replace(/\s*Ø?\d{3,4}(×\d{3,4})?$/, ''), x: Math.min(Math.max(x, 110), window.innerWidth - 110), y: Math.max(y - 20, 90), t: Date.now() };
    }
    /* 꾹 누른 손을 떼거나 휴대폰이 보내는 길게 누르기 신호(contextmenu)로 바로 닫히지 않게, 열린 뒤 0.8초는 바깥 터치로 안 닫음 */
    const closeMenu = e => { if (e && e.type && ui.menu && Date.now() - (ui.menu.t || 0) < 800) { e.preventDefault && e.preventDefault(); return; } ui.menu = null; };
    function menuCopy(withKids) {
      const m = ui.menu; if (!m) return; if (m.grp && withKids) { S.sel = m.i; closeMenu(); dupSel(); return; } if (S.items[m.i].k === 'door') { S.sel = m.i; closeMenu(); dupSel(); toast('문을 복사했어요'); return; } const idx = [m.i, ...(withKids ? m.kids : [])], its = idx.map(j => S.items[j]);
      const bx = Math.min(...its.map(t => t.x)), by = Math.min(...its.map(t => t.y)), bw = Math.max(...its.map(t => t.x + t.w)) - bx, bh = Math.max(...its.map(t => t.y + t.h)) - by;
      const free = (x, y) => x >= 0 && y >= 0 && x + bw <= S.W && y + bh <= S.D && !S.items.some(o => !isW(o) && ov({ x, y, w: bw, h: bh }, o));
      const g = 100; let off = [[bw + g, 0], [0, bh + g], [-bw - g, 0], [0, -bh - g], [bw, 0], [0, bh]].find(([dx, dy]) => free(bx + dx, by + dy));
      if (!off) { const fr = findFree(bw, bh); off = fr ? [fr[0] - bx, fr[1] - by] : [400, 400]; }
      snapH(); its.forEach(t => S.items.push({ ...t, x: t.x + off[0], y: t.y + off[1], u: 1 }));
      S.sel = S.items.length - its.length; S.dirty = true; closeMenu(); toast(its.length > 1 ? `의자까지 ${its.length}개를 복사했어요` : '복사했어요. 끌어서 옮기세요');
    }
    function menuDel(withKids) {
      const m = ui.menu; if (!m) return; const idx = [m.i, ...(withKids ? m.kids : [])].sort((a, b) => b - a);
      snapH(); idx.forEach(j => S.items.splice(j, 1)); S.sel = -1; S.dirty = true; closeMenu(); toast(idx.length > 1 ? `${idx.length}개를 삭제했어요 · 되돌리기 가능` : '삭제했어요 · 되돌리기 가능');
    }
    function menuRot() { closeMenu(); rotateSel(); }
    /* 의자 가이드: 의자를 놓거나 옮길 때 / 책상·테이블을 선택했을 때 빈 의자 자리를 점선으로 보여줌 */
    const chairFor = o => /desk/.test(o.k) ? ['chair', 620, '업무 의자'] : ['gchair', 520, '회의·손님 의자'];
    function freeSlots(o, cw, skip) {
      return chairSlots(o, cw, cw).filter(p => p.x >= 0 && p.y >= 0 && p.x + p.w <= S.W && p.y + p.h <= S.D && !S.items.some((q, j) => j !== skip && !isW(q) && q.k !== 'door' && ov(p, q)));
    }
    const slotView = computed(() => {
      if (S.mode !== 'select' || !S.W) return { list: [], click: false };
      const g = S.ghost;
      if (S.placing && g && g.parts && g.parts.length === 1 && /chair/.test(g.k)) {
        const cx = g.x + g.w / 2, cy = g.y + g.h / 2, list = [];
        S.items.forEach(o => { if (isTbl(o) && Math.hypot(o.x + o.w / 2 - cx, o.y + o.h / 2 - cy) < 6000) list.push(...freeSlots(o, g.w)); });
        return { list: list.slice(0, 120), click: false, cw: g.w };
      }
      if (S.dragI >= 0 && S.items[S.dragI] && /chair/.test(S.items[S.dragI].k)) {
        const t = S.items[S.dragI], cx = t.x + t.w / 2, cy = t.y + t.h / 2, list = [];
        S.items.forEach(o => { if (isTbl(o) && Math.hypot(o.x + o.w / 2 - cx, o.y + o.h / 2 - cy) < 6000) list.push(...freeSlots(o, t.w, S.dragI)); });
        return { list: list.slice(0, 120), click: false, cw: t.w };
      }
      const t = sel.value; if (t && isTbl(t) && !S.placing) { const [, cw] = chairFor(t); return { list: freeSlots(t, cw).map(p => ({ ...p, o: S.sel })), click: true, cw }; }
      return { list: [], click: false };
    });
    const isSnapSlot = p => { const g = S.ghost || (S.dragI >= 0 ? S.items[S.dragI] : null); return g && Math.abs(g.x - p.x) < 2 && Math.abs(g.y - p.y) < 2; };
    function addChairAt(p, o) { const [k, cw, n] = chairFor(o); S.items.push({ k, x: p.x, y: p.y, w: cw, h: cw, n, u: 1 }); }
    function clickSlot(idx) { const v = slotView.value, p = v.list[idx]; if (!p) return; const i = S.sel, o = S.items[i]; snapH(); addChairAt(p, o); S.sel = i; S.dirty = true; toast('의자를 놓았어요'); aisleAfter([i, S.items.length - 1]); }
    function fillChairs() { const i = S.sel, o = S.items[i]; if (!o) return; const [, cw] = chairFor(o); const list = freeSlots(o, cw); if (!list.length) return toast('빈 자리가 없어요');
      snapH(); let n = 0; list.forEach(p => { if (!S.items.some(q => !isW(q) && q.k !== 'door' && ov(p, q))) { addChairAt(p, o); n++; } }); S.sel = i; S.dirty = true; toast(`의자 ${n}개를 채웠어요`); aisleAfter(S.items.map((o, j) => j)); }
    const slotCount = computed(() => slotView.value.click ? slotView.value.list.length : 0);
    /* 선택 도구모음: 워드처럼 선택한 가구 바로 위(공간 없으면 아래)에 따라다니기 */
    const selPos = reactive({ x: 0, y: 0, ax: 0, below: false, ok: false });
    const selbarEl = ref(null);
    function placeSelbar() {
      const t = sel.value, sv = svg.value; if (!t || !sv) { selPos.ok = false; return; }
      const m = sv.getScreenCTM(), cr = sv.parentElement.getBoundingClientRect(); if (!m) return;
      let bx1 = t.x, by1 = t.y, bx2 = t.x + t.w, by2 = t.y + t.h; const sv2 = slotView.value; if (sv2.click) sv2.list.forEach(p => { bx1 = Math.min(bx1, p.x); by1 = Math.min(by1, p.y); bx2 = Math.max(bx2, p.x + p.w); by2 = Math.max(by2, p.y + p.h); });
      const x1 = m.a * bx1 + m.e - cr.left, x2 = m.a * bx2 + m.e - cr.left, y1 = m.d * by1 + m.f - cr.top, y2 = m.d * by2 + m.f - cr.top;
      const bw = selbarEl.value ? selbarEl.value.offsetWidth : 260, bh = selbarEl.value ? selbarEl.value.offsetHeight : 44, gap = 12;
      const below = y1 - bh - gap < 6; let y = below ? y2 + gap : y1 - bh - gap; y = Math.min(Math.max(y, 6), cr.height - bh - 6);
      let x = (x1 + x2) / 2 - bw / 2; x = Math.min(Math.max(x, 6), cr.width - bw - 6);
      selPos.x = Math.round(x); selPos.y = Math.round(y); selPos.ax = Math.round(Math.min(Math.max((x1 + x2) / 2 - x, 14), bw - 14)); selPos.below = below; selPos.ok = true;
    }
    watch(() => { const t = sel.value; return [S.sel, t && t.x, t && t.y, t && t.w, t && t.h, viewBox.value, !!ui.menu, S.placing, slotView.value.list.length]; }, () => nextTick(() => { placeSelbar(); nextTick(placeSelbar); }), { flush: 'post' });
    window.addEventListener('resize', () => placeSelbar());
    function closeGuide() { ui.guide = false; try { localStorage.setItem('taven_guide_done', '1'); } catch (e) { } }
    function goPicks() { ui.msheet = false; nextTick(() => { const c = document.querySelector('.block.picks') || document.querySelector('.side.right'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }
    function goCanvas() { nextTick(() => { const c = document.querySelector('.canvas'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }
    function freshStart() { ui.restored = false; try { localStorage.removeItem('taven_plan'); } catch (e) { } S.addr = ''; S.items = []; S.W = 0; ui.step = 1; ui.done = [false, false, false]; ui.fin = false; ui.fitKey = null; ui.left = 'space'; if (ui.cat === PCAT) ui.cat = 0; update(true); toast('새 배치로 시작해요'); }
    onBeforeUnmount(() => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointermove', onDocMove); });

    return { nl, nlStart, nlVoice, goEasy, clearFurn, blankPy, blankSearch,
      rep,
      mp, openMap, mapSearch, mapGo, mapUse, quickStart, LIB, libList, libPy, libThumb, thumbFill, loadLib, useRec,
      planQuery, calClick, calLen, calPlain, calApply, detectPlan, bgRect, doorPosV, doorNum, isBlk, isStr,
      tapList, tapStyle, tapPlace, tapFits, rotatePlan, PROD, prodPick, planKinds, fillOf, darkOf, isCur, mixedKind, pickOf, prodSheet, openProd, prodOfSel, choose, prodUrl, cateUrl,
      TPLS, useTpl, byPeople, setPpl, pickHo, chairBack, dims, dimFs, copyLink, printPlan, open3DTab, goPicks, goCanvas, CAT, TYPES, typeName, lblFs, onSize, selGroup, ungroup, UNITS, unitSize, pickSeats, pickTotal, addPick, relayout, STEPS, PCAT, fitSeats, goStep, nextStep, canGo, aisleList, undoAisle, setAisle, palName, palSize, recs, startRec, barDown, slotView, isSnapSlot, clickSlot, fillChairs, slotCount, selPos, selbarEl, closeGuide, freshStart, to3D, closeMenu, menuCopy, menuDel, menuRot, f, S, auto, srch, ui, lead, svg, ratioLabel, viewBox, bad, gridX, gridY, doorX, seats, fp, groups, added, addedTotal, sel, ghostState,
      fill, strokeOf, swOf, doorPath, doorGap, rxOf, showLabel, sizeText, fmtQty, icon, isW, nameOf, selLen, selDep,
      update, pick, rebuild, onPy, onArea, search, pickAddr, pickFloor, closeSearch, undo, redo, setMode, zoomBy, fitView, startPlace, cancelPlace,
      rotateSel, dupSel, delSel, toggleMag, removeOne, down, move, up, dbl, ctx, onBg, callNow, sendLead
    };
  }
}).mount('#app');