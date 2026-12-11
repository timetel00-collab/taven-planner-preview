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
  bar.innerHTML = '<button type="button" id="ezHelp" title="처음부터 하나씩 알려드려요 (? 키)">❓<span> 사용법</span></button><button type="button" id="ezBig" title="글씨와 버튼을 크게"></button>';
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
    w.innerHTML = '<div class="vb"><div class="vh">▶ 1분 사용법 <small>주소 → 벽 → 문 → 가구 → 파티션 → 3D → 견적 → VR 체험</small><button type="button" data-z="x" aria-label="닫기">✕</button></div><div class="vw"><video playsinline preload="auto" controls></video><button type="button" class="snd" data-z="snd" hidden>🔊 소리 켜고 보기</button><button type="button" class="skip" data-z="x" aria-label="영상 건너뛰기">SKIP ▶▶</button></div><div class="vf"><button type="button" data-z="x">건너뛰기</button><button type="button" class="go" data-z="coach">화면에서 하나씩 따라하기 ▶</button></div></div>';
    document.body.appendChild(w); const v = w.querySelector('video'), snd = w.querySelector('.snd'); v.src = VID;
    const done = () => { try { v.pause(); } catch (e) { } w.remove(); localStorage.setItem('taven_coach_' + PAGE, '1'); };
    v.addEventListener('error', () => { done(); if (auto) ask(); });
    v.addEventListener('volumechange', () => { if (!v.muted) snd.hidden = true; });
    v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => { }); snd.hidden = false; });
    w.onclick = e => { const z = e.target.dataset && e.target.dataset.z; if (e.target === w || z === 'x') done(); else if (z === 'snd') { v.muted = false; v.currentTime = 0; v.play(); snd.hidden = true; } else if (z === 'coach') { done(); show(0); } };
  }
  function start() {
    const sp = PAGE === '3d' && document.querySelector('#top .sp'), sf = PAGE !== '3d' && matchMedia('(min-width:1100px)').matches && document.querySelector('header.top form.search');
    if (sp) { bar.classList.add('inhdr'); sp.after(bar); } else if (sf) { bar.classList.add('inhdr'); sf.after(bar); } else document.body.appendChild(bar); setBig(big());
    bar.querySelector('#ezHelp').onclick = () => { const b = document.getElementById('ezbox'); if (b) b.remove(); if (PAGE === '3d') show(0); else video(false); };
    bar.querySelector('#ezBig').onclick = () => setBig(!big());
    document.addEventListener('keydown', e => { const vv = document.getElementById('ezvid'); if (e.key === 'Escape' && vv) { vv.querySelector('[data-z=x]').click(); return; } if (e.key === 'Escape' && document.getElementById('ezbox')) close(); const tg = (e.target && e.target.tagName) || ''; if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(tg)) { const b = document.getElementById('ezbox'); if (b) b.remove(); show(0); } });
    if (!localStorage.getItem('taven_coach_' + PAGE) && !/[?&]nocoach/.test(location.search) && window.top === window) setTimeout(() => { if (!document.getElementById('ezbox')) { if (PAGE === '3d') ask(); else video(true); } }, 900);
  }
  window.tavenEasy = { show, close, setBig, video };
  if (document.readyState === 'complete') setTimeout(start, 600); else window.addEventListener('load', () => setTimeout(start, 600));
})();
