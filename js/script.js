// Главный скрипт сайта
(function() {
    'use strict';

    const STORAGE_PREFIX = 'portfolio_';

    function loadFromStorage(key, defaultValue = null) {
        const saved = localStorage.getItem(STORAGE_PREFIX + key);
        return saved ? JSON.parse(saved) : defaultValue;
    }

    // Применяем сохранённые данные
    function applySavedData() {
        // Hero секция
        const heroSubtitle = loadFromStorage('heroSubtitle');
        if (heroSubtitle) {
            const el = document.getElementById('heroSubtitle');
            if (el) el.textContent = heroSubtitle;
        }

        const heroImage = loadFromStorage('heroImage');
        if (heroImage) {
            const el = document.getElementById('heroImage');
            if (el) el.src = heroImage;
        }

        // About секция
        const aboutText = loadFromStorage('aboutText');
        if (aboutText) {
            const el = document.getElementById('aboutText');
            if (el) el.textContent = aboutText;
        }

        // Проекты
        const projects = loadFromStorage('projects');
        if (projects && projects.length) {
            const grid = document.getElementById('projectsGrid');
            if (grid) {
                grid.innerHTML = projects.map(project => `
                    <div class="project-card">
                        <div class="project-image">
                            <img src="${project.image || 'https://via.placeholder.com/600x400?text=Project'}" alt="${project.name}" data-project="${project.id}">
                        </div>
                        <div class="project-content">
                            <h3>${project.name}</h3>
                            <p class="project-location">${project.location}</p>
                            <p class="project-description">${project.description}</p>
                            <a href="#" class="btn btn-outline">Подробнее</a>
                        </div>
                    </div>
                `).join('');
            }
        }

        // Контакты
        const contacts = loadFromStorage('contacts');
        if (contacts) {
            if (contacts.email) {
                const el = document.getElementById('contactEmail');
                if (el) el.textContent = contacts.email;
            }
            if (contacts.phone) {
                const el = document.getElementById('contactPhone');
                if (el) el.textContent = contacts.phone;
            }
            if (contacts.location) {
                const el = document.getElementById('contactLocation');
                if (el) el.textContent = contacts.location;
            }
        }

        // Настройки
        const settings = loadFromStorage('settings');
        if (settings) {
            if (settings.name) {
                const el = document.querySelector('.logo');
                if (el) el.textContent = settings.name;
            }
            if (settings.primaryColor) {
                document.documentElement.style.setProperty('--primary', settings.primaryColor);
            }
            if (settings.bgColor) {
                document.documentElement.style.setProperty('--bg-light', settings.bgColor);
            }
        }
    }

    // DOM готов
    document.addEventListener('DOMContentLoaded', function() {
        // Применяем сохранённые данные
        applySavedData();

        // Текущий год
        const yearEl = document.getElementById('currentYear');
        if (yearEl) yearEl.textContent = new Date().getFullYear();

        // Мобильное меню
        const menuToggle = document.querySelector('.menu-toggle');
        const navLinks = document.querySelector('.nav-links');

        if (menuToggle && navLinks) {
            menuToggle.addEventListener('click', function() {
                navLinks.classList.toggle('active');
                const isOpen = navLinks.classList.contains('active');
                this.setAttribute('aria-expanded', isOpen);
                this.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
            });

            // Закрытие меню при клике на ссылку
            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    navLinks.classList.remove('active');
                    menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
                });
            });
        }

        // Плавная прокрутка
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href === '#') return;

                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    window.scrollTo({
                        top: target.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            });
        });

        // Форма контактов
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = this.querySelector('input[name="name"]').value;
                alert('Спасибо, ' + name + '! Ваше сообщение отправлено. Я свяжусь с вами в ближайшее время.');
                this.reset();
            });
        }

        // Анимация при скролле
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                }
            });
        }, observerOptions);

        document.querySelectorAll('.project-card, .about-card, .skill-item').forEach(el => {
            observer.observe(el);
        });

        // Стили для анимации
        const style = document.createElement('style');
        style.textContent = `
            .project-card, .about-card, .skill-item {
                opacity: 0;
                transform: translateY(20px);
                transition: opacity 0.6s ease, transform 0.6s ease;
            }
            .project-card.animated, .about-card.animated, .skill-item.animated {
                opacity: 1;
                transform: translateY(0);
            }
        `;
        document.head.appendChild(style);
    });

})();