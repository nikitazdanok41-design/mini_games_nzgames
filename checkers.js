const CheckersGame = {
    board: [],
    selected: null,
    validMoves: [],
    isPlayerTurn: true,
    mustContinueFrom: null,

    start(container) {
        this.board = Array.from({ length: 8 }, () => Array(8).fill(null));
        this.selected = null;
        this.validMoves = [];
        this.isPlayerTurn = true;
        this.mustContinueFrom = null;

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if ((r + c) % 2 === 1) {
                    if (r < 3) this.board[r][c] = { owner: 'bot', king: false };
                    if (r > 4) this.board[r][c] = { owner: 'player', king: false };
                }
            }
        }

        const pAvatar = (App.accountData && App.accountData.avatar) || '👤';
        const pName = (App.accountData && App.accountData.displayName) || 'Вы';

        container.innerHTML = `
            <div class="checkers-wrapper">
                <div class="checkers-hud">
                    <div>${pAvatar} ${pName}: <strong id="c-player-left" style="color: #fde047;">12</strong></div>
                    <div class="status-banner" id="c-status" style="margin: 0;">Ваш ход! Выберите белую шашку.</div>
                    <div>🤖 Бот: <strong id="c-bot-left" style="color: #38bdf8;">12</strong></div>
                </div>
                <div class="checkers-board" id="checkers-board"></div>
            </div>
        `;

        this.render();
    },

    getPieceMoves(r, c, onlyCaptures = false) {
        const piece = this.board[r][c];
        if (!piece) return [];

        const captures = [];
        const steps = [];
        const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

        for (let [dr, dc] of dirs) {
            if (!piece.king) {
                const nr = r + dr;
                const nc = c + dc;
                const jr = r + dr * 2;
                const jc = c + dc * 2;

                if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8) {
                    const mid = this.board[nr][nc];
                    if (mid && mid.owner !== piece.owner && !this.board[jr][jc]) {
                        captures.push({ toR: jr, toC: jc, capR: nr, capC: nc });
                    }
                }

                const forwardDir = piece.owner === 'player' ? -1 : 1;
                if (!onlyCaptures && dr === forwardDir && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && !this.board[nr][nc]) {
                    steps.push({ toR: nr, toC: nc, capR: null, capC: null });
                }
            } else {
                let step = 1;
                let enemy = null;
                while (true) {
                    const nr = r + dr * step;
                    const nc = c + dc * step;
                    if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) break;

                    const cell = this.board[nr][nc];
                    if (!cell) {
                        if (enemy) {
                            captures.push({ toR: nr, toC: nc, capR: enemy.r, capC: enemy.c });
                        } else if (!onlyCaptures) {
                            steps.push({ toR: nr, toC: nc, capR: null, capC: null });
                        }
                    } else if (cell.owner === piece.owner) {
                        break;
                    } else {
                        if (enemy) break;
                        enemy = { r: nr, c: nc };
                    }
                    step++;
                }
            }
        }

        return captures.length > 0 ? captures : (onlyCaptures ? [] : steps);
    },

    getAllMovesFor(owner) {
        let allCaptures = [];
        let allSteps = [];

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.board[r][c] && this.board[r][c].owner === owner) {
                    const moves = this.getPieceMoves(r, c, false);
                    moves.forEach(m => {
                        const item = { fromR: r, fromC: c, ...m };
                        if (m.capR !== null) allCaptures.push(item);
                        else allSteps.push(item);
                    });
                }
            }
        }
        return allCaptures.length > 0 ? allCaptures : allSteps;
    },

    onCellClick(r, c) {
        if (!this.isPlayerTurn) return;

        const move = this.validMoves.find(m => m.toR === r && m.toC === c);
        if (move && this.selected) {
            this.executeMove(this.selected.r, this.selected.c, move);
            return;
        }

        if (this.mustContinueFrom && (this.mustContinueFrom.r !== r || this.mustContinueFrom.c !== c)) {
            document.getElementById('c-status').innerText = 'Нужно продолжить взятие этой же шашкой!';
            return;
        }

        const piece = this.board[r][c];
        if (piece && piece.owner === 'player') {
            const allowed = this.getAllMovesFor('player');
            const pieceAllowed = allowed.filter(m => m.fromR === r && m.fromC === c);

            if (pieceAllowed.length === 0 && allowed.some(m => m.capR !== null)) {
                document.getElementById('c-status').innerText = 'Есть обязательное взятие! Выберите шашку, которая может бить.';
                return;
            }

            this.selected = { r, c };
            this.validMoves = pieceAllowed;
            this.render();
        }
    },

    executeMove(fromR, fromC, move) {
        const piece = this.board[fromR][fromC];
        this.board[fromR][fromC] = null;
        this.board[move.toR][move.toC] = piece;

        let captured = false;
        if (move.capR !== null) {
            this.board[move.capR][move.capC] = null;
            captured = true;
        }

        if (piece.owner === 'player' && move.toR === 0) piece.king = true;
        if (piece.owner === 'bot' && move.toR === 7) piece.king = true;

        if (captured) {
            const nextCaptures = this.getPieceMoves(move.toR, move.toC, true);
            if (nextCaptures.length > 0) {
                this.selected = { r: move.toR, c: move.toC };
                this.validMoves = nextCaptures;
                this.mustContinueFrom = { r: move.toR, c: move.toC };
                this.render();

                if (piece.owner === 'player') {
                    document.getElementById('c-status').innerText = 'Двойной удар! Продолжайте бить.';
                } else {
                    setTimeout(() => this.executeMove(move.toR, move.toC, nextCaptures[0]), 550);
                }
                return;
            }
        }

        this.selected = null;
        this.validMoves = [];
        this.mustContinueFrom = null;
        this.render();

        if (this.checkWin()) return;

        if (piece.owner === 'player') {
            this.isPlayerTurn = false;
            document.getElementById('c-status').innerText = '🤖 Бот думает...';
            setTimeout(() => this.botTurn(), 600);
        } else {
            this.isPlayerTurn = true;
            document.getElementById('c-status').innerText = 'Ваш ход!';
        }
    },

    botTurn() {
        const moves = this.getAllMovesFor('bot');
        if (moves.length === 0) return App.finishGame('win');

        moves.sort((a, b) => (b.capR !== null ? 10 : 0) + b.toR - ((a.capR !== null ? 10 : 0) + a.toR));
        const chosen = moves[0];
        this.executeMove(chosen.fromR, chosen.fromC, chosen);
    },

    checkWin() {
        let pCount = 0;
        let bCount = 0;
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.board[r][c] && this.board[r][c].owner === 'player') pCount++;
                if (this.board[r][c] && this.board[r][c].owner === 'bot') bCount++;
            }
        }

        const pEl = document.getElementById('c-player-left');
        const bEl = document.getElementById('c-bot-left');
        if (pEl) pEl.innerText = pCount;
        if (bEl) bEl.innerText = bCount;

        if (bCount === 0 || this.getAllMovesFor('bot').length === 0) {
            setTimeout(() => App.finishGame('win'), 300);
            return true;
        }
        if (pCount === 0 || this.getAllMovesFor('player').length === 0) {
            setTimeout(() => App.finishGame('lose'), 300);
            return true;
        }
        return false;
    },

    render() {
        const boardEl = document.getElementById('checkers-board');
        if (!boardEl) return;
        boardEl.innerHTML = '';

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const isDark = (r + c) % 2 === 1;
                const cell = document.createElement('div');
                cell.className = `c-cell ${isDark ? 'dark' : 'light'}`;

                if (this.validMoves.some(m => m.toR === r && m.toC === c)) {
                    cell.classList.add('hint');
                }

                const piece = this.board[r][c];
                if (piece) {
                    const pDiv = document.createElement('div');
                    pDiv.className = `c-piece ${piece.owner} ${piece.king ? 'king' : ''}`;
                    if (this.selected && this.selected.r === r && this.selected.c === c) {
                        pDiv.classList.add('selected');
                    }
                    pDiv.innerText = piece.king ? '👑' : '';
                    cell.appendChild(pDiv);
                }

                cell.onclick = () => this.onCellClick(r, c);
                boardEl.appendChild(cell);
            }
        }
    }
};
