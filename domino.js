const DominoGame = {
    box: null,
    boneyard: new Array(),
    pHand: new Array(),
    bHand: new Array(),
    chain: new Array(),
    turn: 'player',
    busy: false,
    pendingIdx: null,
    forcedIdx: null,
    passes: 0,
    msg: '',

    addStyles() {
        if (document.getElementById('dom-styles')) return;
        const s = document.createElement('style');
        s.id = 'dom-styles';
        s.textContent =
            '.dm-wrap{max-width:780px;margin:0 auto;display:flex;flex-direction:column;align-items:center;gap:10px;color:#fff;font-family:system-ui,sans-serif}' +
            '.dm-hud{width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:rgba(15,23,42,.68);padding:8px 14px;border-radius:12px;font-weight:800;font-size:.88rem}' +
            '.dm-table{width:100%;min-height:132px;background:radial-gradient(circle at 50% 45%,#1d6b43 0%,#104229 100%);border:3px solid #92400e;border-radius:14px;padding:14px 10px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;box-shadow:inset 0 0 22px rgba(0,0,0,.45)}' +
            '.dm-tile{display:inline-flex;align-items:center;background:linear-gradient(180deg,#fffdf7 0%,#ece3cf 100%);color:#0f172a;border:2px solid #44403c;border-radius:7px;box-shadow:0 3px 6px rgba(0,0,0,.4);user-select:none}' +
            '.dm-tile.vert{flex-direction:column;width:44px;height:82px}' +
            '.dm-tile.horiz{flex-direction:row;width:72px;height:38px}' +
            '.dm-half{flex:1;width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:1.12rem;font-weight:900}' +
            '.dm-tile.vert .dm-half:first-child{border-bottom:2px solid #78716c}' +
            '.dm-tile.horiz .dm-half:first-child{border-right:2px solid #78716c}' +
            '.dm-tile.play{cursor:pointer;outline:2.5px solid #fde047;outline-offset:1px;transition:transform .12s}' +
            '.dm-tile.play:hover{transform:translateY(-6px)}' +
            '.dm-tile.pick{outline:3px solid #38bdf8;transform:translateY(-8px)}' +
            '.dm-tile.off{opacity:.42;cursor:not-allowed}' +
            '.dm-hand{display:flex;justify-content:center;flex-wrap:wrap;gap:7px;min-height:88px}' +
            '.dm-controls{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
            '.dm-msg{text-align:center;font-weight:800;font-size:.88rem;color:#fef08a;min-height:20px}';
        document.head.appendChild(s);
    },

    buildSet() {
        const set = new Array();
        for (let a = 0; a <= 6; a++) {
            for (let b = a; b <= 6; b++) {
                set.push({ a: a, b: b });
            }
        }
        for (let i = set.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = set.at(i);
            set.splice(i, 1, set.at(j));
            set.splice(j, 1, tmp);
        }
        return set;
    },

    findFirstMove() {
        for (let d = 6; d >= 0; d--) {
            const pIdx = this.pHand.findIndex(t => t.a === d && t.b === d);
            if (pIdx !== -1) return { who: 'player', idx: pIdx };
            const bIdx = this.bHand.findIndex(t => t.a === d && t.b === d);
            if (bIdx !== -1) return { who: 'bot', idx: bIdx };
        }

        let best = { who: 'player', idx: 0, sum: -1, high: -1 };
        const check = (hand, who) => {
            hand.forEach((t, idx) => {
                const sum = t.a + t.b;
                const high = Math.max(t.a, t.b);
                if (sum > best.sum || (sum === best.sum && high > best.high)) {
                    best = { who: who, idx: idx, sum: sum, high: high };
                }
            });
        };
        check(this.pHand, 'player');
        check(this.bHand, 'bot');
        return { who: best.who, idx: best.idx };
    },

    start(container) {
        this.addStyles();
        this.box = container;
        const set = this.buildSet();
        this.pHand = set.slice(0, 7);
        this.bHand = set.slice(7, 14);
        this.boneyard = set.slice(14);
        this.chain = new Array();
        this.pendingIdx = null;
        this.passes = 0;

        const opener = this.findFirstMove();
        if (opener.who === 'player') {
            const tile = this.pHand.at(opener.idx);
            this.turn = 'player';
            this.busy = false;
            this.forcedIdx = opener.idx;
            this.msg = 'Первый ход ваш — начните со старшей костяшки ' + tile.a + ':' + tile.b + '.';
            this.render();
        } else {
            const tile = this.bHand.at(opener.idx);
            this.turn = 'bot';
            this.busy = true;
            this.forcedIdx = null;
            this.msg = 'Первый ход у соперника (' + tile.a + ':' + tile.b + ')...';
            this.render();
            setTimeout(() => {
                this.placeTile(this.bHand, opener.idx, 'right');
                this.turn = 'player';
                this.busy = false;
                this.msg = 'Соперник открыл игру костяшкой ' + tile.a + ':' + tile.b + '. Ваш ход!';
                this.render();
            }, 650);
        }
    },

    ends() {
        if (this.chain.length === 0) return null;
        return {
            left: this.chain.at(0).a,
            right: this.chain.at(this.chain.length - 1).b
        };
    },

    fitSides(tile, idx) {
        if (this.chain.length === 0) {
            const allowed = this.forcedIdx === null || idx === this.forcedIdx;
            return { left: allowed, right: false, any: allowed };
        }
        const e = this.ends();
        const left = tile.a === e.left || tile.b === e.left;
        const right = tile.a === e.right || tile.b === e.right;
        return { left: left, right: right, any: left || right };
    },

    placeTile(hand, idx, side) {
        const tile = hand.splice(idx, 1).at(0);
        if (this.chain.length === 0) {
            this.chain.push({ a: tile.a, b: tile.b });
            return;
        }
        const e = this.ends();
        if (side === 'left') {
            const oriented = tile.b === e.left
                ? { a: tile.a, b: tile.b }
                : { a: tile.b, b: tile.a };
            this.chain.unshift(oriented);
        } else {
            const oriented = tile.a === e.right
                ? { a: tile.a, b: tile.b }
                : { a: tile.b, b: tile.a };
            this.chain.push(oriented);
        }
    },
    onPlayerTile(idx) {
        if (this.busy || this.turn !== 'player') return;
        const tile = this.pHand.at(idx);
        const fit = this.fitSides(tile, idx);
        if (!fit.any) return;

        if (this.chain.length > 0 && fit.left && fit.right && this.ends().left !== this.ends().right) {
            this.pendingIdx = idx;
            this.msg = 'Костяшка ' + tile.a + ':' + tile.b + ' подходит с обеих сторон — выберите край ниже.';
            this.render();
            return;
        }

        const side = fit.left ? 'left' : 'right';
        this.commitPlayerMove(idx, side);
    },

    chooseSide(side) {
        if (this.busy || this.turn !== 'player' || this.pendingIdx === null) return;
        const idx = this.pendingIdx;
        this.pendingIdx = null;
        this.commitPlayerMove(idx, side);
    },

    commitPlayerMove(idx, side) {
        this.pendingIdx = null;
        this.forcedIdx = null;
        this.placeTile(this.pHand, idx, side);
        this.passes = 0;

        if (this.pHand.length === 0) {
            this.render();
            setTimeout(() => App.finishGame('win'), 350);
            return;
        }

        this.turn = 'bot';
        this.busy = true;
        this.msg = 'Ход соперника...';
        this.render();
        setTimeout(() => this.botTurn(), 650);
    },

    drawFromBoneyard() {
        if (this.busy || this.turn !== 'player') return;
        this.pendingIdx = null;
        if (this.boneyard.length === 0) {
            this.passes += 1;
            if (this.passes >= 2) {
                this.finishFish();
                return;
            }
            this.turn = 'bot';
            this.busy = true;
            this.msg = 'Базар пуст — пропуск хода. Ход соперника...';
            this.render();
            setTimeout(() => this.botTurn(), 650);
            return;
        }
        const drawn = this.boneyard.pop();
        this.pHand.push(drawn);
        const fits = this.fitSides(drawn, this.pHand.length - 1).any;
        this.msg = fits
            ? 'Взята костяшка ' + drawn.a + ':' + drawn.b + ' — её можно выложить!'
            : 'Взята костяшка ' + drawn.a + ':' + drawn.b + ' — берите дальше с базара.';
        this.render();
    },

    botTurn() {
        while (true) {
            let pickIdx = -1;
            let pickSide = 'right';
            let bestWeight = -1;

            for (let i = 0; i < this.bHand.length; i++) {
                const t = this.bHand.at(i);
                const fit = this.fitSides(t, i);
                if (!fit.any) continue;
                const weight = t.a + t.b;
                if (weight > bestWeight) {
                    bestWeight = weight;
                    pickIdx = i;
                    pickSide = fit.right ? 'right' : 'left';
                }
            }

            if (pickIdx !== -1) {
                const moved = this.bHand.at(pickIdx);
                this.placeTile(this.bHand, pickIdx, pickSide);
                this.passes = 0;

                if (this.bHand.length === 0) {
                    this.render();
                    setTimeout(() => App.finishGame('lose'), 350);
                    return;
                }

                this.busy = false;
                this.turn = 'player';
                this.msg = 'Соперник поставил ' + moved.a + ':' + moved.b + '. Ваш ход!';
                this.render();
                return;
            }

            if (this.boneyard.length > 0) {
                this.bHand.push(this.boneyard.pop());
            } else {
                this.passes += 1;
                if (this.passes >= 2) {
                    this.finishFish();
                    return;
                }
                this.busy = false;
                this.turn = 'player';
                this.msg = 'Соперник пропустил ход (базар пуст). Ваш ход!';
                this.render();
                return;
            }
        }
    },

    finishFish() {
        const pSum = this.pHand.reduce((acc, t) => acc + t.a + t.b, 0);
        const bSum = this.bHand.reduce((acc, t) => acc + t.a + t.b, 0);
        this.busy = true;
        this.msg = 'Рыба! Очки на руках — Вы: ' + pSum + ', Бот: ' + bSum + '.';
        this.render();
        const res = pSum < bSum ? 'win' : (pSum > bSum ? 'lose' : 'draw');
        setTimeout(() => App.finishGame(res), 450);
    },

    render() {
        const pName = (typeof App !== 'undefined' && App.accountData && App.accountData.displayName) || 'Вы';
        const chainHtml = this.chain.length > 0
            ? this.chain.map(t =>
                '<div class="dm-tile horiz"><div class="dm-half">' + t.a + '</div><div class="dm-half">' + t.b + '</div></div>'
            ).join('')
            : '<span style="color:#fde68a;font-weight:700;font-size:.9rem;">Стол пуст — выложите стартовую костяшку</span>';

        let hasMove = false;
        const handHtml = this.pHand.map((t, idx) => {
            const ok = !this.busy && this.turn === 'player' && this.fitSides(t, idx).any;
            if (ok) hasMove = true;
            const cls = 'dm-tile vert ' + (ok ? 'play' : 'off') + (this.pendingIdx === idx ? ' pick' : '');
            const click = ok ? ' onclick="DominoGame.onPlayerTile(' + idx + ')"' : '';
            return '<div class="' + cls + '"' + click + '><div class="dm-half">' + t.a + '</div><div class="dm-half">' + t.b + '</div></div>';
        }).join('');

        const sideBtns = this.pendingIdx !== null
            ? '<button type="button" onclick="DominoGame.chooseSide(\'left\')">← Поставить слева</button>' +
              '<button type="button" onclick="DominoGame.chooseSide(\'right\')">Поставить справа →</button>'
            : '';

        const drawLabel = this.boneyard.length > 0 ? 'Взять с базара (' + this.boneyard.length + ')' : 'Пас';
        const drawBtn = !this.busy && this.turn === 'player' && !hasMove
            ? '<button type="button" onclick="DominoGame.drawFromBoneyard()">' + drawLabel + '</button>'
            : '';

        this.box.innerHTML =
            '<div class="dm-wrap">' +
                '<div class="dm-hud">' +
                    '<span>' + pName + ': ' + this.pHand.length + ' шт.</span>' +
                    '<span>Базар: ' + this.boneyard.length + '</span>' +
                    '<span>🤖 Бот: ' + this.bHand.length + ' шт.</span>' +
                '</div>' +
                '<div class="dm-table">' + chainHtml + '</div>' +
                '<div class="dm-msg">' + this.msg + '</div>' +
                '<div class="dm-controls">' + sideBtns + drawBtn + '</div>' +
                '<div class="dm-hand">' + handHtml + '</div>' +
            '</div>';
    }
};
