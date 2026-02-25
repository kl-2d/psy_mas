document.addEventListener('DOMContentLoaded', () => {
    // 1. Плавная прокрутка для якорных ссылок
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 70; // Высота фиксированного меню
                const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerOffset;
                const startPosition = window.scrollY;
                const distance = targetPosition - startPosition;
                const duration = 1000; // Длительность анимации прокрутки (1 секунда, для максимальной плавности)
                let start = null;

                // Эффект плавности "Ease-in-out cubic" (мягкий старт и мягкая остановка)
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
                        // Гарантируем точную позицию в конце анимации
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

    const sectionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Можно отключить наблюдение, если анимация нужна только один раз:
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    fadeSections.forEach(section => {
        sectionObserver.observe(section);
    });

    // 3. Логика модального окна
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const ctaTriggers = document.querySelectorAll('.cta-trigger');

    const openModal = () => {
        modalOverlay.classList.add('is-open');
        document.body.style.overflow = 'hidden'; // Блокировка прокрутки body
    };

    const closeModal = () => {
        modalOverlay.classList.remove('is-open');
        document.body.style.overflow = ''; // Разблокировка прокрутки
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

    // Обработка отправки формы
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalBtnText = btn.textContent;
            btn.textContent = 'Отправка...';
            btn.disabled = true;

            const scriptURL = 'https://script.google.com/macros/s/AKfycbzrwKNdED440KFHB7IeNH_Dni91RAwKpL5fKfdiMRYqXY90ngyxVY4n7v8YkitH2cEoJw/exec';
            const formData = new FormData(contactForm);

            fetch(scriptURL, { method: 'POST', body: formData })
                .then(response => {
                    alert('Спасибо за заявку! Мы свяжемся с вами в ближайшее время.');
                    contactForm.reset();
                    if (typeof closeModal === 'function') {
                        closeModal();
                    }
                })
                .catch(error => {
                    console.error('Ошибка!', error.message);
                    alert('Произошла ошибка при отправке. Пожалуйста, попробуйте позже.');
                })
                .finally(() => {
                    btn.textContent = originalBtnText;
                    btn.disabled = false;
                });
        });
    }
});
