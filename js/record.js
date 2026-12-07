/* 타닥 — 내 기록. 이 기기(localStorage)에 저장된 기록만 보여 줘요. */
(function () {
  const { $, recs, fmtT } = TD;
  const MODES = [['jari', '자리 연습'], ['word', '낱말 연습'], ['short', '짧은 글'], ['long', '긴 글'], ['test', '타수 측정'], ['game', '낱말 게임'], ['pilsa', '필사'], ['exam', '급수 시험'], ['dict', '받아쓰기'], ['code', '코딩 타자'], ['weak', '약점 글쇠']];
  const LN = { ko: '한글', en: '영문' };
  let lang = 'ko', mode = 'test';
  const d2 = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const val = r => r.m === 'game' ? (r.score || 0) : (r.cpm || 0);

  function draw() {
    const all = recs().filter(r => r.l === lang);
    document.querySelectorAll('[data-lang-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.langBtn === lang));
    // 모드별 요약
    $('#sum').innerHTML = MODES.map(([m, n]) => {
      const a = all.filter(r => r.m === m), b = a.reduce((x, r) => Math.max(x, val(r)), 0);
      const rec = a.slice(-5), avg = rec.length ? Math.round(rec.reduce((x, r) => x + val(r), 0) / rec.length) : 0;
      return `<button type="button" class="sc${m === mode ? ' on' : ''}" data-m="${m}"><span>${n}</span><b>${b ? b.toLocaleString() : '–'}</b><small>${m === 'game' ? '최고 점수' : '최고 타수'} · ${a.length}번${a.length ? ` · 최근 평균 ${avg.toLocaleString()}` : ''}</small></button>`;
    }).join('');
    const a = all.filter(r => r.m === mode);
    chart(a.slice(-40));
    $('#tbl').innerHTML = a.length ? `<table class="tbl"><thead><tr><th>날짜</th><th>${mode === 'game' ? '점수' : '타수'}</th><th>정확도</th><th>시간</th><th>내용</th></tr></thead><tbody>`
      + a.slice(-60).reverse().map(r => `<tr><td>${d2(r.t)}</td><td><b>${val(r).toLocaleString()}</b></td><td>${r.acc != null ? r.acc + '%' : '–'}</td><td>${r.ms ? fmtT(r.ms) : '–'}</td><td>${String(r.n || '').replace(/[<>&]/g, '')}</td></tr>`).join('') + '</tbody></table>'
      : `<p class="mut">아직 ${LN[lang]} ${MODES.find(x => x[0] === mode)[1]} 기록이 없어요. 한 번 해 보면 여기에 쌓여요.</p>`;
  }
  function chart(a) {
    const el = $('#chart');
    if (a.length < 2) { el.innerHTML = '<p class="mut small" style="margin:0">기록이 2개 이상 쌓이면 실력 변화 그래프가 나와요.</p>'; return; }
    const W = 640, H = 220, P = 34, v = a.map(val), mx = Math.max(...v) * 1.1 || 1;
    const x = i => P + i * (W - P - 12) / (a.length - 1), y = n => H - 24 - n / mx * (H - 40);
    const ticks = [0, .25, .5, .75, 1].map(f => Math.round(mx * f / 10) * 10);
    const pts = v.map((n, i) => `${x(i).toFixed(1)},${y(n).toFixed(1)}`).join(' ');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="최근 ${a.length}번 기록 그래프">
${ticks.map(t => `<line x1="${P}" x2="${W - 8}" y1="${y(t)}" y2="${y(t)}" class="gl"/><text x="${P - 6}" y="${y(t) + 4}" text-anchor="end" class="gt">${t}</text>`).join('')}
<polyline points="${pts}" class="pl"/>${v.map((n, i) => `<circle cx="${x(i)}" cy="${y(n)}" r="3.5" class="pc"><title>${d2(a[i].t)} · ${n}</title></circle>`).join('')}
<text x="${P}" y="${H - 4}" class="gt">처음</text><text x="${W - 8}" y="${H - 4}" text-anchor="end" class="gt">최근</text></svg>`;
  }
  $('#sum').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; draw(); } });
  document.querySelectorAll('[data-lang-btn]').forEach(b => b.addEventListener('click', () => { lang = b.dataset.langBtn; draw(); }));
  $('#csv').addEventListener('click', () => {
    const rows = [['날짜', '언어', '연습', '타수', '점수', '정확도', '시간(초)', '내용']].concat(recs().map(r => [new Date(r.t).toLocaleString('ko-KR'), LN[r.l], (MODES.find(m => m[0] === r.m) || [, r.m])[1], r.cpm || '', r.score || '', r.acc ?? '', r.ms ? Math.round(r.ms / 1000) : '', r.n || '']));
    const csv = '﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'tadak-records.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $('#clear').addEventListener('click', () => {
    if (!confirm('이 기기에 저장된 타자 기록을 모두 지울까요? 지우면 되돌릴 수 없어요.')) return;
    localStorage.removeItem('tadak-rec'); draw(); TD.toast('기록을 지웠어요');
  });
  // 가장 최근에 한 연습을 먼저 보여 줘요
  const lastRec = recs().slice(-1)[0];
  if (lastRec) { lang = lastRec.l; mode = lastRec.m; }
  draw();
})();
