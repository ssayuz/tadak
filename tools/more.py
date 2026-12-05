# 테마(.tadakt)·기록 다시 보기(.tadakr)·묶음 팩(.tadakp) 페이지 — build.py가 pilsa.py를 거쳐 읽어요

THEME_FAQ = [
    ('잠긴 테마는 어떻게 여나요?', '타수 측정·짧은 글·긴 글 연습에서 낸 <b>최고 타수</b>가 기준이에요. 숲 100타, 바다 200타, 노을 300타, 금박 400타, 네온 500타가 되면 하나씩 열려요.'),
    ('잠긴 테마와 같은 색을 직접 만들어도 되나요?', '네. 테마 만들기에서 어떤 색이든 골라 내 테마로 쓸 수 있어요. 타수를 올려서 여는 건 기본 테마를 모으는 재미예요.'),
    ('.tadakt 파일은 무엇인가요?', '테마 만들기에서 만든 색과 글꼴을 담은 타닥 전용 파일이에요. 친구에게 보내면 <a href="file.html">파일 열기</a>나 이 화면에서 열어 똑같은 테마를 입힐 수 있어요. 메모장으로 고치면 열리지 않아요.'),
    ('테마는 어디에 저장되나요?', '지금 쓰는 브라우저에만 저장돼요. 다른 기기에서도 쓰려면 .tadakt 파일로 저장해서 옮기세요.'),
]
REPLAY_FAQ = [
    ('.tadakr 기록 파일에는 무엇이 들어 있나요?', '연습한 글, 내가 친 글, 줄마다 타수·정확도·걸린 시간, 그리고 글쇠를 누를 때마다 바뀐 입력 칸 내용과 시각이 들어 있어요. 그래서 친 과정을 그대로 다시 볼 수 있어요.'),
    ('어떤 연습에서 기록 파일을 받을 수 있나요?', '짧은 글, 긴 글, 타수 측정(한글·영문)이 끝나면 결과 화면에 <b>다시 보기·상세 리포트</b>와 <b>기록 파일 저장</b> 단추가 나와요. 가장 최근 연습 하나는 이 기기에 자동으로 남아요.'),
    ('기록 파일로 무엇을 할 수 있나요?', '선생님에게 숙제로 보내거나, 지난달 기록과 이번 달 기록을 비교하거나, 대회 기록을 남겨 둘 수 있어요. 받은 사람은 이 화면에서 열어 친 과정을 그대로 봐요.'),
    ('기록 파일을 고칠 수 있나요?', '아니요. .tadakr은 검사값이 붙은 타닥 전용 파일이라 메모장으로 고치면 열리지 않아요. (보안 암호화는 아니니 중요한 시험 증빙으로는 쓰지 마세요.)'),
]


def build_theme():
    cols = [('bg', '바탕'), ('ink', '글자'), ('card', '연습 칸'), ('acc', '강조·단추'), ('key', '지금 칠 글자'), ('ok', '맞은 글자'), ('bad', '틀린 글자')]
    body = f'''<section class="pg"><div class="wrap"><div class="pghd"><div><h1>🎨 테마</h1><p class="lead">타수를 올리면 새 테마가 열려요. 마음에 드는 색이 없으면 직접 만들어 <b>.tadakt</b> 파일로 친구와 나눠 쓰세요.</p></div></div>
<div class="tbest"><span>내 최고 타수 <b id="t-best">0타</b></span><span class="tmeter"><i id="t-meter"></i></span><span class="mut" id="t-next"></span><a class="btn sm" href="test.html">⏱️ 타수 올리러 가기</a></div>
<div class="tcards" id="t-list"></div>
<div id="t-minew" hidden><h2>내 테마</h2><div class="tcards" id="t-mine"></div><button class="lnk" id="t-del" type="button">내 테마 목록 지우기</button></div>
<h2 style="margin-top:28px">🖌️ 테마 만들기</h2>
<div class="ted"><div><div class="erow"><label class="f">이름 <input id="tt-name" maxlength="30" placeholder="예: 우리 반 테마"></label><label class="f">만든 이 <input id="tt-author" maxlength="40" placeholder="선택"></label></div>
<div class="tcols">{''.join(f'<label><input type="color" id="c-{k}">{n}</label>' for k, n in cols)}</div>
<label class="f">글꼴 <select id="tt-font"><option value="sans">고딕 (본고딕)</option><option value="serif">명조 (본명조)</option></select></label>
<p class="warnc" id="tt-warn"></p>
<div class="btns" style="margin-top:12px"><button class="btn" id="tt-use" type="button">🎨 이 테마 입히기</button><button class="btn ghost" id="tt-save" type="button">💾 .tadakt 저장</button><button class="btn ghost" id="tt-open" type="button">📂 .tadakt 열기</button><input type="file" id="tt-file" accept=".tadakt" hidden><button class="lnk" id="tt-reset" type="button">기본 색으로</button></div></div>
<div class="tlive" aria-label="미리보기"><div class="in" id="tl"><div class="nav2"><span class="on">짧은 글</span><span>긴 글</span><span>타수 측정</span></div>
<div class="bx"><div class="st"><div>현재 타수<b>312</b></div><div>정확도<b>98.6%</b></div></div>
<div class="tgt"><span style="color:var(--ok)">죽는 날까지 하늘을 </span><span style="color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,transparent)">울</span><span style="box-shadow:inset 0 -3px 0 var(--key)">러</span><span>러</span></div></div>
<span class="btn sm">다시 하기</span> <a href="#" onclick="return false">글자 링크</a></div></div></div></div></section>
<section class="band"><div class="wrap cols"><div><h2>테마 고르는 요령</h2><ul class="tips"><li><b>오래 연습할 땐</b> 바탕과 글자 대비가 너무 강하지 않은 종이·숲 테마가 눈이 편해요.</li><li><b>밤에는</b> 밤·금박·네온처럼 어두운 테마를 써 보세요.</li><li><b>필사할 땐</b> 명조 글꼴을 고르면 책을 옮겨 쓰는 느낌이 나요.</li><li><b>맞음·틀림 색</b>은 서로 확실히 달라야 실수가 눈에 잘 들어와요. 색이 비슷하면 위에 경고가 나와요.</li></ul></div>
<div><h2>자주 묻는 질문</h2>{faq_html(THEME_FAQ)}</div></div></section>'''
    layout('theme.html', f'타자 연습 테마 — 타수 올려서 여는 테마, 나만의 테마 만들기 | {S["name"]}', '타수를 올리면 열리는 타자 연습 테마와 테마 만들기. 만든 테마는 .tadakt 파일로 저장해 친구와 나눠 써요.',
           body, ['core.js', 'tadakfile.js', 'themes.js'], [faq_ld(THEME_FAQ)])


def build_replay():
    body = f'''<section class="pg"><div class="wrap"><div class="pghd"><div><h1>📼 기록 다시 보기</h1><p class="lead">연습 기록 파일(<b>.tadakr</b>)을 열면 내가 친 과정을 글쇠 하나하나 그대로 다시 보여 주고, 줄마다 타수·자주 틀린 글자·오래 멈춘 곳을 정리한 상세 리포트를 만들어요.</p></div></div>
<div class="noprint"><div class="drop" id="r-drop" role="button" tabindex="0" aria-label=".tadakr 파일 고르기"><div><p class="ic">📼</p><b>.tadakr 기록 파일을 끌어다 놓거나 눌러서 고르세요</b><p class="mut small">짧은 글·긴 글·타수 측정 결과 화면에서 받을 수 있어요</p></div></div>
<input type="file" id="r-file" accept=".tadakr" hidden><p><button class="btn ghost" id="r-last" type="button" hidden>🕘 마지막 연습 불러오기</button></p></div>
<section id="rp" hidden><div class="rph"><div><h2 id="r-title"></h2><p class="mut" id="r-sub"></p></div><div class="btns noprint"><button class="btn ghost" id="r-save" type="button">💾 .tadakr 저장</button><button class="btn ghost" id="r-print" type="button">🖨️ 리포트 인쇄</button></div></div>
<div class="player"><div class="stats"><div><span>지금 타수</span><b id="p-now">0</b></div><div><span>줄</span><b id="p-line">-</b></div><div><span>시간</span><b id="p-time">0:00</b></div></div>
<p class="mut small" id="p-prev" style="min-height:1.5em;margin:0"></p><div class="tgt" id="p-tgt"></div><div class="typed" id="p-typed"></div><p class="mut small" id="p-next" style="min-height:1.5em;margin:6px 0 0"></p>
<div class="ctl"><button class="btn" id="p-play" type="button">▶ 재생</button><button class="btn ghost sm" id="p-back" type="button">⏮ 앞 줄</button><button class="btn ghost sm" id="p-fwd" type="button">다음 줄 ⏭</button>
<label class="f">빠르기 <select id="p-speed"><option value="0.5">0.5배</option><option value="1" selected>1배</option><option value="2">2배</option><option value="4">4배</option><option value="8">8배</option></select></label><input type="range" id="p-seek" min="0" max="1000" value="0" aria-label="재생 위치"></div>
<p class="mut small" style="margin:8px 0 0">스페이스 바로 재생·멈춤. 아래 표에서 줄을 누르면 그 줄부터 다시 봐요.</p></div>
<h2>상세 리포트</h2><p class="xexam" id="r-exam" hidden></p><div class="rgrid" id="r-grid"></div>
<h3 style="margin-top:18px">줄마다 타수</h3><div class="rchart" id="r-chart"></div>
<div class="cols" style="margin-top:18px"><div><h3>자주 틀린 글자</h3><div class="miss" id="r-miss"></div></div><div><h3>오래 멈춘 곳</h3><ul class="tips" id="r-gap"></ul></div></div>
<h3 style="margin-top:18px">이렇게 연습해 보세요</h3><ul class="tips" id="r-tips"></ul>
<h3 style="margin-top:18px">줄별 기록</h3><div style="overflow-x:auto"><table class="rtbl"><thead><tr><th class="num">#</th><th>친 글 (빨간 글자 = 틀림)</th><th class="num">타수</th><th class="num">정확도</th><th class="num">시간</th></tr></thead><tbody id="r-rows"></tbody></table></div></section>
</div></section>
<section class="band noprint"><div class="wrap cols"><div><h2>기록 파일 받는 법</h2><ol class="steps"><li><a href="short.html">짧은 글</a>·<a href="long.html">긴 글</a>·<a href="test.html">타수 측정</a> 가운데 하나로 연습해요.</li><li>결과 화면에서 <b>💾 기록 파일 저장 (.tadakr)</b>을 눌러요.</li><li>받은 파일을 이 화면이나 <a href="file.html">파일 열기</a>에서 열어요.</li></ol></div>
<div><h2>자주 묻는 질문</h2>{faq_html(REPLAY_FAQ)}</div></div></section>'''
    layout('replay.html', f'타자 기록 다시 보기·상세 리포트 (.tadakr) | {S["name"]}', '타자 연습 기록 파일(.tadakr)을 열어 친 과정을 그대로 다시 보고, 줄마다 타수·자주 틀린 글자·오래 멈춘 곳을 리포트로 확인하세요.',
           body, ['core.js', 'tadakfile.js', 'replay.js'], [faq_ld(REPLAY_FAQ)])


exec(open(os.path.join(HERE, 'exam.py'), encoding='utf-8').read())

GUIDES.append(('tadak-files.html', '타닥 파일 여섯 가지 (.tadak·.tadakx·.tadakt·.tadakr·.tadakp·.tadakex)', '연습 파일, 개방형 연습 파일, 테마, 기록, 묶음 팩, 급수 시험. 타닥에서 쓰는 파일 여섯 가지를 한눈에.', '''
<h2>한눈에 보기</h2>
<div style="overflow-x:auto"><table class="rtbl"><thead><tr><th>확장자</th><th>무엇</th><th>만드는 곳</th><th>메모장으로</th></tr></thead><tbody>
<tr><td><b>.tadak</b></td><td>연습 파일 (긴 글·문장·낱말·필사)</td><td><a href="../editor.html">에디터</a></td><td>못 만들고 못 고쳐요</td></tr>
<tr><td><b>.tadakx</b></td><td>개방형 연습 파일</td><td>에디터 또는 메모장</td><td>누구나 만들 수 있어요</td></tr>
<tr><td><b>.tadakt</b></td><td>테마 (색 7가지 + 글꼴)</td><td><a href="../theme.html">테마 만들기</a></td><td>못 고쳐요</td></tr>
<tr><td><b>.tadakr</b></td><td>연습 기록 (다시 보기 + 상세 리포트)</td><td>짧은 글·긴 글·타수 측정 결과 화면</td><td>못 고쳐요</td></tr>
<tr><td><b>.tadakp</b></td><td>묶음 팩 (연습 여러 개를 차례로)</td><td><a href="../editor.html#pack">에디터의 묶음 팩</a></td><td>못 고쳐요</td></tr>
<tr><td><b>.tadakex</b></td><td>급수 시험 (지문 + 합격 기준)</td><td><a href="../exam.html#make">시험 만들기</a></td><td>못 고쳐요</td></tr>
</tbody></table></div>
<h2>어떻게 여나요?</h2>
<p>모두 <a href="../file.html">파일 열기</a>에 끌어다 놓으면 종류를 알아서 열어요. 테마는 테마 화면에서, 기록은 <a href="../replay.html">기록 다시 보기</a>에서 바로 열 수도 있어요. 파일은 서버로 올라가지 않고 내 브라우저 안에서만 읽어요.</p>
<h2>묶음 팩은 어떻게 진행되나요?</h2>
<p>팩을 열면 연습 목록이 <b>제1번, 제2번, 제3번…</b>으로 나와요. 제1번을 마치면 결과 화면에 <b>▶ 제2번 시작</b> 단추가 나오고, Enter만 누르면 바로 다음 연습으로 넘어가요. 마지막 번호까지 마치면 팩을 다 했다고 알려 줘요. 중간에 그만두었다면 파일 열기에서 원하는 번호를 눌러 이어서 하면 돼요.</p>
<h2>전용 파일은 왜 메모장으로 못 고치나요?</h2>
<p>.tadak·.tadakt·.tadakr·.tadakp·.tadakex는 내용을 압축하고 타닥만 읽을 수 있게 바꾼 뒤, 내용이 바뀌었는지 알 수 있는 검사값을 붙여요. 그래서 선생님이 낸 숙제 팩을 학생이 몰래 고치거나, 기록 파일의 타수를 바꾸면 열리지 않아요. 다만 비밀번호로 잠그는 보안 암호화는 아니니 개인정보는 넣지 마세요.</p>
<p>누구나 자유롭게 만들고 다른 프로그램과 주고받을 파일이 필요하면 <a href="tadakx-format.html">.tadakx 형식</a>을 쓰세요.</p>
'''))
