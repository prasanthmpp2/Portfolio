package com.prasanthmpp2.portfolio;

import android.app.DownloadManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.DownloadListener;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import android.app.Activity;

public class MainActivity extends Activity {
    private static final String PORTFOLIO_URL = "https://portfolio-rouge-eight-lgcb5nj8f7.vercel.app/";
    private static final String PORTFOLIO_HOST = "portfolio-rouge-eight-lgcb5nj8f7.vercel.app";
    private static final int STORAGE_PERMISSION_REQUEST = 1001;
    private WebView webView;
    private Uri pendingDownload;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        webView.addJavascriptInterface(new PortfolioBridge(), "AndroidPortfolioBridge");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            Uri uri = Uri.parse(url);
            if (isPortfolioAsset(uri)) downloadPortfolioFile(uri);
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme();

                if ("mailto".equalsIgnoreCase(scheme) || "tel".equalsIgnoreCase(scheme)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (Exception ignored) {
                        // No compatible email or phone app is installed.
                    }
                    return true;
                }

                if ("https".equalsIgnoreCase(scheme)
                        && PORTFOLIO_HOST.equalsIgnoreCase(uri.getHost())
                        && "/resume.pdf".equals(uri.getPath())) {
                    openResumePreview(uri);
                    return true;
                }

                if ("https".equalsIgnoreCase(scheme)
                        && PORTFOLIO_HOST.equalsIgnoreCase(uri.getHost())) {
                    return false;
                }

                if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (Exception ignored) {
                        // Leave unsupported external links inside the app.
                    }
                    return true;
                }

                return true;
            }
        });

        webView.loadUrl(PORTFOLIO_URL);

    }

    private boolean isPortfolioPage(Uri uri) {
        return "https".equalsIgnoreCase(uri.getScheme())
                && PORTFOLIO_HOST.equalsIgnoreCase(uri.getHost());
    }

    private boolean isPortfolioAsset(Uri uri) {
        return isPortfolioPage(uri)
                && ("/resume.pdf".equals(uri.getPath())
                || "/prasanth-contact.vcf".equals(uri.getPath()));
    }

    private void downloadPortfolioFile(Uri uri) {
        if (!isPortfolioAsset(uri)) return;
        if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.P
                && checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            pendingDownload = uri;
            requestPermissions(new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE}, STORAGE_PERMISSION_REQUEST);
            return;
        }
        String path = uri.getPath();
        String fileName = "/resume.pdf".equals(path) ? "Prasanth-Resume.pdf" : "Prasanth-MP.vcf";
        String mimeType = "/resume.pdf".equals(path) ? "application/pdf" : "text/vcard";
        try {
            DownloadManager.Request request = new DownloadManager.Request(uri)
                    .setTitle(fileName)
                    .setDescription("Downloading from Prasanth's portfolio")
                    .setMimeType(mimeType)
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);
            DownloadManager manager = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            if (manager == null) throw new IllegalStateException("Android download service is unavailable.");
            manager.enqueue(request);
            Toast.makeText(this, "Download started: " + fileName, Toast.LENGTH_SHORT).show();
        } catch (RuntimeException error) {
            Toast.makeText(this, "Could not download the file. Please try again.", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode != STORAGE_PERMISSION_REQUEST || pendingDownload == null) return;
        Uri uri = pendingDownload;
        pendingDownload = null;
        if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            downloadPortfolioFile(uri);
        } else {
            Toast.makeText(this, "Storage permission is needed to save this download.", Toast.LENGTH_LONG).show();
        }
    }

    private void openResumePreview(Uri uri) {
        if (!isPortfolioPage(uri) || !"/resume.pdf".equals(uri.getPath())) return;
        Intent preview = new Intent(Intent.ACTION_VIEW);
        preview.setDataAndType(uri, "application/pdf");
        try {
            startActivity(preview);
        } catch (Exception noPdfViewer) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (Exception noBrowser) {
                Toast.makeText(this, "No app is available to preview the resume.", Toast.LENGTH_LONG).show();
            }
        }
    }

    public class PortfolioBridge {
        @JavascriptInterface
        public void sharePortfolio(String url) {
            Uri uri = Uri.parse(url);
            if (!isPortfolioPage(uri)) return;
            runOnUiThread(() -> {
                Intent share = new Intent(Intent.ACTION_SEND);
                share.setType("text/plain");
                share.putExtra(Intent.EXTRA_TITLE, "Prasanth M P — Developer Portfolio");
                share.putExtra(Intent.EXTRA_TEXT, "Prasanth M P — developer portfolio\n" + uri);
                startActivity(Intent.createChooser(share, "Share portfolio"));
            });
        }

        @JavascriptInterface
        public void downloadPortfolioFile(String url) {
            Uri uri = Uri.parse(url);
            runOnUiThread(() -> MainActivity.this.downloadPortfolioFile(uri));
        }

        @JavascriptInterface
        public void openResumePreview(String url) {
            Uri uri = Uri.parse(url);
            runOnUiThread(() -> MainActivity.this.openResumePreview(uri));
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }
}
