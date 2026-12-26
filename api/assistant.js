const ALLOWED_ORIGINS = new Set([
    'https://prasanthmpp2.github.io',
    'https://portfolio-rouge-eight-lgcb5nj8f7.vercel.app',
    'http://localhost:3000',
    'http://127.0.0.1:3000'
]);

const PROFILE_CONTEXT = `You answer questions only from these confirmed portfolio facts. If the answer is not present here, say that the portfolio does not provide that information and suggest contacting Prasanth. Never invent personal details, dates, credentials, metrics, project features, or links.

Person: Prasanth M P, based in Madurai, Tamil Nadu, India. B.E. Computer Science and Engineering student at Mangayarkarasi College of Engineering, 2023–2027 expected.
Skills listed: Python, TypeScript, Java, JavaScript, HTML, CSS, React, Vite, Flask, FastAPI, Google Apps Script, Firebase Authentication, Firestore, LangGraph, ChromaDB, Redis/RQ, PostgreSQL, Docker, Toxiproxy, Pumba, Chaos Toolkit, Chaos Mesh, Git, GitHub; AI, machine learning, generative AI, chatbots, resume screening, semantic matching, image classification, computer vision, full-stack and web development.
HireMind AI: AI recruitment project for ATS-ready resume creation, batch screening, semantic job matching, candidate ranking, and interview question generation. Public repository: https://github.com/prasanthmpp2/HireMind-AI
chaoslab: resilience testing platform for configured targets, with background workers and adapters for Toxiproxy, Pumba, Chaos Toolkit, and Chaos Mesh. Public repository: https://github.com/prasanthmpp2/chaoslab
chatbot_learn: study workspace with AI chat, saved notes, voice input, chat PDF export, and offline demo mode. Public repository: https://github.com/prasanthmpp2/chatbot_learn. Demo: https://learn-mocha-sigma.vercel.app
FinOS: listed on the portfolio, but public implementation details were not available to this assistant. Repository: https://github.com/prasanthmpp2/FinOS
Profile-listed education activities/certificates: Mini Hackathon (July 2025), Project Expo '25 (February 2025), Artificial Intelligence (NoviTech R&D Pvt Ltd, September 2024), Creative Thinking (Team Everest NGO, April 2024), Be a Mentor Volunteering Program (November 2023), Artificial Emotional Intelligence (SRM Madurai College for Engineering and Technology, September 2023), Bridge Volunteering Program (September 2023), Ethical Hacking (NoviTech R&D Pvt Ltd, date not listed). Portfolio does not provide certificate images or verification links.
Contact: prasanthdhiyanesh2@gmail.com. GitHub: https://github.com/prasanthmpp2. LinkedIn: https://www.linkedin.com/in/prasanthmpp2`;

function send(res, status, body, origin) {
    res.status(status);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    return res.json(body);
}

export default async function handler(req, res) {
    const origin = req.headers.origin || '';
    const configuredOrigin = process.env.ALLOWED_ORIGIN;
    const requestHost = req.headers.host || '';
    const forwardedProtocol = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const requestProtocol = forwardedProtocol || (requestHost.startsWith('localhost') || requestHost.startsWith('127.0.0.1') ? 'http' : 'https');
    const requestOrigin = requestHost ? `${requestProtocol}://${requestHost}` : '';
    const allowedOrigin = ALLOWED_ORIGINS.has(origin) || origin === configuredOrigin || origin === requestOrigin;
    if (req.method === 'OPTIONS') {
        if (!allowedOrigin) return send(res, 403, { error: 'This portfolio origin is not allowed.' });
        res.status(204).setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        return res.end();
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'Use POST to start an assistant session.' });
    if (origin && !allowedOrigin) return send(res, 403, { error: 'This portfolio origin is not allowed.' });
    if (!process.env.GEMINI_API_KEY) return send(res, 503, { error: 'The assistant is not configured yet. Add GEMINI_API_KEY to the Vercel project environment.' }, allowedOrigin ? origin : '');

    const model = (process.env.GEMINI_MODEL || 'gemini-4-live').replace(/^models\//, '').trim();
    if (!/^[a-zA-Z0-9._-]+$/.test(model)) return send(res, 500, { error: 'GEMINI_MODEL contains unsupported characters.' }, allowedOrigin ? origin : '');

    try {
        const now = Date.now();
        const upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
            body: JSON.stringify({
                uses: 1,
                expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
                newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
                bidiGenerateContentSetup: {
                    model: `models/${model}`,
                    generationConfig: { responseModalities: ['AUDIO'], maxOutputTokens: 500 },
                    outputAudioTranscription: {},
                    systemInstruction: { parts: [{ text: PROFILE_CONTEXT }] }
                }
            }),
            signal: AbortSignal.timeout(12000)
        });
        const payload = await upstream.json().catch(() => ({}));
        if (!upstream.ok || typeof payload.name !== 'string') {
            const providerError = payload.error || {};
            console.error('Portfolio assistant Live token request failed.', {
                model,
                httpStatus: upstream.status,
                providerStatus: providerError.status || 'unknown',
                providerMessage: String(providerError.message || 'No provider message returned.').slice(0, 300)
            });
            const userMessage = upstream.status === 401 || upstream.status === 403
                ? 'Gemini rejected the configured API key or project access. Check GEMINI_API_KEY in Vercel and redeploy.'
                : upstream.status === 429
                    ? 'The Gemini API quota or rate limit was reached. Check Google AI Studio usage and try again later.'
                    : 'Gemini could not start a Live session. Check the Vercel Function log for the provider status.';
            return send(res, 502, { error: userMessage }, allowedOrigin ? origin : '');
        }
        return send(res, 200, { token: payload.name, model }, allowedOrigin ? origin : '');
    } catch (error) {
        console.error('Portfolio assistant Live token request failed before a response.', {
            model,
            errorName: error?.name || 'unknown',
            errorMessage: String(error?.message || 'Unknown upstream error').slice(0, 250)
        });
        return send(res, 503, { error: 'The AI service is temporarily unavailable. Please try again shortly.' }, allowedOrigin ? origin : '');
    }
}
