# Prasanth M P Portfolio

Responsive single-page portfolio for Prasanth M P. The visual design stays in the existing HTML and CSS; browser interactions and public data loading are handled with vanilla JavaScript. No frontend framework or third-party JavaScript package is required.

## Project structure

```text
index.html                         Portfolio markup and existing design styles
script.js                          Search, filters, GitHub data, forms, and dialogs
api/assistant.js                   Vercel server function for the AI assistant
assets/image/                      Logo, app icons, and profile image
resume.pdf                         Resume download and preview source
manifest.webmanifest               Installable web app metadata
service-worker.js                  Offline shell and local asset cache
404.html                           Custom not-found page
android/                           Android WebView wrapper for the portfolio
.github/workflows/static.yml       GitHub Pages validation and deployment
.github/workflows/android-apk.yml  Android APK build and release
```

The code is one repository and one small application, without separate microservices. The monolithic deployment serves the static portfolio and `/api/assistant` from the same Vercel project and origin. The Android WebView opens that same Vercel site. The GitHub Pages workflow remains available as a static-only deployment; the assistant uses the same Vercel function when the GitHub Pages copy is opened.

## Features

- Existing responsive portfolio sections and design, with a keyboard skip link and reduced-motion support.
- GitHub profile counts, repositories, stars, forks, and update dates loaded from GitHub’s public API; repository language counts reflect each repository’s primary language.
- Contribution history loaded from a public contribution calendar API, with a direct GitHub profile link as fallback.
- Featured project search, category filtering, sorting by stars or update date, technology tags, project detail dialogs, problem/approach details, and known live demo links.
- Filterable skills and a chart showing listed item counts, not proficiency scores.
- Education and profile-listed activities, with certificate listing previews. No certificate files or verification URLs are claimed.
- Resume download and browser PDF preview; PWA install prompt when the browser supports it; downloadable contact card.
- Native portfolio sharing with clipboard fallback, copy-email action, and offline connection status.
- Validated contact form that opens the visitor’s email app with a prefilled message to `prasanthdhiyanesh2@gmail.com`.
- Custom 404 page, social sharing metadata and Person structured data, back-to-top control, and PWA install/offline files.
- Multi-turn AI portfolio assistant using the Gemini Live WebSocket API, suggested questions, conversation reset, and grounding in the profile and project facts listed in `api/assistant.js`.

Project screenshots and certificate scans were not available in the repository or public profile data used for this update, so the portfolio does not fabricate them. Add real image files and verification URLs before publishing those materials.

## Monolithic deployment on Vercel

Deploy the repository root as one Vercel project. Vercel serves `index.html` and its assets as the frontend and deploys `api/assistant.js` as the backend route at `/api/assistant`. The Vercel-hosted frontend calls that same-origin route. No framework or extra frontend package is required.

The Gemini credential is read only by the server function and must never be added to `index.html`, `script.js`, or any `VITE_*`/`NEXT_PUBLIC_*` variable.

1. Import this repository into Vercel and deploy the project root with the `Other` framework preset and no build command. Vercel detects `api/assistant.js` as a serverless function.
2. In the Vercel project settings, add `GEMINI_API_KEY` as a sensitive environment variable for the environments you deploy. Create the key through Google AI Studio.
3. Set `GEMINI_MODEL` to `gemini-4-live` for the Gemini Live assistant. The server defaults to this model. Set `ALLOWED_ORIGIN` to the exact deployed portfolio origin if it differs from the included portfolio/Vercel URLs. Same-origin Vercel requests do not need CORS configuration.
4. Redeploy after changing environment variables.
5. If the Vercel project gets a different production URL, update the Vercel host in `android/app/src/main/java/com/prasanthmpp2/portfolio/MainActivity.java`. The Vercel frontend calls `/api/assistant` on its own origin. The GitHub Pages copy uses the configured Vercel API URL as a fallback.

The Vercel deployment and Android app use `https://portfolio-rouge-eight-lgcb5nj8f7.vercel.app/`. Connect the repository to that Vercel project so pushes deploy the site and its API together. GitHub Pages remains static-only and does not serve the API function itself.

The assistant is grounded in the public portfolio facts embedded in `api/assistant.js`; unknown details should be reported as unavailable. The Vercel function exchanges the Gemini API key for a short-lived, single-use Live API token, which the browser uses to open the Gemini Live WebSocket. The browser never receives the Gemini API key. Gemini 4 Live requires audio output, so the assistant displays Gemini's output transcription as text and does not play the generated audio. One Live session handles follow-up questions and closes after three idle minutes. GitHub profile data is public and loads when the GitHub section approaches the viewport; contribution history is loaded at the same time from `github-contributions-api.jogruber.de`, with a direct GitHub profile link available if either service is unavailable.

The local profile photograph is optimized as JPEG, declared with its intrinsic dimensions to reduce layout shift, and loaded lazily. The service worker precaches the page shell and resume without downloading the large profile photo and 512-pixel icon as part of initial offline setup.

The Android WebView shell bridges portfolio sharing to Android's share sheet, saves the resume and contact card through Android Downloads, and opens the resume in an installed PDF viewer. Its app version is incremented for this update so Android can identify the newer build.

### AI assistant troubleshooting

The deployment build log does not contain Gemini request results. Open the Vercel deployment's **Functions** runtime log and search for `Portfolio assistant Live token request failed` after submitting an assistant question. The log records the HTTP status and provider status, never the API key or question.

- HTTP 401/403: verify the `GEMINI_API_KEY` value in Vercel is a valid Gemini API key and is set for Production, then redeploy.
- HTTP 404 or Live setup failure: verify `GEMINI_MODEL` is set to `gemini-4-live` and that the Gemini API key's Google project can use the Live API.
- HTTP 429: check the model's Google AI Studio quota/rate limits.
- HTTP 5xx or timeout: retry later and check the Vercel Function runtime log.

The contact form validates its fields and opens the visitor's email app with a prefilled message to `prasanthdhiyanesh2@gmail.com`. It does not transmit email by itself.

## Local preview

Serve the project root over HTTP so the service worker and relative assets behave like a deployment. For example, with Python installed:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`. The AI endpoint requires the Vercel deployment and its environment variables.
