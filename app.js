const App = {
    avatarsList: ['😎', '🦊', '🦁', '🐼', '🐯', '🤖', '🤠', '🧙‍♂️', '🥷', '👑', '🍀', '🔥'],
    achievementsList: [
        { id: 'first_game', title: 'Первый стол', desc: 'Сесть за любой игровой стол против бота', reward: 300, check: (a) => (a.gamesPlayed || 0) >= 1 },
        { id: 'first_win', title: 'Первая победа', desc: 'Обыграть бота и забрать банк стола', reward: 500, check: (a) => (a.wins || 0) >= 1 },
        { id: 'three_types', title: 'Разносторонний игрок', desc: 'Сыграть в 3 разные игры из зала', reward: 800, check: (a) => (a.playedGameIds || []).length >= 3 },
        { id: 'all_games', title: 'Полный зал', desc: 'Попробовать все 10 игр портала NZGames', reward: 1200, check: (a) => (a.playedGameIds || []).length >= 10 },
        { id: 'five_wins', title: 'Мастер столов', desc: 'Одержать 5 побед против ботов', reward: 1500, check: (a) => (a.wins || 0) >= 5 },
        { id: 'streak_3', title: 'Хет-трик', desc: 'Выиграть 3 партии подряд без поражений', reward: 900, check: (a) => (a.winStreak || 0) >= 3 },
        { id: 'rich_10k', title: 'Крупный банк', desc: 'Накопить 10 000 🪙 на балансе', reward: 1000, check: (a) => (a.balance || 0) >= 10000 },
        { id: 'rich_25k', title: 'Магнат NZGames', desc: 'Накопить 25 000 🪙 на балансе', reward: 2000, check: (a) => (a.balance || 0) >= 25000 },
        { id: 'win_durak', title: 'Без погон', desc: 'Победить в игре «Дурак (Подкидной)»', reward: 400, check: (a) => ((a.winsByGame && a.winsByGame.durak) || 0) >= 1 },
        { id: 'win_uno', title: 'Последняя карта', desc: 'Победить в игре «UNO»', reward: 400, check: (a) => ((a.winsByGame && a.winsByGame.uno) || 0) >= 1 },
        { id: 'win_loto', title: 'Счастливый бочонок', desc: 'Победить в игре «Русское Лото»', reward: 400, check: (a) => ((a.winsByGame && a.winsByGame.loto) || 0) >= 1 },
        { id: 'win_thousand', title: 'Козырный марьяж', desc: 'Победить в игре «Тысяча (1000)»', reward: 500, check: (a) => ((a.winsByGame && a.winsByGame.thousand) || 0) >= 1 },
        { id: 'win_billiards', title: 'Точный кий', desc: 'Победить в игре «Бильярд (Пул)»', reward: 500, check: (a) => ((a.winsByGame && a.winsByGame.billiards) || 0) >= 1 },
        { id: 'win_checkers', title: 'Путь в дамки', desc: 'Победить в игре «Русские Шашки»', reward: 500, check: (a) => ((a.winsByGame && a.winsByGame.checkers) || 0) >= 1 },
        { id: 'win_erudite', title: 'Словарный запас', desc: 'Победить в игре «Эрудит»', reward: 500, check: (a) => ((a.winsByGame && a.winsByGame.erudite) || 0) >= 1 },
        { id: 'games_10', title: 'Завсегдатай', desc: 'Сесть за игровой стол 10 раз', reward: 700, check: (a) => (a.gamesPlayed || 0) >= 10 },
        { id: 'games_25', title: 'Ветеран клуба', desc: 'Сесть за игровой стол 25 раз', reward: 1600, check: (a) => (a.gamesPlayed || 0) >= 25 },
        { id: 'wins_15', title: 'Чемпион NZGames', desc: 'Одержать 15 побед против ботов', reward: 2500, check: (a) => (a.wins || 0) >= 15 },
        { id: 'streak_5', title: 'Неудержимый', desc: 'Выиграть 5 партий подряд без поражений', reward: 1800, check: (a) => (a.winStreak || 0) >= 5 },
        { id: 'login_streak_7', title: 'Неделя в игре', desc: 'Заходить на портал 7 дней подряд', reward: 1500, check: (a) => (a.loginStreak || 0) >= 7 },
        { id: 'high_roller', title: 'Высокие ставки', desc: 'Сыграть партию со ставкой от 2000 🪙', reward: 700, check: (a) => (a.maxBet || 0) >= 2000 },
        { id: 'all_in_5k', title: 'Ва-банк', desc: 'Сыграть партию со ставкой от 5000 🪙', reward: 1500, check: (a) => (a.maxBet || 0) >= 5000 },
        { id: 'beat_vasya', title: 'Экзамен сдан', desc: 'Обыграть Бот-Васю хотя бы 1 раз', reward: 350, check: (a) => ((a.winsByBot && a.winsByBot.vasya) || 0) >= 1 },
        { id: 'beat_pro', title: 'На равных с профи', desc: 'Обыграть Бот-Про хотя бы 1 раз', reward: 600, check: (a) => ((a.winsByBot && a.winsByBot.pro) || 0) >= 1 },
        { id: 'beat_vip', title: 'Гроза VIP-стола', desc: 'Обыграть Бот-Мастера 3 раза', reward: 1400, check: (a) => ((a.winsByBot && a.winsByBot.vip) || 0) >= 3 },
        { id: 'win_battleship', title: 'Адмирал флота', desc: 'Победить в игре «Морской Бой»', reward: 500, check: (a) => ((a.winsByGame && a.winsByGame.battleship) || 0) >= 1 },
        { id: 'bs_dreadnought', title: 'Гроза дредноутов', desc: 'Потопить вражеский Дредноут в «Морском Бое»', reward: 450, check: (a) => (a.bsDreadnoughts || 0) >= 1 },
        { id: 'bs_sniper', title: 'Снайпер эскадры', desc: 'Сделать 3 точных попадания подряд в «Морском Бое»', reward: 600, check: (a) => (a.bsMaxHitStreak || 0) >= 3 },
        { id: 'bs_flawless', title: 'Непотопляемый', desc: 'Победить в «Морском Бое», сохранив минимум 5 кораблей', reward: 900, check: (a) => Boolean(a.bsFlawlessWin) },
        { id: 'win_russian_billiards', title: 'Мастер пирамиды', desc: 'Победить в игре «Русский Бильярд»', reward: 550, check: (a) => ((a.winsByGame && a.winsByGame.russian_billiards) || 0) >= 1 },
        { id: 'win_domino', title: 'Мастер костяшек', desc: 'Победить в игре «Домино»', reward: 500, check: (a) => ((a.winsByGame && a.winsByGame.domino) || 0) >= 1 },
        { id: 'bs_wins_3', title: 'Владыка морей', desc: 'Одержать 3 победы в игре «Морской Бой»', reward: 1200, check: (a) => ((a.winsByGame && a.winsByGame.battleship) || 0) >= 3 }

    ],

    authMode: 'login',
    currentUser: null,
    accountData: null,
    currentGameId: '',
    currentGameTitle: '',
    currentBet: 0,
    activeBotId: null,
    selectedModalBotId: 'vip',
    selectedSettingsAvatar: '😎',

    getDefaultBots() {
        return [
            { id: 'vasya', name: 'Бот-Вася', rank: 'Новичок', avatar: '🧑‍🎓', balance: 1500, defaultBet: 250 },
            { id: 'pro', name: 'Бот-Про', rank: 'Опытный', avatar: '🕶️', balance: 5000, defaultBet: 1000 },
            { id: 'vip', name: 'Бот-Мастер', rank: 'VIP Игрок', avatar: '👑', balance: 15000, defaultBet: 2000 }
        ];
    },

    ensureFields(acc) {
        if (!acc.bots) acc.bots = this.getDefaultBots();
        if (typeof acc.wins !== 'number') acc.wins = 0;
        if (typeof acc.gamesPlayed !== 'number') acc.gamesPlayed = 0;
        if (!Array.isArray(acc.playedGameIds)) acc.playedGameIds = [];
        if (!Array.isArray(acc.unlockedAchievements)) acc.unlockedAchievements = [];
        if (!Array.isArray(acc.claimedAchievements)) acc.claimedAchievements = [];
        if (!acc.winsByGame || typeof acc.winsByGame !== 'object') acc.winsByGame = {};
        if (typeof acc.winStreak !== 'number') acc.winStreak = 0;
        if (!acc.winsByBot || typeof acc.winsByBot !== 'object') acc.winsByBot = {};
        if (typeof acc.maxBet !== 'number') acc.maxBet = 0;
        if (typeof acc.loginStreak !== 'number') acc.loginStreak = 0;
        if (typeof acc.lastVisitDate !== 'string') acc.lastVisitDate = '';
    },


    getAllAccounts() {
        try {
            return JSON.parse(localStorage.getItem('nzgames_accounts') || '{}');
        } catch {
            return {};
        }
    },

    saveAllAccounts(accounts) {
        localStorage.setItem('nzgames_accounts', JSON.stringify(accounts));
    },

    init() {
        const activeLogin = localStorage.getItem('nzgames_active_user');
        const accounts = this.getAllAccounts();
        if (activeLogin && accounts[activeLogin]) {
            this.loginSuccess(activeLogin);
        } else {
            this.showAuthScreen();
        }
    },

    switchAuthMode(mode) {
        this.authMode = mode;
        document.getElementById('tab-login').classList.toggle('active', mode === 'login');
        document.getElementById('tab-register').classList.toggle('active', mode === 'register');
        document.getElementById('auth-submit-btn').innerText = mode === 'login' ? 'Войти в аккаунт' : 'Создать аккаунт';
    },

    handleAuthSubmit(e) {
        e.preventDefault();
        const login = document.getElementById('auth-login').value.trim();
        const password = document.getElementById('auth-password').value.trim();
        if (!login || !password) return;

        const accounts = this.getAllAccounts();
        if (this.authMode === 'register') {
            if (accounts[login]) return alert('Этот логин уже занят! Выберите другой или войдите.');
            accounts[login] = {
                password,
                displayName: login,
                avatar: '😎',
                balance: 5000,
                wins: 0,
                gamesPlayed: 0,
                playedGameIds: [],
                unlockedAchievements: [],
                claimedAchievements: [],
                bots: this.getDefaultBots()
            };
            this.saveAllAccounts(accounts);
            this.loginSuccess(login);
        } else {
            if (!accounts[login]) return alert('Аккаунт не найден! Переключитесь на вкладку «Регистрация».');
            if (accounts[login].password !== password) return alert('Неверный пароль!');
            this.loginSuccess(login);
        }
    },

    loginSuccess(login) {
        this.currentUser = login;
        localStorage.setItem('nzgames_active_user', login);
        const accounts = this.getAllAccounts();
        this.accountData = accounts[login];
        this.ensureFields(this.accountData);
        this.updateLoginStreak();
        this.checkAchievements();

        document.getElementById('screen-auth').classList.remove('active');
        document.getElementById('portal-shell').style.display = 'flex';
        this.updateUI();
        if (typeof DailyBonus !== 'undefined') DailyBonus.updateButtonState();
        this.showScreen('screen-games');
    },

    logout() {
        this.closeSettingsModal();
        this.closeProfile();
        localStorage.removeItem('nzgames_active_user');
        this.currentUser = null;
        this.accountData = null;
        this.showAuthScreen();
    },

    showAuthScreen() {
        document.getElementById('portal-shell').style.display = 'none';
        document.getElementById('screen-auth').classList.add('active');
        document.getElementById('auth-password').value = '';
    },

    getLocalDateKey(date = new Date()) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return y + '-' + m + '-' + d;
    },

    updateLoginStreak() {
        if (!this.accountData) return;
        this.ensureFields(this.accountData);

        const now = new Date();
        const today = this.getLocalDateKey(now);
        if (this.accountData.lastVisitDate === today) return;

        const yesterdayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const yesterday = this.getLocalDateKey(yesterdayDate);

        if (this.accountData.lastVisitDate === yesterday) {
            this.accountData.loginStreak = (this.accountData.loginStreak || 0) + 1;
        } else {
            this.accountData.loginStreak = 1;
        }

        this.accountData.lastVisitDate = today;
        this.saveCurrentAccount();
    },


    checkAchievements() {
        if (!this.accountData) return;
        this.ensureFields(this.accountData);
        this.achievementsList.forEach(a => {
            if (!this.accountData.unlockedAchievements.includes(a.id) && a.check(this.accountData)) {
                this.accountData.unlockedAchievements.push(a.id);
            }
        });
    },

    saveCurrentAccount() {
        if (!this.currentUser || !this.accountData) return;
        this.checkAchievements();
        const accounts = this.getAllAccounts();
        accounts[this.currentUser] = this.accountData;
        this.saveAllAccounts(accounts);
        this.updateUI();
    },

    updateUI() {
        if (!this.accountData) return;
        document.getElementById('balance').innerText = this.accountData.balance;
        document.getElementById('header-avatar').innerText = this.accountData.avatar;
        document.getElementById('header-username').innerText = this.accountData.displayName;
        document.getElementById('hero-username').innerText = this.accountData.displayName;
        document.getElementById('stat-wins').innerText = this.accountData.wins || 0;
    },

    openProfile() {
        if (!this.accountData) return;
        const modal = document.getElementById('profile-modal');
        if (!modal) return;
        this.checkAchievements();
        this.renderProfile();
        modal.classList.add('active');
    },

    closeProfile() {
        const modal = document.getElementById('profile-modal');
        if (modal) modal.classList.remove('active');
    },


    claimAchievementReward(achId) {
        if (!this.accountData) return;
        const ach = this.achievementsList.find(item => item.id === achId);
        if (!ach) return;
        if (!this.accountData.unlockedAchievements.includes(achId)) return;
        if (this.accountData.claimedAchievements.includes(achId)) return;

        this.accountData.claimedAchievements.push(achId);
        this.accountData.balance += ach.reward;
        this.saveCurrentAccount();
        this.renderProfile();
    },

    renderProfile() {
        if (!this.accountData) return;
        this.ensureFields(this.accountData);
        document.getElementById('profile-avatar').innerText = this.accountData.avatar;
        document.getElementById('profile-username').innerText = this.accountData.displayName;

        const done = this.achievementsList.filter(a => this.accountData.unlockedAchievements.includes(a.id));
        const todo = this.achievementsList.filter(a => !this.accountData.unlockedAchievements.includes(a.id));

        document.getElementById('profile-stats').innerText =
            'Выполнено достижений: ' + done.length + ' из ' + this.achievementsList.length + ' • Побед: ' + (this.accountData.wins || 0);

        const doneBox = document.getElementById('profile-ach-done');
        const todoBox = document.getElementById('profile-ach-todo');
        doneBox.innerHTML = '';
        todoBox.innerHTML = '';

        if (done.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'ach-empty';
            empty.innerText = 'Пока нет выполненных достижений.';
            doneBox.appendChild(empty);
        } else {
            done.forEach(a => {
                const claimed = this.accountData.claimedAchievements.includes(a.id);
                const card = document.createElement('div');
                card.className = 'ach-card';

                const info = document.createElement('div');
                const title = document.createElement('div');
                title.className = 'ach-title';
                title.innerText = '✅ ' + a.title;
                const desc = document.createElement('div');
                desc.className = 'ach-desc';
                desc.innerText = a.desc;
                info.appendChild(title);
                info.appendChild(desc);

                card.appendChild(info);

                if (claimed) {
                    const badge = document.createElement('span');
                    badge.className = 'ach-claimed';
                    badge.innerText = 'Награда получена (+' + a.reward + ' 🪙)';
                    card.appendChild(badge);
                } else {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.innerText = 'Забрать +' + a.reward + ' 🪙';
                    btn.onclick = () => this.claimAchievementReward(a.id);
                    card.appendChild(btn);
                }

                doneBox.appendChild(card);
            });
        }

        if (todo.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'ach-empty';
            empty.innerText = 'Все достижения выполнены!';
            todoBox.appendChild(empty);
        } else {
            todo.forEach(a => {
                const card = document.createElement('div');
                card.className = 'ach-card todo';
                card.className = 'ach-card todo';
                const info = document.createElement('div');
                const title = document.createElement('div');
                title.className = 'ach-title';
                title.innerText = '🔒 ' + a.title;
                const desc = document.createElement('div');
                desc.className = 'ach-desc';
                desc.innerText = a.desc;
                info.appendChild(title);
                info.appendChild(desc);

                const reward = document.createElement('span');
                reward.className = 'ach-reward';
                reward.innerText = '+' + a.reward + ' 🪙';

                card.appendChild(info);
                card.appendChild(reward);
                todoBox.appendChild(card);
            });
        }
    },

    openSettingsModal() {
        const modal = document.getElementById('settings-modal');
        if (!modal) return alert('В index.html отсутствует окно #settings-modal!');

        this.selectedSettingsAvatar = (this.accountData && this.accountData.avatar) || '😎';
        const nameInput = document.getElementById('settings-name-input') || document.getElementById('sm-name-input');
        if (nameInput) {
            nameInput.value = (this.accountData && this.accountData.displayName) || this.currentUser || '';
        }
        this.renderSettingsAvatars();
        modal.classList.add('active');
    },

    closeSettingsModal() {
        const modal = document.getElementById('settings-modal');
        if (modal) modal.classList.remove('active');
    },

    renderSettingsAvatars() {
        const grid = document.getElementById('settings-avatar-grid') || document.getElementById('sm-avatar-grid');
        if (!grid) return;
        grid.innerHTML = '';
        this.avatarsList.forEach(av => {
            const btn = document.createElement('div');
            btn.className = av === this.selectedSettingsAvatar ? 'avatar-item selected' : 'avatar-item';
            btn.innerText = av;
            btn.onclick = () => {
                this.selectedSettingsAvatar = av;
                this.renderSettingsAvatars();
            };
            grid.appendChild(btn);
        });
    },

    saveProfileSettings() {
        const nameInput = document.getElementById('settings-name-input') || document.getElementById('sm-name-input');
        const newName = nameInput ? nameInput.value.trim() : '';
        if (!newName) return alert('Имя не может быть пустым!');
        this.accountData.displayName = newName;
        this.accountData.avatar = this.selectedSettingsAvatar;
        this.saveCurrentAccount();
        const profileScreen = document.getElementById('screen-profile');
        if (profileScreen && profileScreen.classList.contains('active')) {
            this.renderProfile();
        }
        this.closeSettingsModal();
    },

    resetAccountProgress() {
        if (!confirm('Сбросить весь прогресс? Баланс снова станет 5000 🪙, победы и достижения обнулятся, а банки ботов вернутся к начальным.')) return;
        this.accountData.balance = 5000;
        this.accountData.wins = 0;
        this.accountData.winsByGame = {};
        this.accountData.winsByBot = {};
        this.accountData.maxBet = 0;
        this.accountData.loginStreak = 1;
        this.accountData.lastVisitDate = this.getLocalDateKey();
        this.accountData.winStreak = 0;
        this.accountData.gamesPlayed = 0;
        this.accountData.playedGameIds = [];
        this.accountData.unlockedAchievements = [];
        this.accountData.claimedAchievements = [];
        this.accountData.bots = this.getDefaultBots();
        this.saveCurrentAccount();
        this.closeSettingsModal();
        const lobbyScreen = document.getElementById('screen-lobby');
        if (lobbyScreen && lobbyScreen.classList.contains('active')) {
            this.renderTables();
        }
        const profileScreen = document.getElementById('screen-profile');
        if (profileScreen && profileScreen.classList.contains('active')) {
            this.renderProfile();
        }
        alert('Прогресс аккаунта успешно сброшен!');
    },

    deleteAccount() {
        if (!confirm('Вы уверены, что хотите навсегда удалить аккаунт «' + this.currentUser + '»?')) return;
        const accounts = this.getAllAccounts();
        delete accounts[this.currentUser];
        this.saveAllAccounts(accounts);
        this.closeSettingsModal();
        this.logout();
        alert('Аккаунт удалён.');
    },

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    },

    openLobby(gameId, gameTitle) {
        this.currentGameId = gameId;
        this.currentGameTitle = gameTitle;
        document.getElementById('lobby-title').innerText = 'Столы: ' + gameTitle;
        this.renderTables();
        this.showScreen('screen-lobby');
    },

    renderTables() {
        const list = document.getElementById('tables-list');
        list.innerHTML = '';

        this.accountData.bots.forEach((bot, index) => {
            const canPlay = bot.balance >= bot.defaultBet;
            const card = document.createElement('div');
            card.className = 'table-card';

            const btnHtml = canPlay
                ? '<button style="width: 100%;" onclick="App.joinTable(\'' + bot.id + '\', ' + bot.defaultBet + ')">Сесть за стол (' + bot.defaultBet + ' 🪙)</button>'
                : '<button class="secondary" style="width: 100%;" onclick="App.refillBot(\'' + bot.id + '\')">Пополнить банк бота (+5000 🪙)</button>';

            card.innerHTML =
                '<div class="table-card-top">' +
                    '<div class="bot-profile">' +
                        '<div class="bot-avatar">' + bot.avatar + '</div>' +
                        '<div>' +
                            '<div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted);">СТОЛ #' + (index + 1) + ' • ' + bot.rank + '</div>' +
                            '<strong style="font-size: 1.15rem; color: #0f172a;">' + bot.name + '</strong>' +
                            '<div style="font-size: 0.85rem; color: #475569; margin-top: 2px;">В кошельке: <strong style="color: #0284c7;">' + bot.balance + ' 🪙</strong></div>' +
                        '</div>' +
                    '</div>' +
                    '<span class="status-pill"><span class="status-dot"></span> Свободен</span>' +
                '</div>' +
                '<div class="table-finance-box">' +
                    '<div>' +
                        '<div style="font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">Ставка входа</div>' +
                        '<div style="font-weight: 800; color: #0f172a;">' + bot.defaultBet + ' 🪙 + ' + bot.defaultBet + ' 🪙</div>' +
                    '</div>' +
                    '<div style="text-align: right;">' +
                        '<div style="font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">Банк стола</div>' +
                        '<div style="font-weight: 800; font-size: 1.15rem; color: #d97706;">' + (bot.defaultBet * 2) + ' 🪙</div>' +
                    '</div>' +
                '</div>' +
                btnHtml;

            list.appendChild(card);
        });
    },

    openCreateModal() {
        this.renderModalBots();
        this.updateModalPot();
        document.getElementById('create-table-modal').classList.add('active');
    },

    closeCreateModal() {
        document.getElementById('create-table-modal').classList.remove('active');
    },

    renderModalBots() {
        const container = document.getElementById('modal-bot-list');
        container.innerHTML = '';
        this.accountData.bots.forEach(bot => {
            const el = document.createElement('div');
            el.className = bot.id === this.selectedModalBotId ? 'bot-option selected' : 'bot-option';
            el.onclick = () => {
                this.selectedModalBotId = bot.id;
                this.renderModalBots();
                this.updateModalPot();
            };
            el.innerHTML =
                '<div style="font-size: 1.6rem; margin-bottom: 4px;">' + bot.avatar + '</div>' +
                '<div style="font-weight: 800; font-size: 0.85rem; color: #0f172a;">' + bot.name + '</div>' +
                '<div style="font-size: 0.75rem; color: #0284c7; font-weight: 700;">' + bot.balance + ' 🪙</div>';
            container.appendChild(el);
        });
    },

    setQuickBet(amount) {
        document.getElementById('custom-bet').value = amount;
        this.updateModalPot();
    },

    setMaxBet() {
        const bot = this.accountData.bots.find(b => b.id === this.selectedModalBotId);
        const maxAllowed = Math.min(this.accountData.balance, bot ? bot.balance : this.accountData.balance);
        document.getElementById('custom-bet').value = Math.max(50, maxAllowed);
        this.updateModalPot();
    },

    updateModalPot() {
        const bet = parseInt(document.getElementById('custom-bet').value, 10) || 0;
        document.getElementById('modal-formula').innerText = bet + ' 🪙 + ' + bet + ' 🪙';
        document.getElementById('modal-total-pot').innerText = (bet * 2) + ' 🪙';
    },

    createCustomTable() {
        const bet = parseInt(document.getElementById('custom-bet').value, 10);
        if (isNaN(bet) || bet <= 0) return alert('Введите корректную сумму ставки!');
        this.closeCreateModal();
        this.joinTable(this.selectedModalBotId, bet);
    },

    refillBot(botId) {
        const bot = this.accountData.bots.find(b => b.id === botId);
        if (bot) {
            bot.balance += 5000;
            this.saveCurrentAccount();
            this.renderTables();
        }
    },

    joinTable(botId, bet) {
        const bot = this.accountData.bots.find(b => b.id === botId);
        if (!bot) return;
        if (this.accountData.balance < bet) return alert('У вас недостаточно фишек! Нужно ' + bet + ' 🪙, а у вас ' + this.accountData.balance + ' 🪙.');
        if (bot.balance < bet) return alert('У ' + bot.name + ' недостаточно фишек для такой ставки! Его баланс: ' + bot.balance + ' 🪙.');

        this.accountData.balance -= bet;
        bot.balance -= bet;
        this.accountData.gamesPlayed = (this.accountData.gamesPlayed || 0) + 1;
        this.accountData.maxBet = Math.max(this.accountData.maxBet || 0, bet);
        if (!this.accountData.playedGameIds.includes(this.currentGameId)) {
            this.accountData.playedGameIds.push(this.currentGameId);
        }
        this.currentBet = bet;
        this.activeBotId = bot.id;
        this.saveCurrentAccount();

        document.getElementById('table-game-name').innerText = this.currentGameTitle;
        document.getElementById('table-bet-each').innerText = bet + ' 🪙';
        document.getElementById('table-bet-bot').innerText = bet + ' 🪙';
        document.getElementById('table-pot').innerText = bet * 2;
        document.getElementById('table-bot-name').innerText = bot.avatar + ' ' + bot.name;
        document.getElementById('table-bot-balance').innerText = bot.balance;

        this.showScreen('screen-table');
        const container = document.getElementById('game-container');
        container.innerHTML = '';

        if (this.currentGameId === 'durak') DurakGame.start(container, bet);
        if (this.currentGameId === 'uno') UnoGame.start(container, bet);
        if (this.currentGameId === 'loto') LotoGame.start(container, bet);
        if (this.currentGameId === 'thousand') ThousandGame.start(container, bet);
        if (this.currentGameId === 'billiards') {
            if (typeof BilliardsGame !== 'undefined') {
                BilliardsGame.start(container, bet);
            } else {
                alert('Ошибка: файл billiards.js не загрузился или содержит ошибку.');
            }
        }
        if (this.currentGameId === 'checkers') {
            if (typeof CheckersGame !== 'undefined') {
                CheckersGame.start(container, bet);
            } else {
                alert('Ошибка: файл checkers.js не подключён или содержит ошибку!');
            }
        }
        if (this.currentGameId === 'erudite') EruditeGame.start(container, bet);

        if (this.currentGameId === 'battleship') {
            if (typeof BattleshipGame !== 'undefined') {
                BattleshipGame.start(container, bet);
            } else {
                alert('Файл battleship.js не загрузился или содержит ошибку.');
            }
        }
                if (this.currentGameId === 'russian_billiards') {
            RussianBilliardsGame.start(container, bet);
        }
                if (this.currentGameId === 'domino') DominoGame.start(container, bet);

    },

    
    finishGame(result) {
        const bot = this.accountData.bots.find(b => b.id === this.activeBotId);
        const totalPot = this.currentBet * 2;
        const prevUnlocked = (this.accountData.unlockedAchievements || []).length;

        let msg = '';
        if (result === 'win') {
            this.accountData.balance += totalPot;
            this.accountData.wins = (this.accountData.wins || 0) + 1;
            this.accountData.winStreak = (this.accountData.winStreak || 0) + 1;

            if (!this.accountData.winsByGame || typeof this.accountData.winsByGame !== 'object') {
                this.accountData.winsByGame = {};
            }
            this.accountData.winsByGame[this.currentGameId] = (this.accountData.winsByGame[this.currentGameId] || 0) + 1;

            if (!this.accountData.winsByBot || typeof this.accountData.winsByBot !== 'object') {
                this.accountData.winsByBot = {};
            }
            if (this.activeBotId) {
                this.accountData.winsByBot[this.activeBotId] = (this.accountData.winsByBot[this.activeBotId] || 0) + 1;
            }

            msg = '🎉 Победа, ' + this.accountData.displayName + '!\nВесь банк ' + totalPot + ' 🪙 зачислен вам!';
        } else if (result === 'lose') {
            this.accountData.winStreak = 0;
            if (bot) bot.balance += totalPot;
            msg = '🤖 Победил ' + (bot ? bot.name : 'Компьютер') + '!\nВесь банк стола (' + totalPot + ' 🪙) достаётся ему.';
        } else {
            this.accountData.winStreak = 0;
            this.accountData.balance += this.currentBet;
            if (bot) bot.balance += this.currentBet;
            msg = '🤝 Ничья! Ставки по ' + this.currentBet + ' 🪙 возвращены вам и боту.';
        }

        this.saveCurrentAccount();

        const newUnlocked = (this.accountData.unlockedAchievements || []).length - prevUnlocked;
        if (newUnlocked > 0) {
            msg += '\n\n🏆 Новых достижений: ' + newUnlocked + ' (заберите награду в «Профиле»)';
        }

        this.activeBotId = null;
        this.renderTables();
        this.exitTableFullscreen();
        this.showScreen('screen-lobby');
        alert(msg);
    },


    isTableFullscreen() {
        const table = document.getElementById('screen-table');
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        return Boolean(fsEl || (table && table.classList.contains('table-expanded')));
    },

        updateFullscreenBtn() {
        const btn = document.getElementById('fullscreen-btn');
        if (!btn) return;
        btn.innerText = this.isTableFullscreen() ? '✕ Выйти' : '⛶ На весь экран';
    },

    async lockLandscape() {
        const isTouchOrNarrow = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 900;
        if (!isTouchOrNarrow) return;
        if (screen.orientation && typeof screen.orientation.lock === 'function') {
            try {
                await screen.orientation.lock('landscape');
            } catch {
                // Браузер (например, Safari на iOS) не разрешает программный поворот
            }
        }
    },

    unlockOrientation() {
        if (screen.orientation && typeof screen.orientation.unlock === 'function') {
            try {
                screen.orientation.unlock();
            } catch {}
        }
    },

    async toggleFullscreen() {
        const table = document.getElementById('screen-table');
        if (!table) return;

        if (this.isTableFullscreen()) {
            await this.exitTableFullscreen();
            return;
        }

        const req = table.requestFullscreen || table.webkitRequestFullscreen;
        if (req) {
            try {
                await req.call(table);
            } catch {
                table.classList.add('table-expanded');
            }
        } else {
            table.classList.add('table-expanded');
        }

        table.classList.add('table-expanded');
        await this.lockLandscape();
        this.updateFullscreenBtn();
    },

    async exitTableFullscreen() {
        const table = document.getElementById('screen-table');
        if (table) table.classList.remove('table-expanded');
        this.unlockOrientation();

        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl) {
            if (document.exitFullscreen) await document.exitFullscreen().catch(() => {});
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
        this.updateFullscreenBtn();
    },



    leaveTable() {
        const bot = this.accountData.bots.find(b => b.id === this.activeBotId);
        const totalPot = this.currentBet * 2;
        if (confirm('Если сдаться и покинуть стол, банк ' + totalPot + ' 🪙 заберёт бот. Выйти?')) {
            if (bot) bot.balance += totalPot;
            this.accountData.winStreak = 0;
            this.activeBotId = null;
            this.saveCurrentAccount();
            this.renderTables();
            this.exitTableFullscreen();
            this.showScreen('screen-lobby');
        }
    }
};

App.init();

document.addEventListener('fullscreenchange', () => App.updateFullscreenBtn());
document.addEventListener('webkitfullscreenchange', () => App.updateFullscreenBtn());

