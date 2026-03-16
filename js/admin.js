// Админка с авторизацией и загрузкой изображений
(function() {
    'use strict';

    // === КОНФИГУРАЦИЯ ===
    const CONFIG = {
        AUTH_KEY: 'admin_authenticated',
        CREDENTIALS: { username: 'admin', password: 'portfolio2025' },
        STORAGE_PREFIX: 'portfolio_'
    };

    // === УТИЛИТЫ ===
    function saveToStorage(key, value) {
        localStorage.setItem(CONFIG.STORAGE_PREFIX + key, JSON.stringify(value));
    }

    function loadFromStorage(key, defaultValue = null) {
        const saved = localStorage.getItem(CONFIG.STORAGE_PREFIX + key);
        return saved ? JSON.parse(saved) : defaultValue;
    }

    function removeFromStorage(key) {
        localStorage.removeItem(CONFIG.STORAGE_PREFIX + key);
    }

    function showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        if (!toast || !toastMessage) return;

        toastMessage.textContent = message;
        toast.className = 'toast ' + type + ' show';

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // === АВТОРИЗАЦИЯ ===
    function checkAuth() {
        return sessionStorage.getItem(CONFIG.AUTH_KEY) === 'true';
    }

    function login(username, password) {
        if (username === CONFIG.CREDENTIALS.username && password === CONFIG.CREDENTIALS.password) {
            sessionStorage.setItem(CONFIG.AUTH_KEY, 'true');
            return true;
        }
        return false;
    }

    function logout() {
        sessionStorage.removeItem(CONFIG.AUTH_KEY);
        location.reload();
    }

    // === ЗАГРУЗКА ИЗОБРАЖЕНИЙ ===
    function setupImageUpload(inputId, previewId) {
        const input = document.getElementById(inputId);
        const preview = document.getElementById(previewId);
        const uploadArea = input ? input.closest('.image-upload') : null;

        if (!input || !preview) return;

        // Клик по области загрузки
        if (uploadArea) {
            uploadArea.addEventListener('click', () => input.click());
        }

        // Обработка выбора файла
        input.addEventListener('change', function(e) {
            const files = e.target.files;
            if (!files.length) return;

            preview.innerHTML = '';

            Array.from(files).forEach(file => {
                if (!file.type.startsWith('image/')) return;

                const reader = new FileReader();
                reader.onload = function(e) {
                    const div = document.createElement('div');
                    div.className = 'preview-item';
                    div.innerHTML = `
                        <img src="${e.target.result}" alt="Preview">
                        <button type="button" class="remove-btn"><i class="fas fa-times"></i></button>
                    `;
                    div.querySelector('.remove-btn').addEventListener('click', function() {
                        div.remove();
                    });
                    preview.appendChild(div);
                };
                reader.readAsDataURL(file);
            });
        });
    }

    function getImageFromPreview(previewId) {
        const preview = document.getElementById(previewId);
        if (!preview) return null;
        const img = preview.querySelector('img');
        return img ? img.src : null;
    }

    // === ДАННЫЕ ПО УМОЛЧАНИЮ ===
    const DEFAULT_PROJECTS = [
        {
            id: 1,
            name: 'Жилая группа средней этажности',
            location: 'г. Владивосток, остров Русский',
            description: 'Восемь современных домов, вписанных в крутой рельеф с перепадом высот 15 м. Уникальные фасады, большие окна, террасы с видом на бухту.',
            image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80'
        },
        {
            id: 2,
            name: 'Ресторан на Волге',
            location: 'г. Ульяновск',
            description: 'Динамичная архитектура с крышей в форме складки-оболочки, окрашенной в оттенки голубого. Панорамное остекление, вид на реку.',
            image: 'https://images.unsplash.com/photo-1513584684374-8bab748fbf90?w=600&q=80'
        },
        {
            id: 3,
            name: 'Досуговый центр',
            location: 'г. Самара, р. Советский',
            description: 'Обтекаемые формы, вдохновлённые изгибами Волги. Многофункциональные залы, кафе с летней верандой, экологичные технологии.',
            image: 'https://images.unsplash.com/photo-1487956382158-bb926046304a?w=600&q=80'
        }
    ];

    // === ИНИЦИАЛИЗАЦИЯ ===
    document.addEventListener('DOMContentLoaded', function() {
        const loginPage = document.getElementById('loginPage');
        const adminWrapper = document.getElementById('adminWrapper');
        const loginForm = document.getElementById('loginForm');
        const loginError = document.getElementById('loginError');

        // Проверяем авторизацию
        if (checkAuth()) {
            loginPage.style.display = 'none';
            adminWrapper.classList.add('active');
            initAdmin();
        } else {
            loginPage.style.display = 'flex';
            adminWrapper.classList.remove('active');
        }

        // Обработка формы входа
        if (loginForm) {
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;

                if (login(username, password)) {
                    loginPage.style.display = 'none';
                    adminWrapper.classList.add('active');
                    initAdmin();
                } else {
                    loginError.style.display = 'block';
                    setTimeout(() => {
                        loginError.style.display = 'none';
                    }, 3000);
                }
            });
        }

        // Кнопка выхода
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', logout);
        }
    });

    // === ИНИЦИАЛИЗАЦИЯ АДМИНКИ ===
    function initAdmin() {
        // Навигация по секциям
        const navLinks = document.querySelectorAll('.admin-nav a');
        const sections = document.querySelectorAll('.admin-section');

        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const sectionId = this.dataset.section;

                navLinks.forEach(l => l.classList.remove('active'));
                this.classList.add('active');

                sections.forEach(s => s.classList.remove('active'));
                const targetSection = document.getElementById('section-' + sectionId);
                if (targetSection) {
                    targetSection.classList.add('active');
                }
            });
        });

        // Настройка загрузки изображений
        setupImageUpload('heroImageInput', 'heroImagePreview');
        setupImageUpload('multipleImagesInput', 'multipleImagesPreview');
        setupImageUpload('projectImageInput', 'projectImagePreview');

        // Загрузка сохранённых данных
        loadHeroData();
        loadAboutData();
        loadProjectsData();
        loadContactsData();
        loadSettingsData();

        // Обработчики сохранения
        setupSaveHandlers();
    }

    // === ЗАГРУЗКА ДАННЫХ ===
    function loadHeroData() {
        const subtitle = loadFromStorage('heroSubtitle', 'Современные, функциональные и эстетичные архитектурные решения, гармонирующие с окружающей средой и потребностями людей.');
        const image = loadFromStorage('heroImage');

        const subtitleInput = document.getElementById('heroSubtitle');
        if (subtitleInput) subtitleInput.value = subtitle;

        const preview = document.getElementById('heroImagePreview');
        if (preview && image) {
            preview.innerHTML = `
                <div class="preview-item">
                    <img src="${image}" alt="Hero image">
                    <button type="button" class="remove-btn"><i class="fas fa-times"></i></button>
                </div>
            `;
            preview.querySelector('.remove-btn').addEventListener('click', function() {
                preview.innerHTML = '';
                removeFromStorage('heroImage');
            });
        }
    }

    function loadAboutData() {
        const text = loadFromStorage('aboutText', 'Я архитектор, специализируюсь на жилых и общественных пространствах, интеграции зданий в сложный рельеф и использовании современных цифровых инструментов для визуализации и проектирования.');
        const input = document.getElementById('aboutText');
        if (input) input.value = text;
    }

    function loadProjectsData() {
        const projects = loadFromStorage('projects', DEFAULT_PROJECTS);
        renderProjectList(projects);
    }

    function renderProjectList(projects) {
        const list = document.getElementById('projectList');
        if (!list) return;

        list.innerHTML = projects.map(project => `
            <div class="project-item" data-id="${project.id}">
                <img src="${project.image || 'https://via.placeholder.com/120x80?text=No+image'}" alt="${project.name}">
                <div class="project-item-info">
                    <h4>${project.name}</h4>
                    <p>${project.location}</p>
                </div>
                <div class="project-item-actions">
                    <button class="btn-admin secondary edit-project" data-id="${project.id}"><i class="fas fa-edit"></i> Изменить</button>
                    <button class="btn-admin danger delete-project" data-id="${project.id}"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `).join('');

        // Обработчики кнопок
        list.querySelectorAll('.edit-project').forEach(btn => {
            btn.addEventListener('click', () => editProject(parseInt(btn.dataset.id)));
        });

        list.querySelectorAll('.delete-project').forEach(btn => {
            btn.addEventListener('click', () => deleteProject(parseInt(btn.dataset.id)));
        });
    }

    function loadContactsData() {
        const contacts = loadFromStorage('contacts', {
            email: 'shaden.li@yndex.ru',
            phone: '+7 (967) 716-74-21',
            location: 'Москва, Россия'
        });

        const emailInput = document.getElementById('contactEmail');
        const phoneInput = document.getElementById('contactPhone');
        const locationInput = document.getElementById('contactLocation');

        if (emailInput) emailInput.value = contacts.email;
        if (phoneInput) phoneInput.value = contacts.phone;
        if (locationInput) locationInput.value = contacts.location;
    }

    function loadSettingsData() {
        const settings = loadFromStorage('settings', {
            name: 'Арина Маслянцына',
            primaryColor: '#5B7FA3',
            bgColor: '#F7FAFC'
        });

        const nameInput = document.getElementById('adminName');
        const colorInput = document.getElementById('primaryColor');
        const bgInput = document.getElementById('bgColor');

        if (nameInput) nameInput.value = settings.name;
        if (colorInput) colorInput.value = settings.primaryColor;
        if (bgInput) bgInput.value = settings.bgColor;
    }

    // === ОБРАБОТЧИКИ СОХРАНЕНИЯ ===
    function setupSaveHandlers() {
        // Сохранение Hero
        const saveHeroBtn = document.getElementById('saveHero');
        if (saveHeroBtn) {
            saveHeroBtn.addEventListener('click', function() {
                const subtitle = document.getElementById('heroSubtitle').value;
                const image = getImageFromPreview('heroImagePreview');

                saveToStorage('heroSubtitle', subtitle);
                if (image) saveToStorage('heroImage', image);
                showToast('Главная секция сохранена!');
            });
        }

        // Сохранение About
        const saveAboutBtn = document.getElementById('saveAbout');
        if (saveAboutBtn) {
            saveAboutBtn.addEventListener('click', function() {
                const text = document.getElementById('aboutText').value;
                saveToStorage('aboutText', text);
                showToast('Раздел "Обо мне" сохранён!');
            });
        }

        // Добавление проекта
        const addProjectBtn = document.getElementById('addProjectBtn');
        if (addProjectBtn) {
            addProjectBtn.addEventListener('click', function() {
                openProjectModal(null);
            });
        }

        // Сохранение проекта в модальном окне
        const saveProjectBtn = document.getElementById('saveProjectBtn');
        if (saveProjectBtn) {
            saveProjectBtn.addEventListener('click', saveProject);
        }

        // Отмена в модальном окне
        const cancelProjectBtn = document.getElementById('cancelProjectBtn');
        if (cancelProjectBtn) {
            cancelProjectBtn.addEventListener('click', closeProjectModal);
        }

        // Сохранение контактов
        const saveContactsBtn = document.getElementById('saveContacts');
        if (saveContactsBtn) {
            saveContactsBtn.addEventListener('click', function() {
                const contacts = {
                    email: document.getElementById('contactEmail').value,
                    phone: document.getElementById('contactPhone').value,
                    location: document.getElementById('contactLocation').value
                };
                saveToStorage('contacts', contacts);
                showToast('Контакты сохранены!');
            });
        }

        // Сохранение настроек
        const saveSettingsBtn = document.getElementById('saveSettings');
        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', function() {
                const settings = {
                    name: document.getElementById('adminName').value,
                    primaryColor: document.getElementById('primaryColor').value,
                    bgColor: document.getElementById('bgColor').value
                };
                saveToStorage('settings', settings);
                showToast('Настройки сохранены!');
            });
        }

        // Сброс настроек
        const resetSettingsBtn = document.getElementById('resetSettings');
        if (resetSettingsBtn) {
            resetSettingsBtn.addEventListener('click', function() {
                removeFromStorage('settings');
                loadSettingsData();
                showToast('Настройки сброшены!');
            });
        }

        // Сохранение изображений
        const saveImagesBtn = document.getElementById('saveImages');
        if (saveImagesBtn) {
            saveImagesBtn.addEventListener('click', function() {
                const preview = document.getElementById('multipleImagesPreview');
                const images = [];
                if (preview) {
                    preview.querySelectorAll('img').forEach(img => {
                        images.push(img.src);
                    });
                }
                saveToStorage('uploadedImages', images);
                showToast(`Сохранено ${images.length} изображений!`);
            });
        }
    }

    // === РАБОТА С ПРОЕКТАМИ ===
    function openProjectModal(projectId) {
        const modal = document.getElementById('projectModal');
        const title = document.getElementById('modalTitle');
        const idInput = document.getElementById('editProjectId');
        const nameInput = document.getElementById('projectName');
        const locationInput = document.getElementById('projectLocation');
        const descInput = document.getElementById('projectDescription');
        const preview = document.getElementById('projectImagePreview');

        if (!modal) return;

        if (projectId) {
            const projects = loadFromStorage('projects', DEFAULT_PROJECTS);
            const project = projects.find(p => p.id === projectId);
            if (project) {
                title.textContent = 'Редактировать проект';
                idInput.value = projectId;
                nameInput.value = project.name;
                locationInput.value = project.location;
                descInput.value = project.description;
                if (project.image) {
                    preview.innerHTML = `
                        <div class="preview-item">
                            <img src="${project.image}" alt="Preview">
                            <button type="button" class="remove-btn"><i class="fas fa-times"></i></button>
                        </div>
                    `;
                    preview.querySelector('.remove-btn').addEventListener('click', function() {
                        preview.innerHTML = '';
                    });
                }
            }
        } else {
            title.textContent = 'Новый проект';
            idInput.value = '';
            nameInput.value = '';
            locationInput.value = '';
            descInput.value = '';
            preview.innerHTML = '';
        }

        modal.style.display = 'flex';
    }

    function closeProjectModal() {
        const modal = document.getElementById('projectModal');
        if (modal) modal.style.display = 'none';
    }

    function saveProject() {
        const idInput = document.getElementById('editProjectId');
        const nameInput = document.getElementById('projectName');
        const locationInput = document.getElementById('projectLocation');
        const descInput = document.getElementById('projectDescription');

        const name = nameInput.value.trim();
        const location = locationInput.value.trim();
        const description = descInput.value.trim();
        const image = getImageFromPreview('projectImagePreview');

        if (!name || !location || !description) {
            showToast('Заполните все поля!', 'error');
            return;
        }

        let projects = loadFromStorage('projects', DEFAULT_PROJECTS);

        if (idInput.value) {
            // Редактирование
            const index = projects.findIndex(p => p.id === parseInt(idInput.value));
            if (index !== -1) {
                projects[index] = {
                    ...projects[index],
                    name,
                    location,
                    description,
                    image: image || projects[index].image
                };
            }
        } else {
            // Новый проект
            const newId = Math.max(...projects.map(p => p.id), 0) + 1;
            projects.push({
                id: newId,
                name,
                location,
                description,
                image: image || 'https://via.placeholder.com/600x400?text=Project'
            });
        }

        saveToStorage('projects', projects);
        renderProjectList(projects);
        closeProjectModal();
        showToast('Проект сохранён!');
    }

    function editProject(id) {
        openProjectModal(id);
    }

    function deleteProject(id) {
        if (!confirm('Удалить этот проект?')) return;

        let projects = loadFromStorage('projects', DEFAULT_PROJECTS);
        projects = projects.filter(p => p.id !== id);
        saveToStorage('projects', projects);
        renderProjectList(projects);
        showToast('Проект удалён!');
    }

})();