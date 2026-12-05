// 타닥 시험 프로그램 (C#, .NET Framework 4.8 + WebView2)
// 화면은 app.html/app.js(사이트와 같은 코드), 채점·시간·전자서명(ECDSA P-256)은 여기서 해요.
// 결과 토큰 = base64url('T', 1, kid, deflate-raw JSON, 서명 64바이트) → https://ssayuz.github.io/tadak/cert.html#토큰
// 빌드: python -I tools/app_build.py  (Key.cs는 빌드 때 만들어지고 저장소에 올리지 않아요)
using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Web.Script.Serialization;
using System.Windows.Forms;

[assembly: AssemblyTitle("Tadak Typing Exam")]
[assembly: AssemblyProduct("Tadak Exam")]
[assembly: AssemblyCompany("Tadak")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace Tadak
{
    static class Program
    {
        public const string VERSION = "1.0.0";
        public static string Base = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "TadakExam");

        [DllImport("user32.dll")] static extern bool SetProcessDPIAware();

        [STAThread]
        static void Main()
        {
            AppDomain.CurrentDomain.AssemblyResolve += delegate (object s, ResolveEventArgs e)
            {
                string n = new AssemblyName(e.Name).Name + ".dll";
                using (Stream st = Assembly.GetExecutingAssembly().GetManifestResourceStream("lib/" + n))
                {
                    if (st == null) return null;
                    byte[] b = new byte[st.Length]; st.Read(b, 0, b.Length);
                    return Assembly.Load(b);
                }
            };
            try { SetProcessDPIAware(); } catch { }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Run();
        }

        static void Run() { Application.Run(new MainForm()); }

        // 실행 파일 안에 넣어 둔 파일을 %LOCALAPPDATA%\TadakExam\<버전> 에 풀어요
        public static string Extract(string prefix)
        {
            string dir = Path.Combine(Path.Combine(Base, VERSION), prefix);
            Assembly a = Assembly.GetExecutingAssembly();
            foreach (string r in a.GetManifestResourceNames())
            {
                if (!r.StartsWith(prefix + "/")) continue;
                string p = Path.Combine(dir, r.Substring(prefix.Length + 1).Replace('/', '\\'));
                Directory.CreateDirectory(Path.GetDirectoryName(p));
                using (Stream st = a.GetManifestResourceStream(r))
                {
                    byte[] b = new byte[st.Length]; st.Read(b, 0, b.Length);
                    if (File.Exists(p) && new FileInfo(p).Length == b.Length) { try { File.WriteAllBytes(p, b); } catch { } }
                    else File.WriteAllBytes(p, b);
                }
            }
            return dir;
        }
    }

    class MainForm : Form
    {
        Microsoft.Web.WebView2.WinForms.WebView2 web;
        Api api = new Api();
        JavaScriptSerializer js = new JavaScriptSerializer { MaxJsonLength = 64 * 1024 * 1024 };

        public MainForm()
        {
            Text = "타닥 급수 시험";
            ClientSize = new Size(1180, 860);
            MinimumSize = new Size(900, 680);
            StartPosition = FormStartPosition.CenterScreen;
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
            web = new Microsoft.Web.WebView2.WinForms.WebView2();
            web.Dock = DockStyle.Fill;
            Controls.Add(web);
            Load += async delegate
            {
                try
                {
                    string bin = Program.Extract("bin");
                    Microsoft.Web.WebView2.Core.CoreWebView2Environment.SetLoaderDllFolderPath(bin);
                    var env = await Microsoft.Web.WebView2.Core.CoreWebView2Environment.CreateAsync(null, Path.Combine(Program.Base, "data"));
                    await web.EnsureCoreWebView2Async(env);
                    var c = web.CoreWebView2;
                    c.Settings.AreDevToolsEnabled = false;
                    c.Settings.AreDefaultContextMenusEnabled = false;
                    c.Settings.AreBrowserAcceleratorKeysEnabled = false;
                    c.Settings.IsStatusBarEnabled = false;
                    c.Settings.IsZoomControlEnabled = false;
                    // 화면 파일은 exe 안에서 바로 내보내요 (폴더에 풀지 않아요)
                    c.AddWebResourceRequestedFilter("https://app.tadak/*", Microsoft.Web.WebView2.Core.CoreWebView2WebResourceContext.All);
                    c.WebResourceRequested += delegate (object s, Microsoft.Web.WebView2.Core.CoreWebView2WebResourceRequestedEventArgs e)
                    {
                        string path = new Uri(e.Request.Uri).AbsolutePath.TrimStart('/');
                        Stream st = Assembly.GetExecutingAssembly().GetManifestResourceStream("web/" + path);
                        if (st == null) { e.Response = env.CreateWebResourceResponse(null, 404, "Not Found", ""); return; }
                        string ext = Path.GetExtension(path).ToLowerInvariant();
                        string type = ext == ".html" ? "text/html; charset=utf-8" : ext == ".js" ? "text/javascript; charset=utf-8" : ext == ".css" ? "text/css; charset=utf-8" : ext == ".png" ? "image/png" : "application/octet-stream";
                        e.Response = env.CreateWebResourceResponse(st, 200, "OK", "Content-Type: " + type);
                    };
                    c.NewWindowRequested += delegate (object s, Microsoft.Web.WebView2.Core.CoreWebView2NewWindowRequestedEventArgs e) { e.Handled = true; };
                    c.WebMessageReceived += OnMessage;
                    c.Navigate("https://app.tadak/app.html");
                }
                catch (Exception ex)
                {
                    if (MessageBox.Show("화면을 띄우지 못했어요. Microsoft Edge WebView2 런타임이 필요해요.\n지금 설치 페이지를 열까요?\n\n(" + ex.Message + ")", "타닥 급수 시험", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) == DialogResult.Yes)
                        Process.Start("https://developer.microsoft.com/microsoft-edge/webview2/");
                    Close();
                }
            };
        }

        void OnMessage(object sender, Microsoft.Web.WebView2.Core.CoreWebView2WebMessageReceivedEventArgs e)
        {
            object id = null, r;
            try
            {
                var m = (Dictionary<string, object>)js.DeserializeObject(e.WebMessageAsJson);
                id = m["id"];
                object[] a = m.ContainsKey("a") && m["a"] != null ? (object[])m["a"] : new object[0];
                r = api.Call((string)m["m"], a);
            }
            catch (Exception ex) { r = Api.Err("오류: " + ex.Message); }
            var o = new Dictionary<string, object>(); o["id"] = id; o["r"] = r;
            web.CoreWebView2.PostWebMessageAsJson(js.Serialize(o));
        }
    }

    class Api
    {
        const string SITE = "https://ssayuz.github.io/tadak/cert.html";
        Exam ex;

        class Exam
        {
            public string name, org, cls, no, lang, title, author, target;
            public bool builtin, done;
            public int time; public double acc;
            public string[] lines;
            public Stopwatch clock;
        }

        public static Dictionary<string, object> Err(string s) { var d = new Dictionary<string, object>(); d["ok"] = false; d["err"] = s; return d; }

        public object Call(string m, object[] a)
        {
            switch (m)
            {
                case "info": { var d = new Dictionary<string, object>(); d["version"] = Program.VERSION; d["dir"] = OutDir(); return d; }
                case "begin": return Begin((Dictionary<string, object>)a[0], (Dictionary<string, object>)a[1], (object[])a[2]);
                case "key": if (ex != null && ex.clock == null) ex.clock = Stopwatch.StartNew(); return true;
                case "finish": return Finish((object[])a[0], Convert.ToBoolean(a[1]));
                case "save_rec": return SaveRec(Convert.ToString(a[0]), Convert.ToString(a[1]));
                case "open_url": { string u = Convert.ToString(a[0]); if (!u.StartsWith(SITE + "#")) return false; Process.Start(u); return true; }
                case "open_dir": Process.Start("explorer.exe", "\"" + OutDir() + "\""); return true;
            }
            return Err("알 수 없는 요청");
        }

        // ── 급수 (사이트 core.js와 같아요)
        static int Need(string g)
        {
            if (g == "m") return 1500;
            int n;
            if (g.Length >= 2 && g[0] == 'g' && int.TryParse(g.Substring(1), out n) && n >= 1 && n <= 10) return (11 - n) * 50;
            if (g.Length >= 2 && g[0] == 'e' && int.TryParse(g.Substring(1), out n) && n >= 1 && n <= 10) return 1000 + (10 - n) * 50;
            return -1;
        }
        static string Tier(string g) { return g == "m" ? "master" : g[0] == 'e' ? "expert" : "base"; }
        static void Preset(string g, out int time, out double acc)
        {
            string t = Tier(g); int need = Need(g);
            time = t == "master" ? 300 : t == "expert" ? 180 : need >= 300 ? 120 : 60;
            acc = t == "master" ? 97 : t == "expert" ? 95 : need >= 300 ? 90 : 85;
        }

        static string Clean(object s, int n)
        {
            string v = string.Join(" ", Convert.ToString(s ?? "").Split(new[] { ' ', '\t', '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries));
            return v.Length > n ? v.Substring(0, n) : v;
        }
        static object Get(Dictionary<string, object> d, string k) { object v; return d != null && d.TryGetValue(k, out v) ? v : null; }

        object Begin(Dictionary<string, object> stu, Dictionary<string, object> e, object[] lines)
        {
            string name = Clean(Get(stu, "name"), 20), org = Clean(Get(stu, "org"), 30);
            if (name == "" || org == "") return Err("이름과 소속을 적어 주세요.");
            string g = Convert.ToString(Get(e, "target"));
            if (Need(g ?? "") < 0) return Err("알 수 없는 급수예요.");
            int time = Convert.ToInt32(Get(e, "time") ?? 0); double acc = Convert.ToDouble(Get(e, "acc") ?? 0);
            bool builtin = Convert.ToBoolean(Get(e, "builtin") ?? false);
            if (builtin) Preset(g, out time, out acc);
            if (time < 10 || time > 3600 || acc < 50 || acc > 100) return Err("시험 조건이 올바르지 않아요.");
            if (lines == null || lines.Length == 0) return Err("지문이 없어요.");
            var ls = new List<string>();
            foreach (object l in lines) { if (ls.Count >= 4000) break; ls.Add(Convert.ToString(l)); }
            ex = new Exam
            {
                name = name, org = org, cls = Clean(Get(stu, "cls"), 20), no = Clean(Get(stu, "no"), 20),
                lang = Convert.ToString(Get(e, "lang")) == "en" ? "en" : "ko", title = Clean(Get(e, "title"), 60), author = Clean(Get(e, "author"), 40),
                target = g, builtin = builtin, time = time, acc = acc, lines = ls.ToArray()
            };
            var d = new Dictionary<string, object>(); d["ok"] = true; d["time"] = time; d["acc"] = acc; return d;
        }

        object Finish(object[] typed, bool allDone)
        {
            if (ex == null || ex.done) return Err("시험이 시작되지 않았어요.");
            if (ex.clock == null) return Err("친 글자가 없어요.");
            ex.done = true;
            double el = ex.clock.Elapsed.TotalMilliseconds, limit = ex.time * 1000.0;
            int count = Math.Min(typed.Length, ex.lines.Length);
            bool finished = allDone && count == ex.lines.Length;
            int st = 0, ok = 0, chars = 0;
            var hist = new List<int>();
            for (int i = 0; i < count; i++)
            {
                object[] t = (object[])typed[i];
                string tv = Convert.ToString(t[0]); if (tv.Length > 400) tv = tv.Substring(0, 400);
                double ms = Math.Max(Convert.ToDouble(t[1] ?? 0), 1);
                bool cut = i == count - 1 && !finished;
                int o, s, c; Typing.Judge(ex.lines[i], tv, cut, out o, out s, out c);
                ok += o; st += s; chars += c;
                hist.Add(ms > 400 ? (int)Math.Round(s * 60000 / ms) : 0);
            }
            if (st == 0) return Err("친 글자가 없어요.");
            double total = finished ? Math.Min(limit, Math.Max(el, 1000)) : limit; // 다 치면 걸린 시간, 아니면 제한 시간 전체
            int cpm = (int)Math.Round(st * 60000 / total);
            double acc = chars > 0 ? Math.Round(ok * 1000.0 / chars) / 10 : 100;
            int need = Need(ex.target);
            bool pass = cpm >= need && acc >= ex.acc;
            int top = 0; foreach (int h in hist) top = Math.Max(top, h);
            if (hist.Count > 40) // 증서 링크가 길어지지 않게 40칸으로 줄여요
            {
                var hh = new List<int>(); double k = hist.Count / 40.0;
                for (int i = 0; i < 40; i++) { int a = (int)(i * k), b = Math.Max(a + 1, (int)((i + 1) * k)); double sum = 0; for (int j = a; j < b; j++) sum += hist[j]; hh.Add((int)Math.Round(sum / (b - a))); }
                hist = hh;
            }
            DateTimeOffset now = DateTimeOffset.Now;
            byte[] rnd = new byte[3]; using (var rng = RandomNumberGenerator.Create()) rng.GetBytes(rnd);
            string serial = now.ToString("yyyyMMdd") + "-" + BitConverter.ToString(rnd).Replace("-", "");
            var p = new Dictionary<string, object>();
            p["v"] = 1; p["n"] = ex.name; p["o"] = ex.org; p["c"] = ex.cls; p["i"] = ex.no; p["l"] = ex.lang; p["t"] = ex.title; p["a"] = ex.author; p["b"] = ex.builtin ? 1 : 0;
            p["g"] = ex.target; p["tm"] = ex.time; p["ac"] = ex.acc; p["p"] = pass ? 1 : 0; p["cpm"] = cpm; p["acc"] = acc; p["top"] = top;
            p["ms"] = (int)Math.Round(total); p["d"] = now.ToString("yyyy-MM-dd'T'HH:mm:sszzz"); p["h"] = hist.ToArray(); p["s"] = serial; p["app"] = Program.VERSION;
            string url = SITE + "#" + Signer.Token(new JavaScriptSerializer().Serialize(p));
            string fn = SafeName(serial + "_" + ex.name + "_" + (pass ? "합격" : "불합격")) + ".tadakcert";
            string path = Path.Combine(OutDir(), fn);
            File.WriteAllText(path, url + "\r\n", new UTF8Encoding(false));
            var r = new Dictionary<string, object>();
            r["ok"] = true; r["pass"] = pass; r["cpm"] = cpm; r["acc"] = acc; r["ms"] = (int)Math.Round(total); r["need"] = need; r["accNeed"] = ex.acc; r["serial"] = serial; r["url"] = url; r["file"] = path;
            return r;
        }

        static string SafeName(string s)
        {
            foreach (char ch in "\\/:*?\"<>|") s = s.Replace(ch, '_');
            return s.Length > 80 ? s.Substring(0, 80) : s;
        }
        object SaveRec(string name, string b64)
        {
            string path = Path.Combine(OutDir(), SafeName(name));
            File.WriteAllBytes(path, Convert.FromBase64String(b64));
            return path;
        }
        static string OutDir()
        {
            string d = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "타닥 시험 결과");
            Directory.CreateDirectory(d);
            return d;
        }
    }

    // ── 타수 (두벌식 자판 누름 수, 사이트 core.js keys()와 같아요)
    static class Typing
    {
        static readonly int[] JUNG = { 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 2, 2, 2, 1, 1, 2, 1 };
        static readonly int[] JONG = { 0, 1, 1, 2, 1, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1 };
        const string CJ = "ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄㅘㅙㅚㅝㅞㅟㅢ"; // 두 번 누르는 겹자모
        static readonly Dictionary<string, string> ALT = new Dictionary<string, string> {
            { "·", ".,ㆍ·" }, { "ㆍ", ".,ㆍ·" }, { "「", "\"'「" }, { "」", "\"'」" }, { "『", "\"'『" }, { "』", "\"'』" },
            { "“", "\"" }, { "”", "\"" }, { "‘", "'" }, { "’", "'" }, { "…", "." }, { "〈", "<" }, { "〉", ">" }, { "《", "<" }, { "》", ">" } };

        // 글자(코드 포인트) 단위로 나누기 (JS의 [...s]와 같게)
        public static List<string> Chars(string s)
        {
            var o = new List<string>();
            for (int i = 0; i < s.Length; i++)
            {
                if (char.IsHighSurrogate(s[i]) && i + 1 < s.Length) { o.Add(s.Substring(i, 2)); i++; }
                else o.Add(s[i].ToString());
            }
            return o;
        }
        public static int Strokes(string ch)
        {
            int n = 0;
            foreach (string c in Chars(ch))
            {
                int code = char.ConvertToUtf32(c, 0);
                if (code >= 0xAC00 && code <= 0xD7A3) { int i = code - 0xAC00; n += 1 + JUNG[(i / 28) % 21] + JONG[i % 28]; }
                else if (c.Length == 1 && CJ.IndexOf(c[0]) >= 0) n += 2;
                else n += 1;
            }
            return n;
        }
        static bool Same(string a, string b) { string alt; return a == b || (ALT.TryGetValue(b, out alt) && alt.Contains(a)); }
        public static void Judge(string text, string typed, bool cut, out int ok, out int st, out int chars)
        {
            List<string> tt = Chars(text), tv = Chars(typed);
            ok = 0; st = 0;
            for (int i = 0; i < Math.Min(tt.Count, tv.Count); i++)
                if (Same(tv[i], tt[i])) { ok++; st += Strokes(tt[i]); }
            chars = cut ? Math.Max(ok, tv.Count) : Math.Max(tt.Count, tv.Count);
        }
    }

    // ── 전자서명
    static class Signer
    {
        public static string Token(string json)
        {
            byte[] js = Encoding.UTF8.GetBytes(json), z;
            using (var ms = new MemoryStream())
            {
                using (var ds = new DeflateStream(ms, CompressionLevel.Optimal, true)) ds.Write(js, 0, js.Length);
                z = ms.ToArray();
            }
            byte[] body = new byte[3 + z.Length];
            body[0] = (byte)'T'; body[1] = 1; body[2] = (byte)Key.KID;
            Buffer.BlockCopy(z, 0, body, 3, z.Length);
            byte[] sig;
            using (var k = CngKey.Import(Key.Blob(), CngKeyBlobFormat.EccPrivateBlob))
            using (var ec = new ECDsaCng(k)) { ec.HashAlgorithm = CngAlgorithm.Sha256; sig = ec.SignData(body); }
            byte[] all = new byte[body.Length + sig.Length];
            Buffer.BlockCopy(body, 0, all, 0, body.Length); Buffer.BlockCopy(sig, 0, all, body.Length, sig.Length);
            return Convert.ToBase64String(all).TrimEnd('=').Replace('+', '-').Replace('/', '_');
        }
    }
}
