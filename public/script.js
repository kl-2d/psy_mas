// Yandex.Metrika counter id; null = analytics fully disabled (no requests made).
// Counter "matsulskaya.ru — сайт психолога", created 2026-12-20 with 5 JS goals.
const METRIKA_ID = 115222005;

// Lead source: remembered once per tab session (first page + external referrer + UTM), so a
// booking made three pages later still says where the visitor came from. sessionStorage only,
// nothing persists after the tab closes; sent with the form as one short "source" string.
const LEAD_SRC_KEY = 'lead_src';
const rememberLeadSource = () => {
    try {
        if (sessionStorage.getItem(LEAD_SRC_KEY)) return;
        const params = new URLSearchParams(location.search);
        const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']
            .map((k) => params.get(k)).filter(Boolean).join('/');
        let ref = '';
        if (document.referrer) {
            const r = new URL(document.referrer);
            if (r.host !== location.host) ref = r.host;
        }
        sessionStorage.setItem(LEAD_SRC_KEY, JSON.stringify({ landing: location.pathname, ref, utm }));
    } catch (_) { /* storage disabled: source just stays empty */ }
};
rememberLeadSource();

const leadSourceString = () => {
    let s = {};
    try { s = JSON.parse(sessionStorage.getItem(LEAD_SRC_KEY) || '{}'); } catch (_) { /* ignore */ }
    return [
        'вход: ' + (s.landing || '?'),
        'откуда: ' + (s.ref || 'прямой заход'),
        s.utm ? 'utm: ' + s.utm : '',
        'заявка: ' + location.pathname,
    ].filter(Boolean).join(' · ');
};

// Injects the standard Metrika loader only when a counter id is configured.
const initMetrika = () => {
    if (!METRIKA_ID) return;
    (function (m, e, t, r, i, k, a) {
        m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
        m[i].l = 1 * new Date();
        k = e.createElement(t); a = e.getElementsByTagName(t)[0];
        k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    // Personal/health-adjacent form fields (name, contact, request textarea) carry
    // ym-disable-keys, so webvisor never records their contents (152-FZ art. 10).
    ym(METRIKA_ID, 'init', {
        clickmap: true,
        trackLinks: true,
        accurateTrackBounce: true,
        webvisor: true
    });
};

const trackGoal = (goal) => {
    if (METRIKA_ID && typeof window.ym === 'function') {
        window.ym(METRIKA_ID, 'reachGoal', goal);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    initMetrika();

    // Conversion goals on existing DOM hooks (no-ops until METRIKA_ID is set)
    document.querySelectorAll('.cta-trigger').forEach(el =>
        el.addEventListener('click', () => trackGoal('cta_click')));
    document.querySelectorAll('a[href*="t.me/"]').forEach(el =>
        el.addEventListener('click', () => trackGoal('tg_click')));
    document.querySelectorAll('a[href*="vk.com/"]').forEach(el =>
        el.addEventListener('click', () => trackGoal('vk_click')));
    document.querySelectorAll('.platform-card, .trust-line a').forEach(el =>
        el.addEventListener('click', () => trackGoal('platform_click')));

    // 1. Плавная прокрутка для якорных ссылок
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 70;
                const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerOffset;
                const startPosition = window.scrollY;
                const distance = targetPosition - startPosition;
                const duration = 1000;
                let start = null;

                const easeInOutCubic = (t, b, c, d) => {
                    t /= d / 2;
                    if (t < 1) return c / 2 * t * t * t + b;
                    t -= 2;
                    return c / 2 * (t * t * t + 2) + b;
                };

                const scrollAnimation = (currentTime) => {
                    if (start === null) start = currentTime;
                    const timeElapsed = currentTime - start;
                    const run = easeInOutCubic(timeElapsed, startPosition, distance, duration);

                    window.scrollTo(0, run);

                    if (timeElapsed < duration) {
                        requestAnimationFrame(scrollAnimation);
                    } else {
                        window.scrollTo(0, targetPosition);
                    }
                };

                requestAnimationFrame(scrollAnimation);
            }
        });
    });

    // 2. Intersection Observer для анимации появления (fade-in)
    const fadeSections = document.querySelectorAll('.fade-section');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, observerOptions);

    fadeSections.forEach(section => {
        sectionObserver.observe(section);
    });

    // 3. Логика модального окна и видимость нижней мобильной панели
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const ctaTriggers = document.querySelectorAll('.cta-trigger');
    const mobileTabBar = document.getElementById('mobileTabBar');

    // Bottom tab bar stays visible on phones except while modal or lightbox covers the screen
    const updateMobileTabBar = () => {
        if (!mobileTabBar) return;
        const modalOpen = modalOverlay ? modalOverlay.classList.contains('is-open') : false;
        const lightboxOpen = Boolean(document.querySelector('.lightbox.is-open'));
        const shouldHide = modalOpen || lightboxOpen;
        mobileTabBar.classList.toggle('is-hidden', shouldHide);
        mobileTabBar.setAttribute('aria-hidden', String(shouldHide));
    };

    const openModal = () => {
        if (!modalOverlay) return;
        modalOverlay.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        updateMobileTabBar();
    };

    const closeModal = () => {
        if (!modalOverlay) return;
        modalOverlay.classList.remove('is-open');
        document.body.style.overflow = '';
        updateMobileTabBar();
    };

    ctaTriggers.forEach(btn => {
        btn.addEventListener('click', openModal);
    });

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
    }

    // Закрытие по Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });

    // 4. Toast-уведомление (вместо alert)
    const toast = document.getElementById('toast');

    const showToast = (message) => {
        if (message) {
            const toastMsg = toast.querySelector('.toast-message');
            if (toastMsg) toastMsg.textContent = message;
        }
        toast.classList.add('is-visible');
        setTimeout(() => {
            toast.classList.remove('is-visible');
        }, 4000);
    };

    // 5. Обработка отправки формы
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const btn = contactForm.querySelector('button[type="submit"]');
            const originalBtnText = btn.textContent;
            btn.textContent = 'Отправка...';
            btn.disabled = true;

            // Single same-origin endpoint: it stores the lead locally and forwards it
            // to the Apps Script (sheet row + синичка Telegram pings) server-side.
            const bookingURL = '/api/booking.php';
            const formData = new FormData(contactForm);
            formData.append('source', leadSourceString());

            fetch(bookingURL, { method: 'POST', body: formData })
                .then((r) => {
                    // fetch resolves on 404/500 too — must check status, otherwise leads are lost silently
                    if (!r.ok) throw new Error('HTTP ' + r.status);
                    trackGoal('form_submit');
                    showToast('Спасибо за заявку! Мы свяжемся с вами в ближайшее время.');
                    contactForm.reset();
                    closeModal();
                })
                .catch(error => {
                    console.error('Ошибка!', error.message);
                    showToast('Не получилось отправить заявку. Напишите, пожалуйста, напрямую в Telegram: @Nastypsy');
                })
                .finally(() => {
                    btn.textContent = originalBtnText;
                    btn.disabled = false;
                });
        });
    }

    // 6. FAQ аккордеон
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('is-open');

            // Закрыть все остальные
            faqItems.forEach(other => other.classList.remove('is-open'));

            // Переключить текущий
            if (!isOpen) {
                item.classList.add('is-open');
            }
        });
    });

    // 7. Кнопка «Наверх» (desktop only; hidden via CSS on mobile)
    const scrollTopBtn = document.getElementById('scrollTopBtn');

    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                scrollTopBtn.classList.add('is-visible');
            } else {
                scrollTopBtn.classList.remove('is-visible');
            }
        }, { passive: true });

        scrollTopBtn.addEventListener('click', () => {
            const startPosition = window.scrollY;
            const duration = 800;
            let start = null;

            const easeOut = (t) => 1 - Math.pow(1 - t, 3);

            const scrollUp = (currentTime) => {
                if (start === null) start = currentTime;
                const progress = Math.min((currentTime - start) / duration, 1);
                window.scrollTo(0, startPosition * (1 - easeOut(progress)));
                if (progress < 1) {
                    requestAnimationFrame(scrollUp);
                }
            };

            requestAnimationFrame(scrollUp);
        });
    }

    // 8. Лайтбокс для документов об образовании
    const docLinks = document.querySelectorAll('.doc-link');
    if (docLinks.length) {
        const lightbox = document.createElement('div');
        lightbox.className = 'lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-label', 'Просмотр документа');
        const lightboxImg = document.createElement('img');
        lightbox.appendChild(lightboxImg);
        document.body.appendChild(lightbox);

        docLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                lightboxImg.src = link.getAttribute('href');
                lightboxImg.alt = link.querySelector('img')?.alt || '';
                lightbox.classList.add('is-open');
                document.body.style.overflow = 'hidden';
                updateMobileTabBar();
            });
        });

        const closeLightbox = () => {
            lightbox.classList.remove('is-open');
            document.body.style.overflow = '';
            updateMobileTabBar();
        };
        lightbox.addEventListener('click', closeLightbox);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeLightbox();
        });
    }

    // 9. Динамический год в копирайте
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    updateMobileTabBar();
});
