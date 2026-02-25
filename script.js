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
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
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

            const scriptURL = 'https://script.google.com/macros/s/AKfycbwmxlKPKdaCbxgy5y-wAuz9SAjjK3RpIkg22qvpTpRXRpX1g1jHjCFY86O_pwUEb3I1Mg/exec';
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
