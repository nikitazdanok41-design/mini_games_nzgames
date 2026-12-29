const EruditeGame = {
    size: 15,
    targetScore: 60,
    bagSpec: new Array(
        { char: 'А', pts: 1, count: 8 }, { char: 'Б', pts: 3, count: 2 }, { char: 'В', pts: 1, count: 4 },
        { char: 'Г', pts: 3, count: 2 }, { char: 'Д', pts: 2, count: 4 }, { char: 'Е', pts: 1, count: 9 },
        { char: 'Ж', pts: 5, count: 1 }, { char: 'З', pts: 5, count: 2 }, { char: 'И', pts: 1, count: 5 },
        { char: 'Й', pts: 4, count: 1 }, { char: 'К', pts: 2, count: 4 }, { char: 'Л', pts: 2, count: 4 },
        { char: 'М', pts: 2, count: 3 }, { char: 'Н', pts: 1, count: 5 }, { char: 'О', pts: 1, count: 10 },
        { char: 'П', pts: 2, count: 4 }, { char: 'Р', pts: 1, count: 5 }, { char: 'С', pts: 1, count: 5 },
        { char: 'Т', pts: 1, count: 5 }, { char: 'У', pts: 2, count: 4 }, { char: 'Ф', pts: 10, count: 1 },
        { char: 'Х', pts: 5, count: 1 }, { char: 'Ц', pts: 5, count: 1 }, { char: 'Ч', pts: 5, count: 1 },
        { char: 'Ш', pts: 8, count: 1 }, { char: 'Щ', pts: 10, count: 1 }, { char: 'Ъ', pts: 10, count: 1 },
        { char: 'Ы', pts: 4, count: 2 }, { char: 'Ь', pts: 3, count: 2 }, { char: 'Э', pts: 8, count: 1 },
        { char: 'Ю', pts: 8, count: 1 }, { char: 'Я', pts: 3, count: 2 }
    ),
    dictionary: new Array(
        'КОТ', 'ДОМ', 'СОН', 'МИР', 'ЛЕС', 'НОС', 'РОТ', 'ТОК', 'СОК', 'ЛУК', 'МАК', 'РАК',
        'ЕЖ', 'МЕД', 'ОРЕЛ', 'ЛЕН', 'СЧЕТ', 'КЛЕН', 'КОТЫ',
        'СТОЛ', 'СТУЛ', 'МОСТ', 'СВЕТ', 'ЗВУК', 'КРУГ', 'СНЕГ', 'ГРАД', 'РЕКА', 'МОРЕ', 'ПОЛЕ',
        'КНИГА', 'СЛОВО', 'ИГРА', 'КАРТА', 'ФИШКА', 'ПОБЕДА', 'БОНУС', 'ВРЕМЯ', 'ГОРОД', 'БЕРЕГ',
        'ОКЕАН', 'ЗВЕЗДА', 'РАКЕТА', 'МАСТЕР', 'ИГРОК', 'СЕКРЕТ', 'УДАЧА', 'ЗОЛОТО', 'МОНЕТА',
        'ТАБЛИЦА', 'КОМАНДА', 'ПОДАРОК', 'БИЛЬЯРД', 'ШАШКИ', 'ДУРАК', 'ЛОТО', 'ТЫСЯЧА'
    ),

    container: null,
    board: new Array(),
    bonusMap: {},
    bag: new Array(),
    rack: new Array(),
    botRack: new Array(),
    selectedIdx: null,
    swapSet: new Set(),
    placed: new Array(),
    playerScore: 0,
    botScore: 0,
    isPlayerTurn: true,
    isChecking: false,
    usedWords: new Set(),

    norm(word) {
        return word.toUpperCase().replace(/Ё/g, 'Е');
    },

    injectStyles() {
        if (document.getElementById('erudite-board-styles')) return;
        const style = document.createElement('style');
        style.id = 'erudite-board-styles';
        style.textContent =
            '.er-wrap { display: flex; flex-direction: column; align-items: center; gap: 10px; color: #f8fafc; }' +
            '.er-hud { width: 100%; max-width: 620px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; background: rgba(15, 23, 42, 0.72); padding: 10px 14px; border-radius: 12px; font-weight: 700; font-size: 0.9rem; }' +
            '.er-board-frame { width: 100%; max-width: 620px; background: #c8b294; padding: 6px; border-radius: 10px; box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35); border: 2px solid #8b6f4e; }' +
            '.er-grid { display: grid; grid-template-columns: repeat(15, 1fr); gap: 2px; background: #b89f7d; }' +
            '.er-cell { position: relative; aspect-ratio: 1 / 1; background: #e6d7be; border-radius: 3px; display: flex; align-items: center; justify-content: center; text-align: center; cursor: pointer; user-select: none; font-size: clamp(6px, 1.15vw, 9px); line-height: 1.05; font-weight: 700; color: #5c4b37; box-shadow: inset 0 1px 2px rgba(255,255,255,0.6), inset 0 -1px 2px rgba(92,75,55,0.25); }' +
            '.er-cell.b-dl { background: #8cc466; color: #2d5418; }' +
            '.er-cell.b-tl { background: #e8dc6b; color: #695c0c; }' +
            '.er-cell.b-dw, .er-cell.b-center { background: #8cc2de; color: #1b4f6b; }' +
            '.er-cell.b-tw { background: #e07b67; color: #611d11; }' +
            '.er-tile { position: absolute; inset: 0; background: linear-gradient(160deg, #2d2d2d 0%, #0d0d0d 100%); color: #ffffff; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-size: clamp(11px, 2.2vw, 19px); font-weight: 800; box-shadow: inset 0 1px 1px rgba(255,255,255,0.28), 0 1px 2px rgba(0,0,0,0.6); }' +
            '.er-tile.draft { outline: 2px solid #fde047; outline-offset: -2px; }' +
            '.er-val { position: absolute; right: 2px; bottom: 1px; font-size: clamp(6px, 1vw, 9px); font-weight: 700; color: #e2e8f0; line-height: 1; }' +
            '.er-rack { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; padding: 8px 12px; background: #5c3a21; border-radius: 10px; border: 2px solid #3f2614; min-height: 54px; }' +
            '.er-rack-tile { position: relative; width: 40px; height: 40px; background: linear-gradient(160deg, #333333 0%, #0b0b0b 100%); color: #ffffff; border: 2px solid #525252; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 1.12rem; font-weight: 800; cursor: pointer; user-select: none; }' +
            '.er-rack-tile.selected { border-color: #fde047; transform: translateY(-5px); box-shadow: 0 6px 12px rgba(253, 224, 71, 0.35); }' +
            '.er-rack-tile.swap-mark { border-color: #38bdf8; box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.45); }' +
            '.er-rack-tile .er-val { right: 4px; bottom: 2px; font-size: 0.65rem; }' +
            '.er-controls { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }' +
            '.er-status { font-size: 0.9rem; color: #fef08a; font-weight: 700; min-height: 20px; text-align: center; }';
        document.head.appendChild(style);
    },

    buildBonusMap() {
        const map = {};
        const setSym = (pairs, type) => {
            pairs.forEach(pair => {
                const r = pair.r;
                const c = pair.c;
                const coords = new Array(
                    { r: r, c: c }, { r: r, c: 14 - c }, { r: 14 - r, c: c }, { r: 14 - r, c: 14 - c },
                    { r: c, c: r }, { r: c, c: 14 - r }, { r: 14 - c, c: r }, { r: 14 - c, c: 14 - r }
                );
                coords.forEach(pt => {
                    map[pt.r + ',' + pt.c] = type;
                });
            });
        };
        setSym(new Array({ r: 0, c: 0 }, { r: 0, c: 7 }), 'tw');
        setSym(new Array({ r: 1, c: 1 }, { r: 2, c: 2 }, { r: 3, c: 3 }, { r: 4, c: 4 }), 'dw');
        setSym(new Array({ r: 1, c: 5 }, { r: 5, c: 5 }), 'tl');
        setSym(new Array({ r: 0, c: 3 }, { r: 2, c: 6 }, { r: 3, c: 7 }, { r: 6, c: 6 }), 'dl');
        map['7,7'] = 'center';
        return map;
    },

    ptsForChar(ch) {
        const normCh = this.norm(ch);
        const found = this.bagSpec.find(item => item.char === normCh);
        return found ? found.pts : 1;
    },

    buildBag() {
        const list = new Array();
        this.bagSpec.forEach(item => {
            for (let i = 0; i < item.count; i++) {
                list.push({ char: item.char, pts: item.pts });
            }
        });
        for (let i = list.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = list.at(i);
            list.splice(i, 1, list.at(j));
            list.splice(j, 1, tmp);
        }
        return list;
    },

    start(container) {
        this.injectStyles();
        this.container = container;
        this.board = Array.from({ length: this.size }, () => Array(this.size).fill(null));
        this.bonusMap = this.buildBonusMap();
        this.bag = this.buildBag();
        this.rack = new Array();
        this.botRack = new Array();
        this.selectedIdx = null;
        this.swapSet = new Set();
        this.placed = new Array();
        this.playerScore = 0;
        this.botScore = 0;
        this.isPlayerTurn = true;
        this.isChecking = false;
        this.usedWords = new Set();

        const pAvatar = (typeof App !== 'undefined' && App.accountData && App.accountData.avatar) || '👤';
        const pName = (typeof App !== 'undefined' && App.accountData && App.accountData.displayName) || 'Вы';

        container.innerHTML =
            '<div class="er-wrap">' +
                '<div class="er-hud">' +
                    '<div>' + pAvatar + ' ' + pName + ': <strong id="e-player-score" style="color: #fde047;">0</strong> / ' + this.targetScore + '</div>' +
                    '<div>В мешке: <strong id="e-bag-count">102</strong></div>' +
                    '<div>🤖 Бот: <strong id="e-bot-score" style="color: #38bdf8;">0</strong> / ' + this.targetScore + '</div>' +
                '</div>' +
                '<div class="er-board-frame"><div class="er-grid" id="e-grid"></div></div>' +
                '<div class="er-status" id="e-status">Выложите первое слово в линию через центр ★ (Е и Ё равны).</div>' +
                '<div class="er-rack" id="e-rack"></div>' +
                '<div class="er-controls">' +
                    '<button type="button" class="secondary" onclick="EruditeGame.clearSelection()">Убрать буквы</button>' +
                    '<button type="button" class="secondary" onclick="EruditeGame.toggleSwapMark()">Отметить на обмен</button>' +
                    '<button type="button" class="secondary" onclick="EruditeGame.exchangeTiles()">Обменять и пас</button>' +
                    '<button type="button" id="e-submit-btn" onclick="EruditeGame.submitWord()">Подать слово</button>' +
                '</div>' +
            '</div>';

        this.refillRack(this.rack, true);
        this.refillRack(this.botRack, false);
        this.render();
    },
    canBuildWord(word, rackList) {
        const pool = rackList.map(t => this.norm(t.char));
        const target = this.norm(word);
        for (let i = 0; i < target.length; i++) {
            const idx = pool.indexOf(target.charAt(i));
            if (idx === -1) return false;
            pool.splice(idx, 1);
        }
        return true;
    },

    pullCharFromBag(ch) {
        const normCh = this.norm(ch);
        const idx = this.bag.findIndex(t => t.char === normCh);
        if (idx === -1) return null;
        return this.bag.splice(idx, 1).at(0);
    },

    refillRack(targetRack, ensureWord) {
        if (ensureWord && this.bag.length > 0) {
            const unused = this.dictionary.filter(w => !this.usedWords.has(this.norm(w)) && w.length <= 7);
            const hasPlayable = unused.some(w => this.canBuildWord(w, targetRack));
            if (!hasPlayable && unused.length > 0) {
                const shuffled = unused.slice().sort(() => Math.random() - 0.5);
                for (const word of shuffled) {
                    const temp = targetRack.map(t => this.norm(t.char));
                    const missing = new Array();
                    for (let i = 0; i < word.length; i++) {
                        const ch = this.norm(word.charAt(i));
                        const idx = temp.indexOf(ch);
                        if (idx !== -1) temp.splice(idx, 1);
                        else missing.push(ch);
                    }
                    if (targetRack.length + missing.length <= 7 && missing.length <= this.bag.length) {
                        const copyBag = this.bag.map(t => t.char);
                        let allInBag = true;
                        for (const ch of missing) {
                            const bIdx = copyBag.indexOf(ch);
                            if (bIdx === -1) {
                                allInBag = false;
                                break;
                            }
                            copyBag.splice(bIdx, 1);
                        }
                        if (allInBag) {
                            missing.forEach(ch => {
                                const picked = this.pullCharFromBag(ch);
                                if (picked) targetRack.push(picked);
                            });
                            break;
                        }
                    }
                }
            }
        }

        while (targetRack.length < 7 && this.bag.length > 0) {
            targetRack.push(this.bag.pop());
        }
    },

    isBoardEmpty() {
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                const cell = this.board.at(r).at(c);
                if (cell && !cell.draft) return false;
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

    toggleSwapMark() {
        if (!this.isPlayerTurn || this.isChecking) return;
        if (this.selectedIdx === null) {
            return this.setStatus('Сначала нажмите на букву на подставке, затем «Отметить на обмен».');
        }
        if (this.swapSet.has(this.selectedIdx)) this.swapSet.delete(this.selectedIdx);
        else this.swapSet.add(this.selectedIdx);
        this.selectedIdx = null;
        this.render();
    },

    onCellClick(r, c) {
        if (!this.isPlayerTurn || this.isChecking) return;
        const cell = this.board.at(r).at(c);
        if (cell && cell.draft) {
            this.rack.push({ char: cell.char, pts: cell.pts });
            this.board.at(r).splice(c, 1, null);
            this.placed = this.placed.filter(p => !(p.r === r && p.c === c));
            this.swapSet.clear();
            this.render();
            return;
        }
        if (cell || this.selectedIdx === null) return;
        const tile = this.rack.splice(this.selectedIdx, 1).at(0);
        this.selectedIdx = null;
        this.swapSet.clear();
        this.board.at(r).splice(c, 1, { char: tile.char, pts: tile.pts, draft: true });
        this.placed.push({ r: r, c: c, char: tile.char, pts: tile.pts });
        this.render();
    },

    clearSelection() {
        if (this.isChecking) return;
        this.placed.forEach(p => {
            this.board.at(p.r).splice(p.c, 1, null);
            this.rack.push({ char: p.char, pts: p.pts });
        });
        this.placed = new Array();
        this.selectedIdx = null;
        this.swapSet.clear();
        this.render();
    },

    exchangeTiles() {
        if (!this.isPlayerTurn || this.isChecking) return;
        this.clearSelection();
        if (this.bag.length === 0) {
            return this.setStatus('Мешок пуст — менять больше нечего.');
        }

        const indices = this.swapSet.size > 0
            ? Array.from(this.swapSet).sort((a, b) => b - a)
            : this.rack.map((_, i) => i).reverse();

        const returned = new Array();
        indices.forEach(idx => {
            if (idx >= 0 && idx < this.rack.length) {
                returned.push(this.rack.splice(idx, 1).at(0));
            }
        });
        this.swapSet.clear();
        this.selectedIdx = null;

        this.refillRack(this.rack, false);
        returned.forEach(t => this.bag.push(t));
        for (let i = this.bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = this.bag.at(i);
            this.bag.splice(i, 1, this.bag.at(j));
            this.bag.splice(j, 1, tmp);
        }

        this.isPlayerTurn = false;
        this.setStatus('Обменено букв: ' + returned.length + '. Ход переходит боту...');
        this.render();
        setTimeout(() => this.botTurn(), 800);
    },
    async queryWiktionary(titleLower) {
        const host = 'ru' + '.wiktionary' + '.org';
        const path = '/w/api.php?action=query&titles=';
        const params = '&format=json&origin=*';
        const url = 'https://' + host + path + encodeURIComponent(titleLower) + params;
        const response = await fetch(url);
        if (!response.ok) return false;
        const data = await response.json();
        const pages = data.query && data.query.pages;
        if (!pages) return false;
        return !Object.prototype.hasOwnProperty.call(pages, '-1');
    },

    async checkWordExists(word) {
        const normWord = this.norm(word);
        if (this.dictionary.some(w => this.norm(w) === normWord)) return true;

        const lower = normWord.toLowerCase();
        try {
            if (await this.queryWiktionary(lower)) return true;
            const ePositions = new Array();
            for (let i = 0; i < lower.length; i++) {
                if (lower.charAt(i) === 'е') ePositions.push(i);
            }
            for (const pos of ePositions) {
                const variant = lower.slice(0, pos) + 'ё' + lower.slice(pos + 1);
                if (await this.queryWiktionary(variant)) return true;
            }
            return false;
        } catch (err) {
            return this.dictionary.some(w => this.norm(w) === normWord);
        }
    },

    collectLine(r, c, dr, dc) {
        let sr = r;
        let sc = c;
        while (sr - dr >= 0 && sr - dr < this.size && sc - dc >= 0 && sc - dc < this.size && this.board.at(sr - dr).at(sc - dc)) {
            sr -= dr;
            sc -= dc;
        }
        const cells = new Array();
        let rr = sr;
        let cc = sc;
        while (rr >= 0 && rr < this.size && cc >= 0 && cc < this.size && this.board.at(rr).at(cc)) {
            const t = this.board.at(rr).at(cc);
            cells.push({ r: rr, c: cc, char: t.char, pts: t.pts, isNew: Boolean(t.draft) });
            rr += dr;
            cc += dc;
        }
        return cells;
    },

    scoreCells(cells) {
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

        const firstP = this.placed.at(0);
        const sameRow = this.placed.every(p => p.r === firstP.r);
        const sameCol = this.placed.every(p => p.c === firstP.c);
        if (!sameRow && !sameCol) {
            return this.setStatus('Все новые буквы нужно выложить в одну линию — по горизонтали или вертикали!');
        }

        const dr = sameRow ? 0 : 1;
        const dc = sameRow ? 1 : 0;
        const sorted = this.placed.slice().sort((a, b) => (dr ? a.r - b.r : a.c - b.c));
        const start = sorted.at(0);
        const end = sorted.at(sorted.length - 1);

        for (let r = start.r, c = start.c; r <= end.r && c <= end.c; r += dr, c += dc) {
            if (!this.board.at(r).at(c)) {
                return this.setStatus('Между буквами слова не должно быть пустых клеток!');
            }
        }

        if (this.isBoardEmpty()) {
            const coversCenter = this.placed.some(p => p.r === 7 && p.c === 7);
            if (!coversCenter) {
                return this.setStatus('Первое слово обязательно должно проходить через центральную клетку ★!');
            }
        } else {
            const dirs = new Array(
                { yr: 1, xc: 0 }, { yr: -1, xc: 0 },
                { yr: 0, xc: 1 }, { yr: 0, xc: -1 }
            );
            const touches = this.placed.some(p =>
                dirs.some(d => {
                    const nr = p.r + d.yr;
                    const nc = p.c + d.xc;
                    return nr >= 0 && nr < this.size && nc >= 0 && nc < this.size &&
                        this.board.at(nr).at(nc) && !this.board.at(nr).at(nc).draft;
                })
            );
            if (!touches) {
                return this.setStatus('Новое слово должно соприкасаться с уже выложенными буквами!');
            }
        }

        const formedLines = new Array();
        const mainLine = this.collectLine(start.r, start.c, dr, dc);
        if (mainLine.length >= 2) formedLines.push(mainLine);

        this.placed.forEach(p => {
            const cross = this.collectLine(p.r, p.c, dc, dr);
            if (cross.length >= 2) formedLines.push(cross);
        });

        if (formedLines.length === 0) {
            return this.setStatus('Слово должно состоять минимум из 2 букв!');
        }

        const formedNames = new Set();
        for (const line of formedLines) {
            const w = this.norm(line.map(c => c.char).join(''));
            if (this.usedWords.has(w) || formedNames.has(w)) {
                return this.setStatus('Слово «' + w + '» уже есть на поле!');
            }
            formedNames.add(w);
        }

        this.isChecking = true;
        const btn = document.getElementById('e-submit-btn');
        if (btn) {
            btn.disabled = true;
            btn.innerText = 'Проверяем...';
        }
        const mainWord = this.norm(formedLines.at(0).map(c => c.char).join(''));
        this.setStatus('Проверяем слово «' + mainWord + '» по словарю...');

        for (const w of formedNames) {
            const exists = await this.checkWordExists(w);
            if (!exists) {
                this.isChecking = false;
                if (btn) {
                    btn.disabled = false;
                    btn.innerText = 'Подать слово';
                }
                return this.setStatus('❌ Слово «' + w + '» не найдено — поправьте ход, фишки не пропали.');
            }
        }

        this.isChecking = false;
        if (btn) {
            btn.disabled = false;
            btn.innerText = 'Подать слово';
        }

        let gained = formedLines.reduce((acc, line) => acc + this.scoreCells(line), 0);
        if (this.placed.length === 7) gained += 15;

        formedNames.forEach(w => this.usedWords.add(w));
        this.placed.forEach(p => {
            this.board.at(p.r).at(p.c).draft = false;
        });
        const usedAll = this.placed.length === 7;
        this.placed = new Array();
        this.playerScore += gained;
        this.refillRack(this.rack, true);

        this.setStatus('✅ Принято: «' + mainWord + '» (+' + gained + ' очк.' + (usedAll ? ', бонус +15 за 7 фишек!' : '') + ')');
        this.render();

        if (this.playerScore >= this.targetScore) {
            return setTimeout(() => App.finishGame('win'), 400);
        }

        this.isPlayerTurn = false;
        setTimeout(() => this.botTurn(), 850);
    },
    findBotPlacement() {
        const candidates = this.dictionary.filter(w => !this.usedWords.has(this.norm(w)));
        for (let i = candidates.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = candidates.at(i);
            candidates.splice(i, 1, candidates.at(j));
            candidates.splice(j, 1, tmp);
        }

        if (this.isBoardEmpty()) {
            const word = candidates.at(0) || 'СЛОВО';
            const sc = 7 - Math.floor(word.length / 2);
            return { word: word, r: 7, c: sc, dr: 0, dc: 1 };
        }

        const axes = new Array({ dr: 0, dc: 1 }, { dr: 1, dc: 0 });
        for (const word of candidates) {
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    const cell = this.board.at(r).at(c);
                    if (!cell) continue;
                    const anchor = this.norm(cell.char);
                    for (let k = 0; k < word.length; k++) {
                        if (this.norm(word.charAt(k)) !== anchor) continue;
                        for (const ax of axes) {
                            const dr = ax.dr;
                            const dc = ax.dc;
                            const sr = r - dr * k;
                            const sc = c - dc * k;
                            const er = sr + dr * (word.length - 1);
                            const ec = sc + dc * (word.length - 1);
                            if (sr < 0 || sc < 0 || er >= this.size || ec >= this.size) continue;
                            if (sr - dr >= 0 && sc - dc >= 0 && this.board.at(sr - dr).at(sc - dc)) continue;
                            if (er + dr < this.size && ec + dc < this.size && this.board.at(er + dr).at(ec + dc)) continue;

                            let ok = true;
                            let placedAny = false;
                            for (let m = 0; m < word.length; m++) {
                                const rr = sr + dr * m;
                                const cc = sc + dc * m;
                                const cur = this.board.at(rr).at(cc);
                                if (cur) {
                                    if (this.norm(cur.char) !== this.norm(word.charAt(m))) {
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
            if (!this.board.at(rr).at(cc)) {
                const ch = this.norm(move.word.charAt(i));
                this.board.at(rr).splice(cc, 1, { char: ch, pts: this.ptsForChar(ch), draft: true });
            }
        }

        const botPts = this.scoreCells(this.collectLine(move.r, move.c, move.dr, move.dc));
        for (let i = 0; i < move.word.length; i++) {
            const rr = move.r + move.dr * i;
            const cc = move.c + move.dc * i;
            this.board.at(rr).at(cc).draft = false;
        }

        this.usedWords.add(this.norm(move.word));
        this.botScore += botPts;
        this.botRack.splice(0, 2);
        this.refillRack(this.botRack, false);

        this.setStatus('🤖 Бот выложил «' + move.word + '» (+' + botPts + ' очк.). Ваш ход!');
        this.isPlayerTurn = true;
        this.render();

        if (this.botScore >= this.targetScore) {
            setTimeout(() => App.finishGame('lose'), 400);
        }
    },

    render() {
        document.getElementById('e-player-score').innerText = this.playerScore;
        document.getElementById('e-bot-score').innerText = this.botScore;
        const bagEl = document.getElementById('e-bag-count');
        if (bagEl) bagEl.innerText = this.bag.length;

        const grid = document.getElementById('e-grid');
        grid.innerHTML = '';
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                const cell = document.createElement('div');
                const bType = this.bonusMap[r + ',' + c] || '';
                cell.className = 'er-cell' + (bType ? ' b-' + bType : '');
                const item = this.board.at(r).at(c);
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
            const cls = 'er-rack-tile' +
                (idx === this.selectedIdx ? ' selected' : '') +
                (this.swapSet.has(idx) ? ' swap-mark' : '');
            div.className = cls;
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
