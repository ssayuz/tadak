# 받아쓰기·코딩 타자·약점 글쇠 연습과 반 대항 순위표. build.py가 pilsa.py 다음에 읽어요.

PRACTICE += [
    ('dict.html', 'ko', 'dict', '🎧', '받아쓰기 연습', '문장을 소리로 듣고 보지 않은 채 받아 쳐요. 맞춤법과 띄어쓰기 연습에 좋아요.'),
    ('weak.html', 'ko', 'weak', '🎯', '약점 글쇠 연습', '내가 자주 틀리는 자모를 모아, 그 글쇠가 많이 든 문장으로 집중 연습해요.'),
    ('code.html', 'en', 'code', '💻', '코딩 타자 연습', 'Python·C#·JavaScript·HTML 코드로 괄호와 기호까지 영타 연습.'),
    ('dict-en.html', 'en', 'dict', '🎧', '영어 받아쓰기', '영어 문장을 듣고 받아 쳐요. 듣기와 철자 연습을 한 번에.'),
    ('weak-en.html', 'en', 'weak', '🎯', '영타 약점 글쇠 연습', '자주 틀리는 영문 글쇠가 많이 든 문장으로 집중 연습해요.'),
]

LEAD.update({
    ('dict', 'ko'): '문장을 <b>소리로 듣고</b> 그대로 받아 쳐요. 글은 보이지 않아요. 다 친 뒤 Enter를 누르면 정답이 위에 나타나요.',
    ('dict', 'en'): '영어 문장을 <b>듣고</b> 받아 쳐요. Enter를 누르면 정답이 위에 나타나요.',
    ('code', 'en'): '실제 코드처럼 생긴 줄로 영타를 연습해요. <b>괄호·따옴표·기호</b>가 많아서 프로그래밍 타자에 딱 맞아요.',
    ('weak', 'ko'): '연습할 때마다 자모별로 틀린 횟수를 이 기기에 모아요. <b>틀린 비율이 높은 글쇠</b>가 많이 든 문장을 골라 집중 연습해요.',
    ('weak', 'en'): '자주 틀리는 영문 글쇠를 모아, 그 글쇠가 많이 든 문장으로 연습해요.',
})
HOW.update({
    'dict': ['문장 수와 읽는 빠르기를 골라요.', '문장이 자동으로 읽혀요. 잘 못 들었으면 <b>Ctrl</b>을 눌렀다 떼거나 🔊 단추로 다시 들어요.', '들은 대로 치고 Enter. 정답과 비교해 맞은 글자를 셉니다.', '띄어쓰기·문장 부호도 정답과 같아야 맞아요.'],
    'code': ['언어(Python·C#·JavaScript·HTML)를 골라요.', '줄 앞 들여쓰기는 빼고 보이는 글자를 그대로 쳐요.', '괄호 ( ) { } [ ]와 따옴표는 Shift를 같이 눌러요. 손가락 자리를 지키면 빨라져요.'],
    'weak': ['먼저 짧은 글·긴 글·타수 측정을 몇 번 해요. 틀린 글쇠가 자동으로 모여요.', '여기에 오면 틀린 비율이 높은 글쇠와 그 글쇠가 많이 든 문장이 나와요.', '연습할수록 기록이 바뀌어요. 새로 시작하려면 「약점 기록 지우기」.'],
})
TIPS.update({
    ('dict', 'ko'): ['한국어 음성이 없으면 윈도우 설정 → 시간 및 언어 → 음성에서 한국어를 추가하세요.', '휴대폰은 무음 모드에서도 소리가 나는지 확인하세요.', '타수는 문장을 듣는 시간이 아니라 첫 글자를 친 뒤부터 세요.'],
    ('dict', 'en'): ['영어 음성은 대부분의 기기에 기본으로 있어요.', '처음에는 「느리게」로 듣고 익숙해지면 빠르기를 올리세요.'],
    ('code', 'en'): ['기호가 많은 줄은 타수가 낮게 나오는 게 정상이에요. 정확도를 먼저 보세요.', '세미콜론(;)은 오른손 새끼손가락, 중괄호 { }는 Shift + [ ] 예요.'],
    ('weak', 'ko'): ['겹받침·쌍자음(ㄲ·ㅆ·ㄳ)은 많이들 틀려요. 천천히 정확하게 치는 게 먼저예요.', '기록은 이 기기의 브라우저에만 남아요.'],
    ('weak', 'en'): ['자주 틀리는 글쇠는 손가락 자리를 다시 확인하세요. 자리 연습도 함께 하면 좋아요.'],
})
FAQ.update({
    ('dict', 'ko'): [('소리가 안 나요.', '브라우저의 음성 읽기(Web Speech)를 써요. 크롬·엣지에서 가장 잘 되고, 기기 음량과 무음 모드를 확인해 주세요. 한국어 음성이 없는 기기는 기본 음성으로 읽어요.'),
                     ('정답은 언제 보이나요?', 'Enter로 한 문장을 마치면 위쪽 「친 문장」에 정답이 나타나요. 결과 화면의 다시 보기·리포트에서 틀린 곳을 자세히 볼 수 있어요.')],
    ('code', 'en'): [('들여쓰기도 쳐야 하나요?', '아니요. 줄 앞의 빈칸은 빼고 보여 줘요. 코드 편집기는 들여쓰기를 자동으로 넣어 주니까 보이는 글자에 집중하세요.'),
                     ('코드는 어디서 왔나요?', '타닥이 직접 쓴 짧은 예제예요. 실제로 자주 쓰는 문법(반복문, 함수, 클래스, 태그)을 골고루 넣었어요.')],
    ('weak', 'ko'): [('약점은 어떻게 찾나요?', '줄을 마칠 때마다 목표 글자와 친 글자를 자모 단위로 비교해서, 자모마다 친 횟수와 틀린 횟수를 세요. 8번 넘게 치고 2번 넘게 틀린 자모 중 틀린 비율이 높은 순서로 보여 줘요.'),
                     ('기록이 서버로 가나요?', '아니요. 이 기기 브라우저(localStorage)에만 저장돼요.')],
})
FAQ[('dict', 'en')] = FAQ[('dict', 'ko')][:1]
FAQ[('weak', 'en')] = FAQ[('weak', 'ko')]


CLASS_FAQ = [
    ('어떤 파일을 넣나요?', '학생이 <a href="cert.html#app">타닥 시험 프로그램</a>으로 응시하면 「문서\\타닥 시험 결과」 폴더에 생기는 <b>.tadakcert</b> 파일이나, 프로그램이 보여 주는 증서 링크를 넣어요. 웹 모의시험 결과는 서명이 없어서 넣을 수 없어요.'),
    ('조작된 결과가 섞이면요?', '증서마다 전자서명을 확인해서, 숫자나 이름이 한 글자라도 바뀐 증서는 「위조되었거나 손상된 증서」로 따로 보여 주고 순위에서 빼요. 같은 증서를 두 번 넣어도 한 번만 세요.'),
    ('학생 정보가 어디로 가나요?', '아무 데도 가지 않아요. 파일을 읽고 서명을 확인하는 일은 모두 이 브라우저 안에서 해요. 창을 닫으면 사라지니 필요하면 CSV로 저장하세요.'),
    ('반 대항은 어떻게 매기나요?', '소속과 학년·반이 같은 학생끼리 묶어 평균 타수로 순위를 매겨요. 공정하게 비교하려면 위에서 같은 시험을 골라 보세요.'),
]


def build_class():
    f = 'class.html'
    title = f'반 대항 타자 순위표 — 시험 증서 모아 순위·통계 | {S["name"]}'
    desc = '학생들이 타닥 시험 프로그램으로 받은 증서(.tadakcert)를 모아 전자서명을 확인하고 개인 순위와 반 대항 순위, 합격률을 만들어요. 서버 없이 브라우저에서만.'
    body = f'''<section class="pg"><div class="wrap"><h1>🏆 반 대항 순위표</h1>
<p class="lead">학생들이 <a href="cert.html#app">시험 프로그램</a>으로 받은 <b>증서 파일(.tadakcert)</b>이나 <b>증서 링크</b>를 모아 넣으면, 서명을 확인해 <b>개인 순위</b>와 <b>반 대항 순위</b>를 만들어요. 모두 이 브라우저 안에서만 처리해요.</p>
<div class="pkbox"><div class="btns"><button class="btn" id="k-open" type="button">📂 증서 파일 여러 개 열기</button><input type="file" id="k-file" accept=".tadakcert,.txt" multiple hidden><span class="mut small">파일을 이 화면에 한꺼번에 끌어다 놓아도 돼요.</span></div>
<details style="margin-top:10px"><summary>증서 링크 붙여 넣기</summary><textarea id="k-paste" rows="4" style="width:100%;margin-top:8px" placeholder="https://tadak.pe.kr/cert.html#... (한 줄에 하나씩, 여러 개 가능)" spellcheck="false"></textarea><button class="btn ghost sm" id="k-add" type="button">더하기</button></details></div>
<p class="mut" id="k-empty">아직 넣은 증서가 없어요.</p>
<div class="kbad" id="k-bad" hidden><b>확인하지 못한 증서</b><ul id="k-badl"></ul></div>
<section id="k-out" hidden>
<div class="opts"><label class="f">시험 <select id="k-exam"></select></label><label class="f">순서 <select id="k-sort"><option value="cpm">타수 높은 순</option><option value="acc">정확도 높은 순</option><option value="name">이름 순</option></select></label>
<button class="btn ghost sm" id="k-csv" type="button">⬇ CSV (엑셀)</button><button class="btn ghost sm" id="k-print" type="button">🖨 인쇄</button><button class="btn ghost sm" id="k-clear" type="button">모두 지우기</button></div>
<div class="rgrid"><div><span>응시</span><b id="k-n">-</b></div><div><span>합격</span><b id="k-pass">-</b></div><div><span>평균 타수</span><b id="k-cpm">-</b></div><div><span>평균 정확도</span><b id="k-acc">-</b></div></div>
<section id="k-cls" hidden><h2>반 대항</h2><div style="overflow-x:auto"><table class="rtbl"><thead><tr><th>순위</th><th>반</th><th>인원</th><th>평균 타수</th><th>평균 정확도</th><th>합격률</th><th>최고 타수</th></tr></thead><tbody id="k-cbody"></tbody></table></div></section>
<h2>개인 순위</h2><div style="overflow-x:auto"><table class="rtbl krank"><thead><tr><th>순위</th><th>이름</th><th>소속</th><th>학년·반</th><th>수험번호</th><th>급수</th><th>타수</th><th>정확도</th><th>결과</th><th>응시일</th><th>일련번호</th></tr></thead><tbody id="k-body"></tbody></table></div>
</section></div></section>
<section class="band"><div class="wrap cols"><div><h2>이렇게 쓰세요</h2><ol class="steps"><li>학생들이 <a href="cert.html#app">시험 프로그램</a>으로 같은 시험(예: 5급 기본 시험, 또는 선생님이 만든 <a href="exam.html#make">.tadakex</a>)을 봐요.</li><li>학생마다 「문서\\타닥 시험 결과」 폴더의 .tadakcert 파일을 받아 모아요(메신저·USB·과제 제출함).</li><li>여기에 한꺼번에 끌어다 놓으면 순위표가 나와요. CSV로 저장하거나 인쇄해요.</li></ol></div>
<div><h2>자주 묻는 질문</h2>{faq_html(CLASS_FAQ)}</div></div></section>'''
    layout(f, title, desc, body, ['core.js', 'certverify.js', 'classrank.js'], [app_ld('타닥 반 대항 순위표', desc, f), faq_ld(CLASS_FAQ)], 'ko', 'exam')
