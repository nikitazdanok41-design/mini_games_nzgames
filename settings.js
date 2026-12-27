const SettingsModule = {
    avatars: ['😎', '🦊', '🦁', '🐼', '🐯', '🤖', '🤠', '🧙‍♂️', '🥷', '👑', '🍀', '🔥'],
    selectedAvatar: '😎',

    init() {
        const oldModal = document.getElementById('settings-modal');
        if (oldModal) oldModal.remove();

        const modal = document.createElement('div');
        modal.id = 'settings-modal';
        modal.className = 'modal-overlay';
        modal.onclick = (e) => {
            if (e.target === modal) this.close();
        };

        modal.innerHTML = `
            <div class="modal-card">
                <div class="modal-header">
                    <h3>⚙️ Настройки</h3>
                    <button type="button" class="modal-close" onclick="SettingsModule.close()">✕</button>
                </div>

                <div class="modal-body">
                    <label class="input-label">Выберите аватар</label>
                    <div class="avatar-grid" id="sm-avatar-grid"></div>

                    <label class="input-label" style="margin-top: 18px;">Ваше имя в играх</label>
                    <input type="text" id="sm-name-input" placeholder="Введите ваше имя" style="width: 100%;">

                    <button type="button" style="width: 100%; margin-top: 18px;" onclick="SettingsModule.save()">Сохранить настройки</button>

                    <div class="danger-zone">
                        <div class="danger-title">Аккаунт и прогресс</div>
                        <div class="danger-buttons">
                            <button type="button" class="secondary" style="flex: 1;" onclick="SettingsModule.logout()">Выйти</button>
                            <button type="button" class="btn-warning" onclick="SettingsModule.resetProgress()">Сбросить прогресс</button>
                            <button type="button" class="btn-danger" onclick="SettingsModule.deleteAccount()">Удалить аккаунт</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        if (typeof App !== 'undefined') {
            App.openSettingsModal = () => this.open();
            App.closeSettingsModal = () => this.close();
        }
    },

    open() {
        if (!App.accountData) return alert('Сначала войдите в аккаунт!');
        this.selectedAvatar = App.accountData.avatar || '😎';
        document.getElementById('sm-name-input').value = App.accountData.displayName || App.currentUser;
        this.renderAvatars();
        document.getElementById('settings-modal').classList.add('active');
    },

    close() {
        document.getElementById('settings-modal').classList.remove('active');
    },

    renderAvatars() {
        const grid = document.getElementById('sm-avatar-grid');
        grid.innerHTML = '';

        this.avatars.forEach(av => {
            const item = document.createElement('div');
            item.className = `avatar-item ${av === this.selectedAvatar ? 'selected' : ''}`;
            item.innerText = av;
            item.onclick = () => {
                this.selectedAvatar = av;
                this.renderAvatars();
            };
            grid.appendChild(item);
        });
    },

    save() {
        const newName = document.getElementById('sm-name-input').value.trim();
        if (!newName) return alert('Имя не может быть пустым!');

        App.accountData.displayName = newName;
        App.accountData.avatar = this.selectedAvatar;
        App.saveCurrentAccount();
        if (document.getElementById('screen-profile')?.classList.contains('active')) {
            App.renderProfile();
        }
        this.close();
    },

    logout() {
        this.close();
        App.logout();
    },

    resetProgress() {
        if (!confirm('Сбросить весь прогресс? Ваш баланс снова станет 5000 🪙, победы и достижения обнулятся, а банки ботов вернутся к начальным.')) {
            return;
        }
        App.accountData.balance = 5000;
        App.accountData.wins = 0;
        App.accountData.gamesPlayed = 0;
        App.accountData.playedGameIds = [];
        App.accountData.unlockedAchievements = [];
        App.accountData.claimedAchievements = [];
        App.accountData.bots = App.getDefaultBots();
        App.saveCurrentAccount();
        this.close();

        if (document.getElementById('screen-lobby')?.classList.contains('active')) {
            App.renderTables();
        }
        if (document.getElementById('screen-profile')?.classList.contains('active')) {
            App.renderProfile();
        }
        alert('Прогресс аккаунта успешно сброшен!');
    },

    deleteAccount() {
        if (!confirm(`Вы уверены, что хотите навсегда удалить аккаунт «${App.currentUser}»? Это действие нельзя отменить.`)) {
            return;
        }
        const accounts = App.getAllAccounts();
        delete accounts[App.currentUser];
        App.saveAllAccounts(accounts);
        this.close();
        App.logout();
        alert('Аккаунт удалён.');
    }
};

document.addEventListener('DOMContentLoaded', () => SettingsModule.init());
