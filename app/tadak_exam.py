# 타닥 시험 프로그램 — 개발용 Python 판 (진짜 exe는 TadakExam.cs). 브라우저에서 화면·채점·서명을 시험할 때 써요.
# 채점(타수·정확도)과 시간은 여기 Python이 다시 계산하고, 결과에 전자서명(ECDSA P-256)을 붙여요.
# 사이트 cert.html이 공개키로 서명을 확인해서 진짜 증서를 보여 줘요.
#   python tadak_exam.py        창으로 실행 (pywebview)
#   python tadak_exam.py --dev  http://127.0.0.1:8790/app.html 로 실행 (브라우저에서 시험해 보기)
import base64, datetime, hashlib, json, os, secrets, sys, time, zlib

VERSION = '1.0.0'
SITE = 'https://ssayuz.github.io/tadak/cert.html'
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, 'web')

# ── 급수 (사이트 core.js와 같아요)
GRADES = [(f'g{n}', (11 - n) * 50, 'base') for n in range(10, 0, -1)] + \
         [(f'e{n}', 1000 + (10 - n) * 50, 'expert') for n in range(10, 0, -1)] + [('m', 1500, 'master')]
GMAP = {g: (need, tier) for g, need, tier in GRADES}


def preset(gid):
    need, tier = GMAP[gid]
    t = 300 if tier == 'master' else 180 if tier == 'expert' else 120 if need >= 300 else 60
    a = 97 if tier == 'master' else 95 if tier == 'expert' else 90 if need >= 300 else 85
    return t, a


# ── 타수 (두벌식 자판 누름 수, 사이트 core.js keys()와 같아요)
CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅗㅏ', 'ㅗㅐ', 'ㅗㅣ', 'ㅛ', 'ㅜ', 'ㅜㅓ', 'ㅜㅔ', 'ㅜㅣ', 'ㅠ', 'ㅡ', 'ㅡㅣ', 'ㅣ']
JONG = ['', 'ㄱ', 'ㄲ', 'ㄱㅅ', 'ㄴ', 'ㄴㅈ', 'ㄴㅎ', 'ㄷ', 'ㄹ', 'ㄹㄱ', 'ㄹㅁ', 'ㄹㅂ', 'ㄹㅅ', 'ㄹㅌ', 'ㄹㅍ', 'ㄹㅎ', 'ㅁ', 'ㅂ', 'ㅂㅅ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']
CJ = {'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ',
      'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ'}
ALT = {'·': '.,ㆍ·', 'ㆍ': '.,ㆍ·', '「': '"\'「', '」': '"\'」', '『': '"\'『', '』': '"\'』', '“': '"', '”': '"', '‘': "'", '’': "'", '…': '.',
       '〈': '<', '〉': '>', '《': '<', '》': '>'}


def keys(s):
    o = []
    for ch in s:
        c = ord(ch)
        if 0xAC00 <= c <= 0xD7A3:
            i = c - 0xAC00
            o.append(CHO[i // 588] + JUNG[(i // 28) % 21] + JONG[i % 28])
        else:
            o.append(CJ.get(ch, ch))
    return ''.join(o)


def strokes(s):
    return len(keys(s))


def same(a, b):
    return a == b or a in ALT.get(b, '')


def judge(text, typed, cut):
    tt, tv = list(text), list(typed)
    ok = st = 0
    for i in range(min(len(tt), len(tv))):
        if same(tv[i], tt[i]):
            ok += 1
            st += strokes(tt[i])
    chars = max(ok, len(tv)) if cut else max(len(tt), len(tv))
    return ok, st, chars


# ── 전자서명 (P-256, 순수 Python)
P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff
N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551
G = (0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296, 0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5)


def _add(p1, p2):
    if p1 is None: return p2
    if p2 is None: return p1
    if p1[0] == p2[0] and (p1[1] + p2[1]) % P == 0: return None
    if p1 == p2: m = (3 * p1[0] * p1[0] - 3) * pow(2 * p1[1], -1, P) % P
    else: m = (p2[1] - p1[1]) * pow(p2[0] - p1[0], -1, P) % P
    x = (m * m - p1[0] - p2[0]) % P
    return x, (m * (p1[0] - x) - p1[1]) % P


def _mul(k, pt):
    r = None
    while k:
        if k & 1: r = _add(r, pt)
        pt = _add(pt, pt); k >>= 1
    return r


def sign(msg, d):
    z = int.from_bytes(hashlib.sha256(msg).digest(), 'big')
    while True:
        k = secrets.randbelow(N - 1) + 1
        r = _mul(k, G)[0] % N
        s = pow(k, -1, N) * (z + r * d) % N
        if r and s: return r.to_bytes(32, 'big') + s.to_bytes(32, 'big')


def private_key():
    from _key import KID, D, M  # 빌드할 때 tools/app_build.py가 만들어요 (저장소에는 없어요)
    mask = int.from_bytes(hashlib.sha256(M.encode()).digest(), 'big')
    return KID, D ^ mask


def b64u(b):
    return base64.urlsafe_b64encode(b).rstrip(b'=').decode()


def make_token(payload):
    kid, d = private_key()
    c = zlib.compressobj(9, zlib.DEFLATED, -15)
    body = b'T' + bytes([1, kid]) + c.compress(json.dumps(payload, ensure_ascii=False, separators=(',', ':')).encode()) + c.flush()
    return b64u(body + sign(body, d))


def out_dir():
    home = os.path.expanduser('~')
    docs = os.path.join(home, 'Documents')
    d = os.path.join(docs if os.path.isdir(docs) else home, '타닥 시험 결과')
    os.makedirs(d, exist_ok=True)
    return d


def clean_name(s, n):
    return ' '.join(str(s or '').split())[:n]


class Api:
    def __init__(self):
        self.ex = None

    def info(self):
        return {'version': VERSION, 'dir': out_dir()}

    def begin(self, student, exam, lines):
        """시험 시작: 학생 정보와 시험 조건, 지문을 받아 둬요. 시계는 첫 글자를 칠 때 key()로 시작해요."""
        name = clean_name(student.get('name'), 20)
        org = clean_name(student.get('org'), 30)
        if not name or not org: return {'ok': False, 'err': '이름과 소속을 적어 주세요.'}
        gid = exam.get('target')
        if gid not in GMAP: return {'ok': False, 'err': '알 수 없는 급수예요.'}
        tm, ac = int(exam.get('time') or 0), float(exam.get('acc') or 0)
        if exam.get('builtin'): tm, ac = preset(gid)
        if not (10 <= tm <= 3600 and 50 <= ac <= 100): return {'ok': False, 'err': '시험 조건이 올바르지 않아요.'}
        lines = [str(x) for x in lines][:4000]
        if not lines: return {'ok': False, 'err': '지문이 없어요.'}
        self.ex = dict(student={'name': name, 'org': org, 'cls': clean_name(student.get('cls'), 20), 'no': clean_name(student.get('no'), 20)},
                       lang='en' if exam.get('lang') == 'en' else 'ko', title=clean_name(exam.get('title'), 60), author=clean_name(exam.get('author'), 40),
                       builtin=bool(exam.get('builtin')), target=gid, time=tm, acc=ac, lines=lines, t0=None, done=False)
        return {'ok': True, 'time': tm, 'acc': ac}

    def key(self):
        if self.ex and self.ex['t0'] is None: self.ex['t0'] = time.monotonic()
        return True

    def finish(self, typed, all_done):
        """typed: 줄마다 [친 글자, 그 줄 ms]. 마지막 줄은 시간이 끝나 잘렸을 수 있어요."""
        ex = self.ex
        if not ex or ex['done']: return {'ok': False, 'err': '시험이 시작되지 않았어요.'}
        if ex['t0'] is None: return {'ok': False, 'err': '친 글자가 없어요.'}
        ex['done'] = True
        el = (time.monotonic() - ex['t0']) * 1000
        limit = ex['time'] * 1000
        typed = typed[:len(ex['lines'])]
        st = ok = chars = 0
        hist = []
        for i, (tv, ms) in enumerate(typed):
            tv = str(tv)[:400]
            cut = i == len(typed) - 1 and not (all_done and len(typed) == len(ex['lines']))
            o, s, c = judge(ex['lines'][i], tv, cut)
            ok += o; st += s; chars += c
            ms = max(float(ms or 0), 1)
            hist.append(round(s * 60000 / ms) if ms > 400 else 0)
        if not st: return {'ok': False, 'err': '친 글자가 없어요.'}
        finished = all_done and len(typed) == len(ex['lines'])
        ms = min(limit, max(el, 1000)) if finished else limit  # 다 치면 걸린 시간, 아니면 제한 시간 전체
        cpm = round(st * 60000 / ms)
        acc = round(ok * 1000 / chars) / 10 if chars else 100
        need = GMAP[ex['target']][0]
        passed = cpm >= need and acc >= ex['acc']
        if len(hist) > 40:  # 증서 링크가 길어지지 않게 40칸으로 줄여요
            k = len(hist) / 40
            hist = [round(sum(hist[int(i * k):int((i + 1) * k)]) / max(1, int((i + 1) * k) - int(i * k))) for i in range(40)]
        now = datetime.datetime.now().astimezone()
        serial = now.strftime('%Y%m%d') + '-' + secrets.token_hex(3).upper()
        s = ex['student']
        pay = {'v': 1, 'n': s['name'], 'o': s['org'], 'c': s['cls'], 'i': s['no'], 'l': ex['lang'], 't': ex['title'], 'a': ex['author'], 'b': 1 if ex['builtin'] else 0,
               'g': ex['target'], 'tm': ex['time'], 'ac': ex['acc'], 'p': 1 if passed else 0, 'cpm': cpm, 'acc': acc, 'top': max(hist or [0]),
               'ms': round(ms), 'd': now.isoformat(timespec='seconds'), 'h': hist, 's': serial, 'app': VERSION}
        tok = make_token(pay)
        url = SITE + '#' + tok
        fn = f"{serial}_{s['name']}_{'합격' if passed else '불합격'}"
        fn = ''.join('_' if ch in '\\/:*?"<>|' else ch for ch in fn)
        path = os.path.join(out_dir(), fn + '.tadakcert')
        with open(path, 'w', encoding='utf-8') as f: f.write(url + '\n')
        return {'ok': True, 'pass': passed, 'cpm': cpm, 'acc': acc, 'ms': round(ms), 'need': need, 'accNeed': ex['acc'], 'serial': serial, 'url': url, 'file': path}

    def save_rec(self, name, rec):
        """상세 리포트(.tadakr) 저장. 내용은 화면 쪽 TDF.save가 만든 base64예요."""
        fn = ''.join('_' if ch in '\\/:*?"<>|' else ch for ch in str(name))[:80]
        path = os.path.join(out_dir(), fn)
        with open(path, 'wb') as f: f.write(base64.b64decode(rec))
        return path

    def open_url(self, url):
        if not str(url).startswith(SITE): return False
        import webbrowser
        webbrowser.open(url)
        return True

    def open_dir(self):
        os.startfile(out_dir())
        return True


def dev(port=8790):
    """브라우저에서 시험해 보기: web/ 파일과 /api/<이름> 을 같이 내어 줘요."""
    from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
    api = Api()

    class H(SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=WEB, **k)

        def do_POST(self):
            fn = getattr(api, self.path.rsplit('/', 1)[-1], None)
            args = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'[]')
            try: r = fn(*args) if fn and self.path.startswith('/api/') else None
            except Exception as e: r = {'ok': False, 'err': str(e)}
            b = json.dumps(r, ensure_ascii=False).encode()
            self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    print(f'http://127.0.0.1:{port}/app.html')
    ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()


def main():
    if '--dev' in sys.argv: return dev()
    import webview
    w = webview.create_window('타닥 급수 시험', os.path.join(WEB, 'app.html'), js_api=Api(), width=1100, height=820, min_size=(860, 640))
    webview.start(debug=False, http_server=True, private_mode=False, storage_path=os.path.join(os.environ.get('LOCALAPPDATA') or out_dir(), 'TadakExam'))


if __name__ == '__main__':
    main()
