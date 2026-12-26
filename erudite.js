const EruditeGame = {
    letterPool: [
        { char: 'А', pts: 1 }, { char: 'Е', pts: 1 }, { char: 'И', pts: 1 }, { char: 'О', pts: 1 },
        { char: 'Н', pts: 1 }, { char: 'Р', pts: 1 }, { char: 'С', pts: 1 }, { char: 'Т', pts: 1 },
        { char: 'В', pts: 2 }, { char: 'Д', pts: 2 }, { char: 'К', pts: 2 }, { char: 'Л', pts: 2 },
        { char: 'М', pts: 2 }, { char: 'П', pts: 2 }, { char: 'У', pts: 2 }, { char: 'Б', pts: 3 },
        { char: 'Г', pts: 3 }, { char: 'Ь', pts: 3 }, { char: 'Я', pts: 3 }, { char: 'З', pts: 5 },
        { char: 'Ж', pts: 5 }, { char: 'Х', pts: 5 }, { char: 'Ц', pts: 5 }, { char: 'Ч', pts: 5 },
        { char: 'Ш', pts: 8 }, { char: 'Ю', pts: 8 }, { char: 'Ф', pts: 10 }
    ],
    // Базовый словарь для ходов бота и офлайн-проверки
    dictionary: [
        'КОТ', 'ДОМ', 'СОН', 'МИР', 'ЛЕС', 'НОС', 'РОТ', 'ТОК', 'СОК', 'ЛУК', 'МАК', 'РАК',
        'СТОЛ', 'СТУЛ', 'МОСТ', 'СВЕТ', 'ЗВУК', 'КРУГ', 'СНЕГ', 'ГРАД', 'РЕКА', 'МОРЕ', 'ПОЛЕ',
        'КНИГА', 'СЛОВО', 'ИГРА', 'КАРТА', 'ФИШКА', 'ПОБЕДА', 'БОНУС', 'ВРЕМЯ', 'ГОРОД', 'БЕРЕГ',
        'ОКЕАН', 'ЗВЕЗДА', 'РАКЕТА', 'МАСТЕР', 'ИГРОК', 'СЕКРЕТ', 'УДАЧА', 'ЗОЛОТО', 'МОНЕТА',
        'ТАБЛИЦА', 'КОМАНДА', 'ПОДАРОК', 'БИЛЬЯРД', 'ШАШКИ', 'ДУРАК', 'ЛОТО', 'ТЫСЯЧА'
    ],
    rack: [],
    selectedIndices: [],
    playerScore: 0,
    botScore: 0,
    targetScore: 60,
    isPlayerTurn: true,
    isChecking: false,
    usedWords: new Set(),

    start(container) {
        this.playerScore = 0;
        this.botScore = 0;
        this.isPlayerTurn = true;
        this.isChecking = false;
        this.usedWords = new Set();
        this.selectedIndices = [];

        const pAvatar = (App.accountData && App.accountData.avatar) || '👤';
        const pName = (App.accountData && App.accountData.displayName) || 'Вы';

        container.innerHTML = `
            <div class="erudite-wrapper">
                <div class="erudite-hud">
                    <div>${pAvatar} ${pName}: <strong id="e-player-score" style="color: #fde047;">0</strong> / ${this.targetScore}</div>
                    <div class="status-banner" id="e-status" style="margin: 0;">Составьте существующее русское слово!</div>
                    <div>🤖 Бот: <strong id="e-bot-score" style="color: #38bdf8;">0</strong> / ${this.targetScore}</div>
                </div>

                <div class="erudite-word-slot" id="e-word-slot">
                    <span style="color: #94a3b8; font-size: 0.9rem;">Нажимайте на буквы ниже...</span>
                </div>

                <div class="erudite-rack" id="e-rack"></div>

                <div class="erudite-controls">
                    <button type="button" class="secondary" onclick="EruditeGame.clearSelection()">Очистить</button>
                    <button type="button" class="secondary" onclick="EruditeGame.shuffleRack()">Обновить буквы (-2 очк.)</button>
                    <button type="button" id="e-submit-btn" onclick="EruditeGame.submitWord()">Подать слово</button>
                </div>
            </div>
        `;

        this.refillRack();
        this.render();
    },

    refillRack() {
        while (this.rack.length < 10) {
            const rnd = this.letterPool[Math.floor(Math.random() * this.letterPool.length)];
            this.rack.push({ char: rnd.char, pts: rnd.pts });
        }
    },

    toggleTile(idx) {
        if (!this.isPlayerTurn || this.isChecking) return;
        const pos = this.selectedIndices.indexOf(idx);
        if (pos !== -1) {
            this.selectedIndices.splice(pos, 1);
        } else {
            this.selectedIndices.push(idx);
        }
        this.render();
    },

    clearSelection() {
        if (this.isChecking) return;
        this.selectedIndices = [];
        this.render();
    },

    shuffleRack() {
        if (!this.isPlayerTurn || this.isChecking) return;
        this.playerScore = Math.max(0, this.playerScore - 2);
        this.rack = [];
        this.selectedIndices = [];
        this.refillRack();
        document.getElementById('e-status').innerText = 'Вы обновили набор букв (-2 очка).';
        this.render();
    },

    // Проверка слова через открытый API русского Викисловаря
    // Проверка слова через открытый API русского Викисловаря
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

            // Если статьи со словом нет, Викисловарь возвращает страницу с ключом "-1"
            return !Object.prototype.hasOwnProperty.call(pages, '-1');
        } catch (err) {
            return this.dictionary.includes(upperWord);
        }
    },


    async submitWord() {
        if (!this.isPlayerTurn || this.isChecking) return;
        if (this.selectedIndices.length < 2) {
            return document.getElementById('e-status').innerText = 'Слово должно состоять минимум из 2 букв!';
        }

        const word = this.selectedIndices.map(i => this.rack[i].char).join('');
        if (this.usedWords.has(word)) {
            return document.getElementById('e-status').innerText = `Слово «${word}» уже использовалось в этой партии!`;
        }

        // Блокируем кнопку на время проверки по словарю
        this.isChecking = true;
        const btn = document.getElementById('e-submit-btn');
        if (btn) {
            btn.disabled = true;
            btn.innerText = 'Проверяем...';
        }
        document.getElementById('e-status').innerText = `Проверяем слово «${word}» по словарю...`;

        const exists = await this.checkWordExists(word);

        this.isChecking = false;
        if (btn) {
            btn.disabled = false;
            btn.innerText = 'Подать слово';
        }

        if (!exists) {
            document.getElementById('e-status').innerText = `❌ Слова «${word}» нет в русском словаре! Попробуйте другое.`;
            return;
        }

        // Слово подтверждено — начисляем очки
        let wordPts = this.selectedIndices.reduce((sum, i) => sum + this.rack[i].pts, 0);
        if (word.length >= 4) wordPts += 4;
        if (word.length >= 6) wordPts += 8;

        this.usedWords.add(word);
        this.playerScore += wordPts;

        const usedSet = new Set(this.selectedIndices);
        this.rack = this.rack.filter((_, idx) => !usedSet.has(idx));
        this.selectedIndices = [];
        this.refillRack();

        document.getElementById('e-status').innerText = `✅ Слово «${word}» принято (+${wordPts} очк.)! Ход бота...`;
        this.render();

        if (this.playerScore >= this.targetScore) {
            return setTimeout(() => App.finishGame('win'), 400);
        }

        this.isPlayerTurn = false;
        setTimeout(() => this.botTurn(), 1000);
    },

    botTurn() {
        const availableChars = this.rack.map(t => t.char);
        let foundWord = null;

        for (let w of this.dictionary) {
            if (this.usedWords.has(w)) continue;
            const temp = [...availableChars];
            let ok = true;
            for (let ch of w) {
                const idx = temp.indexOf(ch);
                if (idx === -1) { ok = false; break; }
                temp.splice(idx, 1);
            }
            if (ok) {
                foundWord = w;
                break;
            }
        }

        if (!foundWord) {
            const unused = this.dictionary.filter(w => !this.usedWords.has(w));
            foundWord = unused[Math.floor(Math.random() * unused.length)] || 'СЛОВО';
        }

        this.usedWords.add(foundWord);
        const botPts = foundWord.length * 2 + Math.floor(Math.random() * 4);
        this.botScore += botPts;

        this.rack.splice(0, 2);
        this.refillRack();

        document.getElementById('e-status').innerText = `🤖 Бот составил слово «${foundWord}» (+${botPts} очк.). Ваш ход!`;
        this.isPlayerTurn = true;
        this.render();

        if (this.botScore >= this.targetScore) {
            setTimeout(() => App.finishGame('lose'), 400);
        }
    },

    render() {
        document.getElementById('e-player-score').innerText = this.playerScore;
        document.getElementById('e-bot-score').innerText = this.botScore;

        const slotEl = document.getElementById('e-word-slot');
        if (this.selectedIndices.length === 0) {
            slotEl.innerHTML = `<span style="color: #64748b; font-size: 0.9rem;">Нажимайте на буквы ниже, чтобы собрать слово...</span>`;
        } else {
            slotEl.innerHTML = '';
            this.selectedIndices.forEach(idx => {
                const tile = this.rack[idx];
                const div = document.createElement('div');
                div.className = 'e-tile in-slot';
                div.innerHTML = `${tile.char}<span>${tile.pts}</span>`;
                div.onclick = () => this.toggleTile(idx);
                slotEl.appendChild(div);
            });
        }

        const rackEl = document.getElementById('e-rack');
        rackEl.innerHTML = '';
        this.rack.forEach((tile, idx) => {
            const isSelected = this.selectedIndices.includes(idx);
            const div = document.createElement('div');
            div.className = `e-tile ${isSelected ? 'used' : ''}`;
            div.innerHTML = `${tile.char}<span>${tile.pts}</span>`;
            div.onclick = () => this.toggleTile(idx);
            rackEl.appendChild(div);
        });
    }
};
