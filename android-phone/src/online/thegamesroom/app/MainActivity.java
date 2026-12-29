package online.thegamesroom.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

/**
 * The Games Room on Android phones: a full-screen WebView on the live site, held sideways.
 * The user agent gets "TheGamesRoomPhone"; the site's side of the app is site/js/lib/phoneapp.js.
 * Methods without @Override are newer than the Android 6 SDK this is compiled against (see build.sh).
 */
public class MainActivity extends Activity {
    static final String HOST = "www.thegamesroom.online";
    static final String HOME = "https://" + HOST + "/";
    private FrameLayout box;
    private WebView web;
    private final Handler clock = new Handler();
    private int keyboard = 0;      // height of the on-screen keyboard, 0 when it is away
    private long askedAt = -10000; // when "press back again" was last shown

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        useCutout();
        box = new FrameLayout(this);
        box.setBackgroundColor(Color.rgb(13, 58, 39));
        box.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                int bottom = in.getSystemWindowInsetBottom();
                keyboard = v.getHeight() > 0 && bottom > v.getHeight() / 5 ? bottom : 0; // anything smaller is the navigation bar
                clock.removeCallbacks(follow);
                clock.post(follow);
                return in; // the page still gets the camera cutout from these
            }
        });
        setContentView(box);
        hideSystemBars();
        makeWeb();
        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
    }

    private void makeWeb() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(13, 58, 39));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false); // game music and films start without a tap
        s.setUseWideViewPort(true);
        s.setTextZoom(100);                           // the phone's font size setting would break the layouts
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " TheGamesRoomPhone/1.0");
        web.setWebChromeClient(new WebChromeClient() {
            // Android's grey "play" picture would flash up before every film
            @Override public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); }
        });
        web.setWebViewClient(new Client());
        box.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.requestFocus();
    }

    private class Client extends WebViewClient {
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
            if (!req.isForMainFrame()) return false;
            Uri u = req.getUrl();
            boolean ours = "https".equals(u.getScheme()) && (HOST.equals(u.getHost()) || "thegamesroom.online".equals(u.getHost()));
            String p = u.getPath() == null ? "" : u.getPath();
            // Google refuses to sign people in inside apps, so /link opens in the browser and this app is signed in from there.
            if (ours && !p.equals("/link") && !p.startsWith("/api/auth/google")) return false;
            openOutside(u);
            return true;
        }

        @Override
        public void onPageStarted(WebView v, String url, Bitmap icon) {
            String p = Uri.parse(url).getPath();
            // Logging in and the phone controller (joining someone else's TV) are held upright; everything else plays sideways.
            boolean pad = p != null && (p.equals("/play") || p.equals("/play.html") || p.equals("/login") || p.equals("/login.html"));
            setRequestedOrientation(pad ? ActivityInfo.SCREEN_ORIENTATION_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
            if (req.isForMainFrame()) showOffline();
        }

        /** Android closed the page to get memory back: open it again rather than let the whole app fall over. */
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (v != web) return true;
            box.removeView(web);
            web.destroy();
            makeWeb();
            web.loadUrl(HOME);
            return true;
        }
    }

    private void openOutside(Uri u) {
        String s = u.getScheme();
        if (!"https".equals(s) && !"http".equals(s) && !"mailto".equals(s)) return;
        Intent i = new Intent(Intent.ACTION_VIEW, u);
        if (!"mailto".equals(s)) { // a browser tab on top of the app, where the browser can do that
            Bundle b = new Bundle();
            b.putBinder("android.support.customtabs.extra.SESSION", (IBinder) null);
            i.putExtras(b);
        }
        try { startActivity(i); } catch (ActivityNotFoundException e) { /* no browser or mail app */ }
    }

    private void showOffline() {
        String html = "<html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head>"
            + "<body style='margin:0;background:#0d3a27;color:#f4f1ea;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center'>"
            + "<div><div style='font-size:26px;letter-spacing:.2em;color:#e2c07f;font-weight:700'>THE GAMES ROOM</div>"
            + "<p style='font-size:17px;margin:18px 0 22px'>Can't reach the internet right now.</p>"
            + "<a href='" + HOME + "' style='display:inline-block;font-size:16px;padding:13px 34px;border-radius:99px;background:#e2c07f;color:#111;font-weight:700;text-decoration:none'>Try again</a></div></body></html>";
        web.loadDataWithBaseURL(HOME, html, "text/html", "utf-8", null);
    }

    /** While the keyboard is up, slide the page so the box being typed in stays above it. */
    private final Runnable follow = new Runnable() {
        @Override public void run() {
            if (web == null) return;
            if (keyboard == 0) { web.setTranslationY(0); return; }
            final WebView w = web;
            w.evaluateJavascript("(function(){var e=document.activeElement,v=window.visualViewport;"
                + "if(!e||!/INPUT|TEXTAREA|SELECT/.test(e.tagName))return 0;"
                + "return (e.getBoundingClientRect().bottom-(v?v.offsetTop:0)+14)/innerHeight})()", new ValueCallback<String>() {
                @Override public void onReceiveValue(String r) {
                    float at = 0;
                    try { at = Float.parseFloat(r); } catch (Exception e) { /* page not ready */ }
                    float over = at * w.getHeight() - (w.getHeight() - keyboard);
                    if (keyboard > 0) w.setTranslationY(-Math.max(0, Math.min(over, keyboard)));
                }
            });
            clock.postDelayed(this, 350); // the next box may be tapped while the keyboard is still up
        }
    };

    /** Draw behind the camera hole too (Android 9+); the site keeps its buttons clear of it. */
    private void useCutout() {
        if (Build.VERSION.SDK_INT < 28) return;
        try {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, Build.VERSION.SDK_INT >= 30 ? 3 : 1);
            getWindow().setAttributes(p);
        } catch (Exception e) { /* a black strip beside the camera, nothing worse */ }
    }

    private void hideSystemBars() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    /** The page says what Back did: "done", "game" or "app" (ask before leaving either), or "page" (an ordinary page to go back from). */
    @Override
    public void onBackPressed() {
        final boolean sure = SystemClock.uptimeMillis() - askedAt < 2500;
        web.evaluateJavascript("window.grBack?window.grBack(" + sure + "):'page'", new ValueCallback<String>() {
            @Override public void onReceiveValue(String r) {
                String what = r == null ? "" : r.replace("\"", "");
                if (what.equals("done")) { askedAt = -10000; return; }
                if (what.equals("page") && web.canGoBack()) { web.goBack(); return; }
                if (sure) { finish(); return; }
                askedAt = SystemClock.uptimeMillis();
                Toast.makeText(MainActivity.this, what.equals("game") ? R.string.leave_game : R.string.leave_app, Toast.LENGTH_SHORT).show();
            }
        });
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); hideSystemBars(); }
    @Override protected void onDestroy() { clock.removeCallbacksAndMessages(null); box.removeAllViews(); web.destroy(); super.onDestroy(); }
}
