const DurakGame = {
    suits: ['♠', '♣', '♥', '♦'],
    ranks: [
        { name: '6', val: 6 }, { name: '7', val: 7 }, { name: '8', val: 8 },
        { name: '9', val: 9 }, { name: '10', val: 10 }, { name: 'В', val: 11 },
        { name: 'Д', val: 12 }, { name: 'К', val: 13 }, { name: 'Т', val: 14 }
    ],
    deck: [], trumpSuit: '', playerHand: [], botHand: [], tablePairs: [], isPlayerTurn: true,

    start(container) {
        container.innerHTML = `
            <div class="bot-area">
                <div>🤖 Компьютер (<span id="d-bot-count">6</span> карт)</div>
                <div class="hand" id="d-bot-hand"></div>
            </div>
            <div class="status-banner" id="d-status">Ваш ход! Выберите карту для атаки.</div>
            <div class="table-center">
                <div class="deck-info">
                    <div>Козырь: <span id="d-trump" style="font-size: 1.5rem;">♠</span></div>
                    <div style="font-size: 0.85rem; color: #475569;">Колода: <span id="d-deck-count">24</span></div>
                </div>
                <div class="battlefield" id="d-battlefield"></div>
                <div style="width: 110px; text-align: right;">
                    <button id="d-action-btn" onclick="DurakGame.handleAction()" style="display: none;">Бито</button>
                </div>
            </div>
            <div class="player-area">
                <div class="hand" id="d-player-hand"></div>
                <div>${App.accountData.avatar} ${App.accountData.displayName}</div>
            </div>
        `;

        this.deck = [];
        for (let s of this.suits) {
            for (let r of this.ranks) {
                this.deck.push({ suit: s, name: r.name, val: r.val, isRed: (s === '♥' || s === '♦') });
            }
        }
        this.deck.sort(() => Math.random() - 0.5);
        this.trumpSuit = this.deck[0].suit;

        const trumpEl = document.getElementById('d-trump');
        trumpEl.innerText = this.trumpSuit;
        trumpEl.style.color = (this.trumpSuit === '♥' || this.trumpSuit === '♦') ? '#e11d48' : '#0f172a';

        this.playerHand = [];
        this.botHand = [];
        this.tablePairs = [];
        this.isPlayerTurn = true;

        this.refillHands();
        this.render();
    },

    refillHands() {
        while (this.playerHand.length < 6 && this.deck.length > 0) this.playerHand.push(this.deck.pop());
        while (this.botHand.length < 6 && this.deck.length > 0) this.botHand.push(this.deck.pop());
    },

    canBeat(attack, defend) {
        if (attack.suit === defend.suit && defend.val > attack.val) return true;
        if (defend.suit === this.trumpSuit && attack.suit !== this.trumpSuit) return true;
        return false;
    },

    canThrowIn(card) {
        if (this.tablePairs.length === 0) return true;
        const vals = new Set();
        this.tablePairs.forEach(p => { vals.add(p.attack.val); if (p.defend) vals.add(p.defend.val); });
        return vals.has(card.val);
    },

    onCardClick(idx) {
        const card = this.playerHand[idx];
        if (this.isPlayerTurn) {
            if (this.tablePairs.some(p => !p.defend)) return;
            if (!this.canThrowIn(card)) return this.setStatus('Эту карту нельзя подкинуть!');
            this.playerHand.splice(idx, 1);
            this.tablePairs.push({ attack: card, defend: null });
            this.render();
            setTimeout(() => this.botDefend(), 500);
        } else {
            const openPair = this.tablePairs.find(p => !p.defend);
            if (!openPair) return;
            if (this.canBeat(openPair.attack, card)) {
                this.playerHand.splice(idx, 1);
                openPair.defend = card;
                this.render();
                setTimeout(() => this.botThrowInOrEnd(), 500);
            } else {
                this.setStatus('Эта карта не бьёт карту бота!');
            }
        }
    },

    botDefend() {
        const openPair = this.tablePairs.find(p => !p.defend);
        if (!openPair) return;

        const valid = this.botHand
            .map((c, idx) => ({ c, idx }))
            .filter(item => this.canBeat(openPair.attack, item.c))
            .sort((a, b) => (a.c.suit === this.trumpSuit ? 100 : 0) + a.c.val - ((b.c.suit === this.trumpSuit ? 100 : 0) + b.c.val));

        if (valid.length > 0) {
            this.botHand.splice(valid[0].idx, 1);
            openPair.defend = valid[0].c;
            this.setStatus('Бот отбился! Подкиньте или нажмите «Бито».');
        } else {
            this.setStatus('Бот забирает карты!');
            this.tablePairs.forEach(p => { this.botHand.push(p.attack); if (p.defend) this.botHand.push(p.defend); });
            this.tablePairs = [];
            this.refillHands();
        }
        this.render();
        this.checkWin();
    },

    botAttack() {
        if (this.checkWin()) return;
        this.botHand.sort((a, b) => (a.suit === this.trumpSuit ? 100 : 0) + a.val - ((b.suit === this.trumpSuit ? 100 : 0) + b.val));
        this.tablePairs.push({ attack: this.botHand.shift(), defend: null });
        this.setStatus('Бот пошёл! Отбивайтесь или нажмите «Беру».');
        this.render();
    },

    botThrowInOrEnd() {
        if (this.checkWin()) return;
        const idx = this.botHand.findIndex(c => this.canThrowIn(c) && c.suit !== this.trumpSuit);
        if (idx !== -1 && this.playerHand.length > 0 && this.tablePairs.length < 6) {
            this.tablePairs.push({ attack: this.botHand.splice(idx, 1)[0], defend: null });
            this.setStatus('Бот подкинул карту! Отбивайтесь.');
        } else {
            this.setStatus('Бито! Теперь ваш ход.');
            this.tablePairs = [];
            this.refillHands();
            this.isPlayerTurn = true;
        }
        this.render();
    },

    handleAction() {
        if (this.isPlayerTurn) {
            this.tablePairs = [];
            this.refillHands();
            this.isPlayerTurn = false;
            this.render();
            if (!this.checkWin()) setTimeout(() => this.botAttack(), 500);
        } else {
            this.tablePairs.forEach(p => { this.playerHand.push(p.attack); if (p.defend) this.playerHand.push(p.defend); });
            this.tablePairs = [];
            this.refillHands();
            this.render();
            if (!this.checkWin()) setTimeout(() => this.botAttack(), 500);
        }
    },

    checkWin() {
        if (this.deck.length === 0) {
            if (this.playerHand.length === 0 && this.botHand.length === 0) { App.finishGame('draw'); return true; }
            if (this.playerHand.length === 0) { App.finishGame('win'); return true; }
            if (this.botHand.length === 0) { App.finishGame('lose'); return true; }
        }
        return false;
    },

    setStatus(txt) { document.getElementById('d-status').innerText = txt; },

    render() {
        document.getElementById('d-deck-count').innerText = this.deck.length;
        document.getElementById('d-bot-count').innerText = this.botHand.length;

        const botDiv = document.getElementById('d-bot-hand');
        botDiv.innerHTML = '';
        this.botHand.forEach(() => botDiv.innerHTML += '<div class="card back"></div>');

        const bfDiv = document.getElementById('d-battlefield');
        bfDiv.innerHTML = '';
        this.tablePairs.forEach(p => {
            bfDiv.innerHTML += `
                <div class="battle-pair">
                    ${this.cardHTML(p.attack, false)}
                    ${p.defend ? `<div class="defend-card">${this.cardHTML(p.defend, false)}</div>` : ''}
                </div>`;
        });

        const plDiv = document.getElementById('d-player-hand');
        plDiv.innerHTML = '';
        this.playerHand.forEach((c, i) => {
            const el = document.createElement('div');
            el.innerHTML = this.cardHTML(c, true);
            el.firstChild.onclick = () => this.onCardClick(i);
            plDiv.appendChild(el.firstChild);
        });

        const btn = document.getElementById('d-action-btn');
        if (this.tablePairs.length > 0) {
            btn.style.display = 'inline-block';
            if (this.isPlayerTurn && this.tablePairs.every(p => p.defend)) btn.innerText = 'Бито';
            else if (!this.isPlayerTurn && this.tablePairs.some(p => !p.defend)) btn.innerText = 'Беру';
            else btn.style.display = 'none';
        } else {
            btn.style.display = 'none';
        }
    },

    cardHTML(c, playable) {
        return `<div class="card ${c.isRed ? 'red' : ''} ${playable ? 'playable' : ''}">
            <div>${c.name}${c.suit}</div>
            <div style="align-self: flex-end; transform: rotate(180deg);">${c.name}${c.suit}</div>
        </div>`;
    }
};
