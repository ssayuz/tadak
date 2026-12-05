# 시험 프로그램(TadakExam.exe) 빌드 — C#(.NET Framework 4.8, Windows에 들어 있는 csc) + WebView2
#   python -I tools/app_build.py
# 하는 일: app/web 에 화면 파일 모으기 → 비밀키로 app/Key.cs 만들기 → 아이콘 → csc로 exe 하나 만들기
# 화면 파일·WebView2 DLL은 exe 안에 넣고, 실행할 때 %LOCALAPPDATA%\TadakExam 에 풀어요.
# Key.cs, web/, dist/ 는 저장소에 올리지 않아요. 비밀키: Downloads\tadak-keys\tadak-exam-key-1.pem
import hashlib, os, secrets, shutil, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, 'app')
WEB = os.path.join(APP, 'web')
KEY = os.path.join(os.path.dirname(ROOT), 'tadak-keys', 'tadak-exam-key-1.pem')
KID = 1
WV2 = r'C:\Users\Public\nuitka_lib\wv2\pkg'  # NuGet Microsoft.Web.WebView2 (마이크로소프트 서명 확인함)
CSC = r'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
FW = r'C:\Windows\Microsoft.NET\Framework64\v4.0.30319'


def web():
    if os.path.isdir(WEB): shutil.rmtree(WEB)
    os.makedirs(os.path.join(WEB, 'js')); os.makedirs(os.path.join(WEB, 'css'))
    for f in ('texts.js', 'core.js', 'tadakfile.js', 'examcore.js'): shutil.copy(os.path.join(ROOT, 'js', f), os.path.join(WEB, 'js', f))
    shutil.copy(os.path.join(ROOT, 'css', 'site.css'), os.path.join(WEB, 'css', 'site.css'))
    for f in ('app.html', 'app.js'): shutil.copy(os.path.join(APP, f), os.path.join(WEB, f))


def key_cs():
    from cryptography.hazmat.primitives import serialization
    k = serialization.load_pem_private_key(open(KEY, 'rb').read(), None)
    d = k.private_numbers().private_value
    pub = k.public_key().public_numbers()
    raw = pub.x.to_bytes(32, 'big') + pub.y.to_bytes(32, 'big') + d.to_bytes(32, 'big')
    m = secrets.token_hex(16)
    pad = hashlib.sha256(m.encode()).digest() * 3
    hid = ', '.join(str(a ^ b) for a, b in zip(raw, pad))
    with open(os.path.join(APP, 'Key.cs'), 'w', encoding='utf-8') as f:
        f.write(f'''// 자동으로 만들어진 파일 (tools/app_build.py). 저장소에 올리지 마세요.
namespace Tadak {{
    static class Key {{
        public const int KID = {KID};
        static readonly byte[] H = {{ {hid} }};
        public static byte[] Blob() {{
            byte[] pad = System.Security.Cryptography.SHA256.Create().ComputeHash(System.Text.Encoding.ASCII.GetBytes("{m}"));
            byte[] b = new byte[8 + 96];
            b[0] = 0x45; b[1] = 0x43; b[2] = 0x53; b[3] = 0x32; b[4] = 32; // ECS2 (P-256 개인키), 키 길이 32
            for (int i = 0; i < 96; i++) b[8 + i] = (byte)(H[i] ^ pad[i % 32]);
            return b;
        }}
    }}
}}
''')


def icon():
    from PIL import Image, ImageDraw, ImageFont
    S = 256
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, S - 1, S - 1], 56, fill='#1f3a93')
    d.rounded_rectangle([40, 160, 216, 200], 12, fill='#ffd43b')
    f = ImageFont.truetype(r'C:\Windows\Fonts\malgunbd.ttf', 120)
    d.text((S / 2, 92), '타', font=f, fill='white', anchor='mm')
    im.save(os.path.join(APP, 'icon.ico'), sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])


def build():
    out = os.path.join(APP, 'dist'); os.makedirs(out, exist_ok=True)
    lib = os.path.join(WV2, 'lib', 'net462')
    res = [f'/resource:{os.path.join(lib, n)},lib/{n}' for n in ('Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll')]
    res.append(f'/resource:{os.path.join(WV2, "runtimes", "win-x64", "native", "WebView2Loader.dll")},bin/WebView2Loader.dll')
    for dp, _, fs in os.walk(WEB):
        for fn in fs:
            p = os.path.join(dp, fn)
            res.append(f'/resource:{p},web/{os.path.relpath(p, WEB).replace(os.sep, "/")}')
    refs = [os.path.join(FW, n) for n in ('System.dll', 'System.Core.dll', 'System.Drawing.dll', 'System.Windows.Forms.dll', 'System.Web.Extensions.dll')]
    refs += [os.path.join(FW, 'System.IO.Compression.dll')] if os.path.exists(os.path.join(FW, 'System.IO.Compression.dll')) else []
    refs += [os.path.join(lib, 'Microsoft.Web.WebView2.Core.dll'), os.path.join(lib, 'Microsoft.Web.WebView2.WinForms.dll')]
    cmd = [CSC, '/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001', f'/out:{os.path.join(out, "TadakExam.exe")}',
           f'/win32icon:{os.path.join(APP, "icon.ico")}'] + [f'/reference:{r}' for r in refs] + res + \
          [os.path.join(APP, 'TadakExam.cs'), os.path.join(APP, 'Key.cs')]
    r = subprocess.run(cmd, capture_output=True)
    print(r.stdout.decode('cp949', 'replace'), r.stderr.decode('cp949', 'replace'))
    if r.returncode: raise SystemExit('csc failed')
    print('exe:', os.path.join(out, 'TadakExam.exe'), os.path.getsize(os.path.join(out, 'TadakExam.exe')))


if __name__ == '__main__':
    web(); key_cs(); icon(); build()
