// Yandex.Metrika counter id; null = analytics fully disabled (no requests made).
// Counter "matsulskaya.ru — сайт психолога", created 2026-12-20 with 5 JS goals.
const METRIKA_ID = 115222005;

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
    document.querySelectorAll('.platform-card').forEach(el =>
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

                // Закрыть мобильное меню при клике на ссылку
                closeMobileMenu();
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

    // 3. Бургер-меню
    const burgerBtn = document.getElementById('burgerBtn');
    const mainNav = document.getElementById('mainNav');

    // Создаём оверлей для мобильного меню
    const mobileOverlay = document.createElement('div');
    mobileOverlay.classList.add('mobile-overlay');
    document.body.appendChild(mobileOverlay);

    const openMobileMenu = () => {
        burgerBtn.classList.add('is-active');
        mainNav.classList.add('is-open');
        mobileOverlay.classList.add('is-visible');
        document.body.style.overflow = 'hidden';
        updateMobileCtaBar();
    };

    const closeMobileMenu = () => {
        burgerBtn.classList.remove('is-active');
        mainNav.classList.remove('is-open');
        mobileOverlay.classList.remove('is-visible');
        document.body.style.overflow = '';
        updateMobileCtaBar();
    };

    burgerBtn.addEventListener('click', () => {
        if (mainNav.classList.contains('is-open')) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    });

    mobileOverlay.addEventListener('click', closeMobileMenu);

    // 4. Логика модального окна
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const ctaTriggers = document.querySelectorAll('.cta-trigger');

    const openModal = () => {
        closeMobileMenu();
        if (!modalOverlay) return;
        modalOverlay.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        updateMobileCtaBar();
    };

    const closeModal = () => {
        if (!modalOverlay) return;
        modalOverlay.classList.remove('is-open');
        document.body.style.overflow = '';
        updateMobileCtaBar();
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
            closeMobileMenu();
        }
    });

    // 5. Toast-уведомление (вместо alert)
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

    // 6. Обработка отправки формы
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

    // 7. FAQ аккордеон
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

    // 8. Кнопка «Наверх»
    const scrollTopBtn = document.getElementById('scrollTopBtn');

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

    // 9. Лайтбокс для документов об образовании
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
                updateMobileCtaBar();
            });
        });

        const closeLightbox = () => {
            lightbox.classList.remove('is-open');
            document.body.style.overflow = '';
            updateMobileCtaBar();
        };
        lightbox.addEventListener('click', closeLightbox);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeLightbox();
        });
    }

    // 10. Динамический год в копирайте
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // 11. Sticky mobile CTA bar visibility (hidden on hero, footer, modal, lightbox, menu)
    const mobileCtaBar = document.getElementById('mobileCtaBar');
    const heroEl = document.getElementById('hero');
    const heroTarget = (heroEl && heroEl.querySelector('.cta-trigger')) || heroEl;
    // Subpages without a hero show the bar immediately until footer/overlay hides it
    let heroCtaPassed = !heroTarget;
    let footerVisible = false;

    function updateMobileCtaBar() {
        if (!mobileCtaBar) return;
        const modalOpen = modalOverlay ? modalOverlay.classList.contains('is-open') : false;
        const lightboxOpen = Boolean(document.querySelector('.lightbox.is-open'));
        const menuOpen = mainNav ? mainNav.classList.contains('is-open') : false;
        const shouldShow = heroCtaPassed && !footerVisible && !modalOpen && !lightboxOpen && !menuOpen;
        mobileCtaBar.classList.toggle('is-visible', shouldShow);
        mobileCtaBar.setAttribute('aria-hidden', String(!shouldShow));
    }

    if (mobileCtaBar) {
        if (heroTarget) {
            // Offset by the 68px sticky header so the bar appears once the hero CTA slides behind it
            const heroObserver = new IntersectionObserver((entries) => {
                const entry = entries[0];
                heroCtaPassed = !entry.isIntersecting && entry.boundingClientRect.top < 68;
                updateMobileCtaBar();
            }, { rootMargin: '-68px 0px 0px 0px', threshold: 0 });
            heroObserver.observe(heroTarget);
        }

        const footerEl = document.querySelector('footer');
        if (footerEl) {
            const footerObserver = new IntersectionObserver((entries) => {
                footerVisible = entries[0].isIntersecting;
                updateMobileCtaBar();
            }, { threshold: 0 });
            footerObserver.observe(footerEl);
        }

        updateMobileCtaBar();
    }
});
