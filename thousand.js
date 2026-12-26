const ThousandGame = {
    suits: ['♠', '♣', '♥', '♦'],
    marriagePoints: { '♠': 40, '♣': 60, '♦': 80, '♥': 100 },
    ranks: [
        { name: '9', pts: 0, power: 1 },
        { name: 'В', pts: 2, power: 2 },
        { name: 'Д', pts: 3, power: 3 },
        { name: 'К', pts: 4, power: 4 },
        { name: '10', pts: 10, power: 5 },
        { name: 'Т', pts: 11, power: 6 }
    ],
    playerHand: [],
    botHand: [],
    playerScore: 0,
    botScore: 0,
    trump: null,
    tableCards: { player: null, bot: null },
    isPlayerTurn: true,

    start(container) {
        this.playerScore = 0;
        this.botScore = 0;
        this.startRound(container);
    },

    startRound(container) {
        const deck = [];
        for (let s of this.suits) {
            for (let r of this.ranks) {
                deck.push({ suit: s, name: r.name, pts: r.pts, power: r.power, isRed: (s === '♥' || s === '♦') });
            }
        }
        deck.sort(() => Math.random() - 0.5);

        this.playerHand = deck.slice(0, 12);
        this.botHand = deck.slice(12, 24);
        this.trump = null;
        this.tableCards = { player: null, bot: null };
        this.isPlayerTurn = true;

        if (container) {
            container.innerHTML = `
                <div class="bot-area">
                    <div>🤖 Бот — Очки: <strong id="t-bot-score" style="color: #fde047;">0</strong> / 300</div>
                    <div class="hand" id="t-bot-hand"></div>
                </div>
                <div class="status-banner" id="t-status">Ваш ход! Ходите любой картой (Дама/Король при паре объявят козырь).</div>
                <div class="table-center">
                    <div class="deck-info">
                        <div>Козырь: <strong id="t-trump" style="font-size: 1.4rem;">Нет</strong></div>
                        <div style="font-size: 0.75rem; color: #475569; margin-top: 4px;">Цель: 300 очков</div>
                    </div>
                    <div class="battlefield" id="t-battlefield"></div>
                    <div style="width: 100px;"></div>
                </div>
                <div class="player-area">
                    <div class="hand" id="t-player-hand"></div>
                    <div>${App.accountData.avatar} ${App.accountData.displayName} — Очки: <strong id="t-player-score" style="color: #fde047;">0</strong> / 300</div>
                </div>
            `;
        }
        this.render();
    },

    checkMarriage(hand, playedCard, who) {
        if (playedCard.name !== 'Д' && playedCard.name !== 'К') return;
        const pairName = playedCard.name === 'Д' ? 'К' : 'Д';
        const hasPair = hand.some(c => c.suit === playedCard.suit && c.name === pairName);
        if (hasPair) {
            this.trump = playedCard.suit;
            const bonus = this.marriagePoints[this.trump];
            if (who === 'player') this.playerScore += bonus;
            else this.botScore += bonus;
            document.getElementById('t-status').innerText = `👑 Марьяж ${this.trump}! Назначен козырь и начислено +${bonus} очков!`;
        }
    },

    playCard(idx) {
        if (!this.isPlayerTurn || this.tableCards.player) return;
        const card = this.playerHand[idx];

        if (this.tableCards.bot) {
            const leadSuit = this.tableCards.bot.suit;
            const hasSuit = this.playerHand.some(c => c.suit === leadSuit);
            if (hasSuit && card.suit !== leadSuit) {
                return document.getElementById('t-status').innerText = `Нужно ходить в масть (${leadSuit})!`;
            }
        } else {
            this.checkMarriage(this.playerHand, card, 'player');
        }

        this.playerHand.splice(idx, 1);
        this.tableCards.player = card;
        this.render();

        if (!this.tableCards.bot) {
            this.isPlayerTurn = false;
            setTimeout(() => this.botRespond(), 600);
        } else {
            setTimeout(() => this.resolveTrick(), 800);
        }
    },

    botLead() {
        this.botHand.sort((a, b) => b.power - a.power);
        const card = this.botHand.shift();
        this.checkMarriage(this.botHand, card, 'bot');
        this.tableCards.bot = card;
        this.isPlayerTurn = true;
        document.getElementById('t-status').innerText = `Бот пошёл с ${card.name}${card.suit}. Отвечайте!`;
        this.render();
    },

    botRespond() {
        const leadSuit = this.tableCards.player.suit;
        let idx = this.botHand.findIndex(c => c.suit === leadSuit && c.power > this.tableCards.player.power);
        if (idx === -1) idx = this.botHand.findIndex(c => c.suit === leadSuit);
        if (idx === -1 && this.trump) idx = this.botHand.findIndex(c => c.suit === this.trump);
        if (idx === -1) idx = 0;

        this.tableCards.bot = this.botHand.splice(idx, 1)[0];
        this.render();
        setTimeout(() => this.resolveTrick(), 800);
    },

    resolveTrick() {
        const p = this.tableCards.player;
        const b = this.tableCards.bot;
        const pts = p.pts + b.pts;

        let playerWins = false;
        if (p.suit === b.suit) {
            playerWins = p.power > b.power;
        } else if (p.suit === this.trump) {
            playerWins = true;
        } else if (b.suit === this.trump) {
            playerWins = false;
        } else {
            playerWins = this.isPlayerTurn;
        }

        if (playerWins) {
            this.playerScore += pts;
            this.isPlayerTurn = true;
            document.getElementById('t-status').innerText = `Вы забрали взятку (+${pts} очк.)! Ваш ход.`;
        } else {
            this.botScore += pts;
            this.isPlayerTurn = false;
            document.getElementById('t-status').innerText = `Бот забрал взятку (+${pts} очк.).`;
        }

        this.tableCards = { player: null, bot: null };
        this.render();

        if (this.playerScore >= 300) return App.finishGame('win');
        if (this.botScore >= 300) return App.finishGame('lose');

        if (this.playerHand.length === 0) {
            setTimeout(() => this.startRound(), 1000);
        } else if (!this.isPlayerTurn) {
            setTimeout(() => this.botLead(), 700);
        }
    },

    render() {
        document.getElementById('t-player-score').innerText = this.playerScore;
        document.getElementById('t-bot-score').innerText = this.botScore;
        document.getElementById('t-trump').innerText = this.trump || 'Нет';

        const botDiv = document.getElementById('t-bot-hand');
        botDiv.innerHTML = '';
        this.botHand.forEach(() => botDiv.innerHTML += '<div class="card back"></div>');

        const bf = document.getElementById('t-battlefield');
        bf.innerHTML = '';
        if (this.tableCards.bot) bf.innerHTML += this.cardHTML(this.tableCards.bot, false);
        if (this.tableCards.player) bf.innerHTML += this.cardHTML(this.tableCards.player, false);

        const plDiv = document.getElementById('t-player-hand');
        plDiv.innerHTML = '';
        this.playerHand.forEach((c, i) => {
            const el = document.createElement('div');
            el.innerHTML = this.cardHTML(c, true);
            el.firstChild.onclick = () => this.playCard(i);
            plDiv.appendChild(el.firstChild);
        });
    },

    cardHTML(c, playable) {
        return `<div class="card ${c.isRed ? 'red' : ''} ${playable ? 'playable' : ''}">
            <div>${c.name}${c.suit}</div>
            <div style="align-self: flex-end; transform: rotate(180deg);">${c.name}${c.suit}</div>
        </div>`;
    }
};
