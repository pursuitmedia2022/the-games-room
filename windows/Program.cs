using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace GamesRoom
{
    static class Program
    {
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new MainForm());
        }
    }

    class MainForm : Form
    {
        const string Home = "https://the-games-room.thecollection.workers.dev/";
        const string HomeHost = "the-games-room.thecollection.workers.dev";
        readonly WebView2 web = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(7, 7, 8) };
        bool fullscreen;
        FormWindowState savedState = FormWindowState.Maximized;

        public MainForm()
        {
            Text = "The Games Room";
            BackColor = Color.FromArgb(7, 7, 8);
            KeyPreview = true;
            StartPosition = FormStartPosition.CenterScreen;
            Size = new Size(1280, 800);
            WindowState = FormWindowState.Maximized;
            using (var s = typeof(MainForm).Assembly.GetManifestResourceStream("app.ico"))
                if (s != null) Icon = new Icon(s);
            Controls.Add(web);
            KeyDown += (o, e) => HandleKey(e.KeyCode);
            Load += async (o, e) => await Start();
        }

        async System.Threading.Tasks.Task Start()
        {
            try
            {
                var data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "TheGamesRoom");
                var opts = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");
                var env = await CoreWebView2Environment.CreateAsync(null, data, opts);
                await web.EnsureCoreWebView2Async(env);
            }
            catch (Exception ex)
            {
                MessageBox.Show(this,
                    "The Games Room needs the Microsoft Edge WebView2 Runtime, which comes with Windows 11.\n\n" +
                    "Get it from https://go.microsoft.com/fwlink/p/?LinkId=2124703 and try again.\n\n" + ex.Message,
                    "The Games Room", MessageBoxButtons.OK, MessageBoxIcon.Error);
                Close();
                return;
            }

            var core = web.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = true;
            core.Settings.UserAgent = core.Settings.UserAgent + " TheGamesRoomDesktop";

            // Page asked for fullscreen (e.g. a fullscreen button) -> make the window fullscreen too.
            core.ContainsFullScreenElementChanged += (o, e) => SetFullscreen(core.ContainsFullScreenElement);

            // Keys pressed while the page has focus: F11 reaches the control as an accelerator,
            // Escape is reported by a tiny script so the page still sees it too.
            web.KeyDown += (o, e) => { if (e.KeyCode == Keys.F11) { e.Handled = true; HandleKey(Keys.F11); } };
            await core.AddScriptToExecuteOnDocumentCreatedAsync(
                "addEventListener('keydown',function(e){if(e.key==='F11'){e.preventDefault();chrome.webview.postMessage('f11');}" +
                "else if(e.key==='Escape'&&!document.fullscreenElement){chrome.webview.postMessage('esc');}},true);");

            // Links to other sites open in the normal browser; game pages stay here.
            core.NewWindowRequested += (o, e) =>
            {
                e.Handled = true;
                if (IsGameUrl(e.Uri)) core.Navigate(e.Uri); else OpenExternal(e.Uri);
            };
            core.NavigationStarting += (o, e) =>
            {
                if (!IsGameUrl(e.Uri) && !e.Uri.StartsWith("data:") && !e.Uri.StartsWith("about:"))
                {
                    e.Cancel = true;
                    OpenExternal(e.Uri);
                }
            };
            core.NavigationCompleted += (o, e) =>
            {
                if (!e.IsSuccess && e.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled)
                    core.NavigateToString(OfflinePage);
            };
            core.WebMessageReceived += (o, e) =>
            {
                var m = e.TryGetWebMessageAsString();
                if (m == "retry") core.Navigate(Home);
                else if (m == "f11") HandleKey(Keys.F11);
                else if (m == "esc") HandleKey(Keys.Escape);
            };

            core.Navigate(Home);
        }

        static bool IsGameUrl(string uri)
        {
            Uri u;
            return Uri.TryCreate(uri, UriKind.Absolute, out u) && u.Host.Equals(HomeHost, StringComparison.OrdinalIgnoreCase);
        }

        static void OpenExternal(string uri)
        {
            Uri u;
            if (Uri.TryCreate(uri, UriKind.Absolute, out u) && (u.Scheme == "https" || u.Scheme == "http" || u.Scheme == "mailto"))
                try { Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true }); } catch { }
        }

        void HandleKey(Keys k)
        {
            if (k == Keys.F11) SetFullscreen(!fullscreen);
            else if (k == Keys.Escape && fullscreen) SetFullscreen(false);
        }

        void SetFullscreen(bool on)
        {
            if (on == fullscreen) return;
            fullscreen = on;
            if (on)
            {
                savedState = WindowState;
                FormBorderStyle = FormBorderStyle.None;
                WindowState = FormWindowState.Normal; // needed so Maximized covers the taskbar
                WindowState = FormWindowState.Maximized;
            }
            else
            {
                FormBorderStyle = FormBorderStyle.Sizable;
                WindowState = savedState;
            }
        }

        const string OfflinePage = @"<!doctype html><html><body style=""margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#070708;color:#f3ead9;font-family:'Segoe UI',sans-serif;text-align:center"">
<div><h1 style=""color:#d4b07a;font-weight:600"">Can't reach The Games Room</h1><p>Check your internet connection, then try again.</p>
<button onclick=""chrome.webview.postMessage('retry')"" style=""margin-top:16px;padding:12px 32px;border-radius:999px;border:0;background:#f3ead9;color:#070708;font-size:18px;cursor:pointer"">Try again</button></div></body></html>";
    }
}
