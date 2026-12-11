"""타닥 페이지 생성기. data/site.json을 고친 뒤 `python -I tools/build.py`"""
import json, os, html, re
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.join(ROOT, 'tools')
S = json.load(open(os.path.join(ROOT, 'data', 'site.json'), encoding='utf-8'))
URL = S['url'].rstrip('/')
TODAY = date.today().isoformat()
PAGES = []
E = html.escape
exec(open(os.path.join(HERE, 'texts.py'), encoding='utf-8').read())
exec(open(os.path.join(HERE, 'content.py'), encoding='utf-8').read())

NAV = [('jari.html', '자리'), ('word.html', '낱말'), ('short.html', '짧은 글'), ('long.html', '긴 글'), ('test.html', '타수 측정'), ('exam.html', '시험'),
       ('game.html', '게임'), ('pilsa.html', '필사'), ('english.html', '영타'), ('editor.html', '만들기'), ('theme.html', '테마'), ('record.html', '내 기록'), ('guide/', '안내')]

# (파일, 언어, 모드, 아이콘, 이름, 짧은 설명)
PRACTICE = [
    ('jari.html', 'ko', 'jari', '⌨️', '자리 연습', '두벌식 자판의 글쇠 자리를 손가락에 익혀요. 기본 자리부터 윗줄·아랫줄·쌍자음까지.'),
    ('word.html', 'ko', 'word', '🔤', '낱말 연습', '자주 쓰는 우리말 낱말 350여 개를 빠르게. 틀린 낱말만 다시 연습할 수 있어요.'),
    ('short.html', 'ko', 'short', '✏️', '짧은 글 연습', '일상 문장과 속담을 한 줄씩. 칠 때마다 현재 타수와 정확도를 보여 줘요.'),
    ('long.html', 'ko', 'long', '📜', '긴 글 연습', '윤동주·김소월·현진건의 작품과 내 글로 긴 글 연습. 멈춘 곳부터 이어서.'),
    ('test.html', 'ko', 'test', '⏱️', '타수 측정', '1분·3분·5분 동안 쳐서 내 평균 타수와 정확도를 재요. 등급도 알려 줘요.'),
    ('game.html', 'ko', 'game', '🎮', '낱말 받기 게임', '떨어지는 낱말을 바닥에 닿기 전에 쳐서 없애요. 단계마다 빨라져요.'),
    ('jari-en.html', 'en', 'jari', '⌨️', '영타 자리 연습', '영문 자판(QWERTY)의 자리를 손가락에 익혀요. Home row부터 대문자까지.'),
    ('word-en.html', 'en', 'word', '🔤', '영어 낱말 연습', '자주 쓰는 영어 낱말 250여 개로 영타 연습. WPM도 같이 보여 줘요.'),
    ('short-en.html', 'en', 'short', '✏️', '영어 문장 연습', '영어 문장과 속담으로 한 줄씩 영타 연습.'),
    ('long-en.html', 'en', 'long', '📜', '영어 긴 글 연습', '링컨의 게티즈버그 연설, 셰익스피어 소네트, 오만과 편견 첫머리로 연습.'),
    ('test-en.html', 'en', 'test', '⏱️', '영타 속도 측정', '1분 동안 영문을 쳐서 타수와 WPM을 재요.'),
    ('game-en.html', 'en', 'game', '🎮', '영어 낱말 게임', '떨어지는 영어 낱말을 쳐서 없애는 영타 게임.'),
]
LANGN = {'ko': '한글', 'en': '영문'}


def ver(f):
    import hashlib
    return hashlib.md5(open(os.path.join(ROOT, f), 'rb').read()).hexdigest()[:8]


# 검색 노출용 제목 덮어쓰기 (2026-12-11 Search Console 검색어 반영: tadak·타닥·타자연습·문장연습)
SEO_TITLE = {
    'index.html': '타닥(tadak) 타자연습 — 무료 한글·영문 타자 연습, 타수 측정',
    'about.html': '타닥(tadak) 소개 — 가입 없는 무료 타자연습 사이트 | 타닥',
    'jari.html': '한글 자리 연습 — 두벌식 자판 익히기, 무료 타자연습 | 타닥',
    'word.html': '한글 낱말 연습 — 자주 쓰는 낱말로 타자연습 | 타닥',
    'short.html': '짧은 글 연습 — 문장연습·속담으로 타자연습 | 타닥',
    'long.html': '긴 글 타자연습 — 윤동주·김소월 시와 소설로 연습 | 타닥',
    'game.html': '타자 게임 — 낱말 받기 한글 타자연습 게임 | 타닥',
    'dict.html': '받아쓰기 연습 — 듣고 치는 한글 타자연습 | 타닥',
    'weak.html': '약점 글쇠 연습 — 자주 틀리는 글쇠만 골라 타자연습 | 타닥',
    'code.html': '코딩 타자 연습 — Python·C#·JavaScript 코드 타자연습 | 타닥',
    'jari-en.html': '영타 자리 연습 — 영문 자판(QWERTY) 익히기 | 타닥',
    'word-en.html': '영어 낱말 연습 — 자주 쓰는 영단어로 영타연습 | 타닥',
    'short-en.html': '영어 문장 연습 — 영어 문장·속담으로 영타연습 | 타닥',
    'long-en.html': '영어 긴 글 타자연습 — 게티즈버그 연설·셰익스피어 | 타닥',
    'game-en.html': '영타 게임 — 떨어지는 영어 낱말 타자 게임 | 타닥',
    'dict-en.html': '영어 받아쓰기 — 듣고 치는 영타연습 | 타닥',
    'weak-en.html': '영타 약점 글쇠 연습 — 자주 틀리는 키만 골라서 | 타닥',
    'guide/make-tadak-file.html': '타자연습 만들기 — 내 글로 연습 파일(.tadak) 만들어 나누기 | 타닥',
}
LASTMOD_F = os.path.join(ROOT, 'data', 'lastmod.json')
LASTMOD = json.load(open(LASTMOD_F, encoding='utf-8')) if os.path.exists(LASTMOD_F) else {}


def layout(path, title, desc, body, scripts=(), ld=None, lang='ko', mode='', noindex=False):
    title = SEO_TITLE.get(path, title)
    up = '../' * path.count('/')
    canon = f"{URL}/{path.replace('index.html', '')}"
    cur = path.replace('-en', '') if path != 'english.html' else path
    nav = ''.join(f'<a href="{up}{h}"{" aria-current=page" if (cur == h or (h == "english.html" and "-en" in path) or (h.endswith("/") and path.startswith(h))) else ""}>{t}</a>' for h, t in NAV)
    lds = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in (ld or []))
    ads = (f'<meta name="google-adsense-account" content="{S["adsenseClient"]}">'
           f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={S["adsenseClient"]}" crossorigin="anonymous"></script>') if S.get('adsenseClient') and not noindex else ''
    full = f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{canon}">{'<meta name="robots" content="noindex">' if noindex else ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="{S['name']}">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{canon}"><meta property="og:image" content="{URL}/og.png">
<meta name="theme-color" content="#1f3a93">
<link rel="icon" href="{up}icon.svg" type="image/svg+xml"><link rel="alternate" type="application/rss+xml" title="{S['name']} 타자 안내" href="{URL}/rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}css/site.css?v={ver("css/site.css")}"><script src="{up}js/theme.js?v={ver("js/theme.js")}"></script>{lds}{ads}{f'<meta name="naver-site-verification" content="{S["naverVerify"]}">' if S.get('naverVerify') else ''}
</head><body data-lang="{lang}" data-mode="{mode}">
<header class="hd"><div class="wrap"><a class="brand" href="{up}index.html"><i>타</i>{S['name']}</a><nav class="nav" aria-label="연습">{nav}</nav></div></header>
<main>{body}</main>
<footer class="ft"><div class="wrap">
<nav><a href="{up}about.html">소개</a><a href="{up}privacy.html">개인정보처리방침</a><a href="{up}terms.html">이용약관</a><a href="{up}contact.html">문의</a><a href="{up}guide/">타자 안내</a></nav>
<p>회원가입 없이 무료로 쓰는 한글·영문 타자 연습. 기록은 지금 쓰는 기기에만 저장돼요.</p>
<p>운영자 {E(S.get('owner', ''))} · 문의 <a href="mailto:{S.get('email', '')}">{S.get('email', '')}</a> · © {date.today().year} {S['name']}</p>
</div></footer>
{''.join(f'<script src="{up}js/{s}?v={ver("js/" + s)}"></script>' for s in scripts)}
</body></html>'''
    out = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8', newline='\n').write(full)
    if not noindex:
        PAGES.append(path)
        import hashlib
        h = hashlib.md5(re.sub(r'\?v=[0-9a-f]{8}|© \d{4}|"dateModified": "[^"]*"', '', full).encode()).hexdigest()[:12]
        if LASTMOD.get(path, [None])[0] != h:
            LASTMOD[path] = [h, TODAY]


def faq_ld(qs):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', a)}} for q, a in qs]}


def faq_html(qs):
    return '<div class="faq">' + ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in qs) + '</div>'


def app_ld(name, desc, path):
    return {"@context": "https://schema.org", "@type": "WebApplication", "name": name, "description": desc, "url": f"{URL}/{path}",
            "applicationCategory": "EducationalApplication", "operatingSystem": "Web", "inLanguage": "ko", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "KRW"}}


# ── 글감 → js/texts.js
def norm(t):
    t = re.sub(r'\([^)]*[\u4e00-\u9fff][^)]*\)', '', t)
    t = t.replace('“', '"').replace('”', '"').replace('‘', "'").replace('’', "'").replace('…', '...').replace('—', ', ').replace('–', '-')
    t = re.sub(r'\.\.\.\.', '...', t)
    t = re.sub(r'[ \t]+', ' ', t)
    return '\n'.join(l.strip() for l in t.split('\n') if l.strip())


def src(t):
    if t.startswith('@'):
        return open(os.path.join(HERE, 'src', t[1:] + '.txt'), encoding='utf-8').read()
    return t


def longs(lst):
    return [{'id': i, 'title': ti, 'author': a, 'year': y, 'kind': k, 'poem': p, 'text': norm(src(tx))} for i, ti, a, y, k, p, tx in lst]


def build_texts():
    tx = {'ko': {'words': sorted(set(KO_WORDS), key=KO_WORDS.index), 'sents': KO_SENT, 'proverbs': KO_PROV, 'long': longs(KO_LONG)},
          'en': {'words': sorted(set(EN_WORDS), key=EN_WORDS.index), 'sents': EN_SENT, 'proverbs': EN_PROV, 'long': longs(EN_LONG)}}
    js = '/* 타닥 연습 글감 — tools/texts.py에서 만들어져요. 긴 글은 저작권이 끝난 작품과 타닥이 직접 쓴 글이에요. */\nwindow.TX=' + json.dumps(tx, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'js', 'texts.js'), 'w', encoding='utf-8', newline='\n').write(js)
    return tx


TX = build_texts()

STATS = '''<div class="stats"><div><span>현재 타수</span><b id="s-now">0</b></div><div><span>{avg}</span><b id="s-avg">0</b></div><div><span>정확도</span><b id="s-acc">100%</b></div><div><span>{prog}</span><b id="s-prog">0</b></div></div>
<div class="bar"><i id="s-bar"></i></div>'''
HINT = '<p class="hint" id="hint" hidden></p>'
FILEBAR = '<p class="filebar" id="filebar" hidden></p>'


def opt(id_, label, items, sel=None):
    return f'<label class="f">{label} <select id="{id_}">' + ''.join(f'<option value="{v}"{" selected" if v == sel else ""}>{t}</option>' for v, t in items) + '</select></label>'


def langswitch(p):
    f, lang = p[0], p[1]
    other = f.replace('-en', '') if lang == 'en' else f.replace('.html', '-en.html')
    return (f'<div class="seg" role="group" aria-label="언어"><a href="{f if lang == "ko" else other}"{" aria-current=true" if lang == "ko" else ""}>한글</a>'
            f'<a href="{other if lang == "ko" else f}"{" aria-current=true" if lang == "en" else ""}>영문</a></div>')


def result_box(rows, extra='', rec=False):
    return ('<section class="res" id="res" hidden><div class="big"><span>평균 타수</span><b id="r-cpm">0</b><small id="r-wpm"></small></div>'
            '<div class="rgrid">' + ''.join(f'<div><span>{a}</span><b id="{b}">-</b></div>' for a, b in rows) + '</div>'
            f'{extra}<p class="msg" id="r-msg"></p><div class="btns"><button class="btn" id="again" type="button">다시 하기 (Enter)</button><a class="btn ghost" href="record.html">내 기록 보기</a></div>'
            + ('<div class="btns" style="margin-top:8px"><button class="btn ghost" id="r-replay" type="button">📼 다시 보기·상세 리포트</button><button class="btn ghost" id="r-save" type="button">💾 기록 파일 저장 (.tadakr)</button></div>' if rec else '') + '</section>')


def practice_body(p):
    f, lang, mode, ic, name, desc = p
    ko = lang == 'ko'
    head = f'<section class="pg"><div class="wrap"><div class="pghd"><div><h1>{ic} {name}</h1><p class="lead">{LEAD[(mode, lang)]}</p></div>{langswitch(p) if mode != "code" else ""}</div>'
    if mode == 'jari':
        work = (f'<div class="opts">{opt("lv", "단계", [])}<span class="mut small">손가락 안내: <b id="finger">-</b></span></div>'
                '<p class="warn" id="touch" hidden>자리 연습은 실물 키보드에서 해야 해요. 휴대폰에서는 낱말·짧은 글 연습을 써 보세요.</p>'
                '<div class="pr" id="pr">' + STATS.format(avg='단계', prog='진행').replace('<div><span>단계</span><b id="s-avg">0</b></div>', '')
                + '<div class="strip" id="strip" aria-live="polite"></div><div class="kb" id="kb" aria-hidden="true"></div>'
                '<p class="mut small center">아무 글쇠나 눌러 시작하세요. 한/영 상태와 상관없이 글쇠 <b>자리</b>로 판정해요.</p></div>'
                '<section class="res" id="res" hidden><div class="big"><span>분당 타수</span><b id="r-cpm">0</b></div><div class="rgrid"><div><span>정확도</span><b id="r-acc">-</b></div><div><span>틀린 횟수</span><b id="r-bad">-</b></div><div><span>걸린 시간</span><b id="r-time">-</b></div><div><span>단계</span><b id="r-lv" class="sm">-</b></div></div><p class="msg" id="r-msg"></p><div class="btns"><button class="btn" id="again" type="button">다시 하기 (Enter)</button><a class="btn ghost" href="record.html">내 기록 보기</a></div></section>')
        js = ['core.js', 'jari.js']
    elif mode == 'word':
        work = (f'<div class="opts">{opt("cnt", "개수", [("20", "20개"), ("30", "30개"), ("50", "50개"), ("100", "100개")], "30")}{opt("len", "길이", [("all", "섞어서"), ("s", "짧은 낱말"), ("l", "긴 낱말")])}</div>'
                '<div class="pr" id="pr">' + STATS.format(avg='낱말', prog='진행').replace('<div><span>낱말</span><b id="s-avg">0</b></div>', '')
                + '<div class="wd"><ol class="wdone" id="done" aria-label="친 낱말"></ol><div class="wcur"><div class="tgt big" id="tgt"></div>'
                f'<input id="inp" class="inp big" lang="{lang}" aria-label="낱말 입력" placeholder="여기에 치고 Enter·띄어쓰기"></div><ol class="wnext" id="nexts" aria-label="다음 낱말"></ol></div>{HINT}</div>'
                '<section class="res" id="res" hidden><div class="big"><span>평균 타수</span><b id="r-cpm">0</b></div><div class="rgrid"><div><span>맞힌 낱말</span><b id="r-ok">-</b></div><div><span>정확도</span><b id="r-acc">-</b></div><div><span>걸린 시간</span><b id="r-time">-</b></div></div><p class="mut" id="r-miss"></p><p class="msg" id="r-msg"></p><div class="btns"><button class="btn" id="again" type="button">새 낱말로 다시 (Enter)</button><button class="btn ghost" id="retry" type="button">틀린 낱말만 다시</button><a class="btn ghost" href="record.html">내 기록</a></div></section>')
        work = FILEBAR + work
        js = ['texts.js', 'core.js', 'tadakfile.js', 'word.js']
    elif mode == 'game':
        work = ('<div class="ghud"><span>점수 <b id="g-score">0</b></span><span>단계 <b id="g-level">1</b></span><span id="g-life" aria-label="목숨"></span></div>'
                '<div class="field" id="field"><div class="cover" id="cover"><h2 id="cover-t">낱말 받기</h2><p id="cover-s"></p><button class="btn" id="go" type="button">시작하기</button></div></div>'
                f'<input id="inp" class="inp big gi" lang="{lang}" aria-label="낱말 입력" placeholder="낱말을 치고 Enter">{HINT}')
        js = ['texts.js', 'core.js', 'game.js']
    else:
        opts = ''
        if mode == 'short':
            opts = opt('cat', '글감', [('all', '전부 섞어서'), ('s', '일상 문장'), ('p', '속담' if ko else 'Proverbs')]) + opt('cnt', '문장 수', [('5', '5문장'), ('10', '10문장'), ('20', '20문장')], '10')
        if mode == 'test':
            opts = opt('tm', '시간', [('60', '1분'), ('120', '2분'), ('180', '3분'), ('300', '5분')], '60') + '<span class="mut small">첫 글자를 치는 순간 시간이 흘러요.</span>'
        if mode == 'dict':
            opts = (opt('cnt', '문장 수', [('5', '5문장'), ('10', '10문장'), ('20', '20문장')], '10') + opt('rate', '읽는 빠르기', [('0.7', '느리게'), ('0.9', '조금 느리게'), ('1', '보통'), ('1.2', '빠르게')], '0.9')
                    + '<button class="btn ghost sm" id="say" type="button">🔊 다시 듣기 (Ctrl)</button>')
        if mode == 'code':
            opts = opt('cl', '언어', [('python', 'Python'), ('csharp', 'C#'), ('js', 'JavaScript'), ('html', 'HTML·CSS')]) + '<span class="mut small">줄 앞 들여쓰기는 치지 않아도 돼요.</span>'
        if mode == 'weak':
            opts = opt('cnt', '문장 수', [('5', '5문장'), ('10', '10문장'), ('20', '20문장')], '10') + '<button class="btn ghost sm" id="wreset" type="button">약점 기록 지우기</button>'
        pick = ''
        if mode == 'long':
            pick = ('<div class="texts" id="texts" aria-label="글 고르기"></div><details class="own"><summary>내 글로 연습하기</summary><textarea id="own" rows="5" maxlength="20000" placeholder="연습하고 싶은 글을 붙여 넣으세요. 이 기기 밖으로 보내지 않아요."></textarea><button class="btn ghost" id="mine" type="button">이 글로 시작</button></details>'
                    '<div class="opts"><b id="nowt"></b><button class="btn ghost sm" id="restartT" type="button">처음부터</button><button class="btn ghost sm" id="stop" type="button">여기까지 결과 보기</button></div>')
        if mode == 'weak':
            pick = '<div class="weak" id="weak" aria-live="polite"></div>'
        work = (f'<div class="opts">{opts}</div>' if opts else '') + pick + '<div class="pr" id="pr">' + STATS.format(avg='평균 타수', prog='남은 시간' if mode == 'test' else '진행') + \
            f'<ol class="done" id="done"></ol><div class="line"><div class="tgt" id="tgt"></div><input id="inp" class="inp" lang="{lang}" aria-label="입력 칸" placeholder="위 글을 그대로 치고 Enter"></div><ol class="nexts" id="nexts"></ol>{HINT}</div>' + \
            result_box([('정확도', 'r-acc'), ('가장 빠른 줄', 'r-top'), ('틀린 글자', 'r-bad'), ('걸린 시간', 'r-time'), ('등급', 'r-grade')], rec=True)
        work = FILEBAR + work
        js = ['texts.js', 'core.js', 'tadakfile.js'] + (['code-data.js'] if mode == 'code' else []) + ['line.js']
    body = head + work + '</div></section>' + guide_block(p)
    qs = FAQ.get((mode, lang), [])
    layout(f, f'{name} — {S["name"]} {"한글" if ko else "영문"} 타자 연습' if mode != 'test' else f'{name} — {"한글 타자 속도 측정, 내 타수는?" if ko else "영타 속도 측정 (WPM)"} | {S["name"]}',
           desc, body, js, [app_ld(name, desc, f)] + ([faq_ld(qs)] if qs else []), lang, mode)


def guide_block(p):
    f, lang, mode, ic, name, desc = p
    how = HOW.get(mode, [])
    tips = TIPS.get((mode, lang)) or TIPS.get((mode, 'ko'), [])
    qs = FAQ.get((mode, lang), [])
    others = [x for x in PRACTICE if x[1] == lang and x[0] != f]
    return ('<section class="band"><div class="wrap cols"><div><h2>이렇게 연습하세요</h2><ol class="steps">' + ''.join(f'<li>{s}</li>' for s in how) + '</ol>'
            + ('<h2>도움말</h2><ul class="tips">' + ''.join(f'<li>{t}</li>' for t in tips) + '</ul>' if tips else '')
            + '</div><div>' + (f'<h2>자주 묻는 질문</h2>{faq_html(qs)}' if qs else '') + '<h2>다른 연습</h2><div class="minis">'
            + ''.join(f'<a href="{x[0]}">{x[3]} {x[4]}</a>' for x in others) + '</div></div></div></section>')


def build_home():
    def cards(lang):
        return '<div class="cards">' + ''.join(f'<a class="card" href="{f}"><div class="ic">{ic}</div><h3>{n}</h3><p>{d}</p></a>' for f, l, m, ic, n, d in PRACTICE if l == lang) + '</div>'
    lg = ''.join(f'<a href="long.html?t={t["id"]}"><b>{t["title"]}</b><span>{t["author"]}</span></a>' for t in TX['ko']['long'])
    gd = ''.join(f'<a class="gcard" href="guide/{g[0]}"><h3>{g[1]}</h3><p>{g[2]}</p></a>' for g in GUIDES[:6])
    body = f'''<section class="hero"><div class="wrap"><div><p class="kick">회원가입 없이 · 설치 없이 · 무료</p><h1>타닥타닥,<br>오늘의 타자 연습</h1>
<p class="lead">자리 연습부터 낱말, 짧은 글, 윤동주·김소월의 긴 글, 1분 타수 측정과 게임까지. 기록은 이 기기에 차곡차곡 쌓여요.</p>
<div class="btns"><a class="btn" href="test.html">⏱️ 내 타수 재 보기</a><a class="btn ghost" href="jari.html">⌨️ 자리 연습부터</a></div></div>
<div class="demo" aria-hidden="true"><div class="dl"><span class="ok">죽는 날까지 하늘을 우러러</span></div><div class="dl"><span class="ok">한 점 부끄럼이 </span><span class="at">없</span><span>기를,</span></div><div class="dstat"><span>현재 <b>312</b>타</span><span>정확도 <b>98.6%</b></span></div></div></div></section>
<section class="band"><div class="wrap"><h2>한글 타자 연습</h2><p class="mut">처음이라면 자리 연습 → 낱말 → 짧은 글 → 긴 글 순서가 좋아요.</p>{cards('ko')}</div></section>
<section class="band alt"><div class="wrap"><h2>영타 연습</h2><p class="mut">영문 자판(QWERTY)도 같은 순서로. 타수와 함께 WPM도 보여 줘요.</p>{cards('en')}</div></section>
<section class="band"><div class="wrap cols"><a class="feat" href="pilsa.html"><span class="ic">🖋️</span><h2>필사</h2><p>대한민국헌법 전문(全文), 윤동주·김소월의 시, 애국가를 처음부터 끝까지 따라 써요. 진도가 저장되고, 다 쓰면 필사 완료 증서를 받아요.</p><b>필사 시작하기 →</b></a>
<a class="feat" href="editor.html"><span class="ic">🛠️</span><h2>타자연습 만들기</h2><p>단어장, 받아쓰기, 외울 글을 넣어 연습 파일(.tadak)로 저장하고, 친구·학생에게 보내서 <a href="file.html">파일 열기</a>로 연습해요. 여러 개를 <b>묶음 팩</b>(.tadakp)으로 묶으면 제1번, 제2번… 차례로 이어져요.</p><b>에디터 열기 →</b></a></div><div class="wrap cols" style="margin-top:16px"><a class="feat" href="theme.html"><span class="ic">🎨</span><h2>테마</h2><p>타수를 올리면 숲·바다·노을·금박·네온 테마가 하나씩 열려요. 직접 만든 테마는 .tadakt 파일로 나눠 써요.</p><b>테마 고르기 →</b></a><a class="feat" href="exam.html"><span class="ic">📝</span><h2>타자 급수 시험</h2><p>10급 50타부터 1급 500타, 전문가 1,000타, 맨 위 전문가급 1,500타까지. 합격하면 합격증과 리포트를 받아요. <a href="exam-en.html">영타 시험</a>도 있어요.</p><b>시험 보러 가기 →</b></a><a class="feat" href="replay.html"><span class="ic">📼</span><h2>기록 다시 보기</h2><p>연습 기록(.tadakr)을 저장하면 친 과정을 글쇠 하나하나 다시 보고, 자주 틀린 글자와 오래 멈춘 곳을 리포트로 받아요.</p><b>다시 보기 →</b></a></div></section>
<section class="band"><div class="wrap"><h2>긴 글로 연습하기</h2><p class="mut">저작권이 끝난 우리 시와 소설로 연습해요. 멈춘 줄부터 이어서 칠 수 있어요.</p><div class="lgrid">{lg}</div></div></section>
<section class="band alt"><div class="wrap"><h2>타자 안내</h2><div class="gcards">{gd}</div><p><a href="guide/">안내 글 전체 보기 →</a></p></div></section>
<section class="band"><div class="wrap cols"><div><h2>타닥은 이런 곳이에요</h2><ul class="tips">
<li><b>설치·가입이 없어요.</b> 들어오자마자 바로 연습할 수 있어요.</li>
<li><b>기록은 내 기기에만.</b> 타수 기록은 브라우저 저장소에만 남고 서버로 보내지 않아요.</li>
<li><b>한글 조합을 제대로 판정해요.</b> 치는 중인 글자는 틀림으로 칠하지 않고, 두벌식 글쇠 수로 타수를 세요.</li>
<li><b>휴대폰에서도 돼요.</b> 낱말·짧은 글·긴 글·측정은 휴대폰 자판으로도 연습할 수 있어요.</li></ul></div>
<div><h2>자주 묻는 질문</h2>{faq_html(HOME_FAQ)}</div></div></section>'''
    layout('index.html', f'{S["name"]} — 무료 한글·영문 타자 연습, 타수 측정', '회원가입 없이 바로 하는 무료 타자 연습. 자리 연습, 낱말, 짧은 글, 긴 글, 1분 타수 측정, 낱말 게임, 영타 연습까지. 기록은 내 기기에 저장돼요.',
           body, [], [{"@context": "https://schema.org", "@type": "WebSite", "name": S['name'], "alternateName": ["tadak", "타닥 타자연습", "tadak.pe.kr"], "url": URL + '/', "inLanguage": "ko"},
            {"@context": "https://schema.org", "@type": "Organization", "name": S['name'], "alternateName": "tadak", "url": URL + '/', "logo": URL + '/og.png', "email": S.get('email', ''),
             "founder": {"@type": "Person", "name": S.get('owner', '')}, "sameAs": ["https://github.com/ssayuz/tadak"]},
            app_ld('타닥 타자연습', '회원가입 없이 바로 하는 무료 한글·영문 타자 연습', ''), faq_ld(HOME_FAQ)])


def build_english():
    cards = '<div class="cards">' + ''.join(f'<a class="card" href="{f}"><div class="ic">{ic}</div><h3>{n}</h3><p>{d}</p></a>' for f, l, m, ic, n, d in PRACTICE if l == 'en') + '</div>'
    body = f'''<section class="pg"><div class="wrap"><h1>🔠 영타 연습</h1><p class="lead">영문 자판(QWERTY) 연습을 한곳에. 자리 연습으로 글쇠 위치를 익히고, 낱말과 문장으로 속도를 올려 보세요.</p>{cards}</div></section>
<section class="band"><div class="wrap cols"><div>{ENGLISH_MORE}</div><div><h2>자주 묻는 질문</h2>{faq_html(EN_FAQ)}</div></div></section>'''
    layout('english.html', f'영타 연습 — 영어 타자 연습, WPM 측정 | {S["name"]}', '무료 영타 연습. 영문 자리 연습(Home row), 영어 낱말·문장·긴 글 연습, 1분 영타 속도(WPM) 측정과 낱말 게임까지.', body, [], [faq_ld(EN_FAQ)])


def build_record():
    body = '''<section class="pg"><div class="wrap"><div class="pghd"><div><h1>📈 내 기록</h1><p class="lead">이 기기에 저장된 연습 기록이에요. 다른 기기나 다른 브라우저에서 한 기록은 보이지 않아요.</p></div>
<div class="seg" role="group" aria-label="언어"><button type="button" data-lang-btn="ko">한글</button><button type="button" data-lang-btn="en">영문</button></div></div>
<div class="sum" id="sum"></div><div class="chart" id="chart"></div><div id="tbl"></div>
<div class="btns" style="margin-top:18px"><a class="btn ghost" href="replay.html">📼 마지막 연습 다시 보기</a><button class="btn ghost" id="csv" type="button">기록 내려받기 (CSV)</button><button class="btn ghost danger" id="clear" type="button">기록 모두 지우기</button></div></div></section>
<section class="band"><div class="wrap"><h2>기록은 어디에 저장되나요?</h2><p>타닥은 회원가입이 없고, 연습 기록을 서버로 보내지 않아요. 기록은 지금 쓰는 브라우저의 저장소(localStorage)에만 남아요. 그래서 브라우저의 방문 기록·사이트 데이터를 지우거나 시크릿 창을 닫으면 기록도 함께 사라져요. 오래 모아 둔 기록은 위의 <b>기록 내려받기</b>로 CSV 파일을 받아 두면 엑셀에서 열어 볼 수 있어요.</p>
<p>최근 기록이 최고 기록보다 낮아도 걱정하지 마세요. 타수는 그날 컨디션과 글 내용에 따라 크게 달라져요. 한 번의 기록보다 <b>최근 평균</b>이 꾸준히 오르는지를 보는 게 더 정확해요.</p></div></section>'''
    layout('record.html', f'내 타자 기록 — 타수 변화 그래프 | {S["name"]}', '타닥에서 연습한 타수·정확도 기록과 실력 변화 그래프. 기록은 내 기기에만 저장돼요.', body, ['core.js', 'record.js'])


def build_guides():
    items = ''.join(f'<a class="gcard" href="{g[0]}"><h3>{g[1]}</h3><p>{g[2]}</p></a>' for g in GUIDES)
    layout('guide/index.html', f'타자 안내 — 타수 올리는 법, 평균 타수, 바른 자세 | {S["name"]}', '평균 타수는 얼마인지, 타수를 빨리 올리는 방법, 두벌식 자판 외우는 법, 바른 타자 자세까지. 타자 연습에 도움이 되는 글 모음.',
           f'<section class="pg"><div class="wrap"><h1>📚 타자 안내</h1><p class="lead">연습하다 궁금해지는 것들을 정리했어요.</p><div class="gcards">{items}</div></div></section>')
    for i, (f, t, d, b) in enumerate(GUIDES):
        nxt = GUIDES[(i + 1) % len(GUIDES)]
        art = {"@context": "https://schema.org", "@type": "Article", "headline": t, "description": d, "datePublished": "2026-12-05", "dateModified": TODAY,
               "author": {"@type": "Person", "name": S.get('owner', S['name'])}, "publisher": {"@type": "Organization", "name": S['name']}, "mainEntityOfPage": f"{URL}/guide/{f}"}
        body = (f'<article class="pg art"><div class="wrap narrow"><p class="crumb"><a href="./">타자 안내</a></p><h1>{t}</h1><p class="lead">{d}</p>{b}'
                f'<div class="cta"><p><b>바로 연습해 보세요</b></p><div class="btns"><a class="btn" href="../test.html">⏱️ 타수 측정</a><a class="btn ghost" href="../jari.html">⌨️ 자리 연습</a><a class="btn ghost" href="../short.html">✏️ 짧은 글</a></div></div>'
                f'<p class="nx">다음 글: <a href="{nxt[0]}">{nxt[1]}</a></p></div></article>')
        crumb = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": S['name'], "item": URL + '/'},
            {"@type": "ListItem", "position": 2, "name": "타자 안내", "item": URL + '/guide/'},
            {"@type": "ListItem", "position": 3, "name": t, "item": f"{URL}/guide/{f}"}]}
        layout('guide/' + f, f'{t} | {S["name"]}', d, body, [], [art, crumb])


def build_static():
    for f, t, d, b in STATIC:
        layout(f, f'{t} | {S["name"]}', d, f'<article class="pg art"><div class="wrap narrow"><h1>{t}</h1>{b}</div></article>')
    layout('404.html', f'페이지를 찾을 수 없어요 | {S["name"]}', '없는 페이지예요.', f'<section class="pg"><div class="wrap narrow center"><h1>페이지를 찾을 수 없어요</h1><p class="lead">주소가 바뀌었거나 없는 페이지예요.</p><p><a class="btn" href="{URL}/">처음으로</a></p></div></section>', noindex=True)


def build_meta():
    urls = ''.join(f'<url><loc>{URL}/{p.replace("index.html", "")}</loc><lastmod>{LASTMOD.get(p, [0, TODAY])[1]}</lastmod></url>' for p in PAGES)
    json.dump(LASTMOD, open(LASTMOD_F, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    from email.utils import format_datetime
    from datetime import datetime, timezone, timedelta
    def rfc(d):
        return format_datetime(datetime.fromisoformat(d).replace(hour=9, tzinfo=timezone(timedelta(hours=9))))
    items = ''.join(f'<item><title>{E(t)}</title><link>{URL}/guide/{f}</link><guid>{URL}/guide/{f}</guid><description>{E(d)}</description><pubDate>{rfc(LASTMOD.get("guide/" + f, [0, TODAY])[1])}</pubDate></item>' for f, t, d, b in GUIDES)
    open(os.path.join(ROOT, 'rss.xml'), 'w', encoding='utf-8').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>{S["name"]} 타자 안내</title><link>{URL}/</link><description>타수 올리는 법, 평균 타수, 자판 외우는 법 — 무료 타자연습 사이트 {S["name"]}의 안내 글</description><language>ko</language>{items}</channel></rss>\n')
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write(f'User-agent: *\nAllow: /\nSitemap: {URL}/sitemap.xml\n')
    if S.get('adsenseClient'):
        open(os.path.join(ROOT, 'ads.txt'), 'w', encoding='utf-8').write(f'google.com, {S["adsenseClient"].replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n')
    host = URL.split('://')[1]
    cname = os.path.join(ROOT, 'CNAME')
    if '/' not in host and not host.endswith('github.io'):
        open(cname, 'w').write(host + '\n')
    elif os.path.exists(cname):
        os.remove(cname)
    open(os.path.join(ROOT, 'icon.svg'), 'w', encoding='utf-8').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1f3a93"/><rect x="10" y="40" width="44" height="10" rx="3" fill="#ffd43b"/><text x="32" y="34" font-size="28" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">타</text></svg>\n')


def build_og():
    try:
        from PIL import Image, ImageDraw, ImageFont
    except Exception:
        return
    im = Image.new('RGB', (1200, 630), '#1f3a93'); d = ImageDraw.Draw(im)
    fp = 'C:/Windows/Fonts/malgunbd.ttf'
    f1, f2 = ImageFont.truetype(fp, 120), ImageFont.truetype(fp, 46)
    d.text((90, 150), S['name'], font=f1, fill='#ffffff')
    d.text((90, 310), '무료 한글·영문 타자 연습', font=f2, fill='#ffd43b')
    d.text((90, 380), '자리 · 낱말 · 짧은 글 · 긴 글 · 타수 측정 · 게임', font=f2, fill='#dfe6ff')
    for i in range(10):
        d.rounded_rectangle((90 + i * 102, 500, 172 + i * 102, 570), 12, fill='#2d4bb0' if i != 3 else '#ffd43b')
    im.save(os.path.join(ROOT, 'og.png'), optimize=True)


exec(open(os.path.join(HERE, 'pilsa.py'), encoding='utf-8').read())
exec(open(os.path.join(HERE, 'extra.py'), encoding='utf-8').read())
build_home()
build_pilsa()
build_editor()
build_file()
build_theme()
build_replay()
build_exam('ko')
build_exam('en')
build_cert()
build_class()
for p in PRACTICE:
    practice_body(p)
build_english()
build_record()
build_guides()
build_static()
build_meta()
build_og()
print(len(PAGES), 'pages')
