(() => {
    'use strict';

    const USER = 'prasanthmpp2';
    const ASSISTANT_ENDPOINT = window.location.hostname === 'prasanthmpp2.github.io'
        ? 'https://portfolio-rouge-eight-lgcb5nj8f7.vercel.app/api/assistant'
        : '/api/assistant';
    const projectDetails = {
        'HireMind AI': { category: 'ai', tech: ['React', 'TypeScript', 'Flask', 'LangGraph', 'ChromaDB'], problem: 'Recruitment workflows need a way to prepare resumes and review applicants consistently.', solution: 'A project for ATS-ready resumes, batch screening, semantic job matching, candidate ranking, and interview questions.' },
        chaoslab: { category: 'systems', tech: ['Python', 'Redis', 'RQ', 'Toxiproxy', 'Pumba', 'Chaos Toolkit', 'Chaos Mesh'], problem: 'Teams need controlled ways to explore how configured systems respond to faults.', solution: 'A resilience experiment platform with background workers and adapters for several fault-injection tools.' },
        chatbot_learn: { category: 'ai', tech: ['React', 'Vite', 'FastAPI', 'Firebase', 'Gemini'], problem: 'Learners need study notes and chat in one workspace, including when AI services are unavailable.', solution: 'A study workspace with AI chat, notes, voice input, PDF export, and an offline demo mode.', demo: 'https://learn-mocha-sigma.vercel.app' },
        FinOS: { category: 'finance', tech: [], problem: 'Project details are not available in the public repository listing.', solution: 'Open the linked repository to review its current source and README.' }
    };

    function safeExternalLink(url, label) {
        const link = document.createElement('a');
        link.href = url;
        link.textContent = label;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        return link;
    }

    function enhanceProjects() {
        const cards = [...document.querySelectorAll('#projects .project-card')];
        const search = document.getElementById('project-search');
        const category = document.getElementById('project-category');
        const sort = document.getElementById('project-sort');
        const count = document.getElementById('project-result-count');
        const grid = document.querySelector('#projects .projects-grid');
        const originalOrder = new Map(cards.map((card, index) => [card, index]));
        const projectDialog = document.getElementById('project-dialog');
        cards.forEach((card) => {
            const name = card.querySelector('h3')?.textContent.trim();
            const detail = projectDetails[name];
            if (!detail) return;
            card.dataset.projectCategory = detail.category;
            const content = card.querySelector('.project-content');
            const tech = document.createElement('div');
            tech.className = 'project-tech-stack';
            tech.setAttribute('aria-label', 'Technologies used');
            (detail.tech.length ? detail.tech : ['Technology details not listed']).forEach((item) => {
                const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = item; tech.append(tag);
            });
            content.append(tech);
            const details = document.createElement('details');
            details.innerHTML = '<summary>Project details</summary>';
            const list = document.createElement('ul'); list.className = 'project-detail-list';
            [['Problem', detail.problem], ['Approach', detail.solution]].forEach(([label, value]) => {
                const item = document.createElement('li');
                const strong = document.createElement('strong'); strong.textContent = `${label}: `;
                item.append(strong, document.createTextNode(value)); list.append(item);
            });
            details.append(list);
            if (detail.demo) {
                const demo = safeExternalLink(detail.demo, 'Open live demo');
                demo.className = 'feature-link'; details.append(demo);
            }
            content.append(details);
            const quickView = document.createElement('button');
            quickView.type = 'button';
            quickView.className = 'btn btn-secondary project-quickview';
            quickView.textContent = 'View full project';
            quickView.addEventListener('click', () => {
                document.getElementById('project-dialog-title').textContent = name;
                document.getElementById('project-dialog-problem').textContent = detail.problem;
                document.getElementById('project-dialog-solution').textContent = detail.solution;
                const techList = document.getElementById('project-dialog-tech');
                techList.replaceChildren();
                (detail.tech.length ? detail.tech : ['Technology details not listed']).forEach((technology) => {
                    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = technology; techList.append(tag);
                });
                const repoLink = card.querySelector('.project-links a[href*="github.com"]');
                const dialogRepo = document.getElementById('project-dialog-repo');
                dialogRepo.href = repoLink?.href || `https://github.com/${USER}`;
                const metadata = card.querySelector('.project-status');
                document.getElementById('project-dialog-metadata').textContent = metadata?.textContent || 'Live repository metrics are not available for this project.';
                const demoLink = document.getElementById('project-dialog-demo');
                demoLink.hidden = !detail.demo;
                if (detail.demo) demoLink.href = detail.demo;
                projectDialog.showModal();
            });
            content.append(quickView);
        });
        projectDialog.querySelector('[data-close-project]').addEventListener('click', () => projectDialog.close());
        projectDialog.addEventListener('click', (event) => { if (event.target === projectDialog) projectDialog.close(); });
        const filter = () => {
            const query = (search.value || '').trim().toLowerCase();
            const wanted = category.value;
            let shown = 0;
            cards.forEach((card) => {
                const matches = (wanted === 'all' || card.dataset.projectCategory === wanted) && (!query || card.textContent.toLowerCase().includes(query));
                card.hidden = !matches;
                if (matches) shown += 1;
            });
            count.textContent = `${shown} of ${cards.length} featured projects`;
        };
        const reorder = () => {
            const sorted = [...cards].sort((a, b) => {
                if (sort.value === 'stars') return Number(b.dataset.repoStars || 0) - Number(a.dataset.repoStars || 0);
                if (sort.value === 'updated') return Number(b.dataset.repoUpdated || 0) - Number(a.dataset.repoUpdated || 0);
                return originalOrder.get(a) - originalOrder.get(b);
            });
            sorted.forEach((card) => grid.append(card));
        };
        search.addEventListener('input', filter);
        category.addEventListener('change', filter);
        sort.addEventListener('change', reorder);
        filter();
    }

    function enhanceSkills() {
        const groups = [...document.querySelectorAll('#skills .skill-card')];
        const filter = document.getElementById('skill-category');
        groups.forEach((card, index) => card.dataset.skillCategory = ['languages', 'ai', 'tools', 'activities'][index] || 'other');
        const chart = document.getElementById('skill-visualization');
        const counts = groups.map((card) => ({ label: card.querySelector('h3').textContent, count: card.querySelectorAll('.tag').length }));
        const maxCount = Math.max(...counts.map((item) => item.count), 1);
        counts.forEach(({ label, count }) => {
            const row = document.createElement('div'); row.className = 'skill-visualization-row';
            const name = document.createElement('span'); name.textContent = label;
            const track = document.createElement('div'); track.className = 'skill-visualization-track';
            const fill = document.createElement('div'); fill.className = 'skill-visualization-fill';
            fill.style.width = `${(count / maxCount) * 100}%`; track.append(fill);
            track.setAttribute('role', 'img'); track.setAttribute('aria-label', `${count} items listed`);
            const number = document.createElement('strong'); number.textContent = String(count);
            row.append(name, track, number); chart.append(row);
        });
        filter?.addEventListener('change', () => groups.forEach((card) => {
            card.hidden = filter.value !== 'all' && card.dataset.skillCategory !== filter.value;
        }));
    }

    async function loadGitHub() {
        const status = document.getElementById('github-status');
        const stats = document.getElementById('github-stats');
        const languages = document.getElementById('github-languages');
        const repositories = document.getElementById('github-repositories');
        try {
            const [profileResponse, repoResponse] = await Promise.all([
                fetch(`https://api.github.com/users/${USER}`, { headers: { Accept: 'application/vnd.github+json' } }),
                fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`, { headers: { Accept: 'application/vnd.github+json' } })
            ]);
            if (!profileResponse.ok || !repoResponse.ok) throw new Error('GitHub public API is temporarily unavailable.');
            const [profile, repos] = await Promise.all([profileResponse.json(), repoResponse.json()]);
            const values = [['Public repositories', profile.public_repos], ['Followers', profile.followers], ['Following', profile.following]];
            values.forEach(([label, value]) => {
                const card = document.createElement('div'); card.className = 'feature-card';
                const number = document.createElement('strong'); number.className = 'github-stat-number'; number.textContent = Number(value).toLocaleString();
                const caption = document.createElement('span'); caption.textContent = label; card.append(number, caption); stats.append(card);
            });
            const languageCounts = {};
            repos.filter((repo) => !repo.fork).forEach((repo) => { if (repo.language) languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1; });
            const sortedLanguages = Object.entries(languageCounts).sort((a, b) => b[1] - a[1]);
            const total = sortedLanguages.reduce((sum, [, amount]) => sum + amount, 0);
            if (!total) languages.textContent = 'No language metadata is available yet.';
            sortedLanguages.forEach(([name, amount]) => {
                const row = document.createElement('div'); row.className = 'github-language-row';
                const label = document.createElement('span'); label.textContent = name;
                const track = document.createElement('div'); track.className = 'github-language-track'; track.setAttribute('aria-hidden', 'true');
                const fill = document.createElement('div'); fill.className = 'github-language-fill'; fill.style.width = `${(amount / total) * 100}%`; track.append(fill);
                const value = document.createElement('span'); value.textContent = `${amount} repos`;
                row.append(label, track, value); languages.append(row);
            });
            const normalizeRepoName = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
            const reposByName = new Map(repos.map((repo) => [normalizeRepoName(repo.name), repo]));
            document.querySelectorAll('#projects .project-card').forEach((card) => {
                const name = card.querySelector('h3')?.textContent.trim();
                const repo = reposByName.get(normalizeRepoName(name || ''));
                if (!repo) return;
                card.dataset.repoStars = String(repo.stargazers_count || 0);
                card.dataset.repoUpdated = String(Date.parse(repo.updated_at) || 0);
                const metadata = document.createElement('p');
                metadata.className = 'project-status';
                metadata.textContent = `GitHub: ${repo.stargazers_count || 0} stars · ${repo.forks_count || 0} forks · updated ${new Date(repo.updated_at).toLocaleDateString()}`;
                card.querySelector('.project-content').append(metadata);
            });
            document.getElementById('project-sort').dispatchEvent(new Event('change'));
            repos.filter((repo) => !repo.fork).slice(0, 6).forEach((repo) => {
                const item = document.createElement('p');
                item.append(safeExternalLink(repo.html_url, repo.name));
                if (repo.description) item.append(document.createTextNode(` — ${repo.description}`));
                const details = document.createElement('small');
                details.textContent = ` · ${repo.language || 'Language not listed'} · ${repo.stargazers_count || 0} stars · ${repo.forks_count || 0} forks · updated ${new Date(repo.updated_at).toLocaleDateString()}`;
                item.append(details);
                repositories.append(item);
            });
            status.textContent = `Live public profile data · refreshed ${new Date().toLocaleDateString()}. Language counts show each repository’s primary language.`;
        } catch (error) {
            status.textContent = `${error.message} Visit the GitHub profile directly for current details.`;
            status.append(' ', safeExternalLink(`https://github.com/${USER}`, 'Open GitHub profile'));
        }
    }

    async function loadContributions() {
        const status = document.getElementById('contribution-status');
        const graph = document.getElementById('contribution-graph');
        try {
            const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`);
            if (!response.ok) throw new Error('Contribution history could not be loaded.');
            const data = await response.json();
            const grid = document.createElement('div'); grid.className = 'contribution-cells';
            (data.contributions || []).forEach((day) => {
                const cell = document.createElement('span'); cell.className = 'contribution-cell';
                cell.dataset.level = String(Math.min(4, Math.max(0, Number(day.level) || 0)));
                cell.title = `${day.date}: ${day.count} contributions`; cell.setAttribute('aria-hidden', 'true'); grid.append(cell);
            });
            graph.append(grid);
            const total = data.total?.lastYear ?? data.total?.[new Date().getFullYear()] ?? 0;
            status.textContent = `Contribution calendar loaded. ${total} contributions reported for the displayed period.`;
        } catch (error) { status.textContent = error.message; }
    }

    function buildCertificateGallery() {
        const entries = [
            ['Artificial Intelligence', 'NoviTech R&D Pvt Ltd · September 2024'],
            ['Creative Thinking', 'Team Everest NGO · April 2024'],
            ['Artificial Emotional Intelligence', 'SRM Madurai College for Engineering and Technology · September 2023'],
            ['Ethical Hacking', 'NoviTech R&D Pvt Ltd · date not listed']
        ];
        const gallery = document.getElementById('certificate-gallery');
        const dialog = document.getElementById('certificate-dialog');
        entries.forEach(([title, description]) => {
            const card = document.createElement('article'); card.className = 'feature-card';
            const button = document.createElement('button'); button.className = 'certificate-button'; button.type = 'button';
            const heading = document.createElement('h3'); heading.textContent = title;
            const copy = document.createElement('p'); copy.textContent = description;
            button.append(heading, copy);
            button.addEventListener('click', () => {
                document.getElementById('certificate-dialog-title').textContent = title;
                document.getElementById('certificate-dialog-description').textContent = description;
                dialog.showModal();
            });
            card.append(button); gallery.append(card);
        });
        dialog.querySelector('[data-close-certificate]').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    }

    function initContact() {
        document.getElementById('contact-form').addEventListener('submit', (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            if (!form.reportValidity()) {
                document.getElementById('contact-status').textContent = 'Please check the highlighted fields and try again.';
                return;
            }
            const fields = new FormData(form);
            const subject = String(fields.get('subject')).trim();
            const body = `Name: ${String(fields.get('name')).trim()}\nEmail: ${String(fields.get('email')).trim()}\n\n${String(fields.get('message')).trim()}`;
            document.getElementById('contact-status').textContent = 'Opening your email app. Review the message and press Send to deliver it.';
            window.location.href = `mailto:prasanthdhiyanesh2@gmail.com?${new URLSearchParams({ subject, body })}`;
        });
    }

    function initAssistant() {
        const form = document.getElementById('assistant-form');
        const input = document.getElementById('assistant-question');
        const status = document.getElementById('assistant-status');
        const historyElement = document.getElementById('assistant-history');
        const submitButton = form.querySelector('[type="submit"]');
        const history = [];
        let activeRequest = null;
        let socket = null;
        let connectPromise = null;
        let activeTurn = null;
        let idleCloseTimer = 0;
        const greeting = 'Ask me about Prasanth’s listed projects, skills, education, or activities.';
        const addMessage = (role, text) => {
            const message = document.createElement('p');
            message.className = 'assistant-message';
            message.dataset.role = role;
            message.dataset.conversation = 'true';
            message.textContent = text;
            historyElement.append(message);
            historyElement.scrollTop = historyElement.scrollHeight;
            return message;
        };
        const closeSession = () => {
            window.clearTimeout(idleCloseTimer);
            idleCloseTimer = 0;
            const oldSocket = socket;
            socket = null;
            if (oldSocket && oldSocket.readyState < WebSocket.CLOSING) oldSocket.close(1000, 'Assistant session closed');
        };
        const connect = async (signal) => {
            if (socket?.readyState === WebSocket.OPEN) return;
            if (connectPromise) return connectPromise;
            connectPromise = (async () => {
                const response = await fetch(ASSISTANT_ENDPOINT, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', signal
                });
                const payload = await response.json().catch(() => ({}));
                if (!response.ok) throw new Error(payload.error || 'The assistant is temporarily unavailable.');
                if (!payload.token || !payload.model) throw new Error('Gemini did not return a valid Live session token.');
                if (signal.aborted) throw new DOMException('Request aborted.', 'AbortError');
                const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(payload.token)}`;
                await new Promise((resolve, reject) => {
                    let settled = false;
                    const timeout = window.setTimeout(() => finish(new Error('Gemini Live connection timed out. Please try again.')), 15000);
                    const finish = (error) => {
                        if (settled) return;
                        settled = true;
                        window.clearTimeout(timeout);
                        signal.removeEventListener('abort', abortConnection);
                        if (error) reject(error); else resolve();
                        if (error) closeSession();
                    };
                    const abortConnection = () => finish(new DOMException('Request aborted.', 'AbortError'));
                    signal.addEventListener('abort', abortConnection, { once: true });
                    socket = new WebSocket(wsUrl);
                    socket.addEventListener('open', () => {
                        socket.send(JSON.stringify({ setup: {
                            model: `models/${payload.model}`,
                            generationConfig: { responseModalities: ['AUDIO'], maxOutputTokens: 500 },
                            outputAudioTranscription: {}
                        } }));
                    });
                    socket.addEventListener('message', async (event) => {
                        let packet;
                        try {
                            const raw = typeof event.data === 'string' ? event.data : await event.data.text();
                            packet = JSON.parse(raw);
                        } catch { return; }
                        if (packet.error) {
                            const detail = packet.error.message || 'Gemini Live rejected the session.';
                            if (!settled) finish(new Error(detail));
                            else if (activeTurn) activeTurn.reject(new Error(detail));
                            closeSession();
                            return;
                        }
                        if (packet.setupComplete && !settled) {
                            finish();
                            return;
                        }
                        if (!activeTurn) return;
                        const parts = packet.serverContent?.modelTurn?.parts || [];
                        const textParts = parts.map((part) => typeof part.text === 'string' ? part.text : '').join('');
                        const transcription = packet.serverContent?.outputTranscription?.text;
                        if (textParts) activeTurn.text += textParts;
                        else if (typeof transcription === 'string') activeTurn.text += transcription;
                        if (activeTurn.text) {
                            activeTurn.message.textContent = activeTurn.text;
                            historyElement.scrollTop = historyElement.scrollHeight;
                        }
                        if (packet.serverContent?.turnComplete) {
                            const answer = activeTurn.text.trim();
                            if (answer) activeTurn.resolve(answer);
                            else activeTurn.reject(new Error('Gemini Live ended the turn without reply text. Please retry.'));
                        }
                    });
                    socket.addEventListener('error', () => {
                        const error = new Error('Could not connect to Gemini Live. Check the Vercel deployment and try again.');
                        if (!settled) finish(error);
                        else if (activeTurn) activeTurn.reject(error);
                        closeSession();
                    });
                    socket.addEventListener('close', (event) => {
                        if (!settled) finish(new Error(event.reason || `Gemini Live closed the connection (${event.code}).`));
                        else if (socket?.readyState === WebSocket.CLOSED) {
                            socket = null;
                            if (activeTurn) activeTurn.reject(new Error(event.reason || `Gemini Live closed the connection (${event.code}).`));
                        }
                    });
                });
            })();
            try { await connectPromise; }
            finally { connectPromise = null; }
        };
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (submitButton.disabled) return;
            const question = input.value.trim();
            if (!question) { input.setCustomValidity('Enter a question.'); input.reportValidity(); input.setCustomValidity(''); return; }
            history.push({ role: 'user', text: question });
            addMessage('user', question);
            const responseMessage = addMessage('assistant', 'Connecting to Gemini Live…');
            status.textContent = 'Starting a secure Live session…';
            submitButton.disabled = true;
            const controller = new AbortController();
            activeRequest = { abort: () => { controller.abort(); socket?.close(); } };
            try {
                if (!socket || socket.readyState !== WebSocket.OPEN) status.textContent = 'Connecting to Gemini Live…';
                await connect(controller.signal);
                if (controller.signal.aborted) throw new DOMException('Request aborted.', 'AbortError');
                clearTimeout(idleCloseTimer);
                status.textContent = 'Gemini is writing…';
                responseMessage.textContent = 'Gemini is writing…';
                const answer = await new Promise((resolve, reject) => {
                    const turnTimeout = window.setTimeout(() => {
                        if (activeTurn?.message === responseMessage) activeTurn = null;
                        closeSession();
                        reject(new Error('Gemini Live timed out. Please retry your question.'));
                    }, 30000);
                    activeTurn = {
                        text: '',
                        message: responseMessage,
                        resolve: (text) => { window.clearTimeout(turnTimeout); if (activeTurn?.message === responseMessage) activeTurn = null; resolve(text); },
                        reject: (error) => { window.clearTimeout(turnTimeout); if (activeTurn?.message === responseMessage) activeTurn = null; reject(error); }
                    };
                    controller.signal.addEventListener('abort', () => {
                        if (activeTurn?.message === responseMessage) activeTurn.reject(new DOMException('Request aborted.', 'AbortError'));
                    }, { once: true });
                    try { socket.send(JSON.stringify({ realtimeInput: { text: question } })); }
                    catch (error) { activeTurn.reject(error); }
                });
                history.push({ role: 'assistant', text: answer });
                responseMessage.textContent = answer;
                if (history.length > 20) {
                    history.splice(0, 2);
                    historyElement.querySelectorAll('[data-conversation="true"]').forEach((message, index) => { if (index < 2) message.remove(); });
                }
                status.textContent = '';
                input.value = '';
                idleCloseTimer = window.setTimeout(closeSession, 3 * 60 * 1000);
            } catch (error) {
                if (history[history.length - 1]?.role === 'user' && history[history.length - 1].text === question) history.pop();
                if (responseMessage.isConnected) responseMessage.remove();
                if (error.name !== 'AbortError') status.textContent = `${error.message} You can contact Prasanth by email instead.`;
            } finally {
                if (activeRequest?.abort) activeRequest = null;
                submitButton.disabled = false;
            }
        });
        document.querySelectorAll('[data-assistant-prompt]').forEach((button) => button.addEventListener('click', () => {
            input.value = button.dataset.assistantPrompt;
            form.requestSubmit();
        }));
        document.getElementById('assistant-clear').addEventListener('click', () => {
            activeRequest?.abort();
            activeRequest = null;
            activeTurn = null;
            closeSession();
            history.length = 0;
            historyElement.replaceChildren();
            addMessage('assistant', greeting);
            status.textContent = 'Conversation cleared.';
            input.value = '';
        });
    }

    function initBackToTop() {
        const button = document.getElementById('back-to-top');
        const update = () => { button.hidden = window.scrollY < 500; };
        window.addEventListener('scroll', update, { passive: true }); update();
        button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    async function copyText(value) {
        if (navigator.clipboard?.writeText && window.isSecureContext) {
            await navigator.clipboard.writeText(value);
            return;
        }
        const field = document.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.append(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('Clipboard access is unavailable.');
    }

    function initShareAndInstall() {
        const status = document.getElementById('share-status');
        const shareButton = document.getElementById('share-portfolio');
        const pageUrl = document.querySelector('meta[property="og:url"]')?.content || window.location.href;
        shareButton.addEventListener('click', async () => {
            try {
                if (window.AndroidPortfolioBridge?.sharePortfolio) {
                    window.AndroidPortfolioBridge.sharePortfolio(pageUrl);
                    status.textContent = 'Android sharing options opened.';
                    return;
                }
                if (navigator.share) {
                    await navigator.share({ title: document.title, text: 'Prasanth M P — developer portfolio', url: pageUrl });
                    status.textContent = 'Portfolio shared.';
                } else {
                    await copyText(pageUrl);
                    status.textContent = 'Portfolio link copied to clipboard.';
                }
            } catch (error) {
                if (error.name !== 'AbortError') status.textContent = 'Could not share automatically. Copy the portfolio address from your browser.';
            }
        });

        const installButton = document.getElementById('install-portfolio');
        let installPrompt = null;
        window.addEventListener('beforeinstallprompt', (event) => {
            event.preventDefault();
            installPrompt = event;
            installButton.hidden = false;
        });
        installButton.addEventListener('click', async () => {
            if (!installPrompt) return;
            installPrompt.prompt();
            await installPrompt.userChoice;
            installPrompt = null;
            installButton.hidden = true;
        });
        window.addEventListener('appinstalled', () => {
            installButton.hidden = true;
            status.textContent = 'Portfolio app installed.';
        });

        const androidBridge = window.AndroidPortfolioBridge;
        if (androidBridge) {
            document.querySelectorAll('a[download]').forEach((link) => {
                link.addEventListener('click', (event) => {
                    const url = new URL(link.href, window.location.href);
                    if (url.origin !== window.location.origin || !['/resume.pdf', '/prasanth-contact.vcf'].includes(url.pathname)) return;
                    event.preventDefault();
                    androidBridge.downloadPortfolioFile(url.href);
                });
            });

            const resumePreview = document.querySelector('.resume-preview');
            const resumeFrame = resumePreview?.querySelector('iframe');
            if (resumePreview && resumeFrame && androidBridge.openResumePreview) {
                resumeFrame.hidden = true;
                const previewButton = document.createElement('button');
                previewButton.type = 'button';
                previewButton.className = 'btn btn-secondary';
                previewButton.textContent = 'Open resume preview';
                previewButton.addEventListener('click', () => androidBridge.openResumePreview(new URL(resumeFrame.src, window.location.href).href));
                resumeFrame.insertAdjacentElement('afterend', previewButton);
            }
        }
    }

    function initCopyEmail() {
        const button = document.getElementById('copy-email');
        const toast = document.getElementById('email-toast');
        let timer;
        button.addEventListener('click', async () => {
            try {
                await copyText('prasanthdhiyanesh2@gmail.com');
                toast.textContent = 'Email address copied';
                toast.classList.add('show');
                window.clearTimeout(timer);
                timer = window.setTimeout(() => toast.classList.remove('show'), 2200);
            } catch {
                toast.textContent = 'Clipboard access is unavailable. Use the email link beside this button.';
                toast.classList.add('show');
                window.clearTimeout(timer);
                timer = window.setTimeout(() => toast.classList.remove('show'), 3200);
            }
        });
    }

    function initNetworkStatus() {
        const status = document.getElementById('network-status');
        const update = () => {
            status.hidden = navigator.onLine;
            status.textContent = navigator.onLine ? '' : 'You are offline. Cached portfolio content remains available; live GitHub and AI features need a connection.';
        };
        window.addEventListener('online', update);
        window.addEventListener('offline', update);
        update();
    }

    function init() {
        enhanceProjects(); enhanceSkills(); buildCertificateGallery(); initContact(); initAssistant(); initBackToTop();
        initShareAndInstall(); initCopyEmail(); initNetworkStatus();
        const liveDataSection = document.getElementById('github');
        if ('IntersectionObserver' in window && liveDataSection) {
            const liveDataObserver = new IntersectionObserver((entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                liveDataObserver.disconnect();
                loadGitHub();
                loadContributions();
            }, { rootMargin: '500px 0px' });
            liveDataObserver.observe(liveDataSection);
        } else {
            loadGitHub();
            loadContributions();
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
