const EruditeGame = {
    size: 15,
    targetScore: 60,
    letterPool: [
        { char: 'А', pts: 1 }, { char: 'Е', pts: 1 }, { char: 'Ё', pts: 6 }, { char: 'И', pts: 1 }, { char: 'О', pts: 1 },
        { char: 'Н', pts: 1 }, { char: 'Р', pts: 1 }, { char: 'С', pts: 1 }, { char: 'Т', pts: 1 },
        { char: 'В', pts: 2 }, { char: 'Д', pts: 2 }, { char: 'К', pts: 2 }, { char: 'Л', pts: 2 },
        { char: 'М', pts: 2 }, { char: 'П', pts: 2 }, { char: 'У', pts: 2 }, { char: 'Б', pts: 3 },
        { char: 'Г', pts: 3 }, { char: 'Ь', pts: 3 }, { char: 'Я', pts: 3 }, { char: 'З', pts: 5 },
        { char: 'Ж', pts: 5 }, { char: 'Х', pts: 5 }, { char: 'Ц', pts: 5 }, { char: 'Ч', pts: 5 },
        { char: 'Ш', pts: 8 }, { char: 'Ю', pts: 8 }, { char: 'Ф', pts: 10 }
    ],
    dictionary: [
        'КОТ', 'ДОМ', 'СОН', 'МИР', 'ЛЕС', 'НОС', 'РОТ', 'ТОК', 'СОК', 'ЛУК', 'МАК', 'РАК',
        'ЁЖ', 'МЁД', 'ОРЁЛ', 'ЛЁН', 'СЧЁТ', 'КЛЁН', 'ЗВЁЗДЫ',
        'СТОЛ', 'СТУЛ', 'МОСТ', 'СВЕТ', 'ЗВУК', 'КРУГ', 'СНЕГ', 'ГРАД', 'РЕКА', 'МОРЕ', 'ПОЛЕ',
        'КНИГА', 'СЛОВО', 'ИГРА', 'КАРТА', 'ФИШКА', 'ПОБЕДА', 'БОНУС', 'ВРЕМЯ', 'ГОРОД', 'БЕРЕГ',
        'ОКЕАН', 'ЗВЕЗДА', 'РАКЕТА', 'МАСТЕР', 'ИГРОК', 'СЕКРЕТ', 'УДАЧА', 'ЗОЛОТО', 'МОНЕТА',
        'ТАБЛИЦА', 'КОМАНДА', 'ПОДАРОК', 'БИЛЬЯРД', 'ШАШКИ', 'ДУРАК', 'ЛОТО', 'ТЫСЯЧА'
    ],

    container: null,
    board: [],
    bonusMap: {},
    rack: [],
    selectedIdx: null,
    placed: [],
    playerScore: 0,
    botScore: 0,
    isPlayerTurn: true,
    isChecking: false,
    usedWords: new Set(),

    injectStyles() {
        if (document.getElementById('erudite-board-styles')) return;
        const style = document.createElement('style');
        style.id = 'erudite-board-styles';
        style.textContent = [
            '.er-wrap { display: flex; flex-direction: column; align-items: center; gap: 10px; color: #f8fafc; }',
            '.er-hud { width: 100%; max-width: 620px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; background: rgba(15, 23, 42, 0.72); padding: 10px 14px; border-radius: 12px; font-weight: 700; font-size: 0.92rem; }',
            '.er-board-frame { width: 100%; max-width: 620px; background: #c8b294; padding: 6px; border-radius: 10px; box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35); border: 2px solid #8b6f4e; }',
            '.er-grid { display: grid; grid-template-columns: repeat(15, 1fr); gap: 2px; background: #b89f7d; }',
            '.er-cell { position: relative; aspect-ratio: 1 / 1; background: #e6d7be; border-radius: 3px; display: flex; align-items: center; justify-content: center; text-align: center; cursor: pointer; user-select: none; font-size: clamp(6px, 1.15vw, 9px); line-height: 1.05; font-weight: 700; color: #5c4b37; box-shadow: inset 0 1px 2px rgba(255,255,255,0.6), inset 0 -1px 2px rgba(92,75,55,0.25); }',
            '.er-cell.b-dl { background: #8cc466; color: #2d5418; }',
            '.er-cell.b-tl { background: #e8dc6b; color: #695c0c; }',
            '.er-cell.b-dw, .er-cell.b-center { background: #8cc2de; color: #1b4f6b; }',
            '.er-cell.b-tw { background: #e07b67; color: #611d11; }',
            '.er-tile { position: absolute; inset: 0; background: linear-gradient(160deg, #2d2d2d 0%, #0d0d0d 100%); color: #ffffff; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-size: clamp(11px, 2.2vw, 19px); font-weight: 800; box-shadow: inset 0 1px 1px rgba(255,255,255,0.28), 0 1px 2px rgba(0,0,0,0.6); }',
            '.er-tile.draft { outline: 2px solid #fde047; outline-offset: -2px; }',
            '.er-val { position: absolute; right: 2px; bottom: 1px; font-size: clamp(6px, 1vw, 9px); font-weight: 700; color: #e2e8f0; line-height: 1; }',
            '.er-rack { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; padding: 8px 12px; background: #5c3a21; border-radius: 10px; border: 2px solid #3f2614; min-height: 54px; }',
            '.er-rack-tile { position: relative; width: 38px; height: 38px; background: linear-gradient(160deg, #333333 0%, #0b0b0b 100%); color: #ffffff; border: 2px solid #525252; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; font-weight: 800; cursor: pointer; user-select: none; }',
            '.er-rack-tile.selected { border-color: #fde047; transform: translateY(-5px); box-shadow: 0 6px 12px rgba(253, 224, 71, 0.35); }',
            '.er-rack-tile .er-val { right: 4px; bottom: 2px; font-size: 0.65rem; }',
            '.er-controls { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }',
            '.er-status { font-size: 0.9rem; color: #fef08a; font-weight: 700; min-height: 20px; text-align: center; }'
        ].join('\n');
        document.head.appendChild(style);
    },

    buildBonusMap() {
        const map = {};
        const setSym = (pairs, type) => {
            pairs.forEach(([r, c]) => {
                const coords = [
                    [r, c], [r, 14 - c], [14 - r, c], [14 - r, 14 - c],
                    [c, r], [c, 14 - r], [14 - c, r], [14 - c, 14 - r]
                ];
                coords.forEach(([rr, cc]) => {
                    map[rr + ',' + cc] = type;
                });
            });
        };
        setSym([[0, 0], [0, 7]], 'tw');
        setSym([[1, 1], [2, 2], [3, 3], [4, 4]], 'dw');
        setSym([[1, 5], [5, 5]], 'tl');
        setSym([[0, 3], [2, 6], [3, 7], [6, 6]], 'dl');
        map['7,7'] = 'center';
        return map;
    },

    ptsForChar(ch) {
        const found = this.letterPool.find(item => item.char === ch);
        return found ? found.pts : 1;
    },

    start(container) {
        this.injectStyles();
        this.container = container;
        this.board = Array.from({ length: this.size }, () => Array(this.size).fill(null));
        this.bonusMap = this.buildBonusMap();
        this.rack = [];
        this.selectedIdx = null;
        this.placed = [];
        this.playerScore = 0;
        this.botScore = 0;
        this.isPlayerTurn = true;
        this.isChecking = false;
        this.usedWords = new Set();

        const pAvatar = (App.accountData && App.accountData.avatar) || '👤';
        const pName = (App.accountData && App.accountData.displayName) || 'Вы';

        container.innerHTML = [
            '<div class="er-wrap">',
                '<div class="er-hud">',
                    '<div>' + pAvatar + ' ' + pName + ': <strong id="e-player-score" style="color: #fde047;">0</strong> / ' + this.targetScore + '</div>',
                    '<div>🤖 Бот: <strong id="e-bot-score" style="color: #38bdf8;">0</strong> / ' + this.targetScore + '</div>',
                '</div>',
                '<div class="er-board-frame"><div class="er-grid" id="e-grid"></div></div>',
                '<div class="er-status" id="e-status">Выберите букву снизу и поставьте на поле (первое слово — через ★).</div>',
                '<div class="er-rack" id="e-rack"></div>',
                '<div class="er-controls">',
                    '<button type="button" class="secondary" onclick="EruditeGame.clearSelection()">Убрать буквы</button>',
                    '<button type="button" class="secondary" onclick="EruditeGame.shuffleRack()">Обновить буквы (-2 очк.)</button>',
                    '<button type="button" id="e-submit-btn" onclick="EruditeGame.submitWord()">Подать слово</button>',
                '</div>',
            '</div>'
        ].join('');

        this.refillRack();
        this.render();
    },

    refillRack() {
        while (this.rack.length < 10) {
            const rnd = this.letterPool[Math.floor(Math.random() * this.letterPool.length)];
            this.rack.push({ char: rnd.char, pts: rnd.pts });
        }
    },

    isBoardEmpty() {
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] && !this.board[r][c].draft) return false;
            }
        }
        return true;
    },

    bonusLabel(type) {
        if (type === 'dl') return 'Буква<br>×2';
        if (type === 'tl') return 'Буква<br>×3';
        if (type === 'dw') return 'Слово<br>×2';
        if (type === 'tw') return 'Слово<br>×3';
        if (type === 'center') return '★';
        return '';
    },

    setStatus(text) {
        const el = document.getElementById('e-status');
        if (el) el.innerText = text;
    },

    toggleTile(idx) {
        if (!this.isPlayerTurn || this.isChecking) return;
        this.selectedIdx = this.selectedIdx === idx ? null : idx;
        this.render();
    },

    onCellClick(r, c) {
        if (!this.isPlayerTurn || this.isChecking) return;
        const cell = this.board[r][c];
        if (cell && cell.draft) {
            this.rack.push({ char: cell.char, pts: cell.pts });
            this.board[r][c] = null;
            this.placed = this.placed.filter(p => !(p.r === r && p.c === c));
            this.render();
            return;
        }
        if (cell || this.selectedIdx === null) return;
        const tile = this.rack.splice(this.selectedIdx, 1)[0];
        this.selectedIdx = null;
        this.board[r][c] = { char: tile.char, pts: tile.pts, draft: true };
        this.placed.push({ r: r, c: c, char: tile.char, pts: tile.pts });
        this.render();
    },

    clearSelection() {
        if (this.isChecking) return;
        this.placed.forEach(p => {
            this.board[p.r][p.c] = null;
            this.rack.push({ char: p.char, pts: p.pts });
        });
        this.placed = [];
        this.selectedIdx = null;
        this.render();
    },

    shuffleRack() {
        if (!this.isPlayerTurn || this.isChecking) return;
        this.clearSelection();
        this.playerScore = Math.max(0, this.playerScore - 2);
        this.rack = [];
        this.selectedIdx = null;
        this.refillRack();
        this.setStatus('Вы обновили набор букв (-2 очка).');
        this.render();
    },

    async checkWordExists(word) {
        const upperWord = word.toUpperCase();
        if (this.dictionary.includes(upperWord)) return true;

        const lowerWord = word.toLowerCase();
        try {
            const host = 'ru' + '.wiktionary' + '.org';
            const path = '/w/api.php?action=query&titles=';
            const params = '&format=json&origin=*';
            const url = 'https://' + host + path + encodeURIComponent(lowerWord) + params;

            const response = await fetch(url);
            if (!response.ok) return false;
            const data = await response.json();
            const pages = data.query && data.query.pages;
            if (!pages) return false;

            return !Object.prototype.hasOwnProperty.call(pages, '-1');
        } catch (err) {
            return this.dictionary.includes(upperWord);
        }
    },

    collectLine(r, c, dr, dc) {
        let sr = r;
        let sc = c;
        while (sr - dr >= 0 && sr - dr < this.size && sc - dc >= 0 && sc - dc < this.size && this.board[sr - dr][sc - dc]) {
            sr -= dr;
            sc -= dc;
        }
        const cells = [];
        let rr = sr;
        let cc = sc;
        while (rr >= 0 && rr < this.size && cc >= 0 && cc < this.size && this.board[rr][cc]) {
            const t = this.board[rr][cc];
            cells.push({ r: rr, c: cc, char: t.char, pts: t.pts, isNew: Boolean(t.draft) });
            rr += dr;
            cc += dc;
        }
        return cells;
    },

    scoreLine(cells) {
        let sum = 0;
        let wordMult = 1;
        cells.forEach(cell => {
            if (cell.isNew) {
                const bonus = this.bonusMap[cell.r + ',' + cell.c];
                if (bonus === 'dl') sum += cell.pts * 2;
                else if (bonus === 'tl') sum += cell.pts * 3;
                else {
                    sum += cell.pts;
                    if (bonus === 'dw' || bonus === 'center') wordMult *= 2;
                    if (bonus === 'tw') wordMult *= 3;
                }
            } else {
                sum += cell.pts;
            }
        });
        return sum * wordMult;
    },

    async submitWord() {
        if (!this.isPlayerTurn || this.isChecking) return;
        if (this.placed.length === 0) {
            return this.setStatus('Сначала выложите буквы на поле!');
        }

        const sameRow = this.placed.every(p => p.r === this.placed[0].r);
        const sameCol = this.placed.every(p => p.c === this.placed[0].c);
        if (!sameRow && !sameCol) {
            return this.setStatus('Буквы должны идти в одну строку или один столбец!');
        }

        const dr = sameRow ? 0 : 1;
        const dc = sameRow ? 1 : 0;
        const sorted = this.placed.slice().sort((a, b) => (dr ? a.r - b.r : a.c - b.c));
        const first = sorted[0];
        const last = sorted[sorted.length - 1];

        for (let r = first.r, c = first.c; r <= last.r && c <= last.c; r += dr, c += dc) {
            if (!this.board[r][c]) {
                return this.setStatus('Между буквами слова не должно быть пустых клеток!');
            }
        }

        if (this.isBoardEmpty()) {
            const coversCenter = this.placed.some(p => p.r === 7 && p.c === 7);
            if (!coversCenter || this.placed.length < 2) {
                return this.setStatus('Первое слово должно быть от 2 букв и проходить через ★!');
            }
        } else {
            const touches = this.placed.some(p => {
                const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
                return dirs.some(([yr, xc]) => {
                    const nr = p.r + yr;
                    const nc = p.c + xc;
                    return nr >= 0 && nr < this.size && nc >= 0 && nc < this.size &&
                        this.board[nr][nc] && !this.board[nr][nc].draft;
                });
            });
            if (!touches) {
                return this.setStatus('Новое слово должно касаться уже стоящих букв!');
            }
        }

        const lines = [];
        const mainLine = this.collectLine(first.r, first.c, dr, dc);
        if (mainLine.length >= 2) lines.push(mainLine);
        this.placed.forEach(p => {
            const cross = this.collectLine(p.r, p.c, dc, dr);
            if (cross.length >= 2) lines.push(cross);
        });

        if (lines.length === 0) {
            return this.setStatus('Слово должно состоять минимум из 2 букв!');
        }

        const mainWord = mainLine.map(c => c.char).join('');
        for (const line of lines) {
            const w = line.map(c => c.char).join('');
            if (this.usedWords.has(w)) {
                return this.setStatus('Слово «' + w + '» уже использовалось в этой партии!');
            }
        }

        this.isChecking = true;
        const btn = document.getElementById('e-submit-btn');
        if (btn) {
            btn.disabled = true;
            btn.innerText = 'Проверяем...';
        }
        this.setStatus('Проверяем слово «' + mainWord + '» по словарю...');

        for (const line of lines) {
            const w = line.map(c => c.char).join('');
            const exists = await this.checkWordExists(w);
            if (!exists) {
                this.isChecking = false;
                if (btn) {
                    btn.disabled = false;
                    btn.innerText = 'Подать слово';
                }
                return this.setStatus('❌ Слова «' + w + '» нет в русском словаре! Попробуйте другое.');
            }
        }

        this.isChecking = false;
        if (btn) {
            btn.disabled = false;
            btn.innerText = 'Подать слово';
        }

        let wordPts = lines.reduce((sum, line) => sum + this.scoreLine(line), 0);
        if (mainWord.length >= 4) wordPts += 4;
        if (mainWord.length >= 6) wordPts += 8;

        lines.forEach(line => this.usedWords.add(line.map(c => c.char).join('')));
        this.placed.forEach(p => {
            this.board[p.r][p.c].draft = false;
        });
        this.placed = [];
        this.playerScore += wordPts;
        this.refillRack();

        this.setStatus('✅ Слово «' + mainWord + '» принято (+' + wordPts + ' очк.)! Ход бота...');
        this.render();

        if (this.playerScore >= this.targetScore) {
            return setTimeout(() => App.finishGame('win'), 400);
        }

        this.isPlayerTurn = false;
        setTimeout(() => this.botTurn(), 900);
    },

    findBotPlacement() {
        const candidates = this.dictionary.filter(w => !this.usedWords.has(w));
        for (let i = candidates.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = candidates[i];
            candidates[i] = candidates[j];
            candidates[j] = tmp;
        }

        if (this.isBoardEmpty()) {
            const word = candidates[0] || 'СЛОВО';
            const sc = 7 - Math.floor(word.length / 2);
            return { word: word, r: 7, c: sc, dr: 0, dc: 1 };
        }

        for (const word of candidates) {
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    if (!this.board[r][c]) continue;
                    const anchor = this.board[r][c].char;
                    for (let k = 0; k < word.length; k++) {
                        if (word[k] !== anchor) continue;
                        for (const [dr, dc] of [[0, 1], [1, 0]]) {
                            const sr = r - dr * k;
                            const sc = c - dc * k;
                            const er = sr + dr * (word.length - 1);
                            const ec = sc + dc * (word.length - 1);
                            if (sr < 0 || sc < 0 || er >= this.size || ec >= this.size) continue;
                            if (sr - dr >= 0 && sc - dc >= 0 && this.board[sr - dr][sc - dc]) continue;
                            if (er + dr < this.size && ec + dc < this.size && this.board[er + dr][ec + dc]) continue;

                            let ok = true;
                            let placedAny = false;
                            for (let m = 0; m < word.length; m++) {
                                const rr = sr + dr * m;
                                const cc = sc + dc * m;
                                if (this.board[rr][cc]) {
                                    if (this.board[rr][cc].char !== word[m]) {
                                        ok = false;
                                        break;
                                    }
                                } else {
                                    if (this.collectLine(rr, cc, dc, dr).length > 0) {
                                        ok = false;
                                        break;
                                    }
                                    placedAny = true;
                                }
                            }
                            if (ok && placedAny) {
                                return { word: word, r: sr, c: sc, dr: dr, dc: dc };
                            }
                        }
                    }
                }
            }
        }
        return null;
    },

    botTurn() {
        const move = this.findBotPlacement();
        if (!move) {
            this.isPlayerTurn = true;
            this.setStatus('🤖 Бот пропустил ход. Ваш ход!');
            this.render();
            return;
        }

        for (let i = 0; i < move.word.length; i++) {
            const rr = move.r + move.dr * i;
            const cc = move.c + move.dc * i;
            if (!this.board[rr][cc]) {
                const ch = move.word[i];
                this.board[rr][cc] = { char: ch, pts: this.ptsForChar(ch), draft: true };
            }
        }

        const botPts = this.scoreLine(this.collectLine(move.r, move.c, move.dr, move.dc));
        for (let i = 0; i < move.word.length; i++) {
            const rr = move.r + move.dr * i;
            const cc = move.c + move.dc * i;
            this.board[rr][cc].draft = false;
        }

        this.usedWords.add(move.word);
        this.botScore += botPts;
        this.rack.splice(0, 2);
        this.refillRack();

        this.setStatus('🤖 Бот составил слово «' + move.word + '» (+' + botPts + ' очк.). Ваш ход!');
        this.isPlayerTurn = true;
        this.render();

        if (this.botScore >= this.targetScore) {
            setTimeout(() => App.finishGame('lose'), 400);
        }
    },

    render() {
        document.getElementById('e-player-score').innerText = this.playerScore;
        document.getElementById('e-bot-score').innerText = this.botScore;

        const grid = document.getElementById('e-grid');
        grid.innerHTML = '';
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                const cell = document.createElement('div');
                const bType = this.bonusMap[r + ',' + c] || '';
                cell.className = 'er-cell' + (bType ? ' b-' + bType : '');
                const item = this.board[r][c];
                if (!item && bType) {
                    cell.innerHTML = this.bonusLabel(bType);
                }
                if (item) {
                    const tile = document.createElement('div');
                    tile.className = 'er-tile' + (item.draft ? ' draft' : '');
                    tile.textContent = item.char;
                    const val = document.createElement('span');
                    val.className = 'er-val';
                    val.textContent = item.pts;
                    tile.appendChild(val);
                    cell.appendChild(tile);
                }
                cell.onclick = () => this.onCellClick(r, c);
                grid.appendChild(cell);
            }
        }

        const rackEl = document.getElementById('e-rack');
        rackEl.innerHTML = '';
        this.rack.forEach((tile, idx) => {
            const div = document.createElement('div');
            div.className = 'er-rack-tile' + (idx === this.selectedIdx ? ' selected' : '');
            div.textContent = tile.char;
            const val = document.createElement('span');
            val.className = 'er-val';
            val.textContent = tile.pts;
            div.appendChild(val);
            div.onclick = () => this.toggleTile(idx);
            rackEl.appendChild(div);
        });
    }
};
