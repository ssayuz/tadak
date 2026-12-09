"""필사·에디터·파일 열기 페이지. build.py가 exec로 읽어요."""

KL = {x[0]: x for x in KO_LONG}


def _join(*ids):
    return '\n'.join(f'## {KL[i][1]}\n{src(KL[i][6])}' for i in ids)


AEGUKGA = """## 1절
동해 물과 백두산이 마르고 닳도록
하느님이 보우하사 우리나라 만세
## 후렴
무궁화 삼천리 화려 강산
대한 사람 대한으로 길이 보전하세
## 2절
남산 위에 저 소나무 철갑을 두른 듯
바람 서리 불변함은 우리 기상일세
## 3절
가을 하늘 공활한데 높고 구름 없이
밝은 달은 우리 가슴 일편단심일세
## 4절
이 기상과 이 맘으로 충성을 다하여
괴로우나 즐거우나 나라 사랑하세"""

# (id, 제목, 지은이, 설명, 본문)
PILSA_WORKS = [
    ('heonbeop', '대한민국헌법', '', '전문·130개 조·부칙 전체', src('@HEONBEOP')),
    ('aegukga', '애국가', '', '1~4절과 후렴', AEGUKGA),
    ('hunmin', '훈민정음 서문', '세종', '현대어 풀이', '## 훈민정음 서문\n' + src(KL['hunmin'][6])),
    ('yoon', '윤동주 시 필사', '윤동주', '서시 · 자화상 · 별 헤는 밤', _join('seosi', 'jahwa', 'byeol')),
    ('sowol', '김소월 시 필사', '김소월', '진달래꽃 · 산유화 · 엄마야 누나야', _join('jindal', 'sanyu', 'umma')),
    ('manhae', '님의 침묵', '한용운', '시', _join('nim')),
    ('yuksa', '이육사 시 필사', '이육사', '광야 · 청포도', _join('gwangya', 'cheongpo')),
    ('jiyong', '향수 · 모란이 피기까지는', '정지용 · 김영랑', '시 두 편', _join('hyangsu', 'moran')),
    ('unsu', '운수 좋은 날 (첫머리)', '현진건', '소설', _join('unsu')),
    ('memil', '메밀꽃 필 무렵 (첫머리)', '이효석', '소설', _join('memil')),
]


def build_pilsa():
    data = [{'id': i, 'title': t, 'author': a, 'desc': d, 'body': norm_keep(b)} for i, t, a, d, b in PILSA_WORKS]
    open(os.path.join(ROOT, 'js', 'pilsa-data.js'), 'w', encoding='utf-8', newline='\n').write(
        '/* 타닥 필사 글감 — tools/pilsa.py에서 만들어져요. 헌법(저작권법 제7조 보호받지 못하는 저작물)과 저작권이 끝난 작품이에요. */\nwindow.PILSA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    hb = data[0]['body']
    arts = len(re.findall(r'(?m)^제\d+조', hb.split('## 부칙')[0]))
    body = f'''<section class="pg"><div class="wrap"><div class="pghd"><div><h1>🖋️ 필사</h1><p class="lead">좋은 글을 처음부터 끝까지 한 자 한 자 따라 써요. 진도와 내가 친 필사본은 이 기기에 저장되고, 다 쓰면 <b>필사 완료 증서</b>를 받을 수 있어요.</p></div>
<a class="btn ghost" href="editor.html">✍️ 내 글로 필사 파일 만들기</a></div>
{FILEBAR}<div class="texts" id="works" aria-label="필사할 글"></div>
<div id="desk"><div class="phd"><div><h2 id="wtitle"></h2><p class="mut small" id="wsub"></p></div>
<div class="opts" style="margin:0"><label class="f" id="tocw">목차 <select id="toc"></select></label><button class="btn ghost sm" id="copy" type="button">내 필사본 내려받기</button><button class="btn ghost sm danger" id="reset" type="button">처음부터</button></div></div>
<div class="stats"><div><span>진도</span><b id="p-pct">0%</b></div><div><span>쓴 줄</span><b id="p-line">0</b></div><div><span>줄 정확도</span><b id="p-acc">–</b></div><div><span>오늘 쓴 글자</span><b id="p-today">0자</b></div></div>
<div class="bar"><i id="p-bar"></i></div>
<div class="manu"><p class="sec" id="sec"></p><div class="page" id="page"></div>
<div class="line" id="line"><div class="tgt" id="tgt"></div><input id="inp" class="inp" lang="ko" aria-label="필사 입력 칸" placeholder="위 줄을 그대로 쓰고 Enter">{HINT}</div></div>
<p class="mut small">줄마다 Enter로 넘어가요. 가운뎃점(·)은 마침표나 쉼표로, 항 번호 ①②는 (1)(2)로 쳐요. 틀린 줄도 그대로 필사본에 남고, 원고에서 빨간 밑줄로 보여요.</p></div>
<section class="cert" id="cert" hidden><p class="ck">🎉 필사 완료</p><h2 id="c-title"></h2><p id="c-body"></p><p class="mut" id="c-meta"></p>
<div class="issue"><label class="f">증서에 넣을 이름 <input id="c-name" maxlength="20" placeholder="예: 홍길동" autocomplete="name"></label><button class="btn" id="c-png" type="button">🏅 증서 발급</button></div>
<img id="c-img" class="cimg" alt="필사 완료 증서" hidden><p><a class="btn ghost" id="c-dl" hidden>증서 내려받기 (PNG)</a></p>
<div class="btns"><button class="btn ghost" id="c-copy" type="button">내 필사본 받기 (.txt)</button><button class="btn ghost" id="c-again" type="button">다시 쓰기</button></div></section>
</div></section>
<section class="band"><div class="wrap cols"><div><h2>필사, 이렇게 해 보세요</h2><ol class="steps"><li>위에서 필사할 글을 골라요. 대한민국헌법은 전문부터 부칙까지 모두 들어 있어요(본문 {arts}개 조).</li><li>원고의 노란 줄을 보며 아래 칸에 그대로 쓰고 Enter.</li><li>하루에 조금씩 써도 괜찮아요. 다음에 오면 멈춘 곳부터 이어져요.</li><li>목차로 장·절을 골라 원하는 곳부터 쓸 수도 있어요.</li><li>끝까지 쓰면 완료 증서를 그림으로 받고, 내 필사본을 글 파일로 받을 수 있어요.</li></ol>
<h2>급수 기준</h2><p>필사를 마치면 평균 타수로 <a href="exam.html#ladder">타닥 급수</a>를 매겨 증서에 적어 드려요. 10급(50타)부터 50타마다 한 급씩 올라 1급(500타), 그 위로 전문가10급(1,000타)~전문가1급(1,450타), 1,500타 이상은 맨 위 「전문가급」이에요. 정확도가 95%보다 낮으면 한 급, 85%보다 낮으면 두 급 내려가요.</p>
<h2>왜 필사인가요?</h2><p>필사는 글을 눈으로 읽는 것보다 훨씬 천천히, 낱말 하나하나를 손으로 옮기며 읽는 방법이에요. 헌법을 필사하면 평소 막연하게 알던 국민의 권리와 의무, 국회·정부·법원의 역할을 조문 그대로 만나게 돼요. 좋아하는 시를 필사하면 시인이 고른 낱말과 쉼표의 자리까지 눈에 들어와요. 타자로 하는 필사는 손글씨보다 빨라서 긴 글도 끝까지 쓰기 쉽고, 타자 실력도 함께 늘어요.</p></div>
<div><h2>자주 묻는 질문</h2>{faq_html(PILSA_FAQ)}<h2>다른 연습</h2><div class="minis"><a href="long.html">📜 긴 글 연습</a><a href="editor.html">🛠️ 연습 파일 만들기</a><a href="test.html">⏱️ 타수 측정</a></div></div></div></section>'''
    layout('pilsa.html', f'헌법 필사·시 필사 — 타자로 하는 필사 | {S["name"]}', '대한민국헌법 전문(全文), 애국가, 윤동주·김소월의 시를 타자로 필사해요. 진도 저장, 내 필사본 내려받기, 필사 완료 증서까지. 무료, 회원가입 없음.',
           body, ['core.js', 'tadakfile.js', 'pilsa-data.js', 'pilsa.js'], [app_ld('타닥 필사', '헌법·시 타자 필사', 'pilsa.html'), faq_ld(PILSA_FAQ)], mode='pilsa')


def norm_keep(t):
    """필사용: 한자 괄호·굽은 따옴표만 정리하고 ①·가운뎃점은 그대로 둬요."""
    t = re.sub(r'\([^)]*[一-鿿][^)]*\)', '', t)
    t = t.replace('“', '"').replace('”', '"').replace('‘', "'").replace('’', "'").replace('…', '...').replace('—', ', ')
    return '\n'.join(re.sub(r'[ \t]+', ' ', l).strip() for l in t.split('\n') if l.strip())


PILSA_FAQ = [
    ('헌법 전문을 필사하면 얼마나 걸리나요?', '대한민국헌법은 부칙까지 약 1만 8천 자예요. 분당 250타 정도로 쓰면 3시간 남짓, 하루 20분씩 쓰면 열흘 정도 걸려요.'),
    ('헌법을 이렇게 실어도 되나요?', '헌법·법률 같은 법령은 저작권법 제7조에 따라 저작권 보호를 받지 않는 저작물이에요. 시와 소설은 작가가 세상을 떠난 지 70년이 지나 보호기간이 끝난 작품이에요.'),
    ('①이나 · 같은 글자는 어떻게 쳐요?', '항 번호 ①②는 (1)(2)로 바꿔서 보여 줘요. 가운뎃점(·)은 마침표(.)나 쉼표(,)로 쳐도 맞게 봐요.'),
    ('완료 증서에는 무엇이 들어가나요?', '발급할 때 적은 이름, 작품, 글자 수, 평균·최고 타수, 정확도, 급수, 필사하는 동안의 타수 변화표, 내가 쓴 필사본(앞부분), 날짜, 운영자 서명과 도장이 들어가요. 이름은 이 기기에만 기억되고 서버로 보내지 않아요.'),
    ('필사본은 어디에 저장되나요?', '지금 쓰는 브라우저 안에만 저장돼요. 기기를 바꾸기 전에 "내 필사본 내려받기"로 글 파일을 받아 두세요.'),
    ('내가 고른 글로 필사할 수 있나요?', '네. 만들기(에디터)에서 종류를 "필사"로 골라 글을 넣고 바로 필사하거나 .tadak 파일로 저장할 수 있어요.'),
]


def build_editor():
    body = f'''<section class="pg"><div class="wrap"><div class="pghd"><div><h1>🛠️ 타자연습 만들기</h1><p class="lead">단어장·받아쓰기·외울 글·필사할 글을 넣고 <b>.tadak</b>(전용)이나 <b>.tadakx</b>(개방형) 연습 파일로 저장하세요. 파일을 받은 사람은 <a href="file.html">파일 열기</a>에서 바로 연습해요.</p></div>
<div class="btns"><button class="btn ghost" id="e-new" type="button">새로 만들기</button><button class="btn ghost" id="e-open" type="button">📂 파일 불러오기</button><input type="file" id="e-file" accept=".tadak,.tadakx" hidden></div></div>
<div class="ed"><div class="edl">
<div class="erow"><label class="f">제목 <input id="e-title" maxlength="60" placeholder="예: 3학년 2반 영어 단어"></label><label class="f">지은이 <input id="e-author" maxlength="40" placeholder="선택"></label></div>
<div class="erow"><label class="f">종류 <select id="e-kind"><option value="long">긴 글</option><option value="short">문장 모음</option><option value="word">낱말 모음</option><option value="pilsa">필사</option></select></label>
<label class="f">언어 <select id="e-lang"><option value="ko">한글</option><option value="en">영문</option></select></label></div>
<p class="mut small" id="e-help"></p>
<textarea id="e-text" rows="16" maxlength="200000" placeholder="여기에 연습할 글을 쓰거나 붙여 넣으세요." spellcheck="false"></textarea>
<div class="erow sp"><span class="mut small" id="e-info"></span><span class="mut small" id="e-len"></span></div>
<p class="warn small" id="e-odd" hidden>자판으로 치기 어려운 글자가 있어요: <b id="e-oddl"></b> <button class="btn ghost sm" id="e-tidy" type="button">자동으로 정리</button></p>
<div class="btns"><button class="btn" id="e-save" type="button">💾 .tadak 저장 (전용)</button><button class="btn ghost" id="e-savex" type="button">📄 .tadakx 저장 (개방형)</button><button class="btn ghost" id="e-try" type="button">▶ 바로 연습하기</button></div>
<p class="mut small">예시 넣기: <button class="lnk" data-sample="word" type="button">영어 단어장</button> · <button class="lnk" data-sample="short" type="button">받아쓰기</button> · <button class="lnk" data-sample="pilsa" type="button">필사 노트</button></p>
</div><aside class="edr"><h3>연습 화면 미리보기</h3><ol class="eprev" id="e-prev"></ol>
<h3>두 가지 파일 형식</h3><p class="small mut"><b>.tadak (전용)</b>: 글을 압축하고 타닥만 읽을 수 있게 바꿔 담은 파일이에요. 메모장으로 열면 알아볼 수 없고, 메모장으로 고치면 열리지 않아요. 배포한 문제를 학생이 고치지 못하게 할 때 좋아요.</p>
<p class="small mut"><b>.tadakx (개방형)</b>: 누구나 메모장으로 열고 고치고 새로 만들 수 있는 글 파일이에요. 형식이 공개돼 있어서 다른 프로그램에서도 만들 수 있어요. <a href="guide/tadakx-format.html">.tadakx 형식 설명서</a></p>
<p class="small mut">파일은 내 기기에서만 만들어지고 서버로 보내지 않아요. 비밀번호 같은 보안 암호화는 아니니 개인정보는 넣지 마세요.</p></aside></div></div></section>
<section class="wrap"><div class="pkbox" id="pack"><h2>📦 묶음 팩 만들기 (.tadakp)</h2><p class="mut">연습 여러 개를 한 파일로 묶어요. 팩을 열면 <b>제1번</b>을 마치고 <b>제2번</b>, <b>제3번</b>… 차례로 이어서 연습해요. 한 주 숙제나 단원별 단어장을 묶어 보내기 좋아요.</p>
<div class="erow"><label class="f">팩 제목 <input id="p-title" maxlength="60" placeholder="예: 1주차 타자 숙제"></label><label class="f">만든 이 <input id="p-author" maxlength="40" placeholder="선택"></label></div>
<ol class="pklist" id="p-list"></ol><p class="mut small" id="p-info"></p>
<div class="btns"><button class="btn ghost" id="p-add" type="button">➕ 지금 쓴 글을 팩에 넣기</button><button class="btn ghost" id="p-addf" type="button">📂 파일로 넣기</button><input type="file" id="p-file" accept=".tadak,.tadakx,.tadakp" multiple hidden></div>
<div class="btns" style="margin-top:10px"><button class="btn" id="p-save" type="button">💾 .tadakp 저장</button><button class="btn ghost" id="p-try" type="button">▶ 팩 바로 연습</button><button class="btn ghost danger" id="p-clear" type="button">팩 비우기</button></div></div></section>
<section class="band"><div class="wrap cols"><div><h2>이렇게 써 보세요</h2><ul class="tips"><li><b>선생님·학원</b>: 이번 주 단어를 낱말 모음으로 만들어 학생들에게 파일을 보내 주세요.</li><li><b>받아쓰기</b>: 문장 모음으로 만들면 한 문장씩 연습하고 정확도가 나와요.</li><li><b>자격증·면접 준비</b>: 외울 글을 긴 글로 넣고 여러 번 쳐 보세요.</li><li><b>필사 노트</b>: 좋아하는 책의 한 대목을 필사로 만들면 진도가 저장되고 완료 증서도 받아요. (저작권이 있는 책은 개인 연습용으로만 쓰고 파일을 퍼뜨리지 마세요.)</li></ul></div>
<div><h2>자주 묻는 질문</h2>{faq_html(EDITOR_FAQ)}</div></div></section>'''
    layout('editor.html', f'타자연습 만들기 — 나만의 타자 연습 파일 (.tadak 에디터) | {S["name"]}', '내 글로 타자연습 만들기: 단어장·받아쓰기·외울 글로 나만의 타자 연습을 만들어 .tadak(전용)·.tadakx(개방형) 파일로 저장하고 공유하세요. 무료, 설치 없음.',
           body, ['core.js', 'tadakfile.js', 'editor.js'], [app_ld('타닥 연습 파일 에디터', '나만의 타자 연습 파일 만들기', 'editor.html'), faq_ld(EDITOR_FAQ)])


EDITOR_FAQ = [
    ('.tadak 파일은 메모장으로 못 만드나요?', '네. .tadak 파일은 글을 압축한 뒤 타닥 전용 방식으로 바꾸고 검사값을 붙여 저장해요. 메모장으로 쓰거나 고친 파일은 검사값이 맞지 않아 열리지 않아요. 꼭 이 에디터에서 만들어 주세요.'),
    ('파일을 다른 사람에게 보내도 되나요?', '네. 메일·메신저로 보내면 받은 사람이 타닥의 "파일 열기"에서 바로 연습할 수 있어요. 남이 쓴 글(책·기사 등)을 넣은 파일은 퍼뜨리지 말고 개인 연습용으로만 써 주세요.'),
    ('얼마나 긴 글까지 넣을 수 있나요?', '20만 자까지 넣을 수 있어요. 헌법 전문이 약 2만 자예요.'),
    ('휴대폰에서도 만들 수 있나요?', '네. 저장 버튼을 누르면 휴대폰의 다운로드 폴더에 .tadak 파일이 생겨요.'),
]


def build_file():
    body = '''<section class="pg"><div class="wrap narrow"><h1>📂 타닥 파일 열기</h1><p class="lead">받은 연습 파일(<b>.tadak</b>·<b>.tadakx</b>), 테마(<b>.tadakt</b>), 기록(<b>.tadakr</b>), 묶음 팩(<b>.tadakp</b>), 급수 시험(<b>.tadakex</b>)을 열어요. 파일은 서버로 올라가지 않고 이 브라우저 안에서만 읽어요.</p>
<div class="drop" id="f-drop" role="button" tabindex="0" aria-label="타닥 파일 고르기"><div><p class="ic">📄</p><b>타닥 파일을 끌어다 놓거나 눌러서 고르세요</b><p class="mut small">연습 .tadak·.tadakx · 테마 .tadakt · 기록 .tadakr · 묶음 팩 .tadakp · 시험 .tadakex</p></div></div>
<input type="file" id="f-file" accept=".tadak,.tadakx,.tadakt,.tadakr,.tadakp,.tadakex" hidden>
<p class="warn" id="f-err" hidden></p>
<section class="fcard" id="f-card" hidden><h2 id="f-title"></h2><p class="mut" id="f-meta"></p><ol class="eprev" id="f-prev"></ol>
<div class="btns"><button class="btn" id="f-go" type="button">▶ 연습 시작</button><button class="btn ghost" id="f-edit" type="button">에디터에서 고치기</button></div></section>
<section class="fcard" id="t-card" hidden><h2 id="t-name"></h2><p class="mut" id="t-meta"></p><div class="tlive"><div class="in" id="t-prev"><div class="bx"><div class="tgt"><span class="ok" style="color:var(--ok)">타닥타닥 맞은 글자 </span><span style="color:var(--bad)">틀린 글자</span></div></div><span class="btn sm">단추</span></div></div>
<div class="btns" style="margin-top:12px"><button class="btn" id="t-use" type="button">🎨 이 테마 입히기</button><a class="btn ghost" href="theme.html">테마 화면으로</a></div></section>
<section class="fcard" id="r-card" hidden><h2 id="r-name"></h2><p class="mut" id="r-meta"></p><div class="btns"><button class="btn" id="r-go" type="button">📼 다시 보기·상세 리포트</button></div></section>
<section class="fcard" id="k-card" hidden><h2>📦 <span id="k-name"></span></h2><p class="mut" id="k-meta"></p><ol class="pklist go" id="k-list"></ol>
<div class="btns"><button class="btn" id="k-go" type="button">▶ 제1번부터 시작</button><button class="btn ghost" id="k-edit" type="button">에디터에서 고치기</button></div><p class="mut small">번호를 누르면 그 번호부터 시작해요. 한 연습을 마치면 다음 번호로 넘어가는 단추가 나와요.</p></section>
<section class="fcard" id="x-card" hidden><h2>📝 <span id="x-name"></span></h2><p class="mut" id="x-meta"></p><div class="btns"><button class="btn" id="x-go" type="button">📝 응시하기</button></div></section>
<div id="f-recentw" hidden><h2 style="margin-top:28px">최근 연 파일</h2><div class="texts" id="f-recent"></div><button class="lnk" id="f-clear" type="button">목록 지우기</button></div>
<p style="margin-top:28px">파일이 없나요? <a href="editor.html">연습 파일 만들기</a>에서 직접 만들 수 있어요.</p></div></section>'''
    layout('file.html', f'타닥 파일 열기 (.tadak·.tadakt·.tadakr·.tadakp·.tadakex) | {S["name"]}', '타닥 연습 파일(.tadak·.tadakx), 테마(.tadakt), 기록(.tadakr), 묶음 팩(.tadakp), 급수 시험(.tadakex)을 열어 바로 연습하고, 테마를 입히고, 기록을 다시 봐요.', body, ['core.js', 'tadakfile.js', 'file.js'])


exec(open(os.path.join(HERE, 'more.py'), encoding='utf-8').read())


GUIDES += [
    ('constitution-pilsa.html', '헌법 필사, 타자로 시작해 보세요', '대한민국헌법 전문을 타자로 필사하는 방법과 하루 계획, 필사하며 읽으면 좋은 조문.', '''
<h2>헌법 필사란?</h2>
<p>헌법 필사는 대한민국헌법을 처음부터 끝까지 따라 쓰는 거예요. 손글씨로 쓰는 사람도 많지만, 타자로 쓰면 더 빨리 끝까지 갈 수 있고 내가 쓴 필사본을 파일로 남길 수 있어요. 타닥의 <a href="../pilsa.html">필사</a>에는 1987년 개정된 지금의 헌법이 전문(前文)부터 제130조, 부칙까지 모두 들어 있어요.</p>
<h2>얼마나 걸릴까요?</h2>
<p>헌법은 부칙까지 약 1만 8천 자예요. 분당 250타로 쓰면 세 시간 남짓, 하루 20분씩이면 열흘쯤 걸려요. 한 번에 끝내려 하지 말고 하루에 한 장(章)씩 쓰는 계획을 추천해요.</p>
<table class="tbl"><thead><tr><th>날</th><th>쓸 부분</th></tr></thead><tbody>
<tr><td>1일</td><td>전문, 제1장 총강 (제1조~제9조)</td></tr><tr><td>2~3일</td><td>제2장 국민의 권리와 의무 (제10조~제39조)</td></tr><tr><td>4일</td><td>제3장 국회</td></tr><tr><td>5~6일</td><td>제4장 정부</td></tr><tr><td>7일</td><td>제5장 법원, 제6장 헌법재판소</td></tr><tr><td>8일</td><td>제7장 선거관리, 제8장 지방자치</td></tr><tr><td>9일</td><td>제9장 경제, 제10장 헌법개정, 부칙</td></tr></tbody></table>
<h2>쓰면서 눈여겨볼 조문</h2>
<ul><li><b>제1조</b>: 대한민국은 민주공화국이며, 모든 권력은 국민으로부터 나온다는 헌법의 출발점이에요.</li><li><b>제10조</b>: 인간으로서의 존엄과 가치, 행복을 추구할 권리. 기본권 전체의 바탕이 되는 조문이에요.</li><li><b>제11조</b>: 모든 국민은 법 앞에 평등하다는 평등권이에요.</li><li><b>제31조</b>: 능력에 따라 균등하게 교육을 받을 권리예요.</li></ul>
<h2>타닥 필사의 기능</h2>
<ul><li>멈춘 곳이 저장돼서 다음에 이어서 써요.</li><li>목차로 장·절을 골라 원하는 부분부터 쓸 수 있어요.</li><li>항 번호 ①은 (1)로, 가운뎃점(·)은 마침표나 쉼표로 쳐도 돼요.</li><li>다 쓰면 필사 완료 증서를 그림으로 받을 수 있어요.</li></ul>
<p>헌법·법률 같은 법령은 저작권법 제7조에 따라 누구나 자유롭게 쓸 수 있는 글이에요.</p>'''),
    ('make-tadak-file.html', '나만의 타자 연습 파일(.tadak) 만들기', '단어장·받아쓰기·필사 글을 .tadak 파일로 만들어 학생이나 친구와 나누는 방법.', '''
<h2>.tadak 파일이란?</h2>
<p>.tadak은 타닥에서 쓰는 전용 연습 파일이에요. 제목, 지은이, 언어, 연습 종류, 글이 한 파일에 담겨요. 글은 압축한 뒤 타닥만 읽을 수 있는 방식으로 바꿔 저장하고 검사값을 붙이기 때문에, 메모장으로 열면 알아볼 수 없고 메모장에서 고치면 열리지 않아요.</p>
<h2>만드는 순서</h2>
<ol><li><a href="../editor.html">만들기</a>를 열어요.</li><li>제목과 종류(긴 글·문장 모음·낱말 모음·필사)를 골라요.</li><li>글을 쓰거나 붙여 넣어요. 자판에 없는 글자가 있으면 "자동으로 정리"를 눌러요.</li><li>"바로 연습하기"로 확인한 뒤 ".tadak 파일로 저장"을 눌러요.</li></ol>
<h2>종류별로 쓰는 법</h2>
<ul><li><b>낱말 모음</b>: 낱말을 띄어쓰기나 줄바꿈으로 나눠요. 영어 단어장에 좋아요.</li><li><b>문장 모음</b>: 한 줄에 한 문장. 받아쓰기 연습에 좋아요.</li><li><b>긴 글</b>: 아무 글이나. 화면에 맞게 줄을 나눠 줘요.</li><li><b>필사</b>: 줄 앞에 ## 를 붙이면 치지 않는 제목이 되고 목차에 나와요.</li></ul>
<h2>나누고 여는 법</h2>
<p>저장한 파일을 메일이나 메신저로 보내면, 받은 사람은 <a href="../file.html">파일 열기</a>에 끌어다 놓기만 하면 돼요. 파일은 서버로 올라가지 않아요.</p>
<p>책이나 기사처럼 다른 사람이 쓴 글을 넣은 파일은 개인 연습용으로만 쓰고, 여러 사람에게 퍼뜨리지 마세요.</p>'''),
]

EDITOR_FAQ.insert(1, ('.tadakx는 무엇이 다른가요?', '.tadakx는 형식을 공개한 개방형 글 파일이에요. 메모장으로 열어 고치거나 처음부터 직접 만들 수 있고, 다른 프로그램에서 만들어도 타닥에서 열려요. 형식은 안내의 ".tadakx 형식 설명서"에 있어요.'))
EDITOR_FAQ[0] = ('.tadak 파일은 메모장으로 못 만드나요?', '네. .tadak(전용)은 글을 압축한 뒤 타닥 전용 방식으로 바꾸고 검사값을 붙여 저장해서, 메모장으로 쓰거나 고친 파일은 열리지 않아요. 메모장으로 만들고 싶다면 개방형인 .tadakx를 쓰세요.')

SAMPLE_X = """#tadakx 1
title: 받아쓰기 3회
author: 우리 반
lang: ko
kind: short
---
아침에 일찍 일어났습니다.
동생과 함께 학교에 갔습니다.
선생님께 인사를 드렸습니다.
"""


def build_samples():
    os.makedirs(os.path.join(ROOT, 'sample'), exist_ok=True)
    open(os.path.join(ROOT, 'sample', 'sample.tadakx'), 'w', encoding='utf-8', newline='\n').write(SAMPLE_X)


build_samples()

GUIDES.append(('tadakx-format.html', '.tadakx 형식 설명서 (개방형 연습 파일)', '메모장으로 직접 만들 수 있는 타닥 개방형 연습 파일 .tadakx의 구조와 규칙.', '''
<p>.tadakx는 타닥의 <b>개방형</b> 연습 파일 형식이에요. 형식을 공개해 두었기 때문에 메모장이나 다른 프로그램으로 직접 만들어도 타닥의 <a href="../file.html">파일 열기</a>에서 바로 연습할 수 있어요. (전용 형식인 .tadak은 타닥 에디터에서만 만들 수 있어요.)</p>
<h2>한눈에 보기</h2>
<pre class="code">#tadakx 1
title: 받아쓰기 3회
author: 우리 반
lang: ko
kind: short
---
아침에 일찍 일어났습니다.
동생과 함께 학교에 갔습니다.
선생님께 인사를 드렸습니다.</pre>
<p><a class="btn ghost sm" href="../sample/sample.tadakx" download>예시 파일 받기 (sample.tadakx)</a></p>
<h2>규칙</h2>
<ol><li><b>글자 인코딩</b>은 UTF-8이에요. 윈도우 메모장에서는 "다른 이름으로 저장 → 인코딩: UTF-8"을 고르고, 파일 이름 끝을 <code>.tadakx</code>로 바꿔요.</li>
<li><b>첫 줄</b>은 반드시 <code>#tadakx 1</code>이에요. 숫자는 형식의 판(버전)이에요.</li>
<li>그다음 줄부터 <b>머리말</b>을 <code>이름: 값</code> 꼴로 한 줄에 하나씩 써요. 순서는 상관없고, 빈 줄과 <code>#</code>로 시작하는 줄(메모)은 건너뛰어요.</li>
<li><code>---</code> (빼기표 세 개)만 있는 줄이 머리말의 끝이에요.</li>
<li>그 아래는 모두 <b>본문</b>이에요. 본문에는 무엇을 써도 돼요.</li></ol>
<h2>머리말 항목</h2>
<table class="tbl"><thead><tr><th>이름</th><th>한글로 써도 돼요</th><th>값</th><th>없으면</th></tr></thead><tbody>
<tr><td>title</td><td>제목</td><td>60자까지</td><td>이름 없는 연습</td></tr>
<tr><td>author</td><td>지은이</td><td>40자까지</td><td>비워 둠</td></tr>
<tr><td>lang</td><td>언어</td><td>ko 또는 en (한글·영문)</td><td>ko</td></tr>
<tr><td>kind</td><td>종류</td><td>long·short·word·pilsa (긴 글·문장·낱말·필사)</td><td>long</td></tr>
<tr><td>created</td><td>만든날</td><td>날짜 (예: 2026-12-05)</td><td>연 시각</td></tr></tbody></table>
<h2>종류별 본문 쓰는 법</h2>
<ul><li><b>long (긴 글)</b>: 아무 글이나. 화면에 맞게 줄을 나눠 연습해요.</li>
<li><b>short (문장)</b>: 한 줄에 한 문장.</li>
<li><b>word (낱말)</b>: 낱말을 띄어쓰기나 줄바꿈으로 나눠요.</li>
<li><b>pilsa (필사)</b>: 줄 앞에 <code>##</code>를 붙이면 치지 않는 제목이 되고 목차에 나와요.</li></ul>
<h2>한글로만 쓴 예</h2>
<pre class="code">#tadakx 1
제목: 3학년 영어 단어
언어: 영문
종류: 낱말
---
apple banana orange
school teacher friend</pre>
<h2>.tadak과 .tadakx 비교</h2>
<table class="tbl"><thead><tr><th></th><th>.tadak (전용)</th><th>.tadakx (개방형)</th></tr></thead><tbody>
<tr><td>메모장으로 보기</td><td>알아볼 수 없음</td><td>그대로 읽힘</td></tr><tr><td>메모장으로 만들기·고치기</td><td>안 됨 (검사값이 틀려 열리지 않음)</td><td>됨</td></tr>
<tr><td>파일 크기</td><td>압축돼서 작음</td><td>글 그대로</td></tr><tr><td>쓰면 좋은 때</td><td>나눠 준 문제를 고치지 못하게 할 때</td><td>직접 만들거나 다른 프로그램과 주고받을 때</td></tr></tbody></table>
<p>본문은 20만 자까지 읽어요. 형식은 앞으로 판이 올라가도 <code>#tadakx 1</code> 파일을 계속 열 수 있게 유지할게요.</p>'''))
