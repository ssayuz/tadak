# 타자 급수 시험 (.tadakex) 페이지 — 한글 exam.html, 영문 exam-en.html. build.py가 more.py를 거쳐 읽어요

GRADE_ROWS = [(f'g{n}', f'{n}급', f'Grade {n}', (11 - n) * 50, 'base') for n in range(10, 0, -1)] + \
             [(f'e{n}', f'전문가{n}급', f'Expert {n}', 1000 + (10 - n) * 50, 'expert') for n in range(10, 0, -1)] + \
             [('m', '전문가급', 'Master Expert', 1500, 'master')]


def _preset(need, tier):
    t = 300 if tier == 'master' else 180 if tier == 'expert' else 120 if need >= 300 else 60
    a = 97 if tier == 'master' else 95 if tier == 'expert' else 90 if need >= 300 else 85
    return t, a


EXAM_T = {
    'ko': dict(
        title=f'타자 급수 시험 — 10급부터 전문가급까지 | {S["name"]}',
        desc=f'무료 한글 타자 급수 시험. 10급 50타부터 1급 500타, 전문가 1,000~1,450타, 맨 위 전문가급 1,500타까지. 합격하면 합격증과 리포트, 불합격이면 리포트를 받아요.',
        h1='📝 타자 급수 시험', lead=f'10급(50타)부터 1급(500타), 전문가10급(1,000타)~전문가1급(1,450타), 그리고 맨 위 <b>전문가급</b>(1,500타 이상)까지. 합격하면 <b>모의 합격증</b>과 <b>리포트</b>, 불합격이면 <b>리포트</b>를 받아요. 진위 확인이 되는 <b>진짜 증서</b>는 <a href="cert.html#app">시험 프로그램</a>으로 응시해 받아요.',
        pick='급수를 골라 응시하세요', open='📂 시험 파일 열기 (.tadakex)', make='🛠️ 시험 만들기', who='응시자 이름', whoph='예: 홍길동', start='시험 시작', back='← 다른 급수',
        rules=['첫 글자를 치는 순간 시간이 흘러요.', '줄마다 Enter로 넘겨요. 붙여넣기는 쓸 수 없어요.', '시간이 끝나면 자동으로 채점해요. 지문을 다 치면 그때까지 걸린 시간으로 채점해요.', '타수와 정확도 기준을 모두 넘어야 합격이에요.'],
        sleft='남은 시간', snow='현재 타수', savg='평균 타수', sacc='정확도', sgoal='합격 타수', submit='제출하기', ph='위 글을 그대로 치고 Enter',
        rcpm='평균 타수', racc='정확도', rtime='시험 시간', rgot='타수로 본 급수', cert='🏅 모의 합격증', certp='합격을 축하해요! 웹 모의시험 합격증이라 진위 확인은 되지 않아요. 진짜 증서는 타닥 시험 프로그램으로 받아요.', certb='🏅 모의 합격증 발급 (PNG)', dl='합격증 내려받기',
        report='📼 상세 리포트 보기', save='💾 리포트 파일 (.tadakr)', again='다시 응시', other='다른 급수',
        mk='🛠️ 시험 만들기 (.tadakex)', mklead='선생님·학원·동아리에서 쓸 시험을 만들어요. 기준(급수·시간·정확도)은 전용 파일에 담겨서 메모장으로 고칠 수 없어요.',
        mt='시험 이름', mtph='예: 3반 2학기 타자 시험', ma='출제자', maph='선택', ml='언어', mg='합격 급수', mtm='시간', mac='정확도 기준', mx='지문', mxph='시험에 쓸 글을 넣으세요. 시간 안에 다 치면 그때까지 걸린 시간으로 채점해요. 넉넉하게 넣어 주세요.',
        msave='💾 .tadakex 저장', mtry='▶ 바로 응시', ko='한글', en='영문',
        lad='급수표', lth=['급수', '합격 타수', '시험 시간', '정확도 기준', ''], go='응시', tier={'base': '일반', 'expert': '전문가', 'master': '마스터'},
        cpm='타', faqh='자주 묻는 질문', sw=('한글', '영문'),
    ),
    'en': dict(
        title=f'English Typing Grade Exam — Grade 10 to Master | {S["name"]}',
        desc=f'Free English typing grade exam. Grade 10 (50 CPM) to Grade 1 (500 CPM), Expert 1,000–1,450 CPM and Master Expert at 1,500 CPM. Pass to get a certificate and report.',
        h1='📝 Typing Grade Exam (English)', lead=f'From Grade 10 (50 CPM) to Grade 1 (500 CPM), Expert 10 (1,000 CPM) to Expert 1 (1,450 CPM), and the top grade, <b>Master Expert</b> (1,500+ CPM). Pass and you get a <b>practice certificate</b> and a <b>report</b>; otherwise you get the <b>report</b>. For a verifiable certificate, take the exam in the <a href="cert.html#app">Tadak exam program</a>.',
        pick='Choose a grade to take the exam', open='📂 Open exam file (.tadakex)', make='🛠️ Make an exam', who='Your name', whoph='e.g. Alex Kim', start='Start exam', back='← Other grades',
        rules=['The clock starts with your first keystroke.', 'Press Enter after each line. Pasting is disabled.', 'Graded automatically when time is up. If you finish all the text early, your elapsed time is used.', 'You must meet both the speed and the accuracy standard to pass.'],
        sleft='Time left', snow='Current CPM', savg='Average CPM', sacc='Accuracy', sgoal='Pass CPM', submit='Submit', ph='Type the line above and press Enter',
        rcpm='Average CPM', racc='Accuracy', rtime='Exam time', rgot='Grade by speed', cert='🏅 Practice certificate', certp='Congratulations! This web practice certificate cannot be verified. Use the Tadak exam program for a real one.', certb='🏅 Issue practice certificate (PNG)', dl='Download certificate',
        report='📼 View detailed report', save='💾 Report file (.tadakr)', again='Retake', other='Other grades',
        mk='🛠️ Make an exam (.tadakex)', mklead='Make an exam for your class or club. The pass standard (grade, time, accuracy) is sealed in the file and cannot be edited in Notepad.',
        mt='Exam title', mtph='e.g. Class 3 typing test', ma='Set by', maph='optional', ml='Language', mg='Pass grade', mtm='Time', mac='Accuracy', mx='Exam text', mxph='Paste the exam text. If someone finishes it early, their elapsed time is used, so give plenty of text.',
        msave='💾 Save .tadakex', mtry='▶ Take it now', ko='Korean', en='English',
        lad='Grade ladder', lth=['Grade', 'Pass CPM', 'Time', 'Accuracy', ''], go='Take', tier={'base': 'Standard', 'expert': 'Expert', 'master': 'Master'},
        cpm=' CPM', faqh='FAQ', sw=('한글', 'English'),
    ),
}
EXAM_FAQ = {
    'ko': [
        ('급수는 어떻게 나뉘나요?', f'10급 50타에서 시작해 50타마다 한 급씩 올라 1급이 500타예요. 그 위는 전문가 급수로 전문가10급 1,000타부터 50타마다 올라 전문가1급이 1,450타, 1,500타 이상은 맨 위 「전문가급」이에요. 501~999타는 1급으로 남아요.'),
        ('합격하면 무엇을 받나요?', '합격증(PNG 그림)과 상세 리포트를 받아요. 리포트에서는 친 과정을 다시 보고 줄마다 타수, 자주 틀린 글자, 오래 멈춘 곳을 볼 수 있어요. 불합격이면 리포트만 받아요.'),
        ('국가공인 자격증인가요?', '아니요. 타닥이 자체로 운영하는 연습용 급수 시험이에요. 실력을 확인하고 목표를 세우는 데 써 주세요.'),
        ('진짜 증서는 어떻게 받나요?', '이 웹 시험은 모의시험이라 합격증에 「모의」가 붙어요. <a href="cert.html#app">타닥 시험 프로그램</a>(Windows)을 내려받아 응시자 정보를 넣고 응시하면, 전자서명된 진짜 증서가 나오고 <a href="cert.html">증서 확인</a>에서 누구나 진위를 확인할 수 있어요.'),
        ('.tadakex 파일은 무엇인가요?', '시험 만들기에서 만든 시험 파일이에요. 지문과 합격 기준(급수·시간·정확도)이 전용 형식으로 담겨 있어서 메모장으로 기준을 바꿀 수 없어요. 학생에게 보내면 <a href="file.html">파일 열기</a>나 이 화면에서 열어 응시해요.'),
    ],
    'en': [
        ('How are the grades set?', f'Grade 10 starts at 50 CPM and each grade adds 50, so Grade 1 is 500 CPM. Expert grades start at 1,000 CPM (Expert 10) and go up by 50 to Expert 1 at 1,450 CPM. 1,500 CPM and above is the top grade, Master Expert.'),
        ('What do I get when I pass?', 'A certificate (PNG image) and a detailed report: a keystroke replay, CPM for every line, common mistakes and long pauses. If you do not pass, you still get the report.'),
        ('Is this an official qualification?', 'No. It is Tadak’s own practice exam, useful for checking your level and setting goals.'),
        ('What is a .tadakex file?', 'An exam file made with “Make an exam”. The text and the pass standard are sealed in Tadak’s own format, so they cannot be changed in Notepad.'),
    ],
}


def build_exam(lang):
    T = EXAM_T[lang]
    en = lang == 'en'
    f = 'exam-en.html' if en else 'exam.html'
    sw = (f'<div class="seg" role="group" aria-label="언어"><a href="exam.html"{" aria-current=true" if not en else ""}>{T["sw"][0]}</a>'
          f'<a href="exam-en.html"{" aria-current=true" if en else ""}>{T["sw"][1]}</a></div>')
    rows = ''.join(f'<tr class="{tier}"><td><b>{en_n if en else ko_n}</b></td><td>{need:,}{T["cpm"]}</td><td>{(str(_preset(need, tier)[0] // 60) + (" min" if en else "분"))}</td><td>{_preset(need, tier)[1]}%</td><td><a href="{f}?g={gid}">{T["go"]}</a></td></tr>'
                   for gid, ko_n, en_n, need, tier in reversed(GRADE_ROWS))
    accs = ''.join(f'<option value="{a}"{" selected" if a == 90 else ""}>{a}%</option>' for a in (70, 80, 85, 90, 95, 97, 99))
    body = f'''<section class="pg"><div class="wrap"><div class="pghd"><div><h1>{T["h1"]}</h1><p class="lead">{T["lead"]}</p></div>{sw}</div>
{FILEBAR}
<section id="pick"><h2>{T["pick"]}</h2><div id="grades" class="xgrades"></div>
<div class="btns" style="margin-top:16px"><button class="btn ghost" id="x-open" type="button">{T["open"]}</button><input type="file" id="x-file" accept=".tadakex" hidden><a class="btn ghost" href="#make">{T["make"]}</a></div></section>
<section id="ready" class="xready" hidden><div class="xbadge" id="x-badge"><span id="x-tier"></span><b id="x-grade"></b></div>
<div class="xinfo"><h2 id="x-title"></h2><p class="mut" id="x-by"></p><p class="xrule" id="x-rule"></p><p class="mut small" id="x-lines"></p>
<ul class="tips">{''.join(f'<li>{r}</li>' for r in T["rules"])}</ul>
<div class="issue"><label class="f">{T["who"]} <input id="x-name" maxlength="20" placeholder="{T["whoph"]}" autocomplete="name"></label><button class="btn" id="x-start" type="button">{T["start"]}</button><button class="lnk" id="x-back" type="button">{T["back"]}</button></div></div></section>
<section id="run" hidden><p class="mut" id="run-t"></p><div class="pr"><div class="stats"><div><span>{T["sleft"]}</span><b id="s-left">0:00</b></div><div><span>{T["snow"]}</span><b id="s-now">0</b></div><div><span>{T["savg"]}</span><b id="s-avg">0</b></div><div><span>{T["sacc"]}</span><b id="s-acc">100%</b></div><div><span>{T["sgoal"]}</span><b id="s-goal">0</b></div></div>
<div class="bar"><i id="s-bar"></i></div><ol class="done" id="done"></ol><div class="line"><div class="tgt" id="tgt"></div><input id="inp" class="inp" lang="{lang}" aria-label="{T["ph"]}" placeholder="{T["ph"]}"></div><ol class="nexts" id="nexts"></ol>{HINT}
<div class="btns" style="justify-content:flex-end"><button class="btn ghost sm" id="x-submit" type="button">{T["submit"]}</button></div></div></section>
<section id="res" class="xres" hidden><p class="xstamp" id="r-stamp"></p><p class="msg" id="r-msg"></p>
<div class="rgrid"><div><span>{T["rcpm"]}</span><b id="r-cpm">-</b></div><div><span>{T["racc"]}</span><b id="r-acc">-</b></div><div><span>{T["rtime"]}</span><b id="r-time">-</b></div><div><span>{T["rgot"]}</span><b id="r-got">-</b></div></div>
<ul class="xcrit" id="r-crit"></ul>
<div class="xcert" id="r-cert" hidden><h3>{T["cert"]}</h3><p class="mut small">{T["certp"]}</p><button class="btn" id="c-png" type="button">{T["certb"]}</button><img id="c-img" class="cimg" alt="certificate" hidden><p><a class="btn ghost" id="c-dl" hidden>{T["dl"]}</a></p></div>
<div class="btns"><button class="btn" id="r-report" type="button">{T["report"]}</button><button class="btn ghost" id="r-save" type="button">{T["save"]}</button><button class="btn ghost" id="r-again" type="button">{T["again"]}</button><button class="btn ghost" id="r-other" type="button">{T["other"]}</button></div></section>
<section id="make" class="pkbox"><h2>{T["mk"]}</h2><p class="mut">{T["mklead"]}</p>
<div class="erow"><label class="f">{T["mt"]} <input id="m-title" maxlength="60" placeholder="{T["mtph"]}"></label><label class="f">{T["ma"]} <input id="m-author" maxlength="40" placeholder="{T["maph"]}"></label></div>
<div class="erow"><label class="f">{T["ml"]} <select id="m-lang"><option value="ko">{T["ko"]}</option><option value="en">{T["en"]}</option></select></label><label class="f">{T["mg"]} <select id="m-target"></select></label>
<label class="f">{T["mtm"]} <select id="m-time"></select></label><label class="f">{T["mac"]} <select id="m-acc">{accs}</select></label></div>
<textarea id="m-text" rows="8" maxlength="50000" placeholder="{T["mxph"]}" spellcheck="false" style="width:100%;margin-top:10px"></textarea>
<div class="btns" style="margin-top:10px"><button class="btn" id="m-save" type="button">{T["msave"]}</button><button class="btn ghost" id="m-try" type="button">{T["mtry"]}</button></div></section>
</div></section>
<section class="band" id="ladder"><div class="wrap cols"><div><h2>{T["lad"]}</h2><div style="overflow-x:auto"><table class="rtbl xlad"><thead><tr>{''.join(f'<th>{h}</th>' for h in T["lth"])}</tr></thead><tbody>{rows}</tbody></table></div></div>
<div><h2>{T["faqh"]}</h2>{faq_html(EXAM_FAQ[lang])}</div></div></section>'''
    layout(f, T['title'], T['desc'], body, ['texts.js', 'core.js', 'tadakfile.js', 'examcore.js', 'certdraw.js', 'exam.js'], [app_ld(T['h1'][2:], T['desc'], f), faq_ld(EXAM_FAQ[lang])], lang, 'exam')


EXE_URL = 'https://github.com/ssayuz/tadak/releases/latest/download/TadakExam.exe'
CERT_FAQ = [
    ('웹 시험과 시험 프로그램은 무엇이 다른가요?', '웹 <a href="exam.html">급수 시험</a>은 연습용 모의시험이라 합격증에 「모의」가 붙고 진위 확인이 되지 않아요. 시험 프로그램(TadakExam.exe)으로 응시하면 응시자 정보와 결과에 전자서명이 붙어서, 이 페이지에서 누구나 진짜인지 확인할 수 있어요.'),
    ('증서는 어떻게 확인하나요?', '시험이 끝나면 프로그램이 증서 링크를 열고, 「문서\타닥 시험 결과」 폴더에 .tadakcert 파일을 저장해요. 링크를 열거나, 이 페이지에 파일을 끌어다 놓거나, 링크를 붙여 넣으면 확인돼요. 글자 하나라도 바뀌면 「위조되었거나 손상된 증서」로 나와요.'),
    ('내 정보가 서버로 가나요?', '아니요. 서명 확인은 이 브라우저 안에서만 해요. 증서 링크의 # 뒤 내용은 서버로 전송되지 않아요. 증서 링크를 받은 사람은 링크에 담긴 이름·소속·결과를 볼 수 있으니 필요한 사람에게만 보내 주세요.'),
    ('실행하면 Windows가 경고해요.', '개인이 만든 프로그램이라 코드 서명 인증서가 없어서 「Windows의 PC 보호」 창이 뜰 수 있어요. 「추가 정보」 → 「실행」을 누르면 돼요. 내려받은 곳이 github.com/ssayuz/tadak 인지 확인해 주세요.'),
    ('국가공인 자격인가요?', '아니요. 타닥이 자체로 운영하는 타자 급수 시험이에요. 학교·학원에서 실력 확인과 동기 부여에 써 주세요.'),
]


def build_cert():
    f = 'cert.html'
    title = f'타닥 급수 증서 확인 · 시험 프로그램 내려받기 | {S["name"]}'
    desc = '타닥 시험 프로그램으로 받은 타자 급수 합격증이 진짜인지 전자서명으로 확인해요. 학생 정보를 넣고 응시하는 시험 프로그램(Windows)도 여기서 내려받아요.'
    body = f'''<section class="pg"><div class="wrap"><h1>🏅 급수 증서 확인</h1>
<p class="lead">타닥 <b>시험 프로그램</b>이 전자서명한 증서를 확인해요. 진짜이고 합격이면 <b>합격증</b>과 <b>리포트</b>, 불합격이면 <b>리포트</b>를 보여 줘요.</p>
<div class="pkbox"><p><b>증서 링크</b>를 붙여 넣거나, <b>.tadakcert</b> 파일을 열거나 이 화면에 끌어다 놓으세요.</p>
<textarea id="c-paste" rows="3" style="width:100%" placeholder="https://tadak.pe.kr/cert.html#..." spellcheck="false"></textarea>
<div class="btns" style="margin-top:8px"><button class="btn" id="c-go" type="button">확인하기</button><button class="btn ghost" id="c-open" type="button">📂 증서 파일 열기 (.tadakcert)</button><input type="file" id="c-file" accept=".tadakcert,.txt" hidden></div></div>
<section id="c-out" hidden><p class="cst" id="c-status"></p>
<div id="c-body" hidden><div class="cols"><div><h2>응시 정보</h2><table class="rtbl cinfo"><tbody id="c-info"></tbody></table></div>
<div><h2>리포트</h2><div class="rgrid"><div><span>평균 타수</span><b id="c-cpm">-</b></div><div><span>정확도</span><b id="c-acc">-</b></div><div><span>시험 시간</span><b id="c-time">-</b></div><div><span>줄 최고 타수</span><b id="c-top">-</b></div></div>
<ul class="xcrit" id="c-crit"></ul><div id="c-chart" class="cchart"></div><p class="mut small" id="c-why"></p></div></div>
<div id="c-cert" class="xcert" hidden><h2>합격증</h2><div class="btns"><button class="btn ghost sm" id="c-ko" type="button">한글 합격증</button><button class="btn ghost sm" id="c-en" type="button">English</button><a class="btn" id="c-dl" hidden>⬇ 합격증 내려받기 (PNG)</a></div><img id="c-img" class="cimg" alt="타닥 급수 합격증" hidden></div></div></section>
</div></section>
<section class="band" id="app"><div class="wrap cols"><div><h2>💻 시험 프로그램 내려받기</h2>
<p>학교·학원·동아리에서 <b>진짜 증서</b>가 나오는 급수 시험을 보려면 시험 프로그램으로 응시하세요.</p>
<ol class="tips"><li>내려받아 실행해요 (Windows 10·11, 설치 없이 바로 실행).</li><li>응시자 정보(이름·소속·학년반·수험번호)를 넣어요.</li><li>기본 급수 시험을 고르거나 선생님이 만든 <a href="exam.html#make">.tadakex 시험 파일</a>을 열어요.</li><li>시험이 끝나면 프로그램이 채점하고 전자서명해서 이 페이지에서 증서를 보여 줘요.</li></ol>
<p class="btns"><a class="btn" href="{EXE_URL}">⬇ TadakExam.exe 내려받기</a><a class="btn ghost" href="exam.html">웹 모의시험 먼저 보기</a></p>
<p>👩‍🏫 선생님이라면: 학생들의 증서 파일을 모아 <a href="class.html"><b>반 대항 순위표</b></a>를 만들 수 있어요.</p>
<p class="mut small">개인이 만든 무료 프로그램이에요. 인터넷이 없어도 시험은 볼 수 있고, 증서를 보려면 인터넷이 필요해요.</p></div>
<div><h2>자주 묻는 질문</h2>{faq_html(CERT_FAQ)}</div></div></section>'''
    layout(f, title, desc, body, ['core.js', 'tadakfile.js', 'certdraw.js', 'certverify.js', 'cert.js'], [app_ld('타닥 급수 증서 확인', desc, f), faq_ld(CERT_FAQ)], 'ko', 'exam')
