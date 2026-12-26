const LotoGame = {
    bag: [],
    drawnNumbers: new Set(),
    currentBarrel: null,
    playerTicket: [],
    botTicket: [],
    timer: null,

    start(container) {
        clearInterval(this.timer);
        this.bag = Array.from({ length: 90 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
        this.drawnNumbers = new Set();
        this.currentBarrel = null;
        this.playerTicket = this.generateTicket();
        this.botTicket = this.generateTicket();

        container.innerHTML = `
            <div class="loto-layout">
                <div class="status-banner" id="loto-status">Игра началась! Нажимайте на выпавшие числа в своей карточке.</div>
                
                <div class="barrel-zone">
                    <div>
                        <div style="font-size: 0.8rem; color: #475569;">БОЧОНОК</div>
                        <div class="barrel" id="loto-barrel">?</div>
                    </div>
                    <div style="text-align: left;">
                        <div>Осталось в мешке: <strong id="loto-left">90</strong></div>
                        <div style="font-size: 0.85rem; color: #b45309; margin-top: 4px;">
                            Закрыто у бота: <strong id="loto-bot-score">0 / 15</strong>
                        </div>
                        <button style="margin-top: 8px; padding: 8px 14px; font-size: 0.8rem;" onclick="LotoGame.drawNext()">Следующий бочонок</button>
                    </div>
                </div>

                <div>
                    <div style="text-align: center; margin-bottom: 8px; font-weight: bold;">${App.accountData.avatar} Карточка (${App.accountData.displayName}) — Закрыто: <span id="loto-player-score">0</span> / 15</div>
                    <div class="loto-ticket">
                        <div class="loto-grid" id="loto-player-grid"></div>
                    </div>
                </div>
            </div>
        `;

        this.renderTicket();
        this.drawNext();
        this.timer = setInterval(() => this.drawNext(), 3500);
    },

    generateTicket() {
        const grid = Array.from({ length: 3 }, () => Array(9).fill(null));
        const used = new Set();

        for (let r = 0; r < 3; r++) {
            const cols = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5).slice(0, 5);
            cols.forEach(c => {
                let num;
                const min = c * 10 + 1;
                const max = c === 8 ? 90 : (c + 1) * 10;
                do {
                    num = Math.floor(Math.random() * (max - min + 1)) + min;
                } while (used.has(num));
                used.add(num);
                grid[r][c] = { num, marked: false };
            });
        }
        return grid;
    },

    drawNext() {
        if (this.bag.length === 0) {
            clearInterval(this.timer);
            return App.finishGame('draw');
        }

        this.currentBarrel = this.bag.pop();
        this.drawnNumbers.add(this.currentBarrel);

        const barrelEl = document.getElementById('loto-barrel');
        if (!barrelEl) return clearInterval(this.timer);
        barrelEl.innerText = this.currentBarrel;
        document.getElementById('loto-left').innerText = this.bag.length;

        let botMarkedCount = 0;
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = this.botTicket[r][c];
                if (cell) {
                    if (cell.num === this.currentBarrel) cell.marked = true;
                    if (cell.marked) botMarkedCount++;
                }
            }
        }
        document.getElementById('loto-bot-score').innerText = `${botMarkedCount} / 15`;

        if (botMarkedCount === 15) {
            clearInterval(this.timer);
            setTimeout(() => App.finishGame('lose'), 300);
        }
    },

    markCell(r, c) {
        const cell = this.playerTicket[r][c];
        if (!cell || cell.marked) return;

        if (this.drawnNumbers.has(cell.num)) {
            cell.marked = true;
            this.renderTicket();
            this.checkPlayerWin();
        } else {
            document.getElementById('loto-status').innerText = `Число ${cell.num} ещё не выпадало из мешка!`;
        }
    },

    checkPlayerWin() {
        let count = 0;
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.playerTicket[r][c]?.marked) count++;
            }
        }
        document.getElementById('loto-player-score').innerText = count;
        if (count === 15) {
            clearInterval(this.timer);
            setTimeout(() => App.finishGame('win'), 300);
        }
    },

    renderTicket() {
        const gridEl = document.getElementById('loto-player-grid');
        if (!gridEl) return;
        gridEl.innerHTML = '';

        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = this.playerTicket[r][c];
                const div = document.createElement('div');
                if (!cell) {
                    div.className = 'loto-cell empty';
                } else {
                    div.className = `loto-cell ${cell.marked ? 'marked' : ''}`;
                    div.innerText = cell.num;
                    div.onclick = () => this.markCell(r, c);
                }
                gridEl.appendChild(div);
            }
        }
    }
};

