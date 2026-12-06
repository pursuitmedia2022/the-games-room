package room.games.tv;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * The Games Room on Android TV: a full-screen WebView on the live site.
 * Sizing follows The Collection's TV app: the user agent gets "TheGamesRoomTV", which tells the page to lay out
 * 1600px wide (TV mode); the WebView scales that page to fill the screen, and text zoom stays at 100%.
 */
public class MainActivity extends Activity {
    static final String HOME = "https://www.thegamesroom.online/";
    static final String HOST = "www.thegamesroom.online";
    static final String OLD_HOST = "the-games-room.thecollection.workers.dev";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(7, 7, 8));
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);   // game sounds play without a tap
        s.setUseWideViewPort(true);                      // honour the page's width=1600 viewport...
        s.setLoadWithOverviewMode(true);                 // ...and scale it to fit the TV
        s.setTextZoom(100);                              // ignore the TV's font-size setting so layouts don't break
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " TheGamesRoomTV/1.0");

        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                String h = Uri.parse(url).getHost();
                return !(HOST.equals(h) || OLD_HOST.equals(h) || "thegamesroom.online".equals(h));   // stay on the games site; ignore links elsewhere
            }
            @Override
            public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) showOffline();
            }
        });

        setContentView(web);
        hideSystemBars();
        if (state != null) web.restoreState(state);
        else web.loadUrl(HOME);
        web.requestFocus();
    }

    private void showOffline() {
        String html = "<html><head><meta name='viewport' content='width=1600'></head>"
            + "<body style='margin:0;background:#070708;color:#f4f1ea;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center'>"
            + "<div><div style='font-size:56px;letter-spacing:.2em;color:#d4b07a;font-weight:700'>THE GAMES ROOM</div>"
            + "<p style='font-size:30px;margin:30px 0'>Can't reach the internet right now.</p>"
            + "<button autofocus onclick=\"location.href='" + HOME + "'\" style='font-size:28px;padding:18px 44px;border-radius:99px;border:0;background:#f4ecdc;color:#111;font-weight:700'>TRY AGAIN</button></div></body></html>";
        web.loadDataWithBaseURL(HOME, html, "text/html", "utf-8", null);
    }

    private void hideSystemBars() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        // The remote's Back button: close any open panel first (the page listens for Escape), then go back a screen.
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) {
            if (e.getAction() == KeyEvent.ACTION_UP) {
                String js = "(function(){var p=document.querySelector('.room-pop:not([hidden])');"
                    + "if(p){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return 'closed';}"
                    + "if(location.hash&&location.hash!=='#/'&&location.hash!=='#'){location.hash='#/';return 'home';}"
                    + "return 'exit';})()";
                web.evaluateJavascript(js, new ValueCallback<String>() {
                    @Override public void onReceiveValue(String r) { if (r != null && r.contains("exit")) finish(); }
                });
            }
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); hideSystemBars(); }
    @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }
}
