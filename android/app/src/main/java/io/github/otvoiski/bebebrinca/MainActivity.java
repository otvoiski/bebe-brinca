package io.github.otvoiski.bebebrinca;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.ActivityManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.util.Locale;

/**
 * Mostra as brincadeiras em tela cheia e prende o tablet nelas.
 *
 * A trava é a "fixação de app" do próprio Android: enquanto está ativa, a barra de
 * cima não abre e os botões Início e Recentes não funcionam. O Android pede a
 * confirmação do adulto toda vez que o app abre.
 */
public class MainActivity extends Activity {
    private static final long INTERVALO_MS = 1500;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable vigia = new Runnable() {
        @Override
        public void run() {
            vigiarTrava();
            handler.postDelayed(this, INTERVALO_MS);
        }
    };

    private WebView web;
    private TextToSpeech voz;
    private volatile boolean vozPronta;
    private boolean pediuTrava;    // já perguntou desde que o app veio para a frente
    private boolean estavaTravado;

    @Override
    @SuppressLint("SetJavaScriptEnabled")
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        voz = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS || voz == null) return;
            voz.setLanguage(new Locale("pt", "BR"));
            voz.setSpeechRate(0.85f);
            voz.setPitch(1.25f);
            vozPronta = true;
        });

        web = new WebView(this);
        WebSettings ajustes = web.getSettings();
        ajustes.setJavaScriptEnabled(true);
        ajustes.setMediaPlaybackRequiresUserGesture(false);
        ajustes.setTextZoom(100); // a letra grande do tablet não desmonta as telas
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        web.setBackgroundColor(getColor(R.color.roxo));
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest pedido) {
                return true; // nunca sai das brincadeiras
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detalhe) {
                recreate(); // faltou memória: recomeça em vez de fechar o app
                return true;
            }
        });
        web.addJavascriptInterface(new Ponte(), "Tablet");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onStart() {
        super.onStart();
        pediuTrava = false;
        web.onResume();
        handler.postDelayed(vigia, 400);
    }

    @Override
    protected void onStop() {
        handler.removeCallbacks(vigia);
        voz.stop();
        web.onPause();
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        voz.shutdown();
        web.destroy();
        super.onDestroy();
    }

    @Override
    public void onWindowFocusChanged(boolean temFoco) {
        super.onWindowFocusChanged(temFoco);
        if (temFoco) telaCheia();
    }

    @Override
    @SuppressLint({"MissingSuperCall", "GestureBackNavigation"})
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // O botão voltar não faz nada: só o adulto sai, pelo cadeado do menu.
    }

    @SuppressWarnings("deprecation") // funciona igual do Android 8 ao 15
    private void telaCheia() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    private boolean travado() {
        ActivityManager am = getSystemService(ActivityManager.class);
        return am.getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE;
    }

    // Pede a trava uma vez ao abrir e de novo se ela for desfeita com o app aberto.
    // Se o adulto responder "não", só volta a perguntar na próxima abertura.
    private void vigiarTrava() {
        boolean agora = travado();
        if (agora != estavaTravado) {
            if (!agora) pediuTrava = false;
            estavaTravado = agora;
            telaCheia();
        }
        if (!agora && !pediuTrava) {
            pediuTrava = true;
            try {
                startLockTask();
            } catch (RuntimeException e) {
                pediuTrava = false; // o app ainda não estava na frente: tenta de novo
            }
        }
    }

    private void sair() {
        handler.removeCallbacks(vigia);
        try {
            if (travado()) stopLockTask();
        } catch (RuntimeException e) {
            // A trava foi ligada pelo menu do Android: só ele desfaz (Voltar + Recentes).
        }
        finishAndRemoveTask();
    }

    /** O que o app.js enxerga como window.Tablet. */
    private class Ponte {
        @JavascriptInterface
        public void falar(String texto) {
            if (vozPronta) voz.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "fala");
        }

        @JavascriptInterface
        public void calar() {
            if (vozPronta) voz.stop();
        }

        @JavascriptInterface
        public void sair() {
            runOnUiThread(MainActivity.this::sair);
        }
    }
}
