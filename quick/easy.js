/* TAVEN 누구나 쉽게: 따라하기 안내 · 글씨 크게 · 읽어주기 (빠른 플래너와 3D 공용) */
(function () {
  const PAGE = (document.currentScript && document.currentScript.dataset.page) || 'quick';
  const VID = new URL('guide.mp4?v=2', (document.currentScript && document.currentScript.src) || location.href).href;
  const STEPS = {
    quick: [
      ['.blankcard .bc1, header .search', '먼저 사무실 주소나 건물명을 넣고 층을 고르세요. 면적이 자동으로 들어오고 방이 그려져요.'],
      ['.blankcard .bc2, .libbox, .nlbox', '주소가 안 나오면 평수만 적거나, 도면 사진을 올리거나, 비슷한 도면을 고르면 돼요.', 'space'],
      ['.tools', '"가로 벽·세로 벽"을 누르고 도면을 누르면 벽이 생겨요. "문 추가"로 출입문을 달아요.'],
      ['.steps', '2단계 가구 배치에서 인원을 정하면 책상·의자가 벽에 맞춰 놓여요. 끌어서 옮길 수 있고, 3단계에서 파티션을 넣어요.'],
      ['.line3d, .go3d', '"3D로 보기"를 누르면 진짜 사무실처럼 입체로 둘러볼 수 있어요.'],
      ['.cta-top', '마음에 들면 "견적 상담"을 눌러 TAVEN에 물어보세요. 방문 상담 때 VR로 미리 걸어볼 수도 있어요. 언제든 ❓사용법을 누르면 다시 볼 수 있어요.']
    ],
    '3d': [
      ['#modes', '아래 버튼으로 평면(2D), 입체(3D), 둘러보기를 바꿔요. "둘러보기"를 누르면 사무실 안을 걸어다닐 수 있어요.'],
      ['#three:not([hidden]), #app', '화면을 끌면 돌아가고, 마우스 휠이나 두 손가락으로 크게·작게 볼 수 있어요. 둘러보기에서는 바닥을 두 번 누르면 그곳으로 걸어가요.'],
      ['#left', '왼쪽에서 가구를 골라 화면으로 끌어다 놓아요. 지우려면 가구를 누르고 Delete 키를 누르세요.'],
      ['#photoBtn', '"내 사진에 놓기"를 누르면 우리 사무실 사진 위에 가구를 올려볼 수 있어요.'],
      ['[data-act=shot]', '"완성 이미지"를 누르면 사진처럼 예쁜 그림으로 저장해요.'],
      ['[data-act=consult]', '다 됐으면 "견적 상담"을 누르세요. 언제든 ❓사용법을 누르면 다시 볼 수 있어요.']
    ]
  }[PAGE] || [];

  const css = `
  #ezbar{position:fixed;left:12px;bottom:12px;z-index:85;display:flex;gap:6px}
  #ezbar button{font:600 14px/1 'Pretendard Variable',Pretendard,'Malgun Gothic',sans-serif;padding:10px 13px;border-radius:999px;border:1px solid #d9cfc0;background:rgba(255,255,255,.96);color:#26241f;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.12)}
  #ezbar button.on{background:#26241f;color:#f3e3c4;border-color:#26241f}
  #ezbar.inhdr{position:static;margin:0 6px;box-shadow:none}#ezbar.inhdr button{background:transparent;color:#f1ece3;border-color:rgba(255,255,255,.28);box-shadow:none;padding:8px 11px;font-size:13px}#ezbar.inhdr button.on{background:#c79a55;color:#fff}
  #ezvid{position:fixed;inset:0;z-index:9800;background:rgba(20,18,15,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Pretendard Variable',Pretendard,'Malgun Gothic',sans-serif}
  #ezvid .vb{width:min(960px,100%);background:#1d1b18;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5)}
  #ezvid .vh{display:flex;align-items:center;gap:10px;padding:12px 16px;color:#f3e3c4;font-weight:700;font-size:16px}#ezvid .vh small{color:#b8ad9c;font-weight:500;font-size:13px}
  #ezvid .vh button{margin-left:auto;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1;padding:4px 8px}
  #ezvid .vw{position:relative;background:#000}#ezvid video{display:block;width:100%;max-height:calc(100vh - 170px);background:#000}
  #ezvid .snd{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);font-size:17px;font-weight:700;line-height:1;font-family:inherit;padding:14px 20px;border-radius:999px;border:0;background:#c79a55;color:#fff;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.4)}
  #ezvid .skip{position:absolute;right:14px;top:14px;font-family:inherit;font-size:16px;font-weight:800;letter-spacing:.06em;padding:10px 16px;border-radius:999px;border:1.5px solid rgba(255,255,255,.75);background:rgba(20,18,15,.6);color:#fff;cursor:pointer;backdrop-filter:blur(4px)}#ezvid .skip:hover{background:#c79a55;border-color:#c79a55}
  #ezvid .vf{display:flex;gap:8px;padding:12px 16px;flex-wrap:wrap}#ezvid .vf button{font-family:inherit;font-size:15px;font-weight:600;padding:11px 16px;border-radius:10px;border:0;cursor:pointer;background:#3a3731;color:#fff}#ezvid .vf button.go{background:#c79a55;margin-left:auto}
  @media(max-width:760px){#ezvid{padding:8px}#ezvid .vh small{display:none}#ezvid .vf button{flex:1;padding:12px 10px}}
  @media(max-width:760px){#ezbar{bottom:74px;left:8px}#ezbar button{padding:9px 11px;font-size:14px;min-width:44px;min-height:44px}#ezbar button span{display:none}#ezbar.inhdr button{min-width:0;min-height:0;padding:6px 9px;font-size:13px}#ezbox{bottom:10px}#ezbox .t{font-size:17px}#ezbox button{padding:12px 14px}}
  .ezhi{outline:4px solid #d6ab68!important;outline-offset:3px;border-radius:10px;animation:ezp 1.4s ease-in-out infinite;position:relative;z-index:8000}
  @keyframes ezp{50%{outline-color:#f0d49d}}
  #ezbox{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9500;width:min(560px,calc(100% - 20px));background:#26241f;color:#fff;border-radius:16px;padding:16px 18px 14px;box-shadow:0 10px 36px rgba(0,0,0,.35);font-family:'Pretendard Variable',Pretendard,'Malgun Gothic',sans-serif}
  #ezbox .n{font-size:13px;color:#e9cf9f;font-weight:700;margin-bottom:6px}
  #ezbox .t{font-size:18px;line-height:1.55;word-break:keep-all}
  #ezbox .b{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
  #ezbox button{font-family:inherit;font-size:15px;font-weight:600;line-height:1;padding:11px 16px;border-radius:10px;border:0;cursor:pointer;background:#3a3731;color:#fff}
  #ezbox button.go{background:#c79a55;margin-left:auto}
  html.ezbig .side,html.ezbig header.top,html.ezbig .steps,html.ezbig .botbar,html.ezbig #left,html.ezbig #right,html.ezbig #top,html.ezbig #modes,html.ezbig .modal .box{zoom:1.2}
  html.ezbig #ezbox .t{font-size:21px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const bar = document.createElement('div'); bar.id = 'ezbar'; bar.className = PAGE === '3d' ? 'p3d' : 'pq';
  bar.innerHTML = (PAGE === '3d' ? '' : '<button type="button" id="ezGuide" title="눌러야 할 곳을 순서대로 짚어드려요">👆<span> 따라하기</span></button>') + '<button type="button" id="ezHelp" title="처음부터 하나씩 알려드려요 (? 키)">❓<span> 사용법</span></button><button type="button" id="ezBig" title="글씨와 버튼을 크게"></button>';
  const big = () => localStorage.getItem('taven_big') === '1';
  function setBig(v) { localStorage.setItem('taven_big', v ? '1' : '0'); document.documentElement.classList.toggle('ezbig', v); bar.querySelector('#ezBig').classList.toggle('on', v); bar.querySelector('#ezBig').innerHTML = v ? '가-<span> 글씨 보통</span>' : '가+<span> 글씨 크게</span>'; window.dispatchEvent(new Event('resize')); }

  let k = -1, hi = null;
  const vis = el => el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  function find(sel) { for (const s of sel.split(',')) { const el = [...document.querySelectorAll(s.trim())].find(vis); if (el) return el; } return null; }
  function say(t) { try { const u = new SpeechSynthesisUtterance(t.replace(/[❓🎤]/g, '')); u.lang = 'ko-KR'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }
  function clear() { if (hi) hi.classList.remove('ezhi'); hi = null; }
  function close() { clear(); k = -1; const b = document.getElementById('ezbox'); if (b) b.remove(); try { speechSynthesis.cancel(); } catch (e) { } localStorage.setItem('taven_coach_' + PAGE, '1'); }
  function show(i) {
    clear(); k = i; const s = STEPS[i]; if (!s) return close();
    if (s[2] === 'space' && !find(s[0])) { const tb = [...document.querySelectorAll('.side.left button')].find(b => b.textContent.trim() === '공간'); if (tb && !s._r) { tb.click(); s._r = 1; return setTimeout(() => { show(i); s._r = 0; }, 150); } }
    const el = find(s[0]); if (el) { hi = el; el.classList.add('ezhi'); el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    let b = document.getElementById('ezbox'); if (!b) { b = document.createElement('div'); b.id = 'ezbox'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-live', 'polite'); document.body.appendChild(b); }
    const last = i === STEPS.length - 1;
    b.innerHTML = `<div class="n">따라하기 ${i + 1} / ${STEPS.length}</div><div class="t"></div><div class="b">${i ? '<button type="button" data-z="prev">◀ 이전</button>' : ''}<button type="button" data-z="say">🔊 읽어주기</button><button type="button" data-z="end">그만 보기</button><button type="button" class="go" data-z="next">${last ? '다 알았어요 ✓' : '다음 ▶'}</button></div>`;
    b.querySelector('.t').textContent = s[1];
    b.onclick = e => { const z = e.target.dataset && e.target.dataset.z; if (z === 'next') show(k + 1); else if (z === 'prev') show(k - 1); else if (z === 'end') close(); else if (z === 'say') say(s[1]); };
  }
  function ask() {
    let b = document.createElement('div'); b.id = 'ezbox';
    b.innerHTML = '<div class="n">처음이세요?</div><div class="t">하나씩 짚어 드릴게요. 1분이면 누구나 쓸 수 있어요.</div><div class="b"><button type="button" data-z="end">괜찮아요</button><button type="button" class="go" data-z="go">따라하기 시작 ▶</button></div>';
    b.onclick = e => { const z = e.target.dataset && e.target.dataset.z; if (z === 'go') { b.remove(); show(0); } else if (z === 'end') close(); };
    document.body.appendChild(b);
  }
  function video(auto) {
    if (document.getElementById('ezvid')) return; const ob = document.getElementById('ezbox'); if (ob) ob.remove();
    const w = document.createElement('div'); w.id = 'ezvid'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', '1분 사용법 영상');
    w.innerHTML = '<div class="vb"><div class="vh">▶ 1분 사용법 <small>주소 → 벽 → 문 → 가구 → 파티션 → 3D → 견적 → VR 체험</small><button type="button" data-z="x" aria-label="닫기">✕</button></div><div class="vw"><video playsinline preload="auto" controls></video><button type="button" class="snd" data-z="snd" hidden>🔊 소리 켜고 보기</button><button type="button" class="skip" data-z="x" aria-label="영상 건너뛰기">SKIP ▶▶</button></div><div class="vf"><button type="button" data-z="x">건너뛰기</button><button type="button" class="go" data-z="coach">👆 눌러가며 따라하기 ▶</button></div></div>';
    document.body.appendChild(w); const v = w.querySelector('video'), snd = w.querySelector('.snd'); v.src = VID;
    const done = () => { try { v.pause(); } catch (e) { } w.remove(); localStorage.setItem('taven_coach_' + PAGE, '1'); };
    v.addEventListener('error', () => { done(); if (auto) ask(); });
    v.addEventListener('volumechange', () => { if (!v.muted) snd.hidden = true; });
    v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => { }); snd.hidden = false; });
    w.onclick = e => { const z = e.target.dataset && e.target.dataset.z; if (e.target === w || z === 'x') done(); else if (z === 'snd') { v.muted = false; v.currentTime = 0; v.play(); snd.hidden = true; } else if (z === 'coach') { done(); guide(); } };
  }
  function start() {
    const sp = PAGE === '3d' && document.querySelector('#top .sp'), sf = PAGE !== '3d' && matchMedia('(min-width:1100px)').matches && document.querySelector('header.top form.search');
    if (sp) { bar.classList.add('inhdr'); sp.after(bar); } else if (sf) { bar.classList.add('inhdr'); sf.after(bar); } else document.body.appendChild(bar); setBig(big());
    bar.querySelector('#ezHelp').onclick = () => { const b = document.getElementById('ezbox'); if (b) b.remove(); if (PAGE === '3d') show(0); else video(false); };
    bar.querySelector('#ezBig').onclick = () => setBig(!big()); const eg = bar.querySelector('#ezGuide'); if (eg) eg.onclick = () => guide();
    document.addEventListener('keydown', e => { const vv = document.getElementById('ezvid'); if (e.key === 'Escape' && vv) { vv.querySelector('[data-z=x]').click(); return; } if (e.key === 'Escape' && document.getElementById('ezbox')) close(); const tg = (e.target && e.target.tagName) || ''; if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(tg)) { const b = document.getElementById('ezbox'); if (b) b.remove(); show(0); } });
    if (/[?&]guide=1/.test(location.search) && PAGE !== '3d') { localStorage.setItem('taven_coach_' + PAGE, '1'); setTimeout(guide, 1200); }
    else if (!localStorage.getItem('taven_coach_' + PAGE) && !/[?&]nocoach/.test(location.search) && window.top === window) setTimeout(() => { if (!document.getElementById('ezbox')) { if (PAGE === '3d') ask(); else video(true); } }, 900);
  }

  /* ---------- 👆 따라하기 서포터: 지금 눌러야 할 곳을 손가락으로 짚어주고, 누르면 다음으로 ---------- */
  const TOUCH = matchMedia('(pointer:coarse)').matches, CL = TOUCH ? '누르세요' : '클릭하세요';
  const gcss = '#gdRing{position:fixed;z-index:9600;pointer-events:none;border:4px solid #d6ab68;border-radius:12px;box-shadow:0 0 0 4000px rgba(20,18,15,.18),0 0 18px rgba(214,171,104,.9);transition:all .25s ease;animation:gdp 1.3s ease-in-out infinite}@keyframes gdp{50%{border-color:#f3d9a8}}'
    + '#gdHand{position:fixed;z-index:9601;pointer-events:none;width:46px;height:46px;transition:left .25s ease,top .25s ease;animation:gdt 1.1s ease-in-out infinite;filter:drop-shadow(0 3px 5px rgba(0,0,0,.4))}@keyframes gdt{0%,100%{transform:translate(0,0)}50%{transform:translate(-6px,-8px)}}'
    + "#gdBox{position:fixed;z-index:9700;width:min(380px,calc(100vw - 20px));background:#26241f;color:#fff;border-radius:14px;padding:13px 15px 11px;box-shadow:0 10px 30px rgba(0,0,0,.35);font-family:'Pretendard Variable',Pretendard,'Malgun Gothic',sans-serif;transition:top .25s ease,left .25s ease}"
    + '#gdBox .n{font-size:12.5px;color:#e9cf9f;font-weight:700;margin-bottom:4px}#gdBox .t{font-size:16.5px;line-height:1.5;word-break:keep-all}#gdBox .t b{color:#f3d9a8}#gdBox .s{font-size:13px;color:#cfc4b2;margin-top:5px;line-height:1.45;word-break:keep-all}'
    + '#gdBox .b{display:flex;gap:6px;margin-top:10px}#gdBox button{font:inherit;font-size:13.5px;font-weight:600;padding:8px 12px;border-radius:9px;border:0;cursor:pointer;background:#3a3731;color:#fff}#gdBox button.go{background:#c79a55;margin-left:auto}'
    + '#gdBar{display:block;height:4px;background:rgba(255,255,255,.15);border-radius:3px;margin-top:9px;overflow:hidden}#gdBar i{display:block;height:100%;background:#c79a55;transition:width .3s}'
    + 'html.ezbig #gdBox .t{font-size:19px}@media(prefers-reduced-motion:reduce){#gdRing,#gdHand{animation:none}}';
  const gst = document.createElement('style'); gst.textContent = gcss; document.head.appendChild(gst);
  const V = () => { try { return document.getElementById('app').__vue_app__._container._vnode.component.setupState; } catch (e) { return null; } };
  const qv = (...ss) => { for (const s of ss) { const el = [...document.querySelectorAll(s)].find(vis); if (el) return el; } return null; };
  const bt = (re, root) => [...(root || document).querySelectorAll('button')].find(b => vis(b) && re.test(b.textContent.replace(/\s+/g, ' ')));
  const cnt = re => { const s = V(); return s ? s.S.items.filter(o => re.test(o.k)).length : 0; };
  const fr = () => { const f = document.querySelector('.v3d iframe'); try { return f && f.contentDocument; } catch (e) { return null; } };
  let G = null;
  const psig = () => { const s = V(); return s ? JSON.stringify(s.prodPick) + s.S.items.map(o => o.p ? o.p.no : '').join() : ''; };
  const GS = [
    { k: '주소', run(s) { const sr = s.srch;
        if (sr.stage === 'addr') return [qv('header .drop .ditem'), '목록에서 <b>우리 건물</b>을 ' + CL];
        if (sr.stage === 'floor') return [qv('header .drop .ditem'), '<b>몇 층</b>인지 ' + CL];
        if (sr.stage === 'ho') return [qv('header .drop .ditem'), '<b>호실</b>을 ' + CL, '층 전체를 쓰면 맨 위 "층 전체 사용"'];
        if (sr.busy) return [qv('header form.search'), '찾고 있어요... 잠시만요'];
        const fail = /못했|안 돼|없어요|직접/.test(sr.msg || '');
        const py = qv('.blankcard .bco form input');
        if (fail && py) return py.value ? [qv('.blankcard .bco form button'), '<b>방 만들기</b>를 ' + CL] : [py, '주소가 안 나오면 여기에 <b>평수</b>를 숫자로 적으세요', '예: 25 · 도면 사진을 올려도 돼요'];
        const bi = qv('.blankcard .bcf input');
        if (bi) return bi.value.trim() ? [qv('.blankcard .bcf button'), '<b>주소 찾기</b>를 ' + CL] : [bi, '먼저 <b>사무실 주소나 건물명</b>을 적으세요', '예: 센텀사이언스파크 5층 · 주소가 안 나오면 아래 "평수만 적기"'];
        return [qv('header form.search input'), '사무실 <b>주소</b>를 적고 엔터를 누르세요']; },
      done: s => !s.ui.blank && s.S.W > 0 && !s.srch.stage && !s.srch.busy },
    { k: '벽', skip: '벽 필요 없어요', init() { this.b = cnt(/^iwall$/); },
      run(s) { if (/^wall/.test(s.S.mode)) return [qv('.canvas svg.plan'), '도면 위에서 <b>벽을 넣을 곳</b>을 ' + CL, (TOUCH ? '톡' : '클릭') + ' = 점선 폭 전체 · 끌면 원하는 길이'];
        return [bt(/^\s*가로 벽\s*$/) || bt(/가로 벽/), '방을 나눌 벽이 필요하면 <b>가로 벽</b>(또는 옆의 세로 벽)을 ' + CL, '나눌 벽이 없으면 아래 "벽 필요 없어요"']; },
      done(s) { return s.ui.step >= 2 || cnt(/^iwall$/) > this.b; } },
    { k: '문', skip: '문은 이대로', init() { this.b = cnt(/^door$/); },
      run(s) { if (s.S.mode === 'door') return [qv('.canvas svg.plan'), '<b>문을 달 벽</b> 근처를 ' + CL];
        return [bt(/문 추가/), '출입문을 더 달려면 <b>문 추가</b>를 ' + CL, '기본 문이 하나 달려 있어요. 위치는 문을 끌어서 옮겨요']; },
      done(s) { return s.ui.step >= 2 || cnt(/^door$/) > this.b; } },
    { k: '벽 완료', run(s) { if (s.S.mode !== 'select') s.setMode && s.setMode('select'); return [bt(/벽 완료/), '<b>벽 완료 · 다음</b>을 ' + CL]; }, done: s => s.ui.step >= 2 },
    { k: '가구', run(s) { const b = bt(/인원에 맞게 배치/); if (b) return [b, '오른쪽 <b>직원 수</b>를 − + 로 맞추고 <b>인원에 맞게 배치</b>를 ' + CL, '책상과 의자가 알아서 놓여요. 하나씩 넣고 싶으면 아래 "가구 직접 고르고 배치"에서 + 를 눌러요'];
        return [bt(/가구 고르기/), '<b>가구 고르기</b>를 ' + CL]; }, done: s => s.seats > 0 },
    { k: '제품 고르기', skip: '제품은 나중에', init() { this.b = psig(); this.sc = 0; },
      run(s) { const m = qv('.prodsheet');
        if (m) { if (psig() !== this.b) return [bt(/^\s*완료\s*$/, m), '잘했어요! <b>완료</b>를 ' + CL, '다른 책상도 하나씩 눌러서 다른 제품으로 바꿀 수 있어요'];
          const sc = m.querySelector('.pscope'); if (sc && !this.sc) { this.sc = 1; this.st = Date.now(); }
          if (sc && Date.now() - this.st < 4500) return [sc, '<b>전부 바꿀지, 이것만 바꿀지</b> 골라요', '처음엔 전부 똑같이 바뀌어요 · 이 책상만 다르게 하려면 "고른 것만"'];
          return [m.querySelector('.pc .pimg'), '마음에 드는 <b>제품 사진</b>을 ' + CL, '누르면 도면 색과 3D 모양이 그 제품처럼 바뀌어요']; }
        const pb = qv('.prodb'); if (pb) return [pb, '위에 생긴 <b>TAVEN 제품</b> 버튼을 ' + CL, '진짜 TAVEN 제품 중에서 고를 수 있어요'];
        const i = s.S.items.findIndex(o => o.k === 'desk'); const d = i >= 0 ? qv('.canvas svg.plan g[data-i="' + i + '"]') : null;
        return [d || qv('.canvas svg.plan'), '도면에서 <b>책상 하나</b>를 ' + CL, '누른 책상을 원하는 TAVEN 제품으로 바꿀 수 있어요']; },
      done(s) { return psig() !== this.b && !s.ui.prod; } },
    { k: '가구 완료', run() { return [bt(/가구 완료|다음 →/), '마음에 들면 <b>가구 완료 · 다음</b>을 ' + CL, '가구는 끌어서 옮길 수 있어요']; }, done: s => s.ui.step >= 3 },
    { k: '파티션', skip: '파티션 필요 없어요', init() { this.b = cnt(/^h?wall$/); },
      run(s) { if (s.S.placing) return [qv('.canvas svg.plan'), '도면에서 <b>책상 앞이나 사이</b>를 ' + CL];
        const b = [...document.querySelectorAll('button')].find(x => vis(x) && /놓기/.test(x.textContent) && /커버/.test(x.textContent));
        return b ? [b, '추천 파티션의 <b>놓기</b>를 ' + CL, '반커버는 책상 위, 풀커버는 바닥부터 막아요'] : [bt(/파티션 고르기/), '<b>파티션 고르기</b>를 ' + CL]; },
      done(s) { return s.ui.fin || cnt(/^h?wall$/) > this.b; } },
    { k: '파티션 완료', run(s) { return [bt(/파티션 완료/) || bt(/^\s*완료\s*$/), '<b>파티션 완료</b>를 ' + CL]; }, done: s => s.ui.fin },
    { k: '3D', run() { return [qv('.go3d') || bt(/3D로 보기/), '<b>3D로 보기</b>를 ' + CL, '입체로 바로 확인해요']; }, done: s => !!s.ui.v3d },
    { k: '둘러보기', run() { const d = fr(), w = d && d.querySelector('[data-view=walk]'); return [w, '<b>🚶 둘러보기</b>를 ' + CL, '사무실 안에 들어가서 직접 걸어볼 수 있어요']; },
      done() { const d = fr(), w = d && d.querySelector('[data-view=walk]'); return !!(w && w.classList.contains('on')); } },
    { k: '걸어보기', skip: '다음으로', init() { this.mv = 0; this.hk = null; },
      run() { const d = fr(); const en = d && d.querySelector('#wEnter'); if (en && !en.hidden) { const b = [...en.querySelectorAll('#wBtn, #wGo')].find(x => x.offsetParent !== null); return [b, '<b>' + (b ? b.textContent : '들어가기') + '</b>를 ' + CL, '처음엔 버튼으로 천천히 걸어보는 게 쉬워요']; }
        if (d && this.hk !== d) { this.hk = d; d.addEventListener('pointerdown', ev => { if (ev.target.closest && ev.target.closest('#walk button, #joy')) this.mv++; }, true); }
        const up = d && [...d.querySelectorAll('#walk [data-w=f], #joy')].find(x => x.offsetParent !== null);
        return [up, (up && up.id === 'joy' ? '<b>동그라미</b>를 위로 끌면' : '<b>▲ 앞</b> 버튼을 누르면') + ' 앞으로 걸어가요. 한번 해보세요!', '◀ ▶ 옆으로 · ▼ 뒤로 · 빈 곳을 끌면 고개를 돌려요 · 가구를 끌면 옮겨져요']; },
      done() { return this.mv >= 2; } },
    { k: '도면으로', run() { return [bt(/2D 도면으로/), '다 둘러봤으면 <b>← 2D 도면으로</b>를 ' + CL]; }, done: s => !s.ui.v3d },
    { k: '견적', run() { return [qv('.cta-top') || bt(/견적 상담/), '<b>견적 상담</b>을 ' + CL, '지금 만든 배치도와 품목이 함께 전달돼요']; }, done: s => !!s.ui.lead },
    { k: '상담', run(s) { const m = qv('.modal'), L = s.lead; if (!m) return [null, ''];
        const ip = m.querySelectorAll('input');
        if (!L.name.trim()) return [ip[0], '<b>이름 / 회사명</b>을 적으세요'];
        if (!L.tel.trim()) return [ip[1], '<b>연락처</b>를 적으세요'];
        if (!this.ty) { this.ty = 1; this.tt = Date.now(); }
        if (Date.now() - this.tt < 3500 && !L.agree) return [m.querySelector('select'), '<b>원하는 상담</b>을 고르세요', '"VR 증강현실 체험 (방문)"을 고르면 현장에서 VR로 우리 사무실을 미리 걸어볼 수 있어요'];
        if (!L.agree) return [m.querySelector('input[type=checkbox]'), '<b>개인정보 동의</b>에 체크하세요'];
        return [bt(/상담 요청하기/, m), '<b>상담 요청하기</b>를 ' + CL, '내용이 복사되고 문의 게시판이 열려요. 붙여넣고 비밀글로 등록하면 끝']; },
      done(s) { return this.sent || !s.ui.lead; } }
  ];
  document.addEventListener('click', e => { if (G && GS[G.i] && GS[G.i].k === '상담' && e.target.closest('button') && /상담 요청하기/.test(e.target.closest('button').textContent)) { const L = V() && V().lead; if (L && L.name && L.tel && L.agree) { GS[G.i].sent = 1; G.sent = 1; } } }, true);
  function gEls() { let r = document.getElementById('gdRing'); if (!r) { r = document.createElement('div'); r.id = 'gdRing'; document.body.appendChild(r);
      const h = document.createElement('div'); h.id = 'gdHand'; h.innerHTML = TOUCH ? '<svg viewBox="0 0 48 48" width="46" height="46"><text x="4" y="40" font-size="38">👆</text></svg>' : '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M5 3l14 7-6 2-2 6z" fill="#fff" stroke="#222" stroke-width="1.6" stroke-linejoin="round"/></svg>'; document.body.appendChild(h);
      const b = document.createElement('div'); b.id = 'gdBox'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-live', 'polite'); document.body.appendChild(b);
      b.onclick = e => { const z = e.target.dataset && e.target.dataset.g; if (z === 'stop') gStop(); else if (z === 'skip') gNext(); else if (z === 'say') say(b.querySelector('.t').textContent + ' ' + (b.querySelector('.s') ? b.querySelector('.s').textContent : '')); }; }
    return [r, document.getElementById('gdHand'), document.getElementById('gdBox')]; }
  function gNext() { if (!G) return; G.i++; G.last = null; const s = GS[G.i]; if (s) { s.w = 0; s.ty = 0; s.sent = 0; s.init && s.init(); } }
  function gStop(fin) { const sent = G && G.sent; if (G) clearInterval(G.tm); G = null; ['gdRing', 'gdHand'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); });
    const b = document.getElementById('gdBox'); if (!b) return; if (!fin) return b.remove();
    b.style.left = '50%'; b.style.top = 'auto'; b.style.bottom = '20px'; b.style.transform = 'translateX(-50%)';
    b.innerHTML = '<div class="n">끝까지 완성 🎉</div><div class="t">' + (sent ? '배치도 만들기부터 상담 요청까지 모두 마쳤어요. 현장 방문 때 VR로 미리 걸어보세요!' : '배치도를 끝까지 만들었어요. 상담이 필요하면 언제든 위의 견적 상담을 눌러주세요.') + '</div><div class="b"><button type="button" class="go" data-g="stop">닫기</button></div>'; }
  function gTick() { const s = V(); if (!s || !G) return; let st = GS[G.i]; let n = 0;
    while (st && st.done(s) && n++ < 3) { gNext(); st = GS[G.i]; }
    if (!st) return gStop(true);
    let [el, t, sub] = st.run(s) || []; const [ring, hand, box] = gEls();
    let r = null; if (el) { r = el.getBoundingClientRect(); if (el.ownerDocument !== document) { const f = document.querySelector('.v3d iframe').getBoundingClientRect(); r = { left: r.left + f.left, top: r.top + f.top, width: r.width, height: r.height, right: r.right + f.left, bottom: r.bottom + f.top }; }
      if (!r.width) r = null; }
    if (el && el !== G.last) { G.last = el; if (el.ownerDocument === document && r && (r.top < 60 || r.bottom > innerHeight - 20)) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    if (r) { const big = r.width > innerWidth * 0.5 && r.height > innerHeight * 0.4; ring.style.display = 'block'; Object.assign(ring.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px', boxShadow: big ? '0 0 18px rgba(214,171,104,.9)' : '' });
      hand.style.display = 'block'; const hx = big ? r.left + r.width / 2 : r.left + Math.min(r.width * 0.6, r.width - 8), hy = big ? r.top + r.height / 2 : r.top + r.height * 0.55; hand.style.left = hx + 'px'; hand.style.top = hy + 'px'; }
    else { ring.style.display = 'none'; hand.style.display = 'none'; }
    const key = G.i + '|' + t + '|' + sub; if (box.dataset.k !== key) { box.dataset.k = key;
      box.innerHTML = '<div class="n">따라하기 ' + (G.i + 1) + ' / ' + GS.length + ' · ' + st.k + '</div><div class="t">' + (t || '') + '</div>' + (sub ? '<div class="s">' + sub + '</div>' : '') + '<span id="gdBar"><i style="width:' + Math.round(G.i / GS.length * 100) + '%"></i></span><div class="b"><button type="button" data-g="say">🔊</button><button type="button" data-g="stop">그만하기</button>' + (st.skip ? '<button type="button" class="go" data-g="skip">' + st.skip + ' ›</button>' : '') + '</div>'; }
    const bw = box.offsetWidth, bh = box.offsetHeight; let bx, by;
    if (r && !(r.width > innerWidth * 0.5 && r.height > innerHeight * 0.4)) { bx = Math.min(innerWidth - bw - 10, Math.max(10, r.left + r.width / 2 - bw / 2)); by = r.bottom + 52 + bh < innerHeight ? r.bottom + 52 : r.top - bh - 16; if (by < 8) by = Math.min(innerHeight - bh - 10, r.bottom + 52); }
    else { bx = (innerWidth - bw) / 2; by = innerHeight - bh - 16; }
    box.style.transform = ''; box.style.bottom = 'auto'; box.style.left = bx + 'px'; box.style.top = by + 'px'; }
  function guide() { if (PAGE === '3d') return show(0); clear(); const ob = document.getElementById('ezbox'); if (ob) ob.remove(); gStop(); localStorage.setItem('taven_coach_' + PAGE, '1');
    G = { i: 0, tm: 0, last: null }; GS.forEach(s => { s.w = 0; s.ty = 0; s.sent = 0; }); GS[0].init && GS[0].init(); G.tm = setInterval(gTick, 220); gTick(); }
  window.tavenEasy = { show, close, setBig, video, guide };
  if (document.readyState === 'complete') setTimeout(start, 600); else window.addEventListener('load', () => setTimeout(start, 600));
})();
