const UnoGame = {
    colors: ['red', 'blue', 'green', 'yellow'],
    values: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+2', '🚫'],
    deck: [], discardTop: null, playerHand: [], botHand: [], isPlayerTurn: true,

    start(container) {
        container.innerHTML = `
            <div class="bot-area">
                <div>🤖 Компьютер (<span id="u-bot-count">7</span> карт)</div>
                <div class="hand" id="u-bot-hand"></div>
            </div>
            <div class="status-banner" id="u-status">Ваш ход! Скиньте карту в цвет или номинал.</div>
            <div class="table-center" style="justify-content: center; gap: 30px;">
                <button onclick="UnoGame.drawCard()">Взять из колоды</button>
                <div id="u-discard"></div>
            </div>
            <div class="player-area">
                <div class="hand" id="u-player-hand"></div>
                <div>${App.accountData.avatar} ${App.accountData.displayName}</div>
            </div>
        `;

        this.deck = [];
        for (let c of this.colors) {
            for (let v of this.values) {
                this.deck.push({ color: c, val: v });
                this.deck.push({ color: c, val: v });
            }
        }
        this.deck.sort(() => Math.random() - 0.5);

        this.playerHand = this.deck.splice(0, 7);
        this.botHand = this.deck.splice(0, 7);
        this.discardTop = this.deck.pop();
        this.isPlayerTurn = true;
        this.render();
    },

    canPlay(card) {
        return card.color === this.discardTop.color || card.val === this.discardTop.val;
    },

    playCard(idx) {
        if (!this.isPlayerTurn) return;
        const card = this.playerHand[idx];
        if (!this.canPlay(card)) {
            document.getElementById('u-status').innerText = 'Эта карта не подходит по цвету или номиналу!';
            return;
        }

        this.playerHand.splice(idx, 1);
        this.discardTop = card;

        if (this.playerHand.length === 0) return App.finishGame('win');

        if (card.val === '+2') {
            this.botHand.push(...this.deck.splice(0, 2));
            document.getElementById('u-status').innerText = 'Бот взял +2 карты! Ваш ход снова.';
            this.render();
        } else if (card.val === '🚫') {
            document.getElementById('u-status').innerText = 'Бот пропускает ход! Ходите снова.';
            this.render();
        } else {
            this.isPlayerTurn = false;
            document.getElementById('u-status').innerText = 'Ход бота...';
            this.render();
            setTimeout(() => this.botTurn(), 800);
        }
    },

    drawCard() {
        if (!this.isPlayerTurn) return;
        if (this.deck.length === 0) return App.finishGame('draw');
        this.playerHand.push(this.deck.pop());
        this.isPlayerTurn = false;
        document.getElementById('u-status').innerText = 'Вы взяли карту. Ход бота...';
        this.render();
        setTimeout(() => this.botTurn(), 800);
    },

    botTurn() {
        const idx = this.botHand.findIndex(c => this.canPlay(c));
        if (idx !== -1) {
            const card = this.botHand.splice(idx, 1)[0];
            this.discardTop = card;
            if (this.botHand.length === 0) return App.finishGame('lose');

            if (card.val === '+2') {
                this.playerHand.push(...this.deck.splice(0, 2));
                document.getElementById('u-status').innerText = 'Бот кинул +2! Вы берете 2 карты, бот ходит снова.';
                this.render();
                setTimeout(() => this.botTurn(), 800);
                return;
            }
            if (card.val === '🚫') {
                document.getElementById('u-status').innerText = 'Бот заблокировал ваш ход и ходит снова.';
                this.render();
                setTimeout(() => this.botTurn(), 800);
                return;
            }
            document.getElementById('u-status').innerText = 'Бот сходил. Ваш ход!';
        } else {
            if (this.deck.length > 0) this.botHand.push(this.deck.pop());
            document.getElementById('u-status').innerText = 'Бот взял карту из колоды. Ваш ход!';
        }
        this.isPlayerTurn = true;
        this.render();
    },

    render() {
        document.getElementById('u-bot-count').innerText = this.botHand.length;
        const botDiv = document.getElementById('u-bot-hand');
        botDiv.innerHTML = '';
        this.botHand.forEach(() => botDiv.innerHTML += '<div class="card back"></div>');

        document.getElementById('u-discard').innerHTML = `<div class="card uno-card uno-${this.discardTop.color}">${this.discardTop.val}</div>`;

        const plDiv = document.getElementById('u-player-hand');
        plDiv.innerHTML = '';
        this.playerHand.forEach((c, i) => {
            const el = document.createElement('div');
            el.className = `card uno-card uno-${c.color} playable`;
            el.innerText = c.val;
            el.onclick = () => this.playCard(i);
            plDiv.appendChild(el);
        });
    }
};
