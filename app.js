const App = {
    avatarsList: ['😎', '🦊', '🦁', '🐼', '🐯', '🤖', '🤠', '🧙‍♂️', '🥷', '👑', '🍀', '🔥'],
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

    getAllAccounts() {
        return JSON.parse(localStorage.getItem('nzgames_accounts') || '{}');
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
            if (accounts[login]) {
                return alert('Этот логин уже занят! Выберите другой или войдите.');
            }
            accounts[login] = {
                password,
                displayName: login,
                avatar: '😎',
                balance: 5000,
                wins: 0,
                bots: this.getDefaultBots()
            };
            this.saveAllAccounts(accounts);
            this.loginSuccess(login);
        } else {
            if (!accounts[login]) {
                return alert('Аккаунт не найден! Переключитесь на вкладку «Регистрация».');
            }
            if (accounts[login].password !== password) {
                return alert('Неверный пароль!');
            }
            this.loginSuccess(login);
        }
    },

    loginSuccess(login) {
        this.currentUser = login;
        localStorage.setItem('nzgames_active_user', login);
        const accounts = this.getAllAccounts();
        this.accountData = accounts[login];
        if (!this.accountData.bots) this.accountData.bots = this.getDefaultBots();

        document.getElementById('screen-auth').classList.remove('active');
        document.getElementById('portal-shell').style.display = 'flex';
        this.updateUI();
        this.showScreen('screen-games');
    },

    logout() {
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

    saveCurrentAccount() {
        if (!this.currentUser || !this.accountData) return;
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

    /* === НАСТРОЙКИ ПРОФИЛЯ === */
        openSettingsModal() {
        const modal = document.getElementById('settings-modal');
        if (!modal) return alert('В index.html отсутствует окно #settings-modal!');

        this.selectedSettingsAvatar = (this.accountData && this.accountData.avatar) || '😎';
        const nameInput = document.getElementById('settings-name-input');
        if (nameInput) {
            nameInput.value = (this.accountData && this.accountData.displayName) || this.currentUser || '';
        }
        if (document.getElementById('settings-avatar-grid')) {
            this.renderSettingsAvatars();
        }
        modal.classList.add('active');
    },


    closeSettingsModal() {
        document.getElementById('settings-modal').classList.remove('active');
    },

    renderSettingsAvatars() {
        const grid = document.getElementById('settings-avatar-grid');
        grid.innerHTML = '';
        this.avatarsList.forEach(av => {
            const btn = document.createElement('div');
            btn.className = `avatar-item ${av === this.selectedSettingsAvatar ? 'selected' : ''}`;
            btn.innerText = av;
            btn.onclick = () => {
                this.selectedSettingsAvatar = av;
                this.renderSettingsAvatars();
            };
            grid.appendChild(btn);
        });
    },

    saveProfileSettings() {
        const newName = document.getElementById('settings-name-input').value.trim();
        if (!newName) return alert('Имя не может быть пустым!');
        this.accountData.displayName = newName;
        this.accountData.avatar = this.selectedSettingsAvatar;
        this.saveCurrentAccount();
        this.closeSettingsModal();
    },

    resetAccountProgress() {
        if (!confirm('Сбросить весь прогресс? Баланс снова станет 5000 🪙, победы обнулятся, а банки ботов вернутся к начальным.')) return;
        this.accountData.balance = 5000;
        this.accountData.wins = 0;
        this.accountData.bots = this.getDefaultBots();
        this.saveCurrentAccount();
        this.closeSettingsModal();
        if (document.getElementById('screen-lobby').classList.contains('active')) {
            this.renderTables();
        }
        alert('Прогресс аккаунта успешно сброшен!');
    },

    deleteAccount() {
        if (!confirm(`Вы уверены, что хотите навсегда удалить аккаунт «${this.currentUser}»?`)) return;
        const accounts = this.getAllAccounts();
        delete accounts[this.currentUser];
        this.saveAllAccounts(accounts);
        this.closeSettingsModal();
        this.logout();
        alert('Аккаунт удалён.');
    },

    /* === НАВИГАЦИЯ И СТОЛЫ === */
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    },

    openLobby(gameId, gameTitle) {
        this.currentGameId = gameId;
        this.currentGameTitle = gameTitle;
        document.getElementById('lobby-title').innerText = `Столы: ${gameTitle}`;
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

            card.innerHTML = `
                <div class="table-card-top">
                    <div class="bot-profile">
                        <div class="bot-avatar">${bot.avatar}</div>
                        <div>
                            <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted);">СТОЛ #${index + 1} • ${bot.rank}</div>
                            <strong style="font-size: 1.15rem; color: #0f172a;">${bot.name}</strong>
                            <div style="font-size: 0.85rem; color: #475569; margin-top: 2px;">
                                В кошельке: <strong style="color: #0284c7;">${bot.balance} 🪙</strong>
                            </div>
                        </div>
                    </div>
                    <span class="status-pill"><span class="status-dot"></span> Свободен</span>
                </div>

                <div class="table-finance-box">
                    <div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">Ставка входа</div>
                        <div style="font-weight: 800; color: #0f172a;">${bot.defaultBet} 🪙 <span style="font-weight: 500; color: #64748b;">+ ${bot.defaultBet} 🪙</span></div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">Банк стола</div>
                        <div style="font-weight: 800; font-size: 1.15rem; color: #d97706;">${bot.defaultBet * 2} 🪙</div>
                    </div>
                </div>

                ${canPlay
                    ? `<button style="width: 100%;" onclick="App.joinTable('${bot.id}', ${bot.defaultBet})">Сесть за стол (${bot.defaultBet} 🪙)</button>`
                    : `<button class="secondary" style="width: 100%;" onclick="App.refillBot('${bot.id}')">Пополнить банк бота (+5000 🪙)</button>`
                }
            `;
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
            el.className = `bot-option ${bot.id === this.selectedModalBotId ? 'selected' : ''}`;
            el.onclick = () => {
                this.selectedModalBotId = bot.id;
                this.renderModalBots();
                this.updateModalPot();
            };
            el.innerHTML = `
                <div style="font-size: 1.6rem; margin-bottom: 4px;">${bot.avatar}</div>
                <div style="font-weight: 800; font-size: 0.85rem; color: #0f172a;">${bot.name}</div>
                <div style="font-size: 0.75rem; color: #0284c7; font-weight: 700;">${bot.balance} 🪙</div>
            `;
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
        const bet = parseInt(document.getElementById('custom-bet').value) || 0;
        document.getElementById('modal-formula').innerText = `${bet} 🪙 + ${bet} 🪙`;
        document.getElementById('modal-total-pot').innerText = `${bet * 2} 🪙`;
    },

    createCustomTable() {
        const bet = parseInt(document.getElementById('custom-bet').value);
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

        if (this.accountData.balance < bet) {
            return alert(`У вас недостаточно фишек! Нужно ${bet} 🪙, а у вас ${this.accountData.balance} 🪙.`);
        }
        if (bot.balance < bet) {
            return alert(`У ${bot.name} недостаточно фишек для такой ставки! Его баланс: ${bot.balance} 🪙.`);
        }

        this.accountData.balance -= bet;
        bot.balance -= bet;
        this.currentBet = bet;
        this.activeBotId = bot.id;
        this.saveCurrentAccount();

        const totalPot = bet * 2;

        document.getElementById('table-game-name').innerText = this.currentGameTitle;
        document.getElementById('table-bet-each').innerText = `${bet} 🪙`;
        document.getElementById('table-bet-bot').innerText = `${bet} 🪙`;
        document.getElementById('table-pot').innerText = totalPot;
        document.getElementById('table-bot-name').innerText = `${bot.avatar} ${bot.name}`;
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
          if (this.currentGameId === 'checkers') CheckersGame.start(container, bet);

            } else {
                alert('Ошибка: файл games/billiards.js не загрузился или содержит ошибку.');
            }
        }
        if (this.currentGameId === 'checkers') {
            if (typeof CheckersGame !== 'undefined') {
                CheckersGame.start(container, bet);
            } else {
                alert('Ошибка: файл games/checkers.js не подключён или содержит ошибку!');
            }
        }
        if (this.currentGameId === 'erudite') EruditeGame.start(container, bet);

    },  

    

    finishGame(result) {
        const bot = this.accountData.bots.find(b => b.id === this.activeBotId);
        const totalPot = this.currentBet * 2;

        if (result === 'win') {
            this.accountData.balance += totalPot;
            this.accountData.wins = (this.accountData.wins || 0) + 1;
            this.saveCurrentAccount();
            alert(`🎉 Победа, ${this.accountData.displayName}!\nВесь банк ${totalPot} 🪙 зачислен вам!`);
        } else if (result === 'lose') {
            if (bot) bot.balance += totalPot;
            this.saveCurrentAccount();
            alert(`🤖 Победил ${bot ? bot.name : 'Компьютер'}!\nВесь банк стола (${totalPot} 🪙) достаётся ему.`);
        } else {
            this.accountData.balance += this.currentBet;
            if (bot) bot.balance += this.currentBet;
            this.saveCurrentAccount();
            alert(`🤝 Ничья! Ставки по ${this.currentBet} 🪙 возвращены вам и боту.`);
        }

        this.activeBotId = null;
        this.renderTables();
        this.showScreen('screen-lobby');
    },

    leaveTable() {
        const bot = this.accountData.bots.find(b => b.id === this.activeBotId);
        const totalPot = this.currentBet * 2;

        if (confirm(`Если сдаться и покинуть стол, банк ${totalPot} 🪙 заберёт бот. Выйти?`)) {
            if (bot) bot.balance += totalPot;
            this.activeBotId = null;
            this.saveCurrentAccount();
            this.renderTables();
            this.showScreen('screen-lobby');
        }
    }
};

App.init();
