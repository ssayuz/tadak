/* 타닥 — 반 대항 순위표. 학생들이 시험 프로그램으로 받은 증서(.tadakcert·링크)를 모아 서명을 확인하고 순위를 매겨요.
   모두 이 브라우저 안에서만 처리하고 아무 데도 보내지 않아요. */
(function () {
  const { $, toast, gradeById } = TD;
  const list = new Map(); // 일련번호 → 결과
  const bad = [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cls = d => [d.o, d.c].filter(Boolean).join(' ') || '(소속 없음)';
  const examKey = d => `${d.t}|${d.g}`;
  const ymd = s => { const d = new Date(s); return isNaN(d) ? '' : `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; };

  // 글에서 증서 토큰을 모두 찾아요 (링크 여러 개를 한꺼번에 붙여 넣어도 돼요)
  function tokens(text) {
    return String(text).split(/\s+/).map(x => x.trim()).filter(x => x.includes('cert.html#') || /^VAEB[\w-]{60,}$/.test(x));
  }
  async function add(text, from) {
    const ts = tokens(text);
    if (!ts.length) { bad.push(from + ' (증서 링크가 없어요)'); return 0; }
    let n = 0;
    for (const t of ts) {
      const r = await TDV.check(t);
      if (!r.ok) { bad.push(from + (r.why === 'sig' ? ' (위조되었거나 손상된 증서)' : ' (읽을 수 없는 증서)')); continue; }
      r.d._t = t.split('#').pop();
      if (!list.has(r.d.s)) n++;
      list.set(r.d.s, r.d);
    }
    return n;
  }
  async function files(fs) {
    let n = 0;
    for (const f of fs) n += await add(await f.text(), f.name);
    toast(`${n}명을 더했어요`); draw();
  }

  function draw() {
    const all = [...list.values()];
    $('#k-empty').hidden = all.length > 0; $('#k-out').hidden = !all.length;
    $('#k-bad').hidden = !bad.length;
    $('#k-badl').innerHTML = bad.map(b => `<li>${esc(b)}</li>`).join('');
    if (!all.length) return;
    // 시험 고르기 (같은 시험끼리 비교해야 공정해요)
    const sel = $('#k-exam'), keep = sel.value;
    const exams = [...new Map(all.map(d => [examKey(d), `${d.t} (${gradeById(d.g).ko})`])).entries()];
    sel.innerHTML = '<option value="">모든 시험</option>' + exams.map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('');
    sel.value = exams.some(([k]) => k === keep) ? keep : '';
    const rows = all.filter(d => !sel.value || examKey(d) === sel.value);
    const by = $('#k-sort').value;
    rows.sort((a, b) => by === 'acc' ? b.acc - a.acc || b.cpm - a.cpm : by === 'name' ? a.n.localeCompare(b.n, 'ko') : b.cpm - a.cpm || b.acc - a.acc);
    // 요약
    const pass = rows.filter(d => d.p).length, avg = k => rows.length ? Math.round(rows.reduce((a, d) => a + d[k], 0) / rows.length * 10) / 10 : 0;
    $('#k-n').textContent = rows.length + '명';
    $('#k-pass').textContent = `${pass}명 (${rows.length ? Math.round(pass * 100 / rows.length) : 0}%)`;
    $('#k-cpm').textContent = Math.round(avg('cpm')).toLocaleString();
    $('#k-acc').textContent = avg('acc') + '%';
    // 개인 순위 (같은 타수는 같은 등수)
    let rank = 0, prev = null;
    $('#k-body').innerHTML = rows.map((d, i) => {
      const v = by === 'acc' ? d.acc : d.cpm; if (by === 'name') rank = i + 1; else if (v !== prev) { rank = i + 1; prev = v; }
      const g = gradeById(d.g);
      return `<tr class="${d.p ? 'ok' : 'no'}"><td>${rank}</td><td><b>${esc(d.n)}</b></td><td>${esc(d.o)}</td><td>${esc(d.c)}</td><td>${esc(d.i)}</td><td>${esc(g.ko)}</td><td>${d.cpm.toLocaleString()}</td><td>${d.acc}%</td><td>${d.p ? '합격' : '불합격'}</td><td>${ymd(d.d)}</td><td><a href="cert.html#" data-s="${esc(d.s)}">${esc(d.s)}</a></td></tr>`;
    }).join('');
    // 반 대항: 소속·학년반별 평균
    const G = new Map();
    rows.forEach(d => { const k = cls(d), x = G.get(k) || { k, n: 0, cpm: 0, acc: 0, p: 0, top: 0 }; x.n++; x.cpm += d.cpm; x.acc += d.acc; x.p += d.p ? 1 : 0; x.top = Math.max(x.top, d.cpm); G.set(k, x); });
    const gs = [...G.values()].map(x => ({ ...x, cpm: Math.round(x.cpm / x.n), acc: Math.round(x.acc / x.n * 10) / 10 })).sort((a, b) => b.cpm - a.cpm);
    $('#k-cls').hidden = gs.length < 2;
    $('#k-cbody').innerHTML = gs.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(x.k)}</b></td><td>${x.n}명</td><td>${x.cpm.toLocaleString()}</td><td>${x.acc}%</td><td>${Math.round(x.p * 100 / x.n)}%</td><td>${x.top.toLocaleString()}</td></tr>`).join('');
  }

  function csv() {
    const all = [...list.values()].sort((a, b) => b.cpm - a.cpm);
    const q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const head = ['이름', '소속', '학년·반', '수험번호', '시험', '급수', '평균 타수', '정확도', '결과', '응시 일시', '일련번호'];
    const body = all.map(d => [d.n, d.o, d.c, d.i, d.t, gradeById(d.g).ko, d.cpm, d.acc, d.p ? '합격' : '불합격', d.d, d.s].map(q).join(','));
    const blob = new Blob(['﻿' + [head.map(q).join(',')].concat(body).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `타닥_순위표_${all.length}명.csv`; a.click();
  }

  $('#k-open').addEventListener('click', () => $('#k-file').click());
  $('#k-file').addEventListener('change', e => { files([...e.target.files]); e.target.value = ''; });
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files.length) files([...e.dataTransfer.files]); });
  $('#k-add').addEventListener('click', async () => { const n = await add($('#k-paste').value, '붙여 넣은 링크'); $('#k-paste').value = ''; toast(`${n}명을 더했어요`); draw(); });
  $('#k-exam').addEventListener('change', draw);
  $('#k-sort').addEventListener('change', draw);
  $('#k-csv').addEventListener('click', csv);
  $('#k-print').addEventListener('click', () => window.print());
  $('#k-clear').addEventListener('click', () => { if (!confirm('모은 증서를 모두 지울까요?')) return; list.clear(); bad.length = 0; draw(); });
  // 일련번호를 누르면 그 학생 증서를 새 창으로
  $('#k-body').addEventListener('click', e => {
    const a = e.target.closest('a[data-s]'); if (!a) return; e.preventDefault();
    const d = list.get(a.dataset.s); if (d && d._t) window.open('cert.html#' + d._t, '_blank');
  });
  draw();
})();
