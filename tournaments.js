const Tournaments = {
    cups: new Array(
        { id: 'durak', title: 'Дурак (Подкидной)', icon: '🃏', fee: 500, prize: 10000 },
        { id: 'thousand', title: 'Тысяча (1000)', icon: '👑', fee: 750, prize: 15000 },
        { id: 'erudite', title: 'Эрудит', icon: '🔤', fee: 600, prize: 12000 }
    ),
    botPool: new Array(
        { id: 't_bot_1', name: '🎓 Гроссмейстер' },
        { id: 't_bot_2', name: '🦊 Хитрый Лис' },
        { id: 't_bot_3', name: '👑 Чемпион' }
    ),
    active: null,
    origFinish: null,

    addStyles() {
        if (document.getElementById('trn-styles')) return;
        const s = document.createElement('style');
        s.id = 'trn-styles';
        s.textContent =
            '.trn-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:10px}' +
            '.trn-card{background:#f8fafc;color:#0f172a;border:1.5px solid #cbd5e1;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px}' +
            '.trn-card h4{margin:0;font-size:1rem;display:flex;align-items:center;gap:6px}' +
            '.trn-meta{font-size:.84rem;color:#475569;line-height:1.35}' +
            '.trn-bracket{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px}' +
            '.trn-box{background:#f1f5f9;color:#0f172a;border:1.5px solid #cbd5e1;border-radius:10px;padding:10px;font-size:.86rem}' +
            '.trn-box strong{display:block;margin-bottom:6px;color:#1e293b}' +
            '.trn-row{padding:4px 6px;border-radius:6px;background:#fff;margin-bottom:4px;border:1px solid #e2e8f0}' +
            '.trn-row.win{background:#dcfce7;border-color:#16a34a;font-weight:700}' +
            '.trn-row.lose{background:#fee2e2;border-color:#dc2626;opacity:.72}' +
            '@media(max-width:520px){.trn-bracket{grid-template-columns:1fr}}';
        document.head.appendChild(s);
    },

    init() {
        this.addStyles();
        if (typeof App === 'undefined') return;

        if (!this.origFinish && typeof App.finishGame === 'function') {
            this.origFinish = App.finishGame.bind(App);
            App.finishGame = (result) => {
                if (this.active && this.active.inMatch) {
                    this.handleMatchEnd(result);
                    return;
                }
                this.origFinish(result);
            };
        }

        const header = document.querySelector('#portal-shell header > div:last-child');
        if (header && !document.getElementById('trn-open-btn')) {
            const btn = document.createElement('button');
            btn.id = 'trn-open-btn';
            btn.type = 'button';
            btn.className = 'secondary';
            btn.innerText = '🏆 Турниры';
            btn.onclick = () => this.openModal();
            header.insertBefore(btn, header.lastElementChild);
        }

        if (!document.getElementById('trn-modal')) {
            const overlay = document.createElement('div');
            overlay.id = 'trn-modal';
            overlay.className = 'modal-overlay';
            overlay.onclick = (e) => {
                if (e.target === overlay) this.closeModal();
            };
            overlay.innerHTML =
                '<div class="modal-card" style="max-width:680px;">' +
                    '<div class="modal-header">' +
                        '<h3>🏆 Турниры NZGames</h3>' +
                        '<button type="button" class="modal-close" onclick="Tournaments.closeModal()">✕</button>' +
                    '</div>' +
                    '<div class="modal-body" id="trn-body"></div>' +
                '</div>';
            document.body.appendChild(overlay);
        }
    },

    openModal() {
        this.renderModal();
        const modal = document.getElementById('trn-modal');
        if (modal) modal.classList.add('active');
    },

    closeModal() {
        const modal = document.getElementById('trn-modal');
        if (modal) modal.classList.remove('active');
    },
    syncBalance(delta) {
        if (typeof App === 'undefined' || !App.accountData) return;
        const current = Number(App.accountData.balance) || 0;
        const next = Math.max(0, current + delta);
        App.accountData.balance = next;

        const balEl = document.getElementById('balance');
        if (balEl) balEl.innerText = next;

        if (typeof App.saveAccounts === 'function') App.saveAccounts();
        else if (typeof App.saveAccount === 'function') App.saveAccount();
        else if (typeof App.saveData === 'function') App.saveData();

        if (typeof App.updateHeaderUI === 'function') App.updateHeaderUI();
        else if (typeof App.updateUI === 'function') App.updateUI();
        else if (typeof App.renderHeader === 'function') App.renderHeader();
    },

    startCup(cupId) {
        const cup = this.cups.find(c => c.id === cupId);
        if (!cup || typeof App === 'undefined' || !App.accountData) return;

        const bal = Number(App.accountData.balance) || 0;
        if (bal < cup.fee) {
            alert('Недостаточно фишек для взноса (' + cup.fee + ' 🪙).');
            return;
        }

        this.syncBalance(-cup.fee);

        const bots = this.botPool.slice().sort(() => Math.random() - 0.5);
        const otherWinner = Math.random() < 0.5 ? bots.at(1) : bots.at(2);

        this.active = {
            cup: cup,
            stage: 'semi',
            inMatch: false,
            startedAnyMatch: false,
            semiOpp: bots.at(0),
            semiOtherA: bots.at(1),
            semiOtherB: bots.at(2),
            finalOpp: otherWinner,
            status: 'Взнос ' + cup.fee + ' 🪙 внесён — полуфинал готов'
        };
        this.renderModal();
    },

    playCurrentRound() {
        if (!this.active) return;
        const cup = this.active.cup;
        const opp = this.active.stage === 'semi' ? this.active.semiOpp : this.active.finalOpp;
        const container = document.getElementById('game-container');
        if (!container) return;

        this.active.inMatch = true;
        this.active.startedAnyMatch = true;
        this.closeModal();

        App.currentGameId = cup.id;
        App.currentGameTitle = cup.title + ' • Турнир';
        App.currentBet = 0;
        if (!Array.isArray(App.accountData.playedGameIds)) {
            App.accountData.playedGameIds = new Array();
        }
        if (!App.accountData.playedGameIds.includes(cup.id)) {
            App.accountData.playedGameIds.push(cup.id);
        }

        const gName = document.getElementById('table-game-name');
        const bEach = document.getElementById('table-bet-each');
        const bBot = document.getElementById('table-bet-bot');
        const pot = document.getElementById('table-pot');
        const botName = document.getElementById('table-bot-name');
        if (gName) gName.innerText = cup.title + (this.active.stage === 'semi' ? ' (Полуфинал)' : ' (Финал)');
        if (bEach) bEach.innerText = cup.fee + ' 🪙';
        if (bBot) bBot.innerText = 'Кубок';
        if (pot) pot.innerText = cup.prize;
        if (botName) botName.innerText = opp.name;

        App.showScreen('screen-table');

        if (cup.id === 'durak' && typeof DurakGame !== 'undefined') DurakGame.start(container, 0);
        if (cup.id === 'thousand' && typeof ThousandGame !== 'undefined') ThousandGame.start(container, 0);
        if (cup.id === 'erudite' && typeof EruditeGame !== 'undefined') EruditeGame.start(container, 0);
    },

    handleMatchEnd(result) {
        const t = this.active;
        t.inMatch = false;

        if (result === 'draw') {
            alert('Ничья в турнирной партии! Переигровка раунда.');
            this.openModal();
            return;
        }

        if (result === 'lose') {
            const roundText = t.stage === 'semi' ? 'полуфинале' : 'финале';
            alert('Вы уступили в ' + roundText + ' турнира «' + t.cup.title + '».');
            this.active = null;
            App.showScreen('screen-games');
            this.openModal();
            return;
        }

        if (t.stage === 'semi') {
            t.stage = 'final';
            t.status = 'Победа в полуфинале! Впереди финал против ' + t.finalOpp.name;
            alert('Победа в полуфинале! Вы вышли в финал турнира.');
            App.showScreen('screen-games');
            this.openModal();
            return;
        }

        this.syncBalance(t.cup.prize);
        App.accountData.wins = (App.accountData.wins || 0) + 1;
        if (!App.accountData.winsByGame) App.accountData.winsByGame = {};
        App.accountData.winsByGame[t.cup.id] = (App.accountData.winsByGame[t.cup.id] || 0) + 1;
        if (typeof App.checkAchievements === 'function') App.checkAchievements();
        this.syncBalance(0);

        alert('🏆 Поздравляем! Вы выиграли турнир «' + t.cup.title + '» и получили ' + t.cup.prize + ' 🪙!');
        this.active = null;
        App.showScreen('screen-games');
        this.openModal();
    },

    abandonCup() {
        if (this.active && this.active.stage === 'semi' && !this.active.startedAnyMatch) {
            this.syncBalance(this.active.cup.fee);
        }
        this.active = null;
        this.renderModal();
    },

    renderModal() {
        const body = document.getElementById('trn-body');
        if (!body) return;
        const pName = (typeof App !== 'undefined' && App.accountData && App.accountData.displayName) || 'Вы';

        if (!this.active) {
            const cards = this.cups.map(c =>
                '<div class="trn-card">' +
                    '<h4><span>' + c.icon + '</span><span>' + c.title + '</span></h4>' +
                    '<div class="trn-meta">4 участника • 2 раунда (полуфинал и финал)<br>Взнос: <strong>' + c.fee + ' 🪙</strong> • Приз: <strong>' + c.prize + ' 🪙</strong></div>' +
                    '<button type="button" onclick="Tournaments.startCup(\'' + c.id + '\')">Участвовать</button>' +
                '</div>'
            ).join('');
            body.innerHTML =
                '<p class="subtitle">Турниры доступны в трёх дисциплинах: Дурак (Подкидной), Тысяча (1000) и Эрудит.</p>' +
                '<div class="trn-grid">' + cards + '</div>';
            return;
        }

        const t = this.active;
        const isFinal = t.stage === 'final';
        body.innerHTML =
            '<div class="trn-meta" style="color:#0f172a;font-weight:700;">' + t.cup.icon + ' ' + t.cup.title + ' • Приз: ' + t.cup.prize + ' 🪙 — ' + t.status + '</div>' +
            '<div class="trn-bracket">' +
                '<div class="trn-box">' +
                    '<strong>Полуфинал</strong>' +
                    '<div class="trn-row' + (isFinal ? ' win' : '') + '">' + pName + '</div>' +
                    '<div class="trn-row' + (isFinal ? ' lose' : '') + '">' + t.semiOpp.name + '</div>' +
                    '<div class="trn-row' + (t.finalOpp.id === t.semiOtherA.id ? ' win' : ' lose') + '">' + t.semiOtherA.name + '</div>' +
                    '<div class="trn-row' + (t.finalOpp.id === t.semiOtherB.id ? ' win' : ' lose') + '">' + t.semiOtherB.name + '</div>' +
                '</div>' +
                '<div class="trn-box">' +
                    '<strong>Финал</strong>' +
                    '<div class="trn-row">' + (isFinal ? pName : 'Победитель пары 1') + '</div>' +
                    '<div class="trn-row">' + t.finalOpp.name + '</div>' +
                '</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap;">' +
                '<button type="button" class="secondary" onclick="Tournaments.abandonCup()">Сняться</button>' +
                '<button type="button" onclick="Tournaments.playCurrentRound()">' + (isFinal ? 'Играть финал' : 'Играть полуфинал') + '</button>' +
            '</div>';
    }
};

document.addEventListener('DOMContentLoaded', () => Tournaments.init());
