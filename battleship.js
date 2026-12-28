const BattleshipGame = {
    size: 10,
    fleet: new Array(4, 3, 3, 2, 2, 2, 1, 1, 1, 1),
    cols: new Array('а', 'б', 'в', 'г', 'д', 'е', 'ж', 'з', 'и', 'к'),
    shipClasses: new Array(
        { len: 4, label: 'Дредноут' },
        { len: 3, label: 'Крейсер' },
        { len: 2, label: 'Фрегат' },
        { len: 1, label: 'Шлюп' }
    ),

    box: null,
    pGrid: new Array(),
    bGrid: new Array(),
    pShots: new Array(),
    bShots: new Array(),
    pShips: new Array(),
    bShips: new Array(),
    botTargets: new Array(),
    turn: 'player',
    busy: false,
    msg: '',

    addStyles() {
        if (document.getElementById('bs-pirate-styles')) return;
        const s = document.createElement('style');
        s.id = 'bs-pirate-styles';
        s.textContent =
            '.bs-wrap{max-width:820px;margin:0 auto;padding:12px;border-radius:16px;border:3px solid #78350f;background:radial-gradient(circle at 50% 12%,#3b2110 0%,#140b06 72%);color:#fef3c7;font-family:Georgia,serif;display:flex;flex-direction:column;gap:10px;box-shadow:0 12px 28px rgba(0,0,0,.55)}' +
            '.bs-head{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center}' +
            '.bs-fleet-box{background:rgba(28,14,7,.88);border:1.5px solid #a16207;border-radius:10px;padding:6px 10px;font-size:.76rem}' +
            '.bs-fleet-name{color:#f59e0b;font-weight:700;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
            '.bs-fleet-row{display:flex;justify-content:space-between;padding:1px 0;border-bottom:1px solid rgba(161,98,7,.25);color:#fde68a}' +
            '.bs-fleet-row:last-child{border-bottom:none}' +
            '.bs-crest{text-align:center;padding:4px 8px}' +
            '.bs-crest-title{font-size:1.1rem;font-weight:700;color:#fbbf24;text-shadow:0 2px 4px #000}' +
            '.bs-skull{font-size:1.9rem;line-height:1.1;margin:2px 0}' +
            '.bs-msg{text-align:center;font-family:system-ui,sans-serif;font-size:.84rem;font-weight:700;color:#fde047;min-height:18px}' +
            '.bs-boards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}' +
            '.bs-map{padding:8px;border-radius:8px;border:4px solid #6b3410;background:linear-gradient(155deg,#e6cf9e 0%,#cfa96e 55%,#b88a4c 100%);box-shadow:inset 0 0 22px rgba(72,38,12,.55),0 6px 14px rgba(0,0,0,.5)}' +
            '.bs-grid{display:grid;grid-template-columns:repeat(11,1fr);gap:0;border-right:1px solid rgba(72,38,12,.55);border-bottom:1px solid rgba(72,38,12,.55);user-select:none}' +
            '.bs-hdr{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;font-size:.68rem;font-weight:700;color:#451a03;border-top:1px solid rgba(72,38,12,.35);border-left:1px solid rgba(72,38,12,.35)}' +
            '.bs-cell{position:relative;aspect-ratio:1/1;border-top:1px solid rgba(72,38,12,.45);border-left:1px solid rgba(72,38,12,.45);display:flex;align-items:center;justify-content:center;overflow:hidden}' +
            '.bs-cell.aim{cursor:crosshair}' +
            '.bs-cell.aim:hover{background:rgba(254,240,138,.45);box-shadow:inset 0 0 0 2px #b45309}' +
            '.bs-cell.miss{background-image:repeating-linear-gradient(-45deg,rgba(54,32,14,.55) 0 2px,transparent 2px 6px)}' +
            '.bs-sail{width:84%;height:84%;border-radius:42% 42% 30% 30%;background:radial-gradient(circle at 38% 35%,#ffffff 0%,#e2e8f0 68%,#94a3b8 100%);border:1.5px solid #451a03;box-shadow:0 2px 3px rgba(0,0,0,.55)}' +
            '.bs-cell.hit{background:radial-gradient(circle,#fef08a 0%,#f97316 52%,#b91c1c 100%)}' +
            '.bs-cell.sunk{background:radial-gradient(circle,#fdba74 0%,#dc2626 52%,#29150e 100%)}' +
            '.bs-wreck{width:76%;height:76%;border-radius:35%;background:#1c1917;border:1.5px solid #fb923c;box-shadow:0 0 8px #f97316}' +
            '@media(max-width:650px){.bs-head{grid-template-columns:1fr}.bs-boards{grid-template-columns:1fr}}';
        document.head.appendChild(s);
    },

    emptyBoard(val) {
        return Array.from({ length: this.size }, () => Array(this.size).fill(val));
    },

    placeFleet() {
        const grid = this.emptyBoard(-1);
        const ships = new Array();

        for (let idx = 0; idx < this.fleet.length; idx++) {
            const len = this.fleet.at(idx);
            let placed = false;
            for (let tries = 0; tries < 400 && !placed; tries++) {
                const horiz = Math.random() < 0.5;
                const r = Math.floor(Math.random() * (horiz ? this.size : this.size - len + 1));
                const c = Math.floor(Math.random() * (horiz ? this.size - len + 1 : this.size));
                if (!this.canPlace(grid, r, c, len, horiz)) continue;

                const cells = new Array();
                for (let k = 0; k < len; k++) {
                    const rr = r + (horiz ? 0 : k);
                    const cc = c + (horiz ? k : 0);
                    grid.at(rr).splice(cc, 1, idx);
                    cells.push({ r: rr, c: cc });
                }
                ships.push({ len: len, cells: cells, hits: 0, sunk: false });
                placed = true;
            }
        }
        return { grid: grid, ships: ships };
    },

    canPlace(grid, r, c, len, horiz) {
        for (let k = 0; k < len; k++) {
            const rr = r + (horiz ? 0 : k);
            const cc = c + (horiz ? k : 0);
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = rr + dr;
                    const nc = cc + dc;
                    if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size && grid.at(nr).at(nc) !== -1) {
                        return false;
                    }
                }
            }
        }
        return true;
    },

    start(container) {
        this.addStyles();
        this.box = container;
        const p = this.placeFleet();
        const b = this.placeFleet();
        this.pGrid = p.grid;
        this.pShips = p.ships;
        this.bGrid = b.grid;
        this.bShips = b.ships;
        this.pShots = this.emptyBoard(0);
        this.bShots = this.emptyBoard(0);
        this.botTargets = new Array();
        this.turn = 'player';
        this.busy = false;
        this.msg = 'Эскадры на позициях! Дайте залп по карте соперника.';
        this.render();
    },
    rerollPlayerFleet() {
        if (this.busy) return;
        const anyShot = this.pShots.some(row => row.some(v => v !== 0)) ||
            this.bShots.some(row => row.some(v => v !== 0));
        if (anyShot) return;
        const p = this.placeFleet();
        this.pGrid = p.grid;
        this.pShips = p.ships;
        this.msg = 'Ваша эскадра перестроена.';
        this.render();
    },

    markHalo(shots, ship) {
        ship.cells.forEach(cell => {
            shots.at(cell.r).splice(cell.c, 1, 3);
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = cell.r + dr;
                    const nc = cell.c + dc;
                    if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size && shots.at(nr).at(nc) === 0) {
                        shots.at(nr).splice(nc, 1, 1);
                    }
                }
            }
        });
    },

    classNameByLen(len) {
        const hit = this.shipClasses.find(item => item.len === len);
        return hit ? hit.label : 'Корабль';
    },

    firePlayer(r, c) {
        if (this.busy || this.turn !== 'player' || this.pShots.at(r).at(c) !== 0) return;
        const shipIdx = this.bGrid.at(r).at(c);
        const coord = this.cols.at(c).toUpperCase() + (r + 1);

        if (shipIdx === -1) {
            this.pShots.at(r).splice(c, 1, 1);
            this.turn = 'bot';
            this.busy = true;
            this.msg = 'Мимо (' + coord + '). Ответный залп соперника...';
            this.render();
            setTimeout(() => this.botTurn(), 550);
            return;
        }

        const ship = this.bShips.at(shipIdx);
        ship.hits += 1;
        this.pShots.at(r).splice(c, 1, 2);

        if (ship.hits >= ship.cells.length) {
            ship.sunk = true;
            this.markHalo(this.pShots, ship);
            this.msg = 'Потоплен ' + this.classNameByLen(ship.len) + ' (' + coord + ')! Стреляйте снова.';
        } else {
            this.msg = 'Попадание (' + coord + ')! Продолжайте обстрел.';
        }

        this.render();
        if (this.bShips.every(s => s.sunk)) {
            this.busy = true;
            setTimeout(() => App.finishGame('win'), 400);
        }
    },

    pickBotCell() {
        while (this.botTargets.length > 0) {
            const next = this.botTargets.shift();
            if (this.bShots.at(next.r).at(next.c) === 0) return next;
        }
        const free = new Array();
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.bShots.at(r).at(c) === 0) free.push({ r: r, c: c });
            }
        }
        return free.at(Math.floor(Math.random() * free.length));
    },

    botTurn() {
        const cell = this.pickBotCell();
        if (!cell) {
            this.busy = false;
            this.turn = 'player';
            return this.render();
        }

        const shipIdx = this.pGrid.at(cell.r).at(cell.c);
        const coord = this.cols.at(cell.c).toUpperCase() + (cell.r + 1);

        if (shipIdx === -1) {
            this.bShots.at(cell.r).splice(cell.c, 1, 1);
            this.busy = false;
            this.turn = 'player';
            this.msg = 'Соперник промахнулся (' + coord + '). Ваш залп!';
            this.render();
            return;
        }

        const ship = this.pShips.at(shipIdx);
        ship.hits += 1;
        this.bShots.at(cell.r).splice(cell.c, 1, 2);

        if (ship.hits >= ship.cells.length) {
            ship.sunk = true;
            this.markHalo(this.bShots, ship);
            this.botTargets = new Array();
            this.msg = 'Потерян ваш ' + this.classNameByLen(ship.len) + ' (' + coord + ')!';
        } else {
            const dirs = new Array(
                { dr: 1, dc: 0 },
                { dr: -1, dc: 0 },
                { dr: 0, dc: 1 },
                { dr: 0, dc: -1 }
            );
            dirs.forEach(d => {
                const nr = cell.r + d.dr;
                const nc = cell.c + d.dc;
                if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size && this.bShots.at(nr).at(nc) === 0) {
                    this.botTargets.push({ r: nr, c: nc });
                }
            });
            this.msg = 'Пробоина на вашем корабле (' + coord + ')!';
        }

        this.render();
        if (this.pShips.every(s => s.sunk)) {
            setTimeout(() => App.finishGame('lose'), 400);
            return;
        }
        setTimeout(() => this.botTurn(), 550);
    },

    fleetTableHtml(ships, title) {
        const rows = this.shipClasses.map(sc => {
            const left = ships.filter(s => s.len === sc.len && !s.sunk).length;
            return '<div class="bs-fleet-row"><span>' + sc.label + '</span><strong>' + left + '</strong></div>';
        }).join('');
        return '<div class="bs-fleet-box"><div class="bs-fleet-name">' + title + '</div>' + rows + '</div>';
    },

    buildGridHtml(isEnemy) {
        let html = '<div class="bs-hdr"></div>';
        for (let c = 0; c < this.size; c++) {
            html += '<div class="bs-hdr">' + this.cols.at(c) + '</div>';
        }
        for (let r = 0; r < this.size; r++) {
            html += '<div class="bs-hdr">' + (r + 1) + '</div>';
            for (let c = 0; c < this.size; c++) {
                const st = isEnemy ? this.pShots.at(r).at(c) : this.bShots.at(r).at(c);
                let cls = 'bs-cell';
                let inner = '';
                if (!isEnemy && this.pGrid.at(r).at(c) !== -1 && st === 0) {
                    inner = '<span class="bs-sail"></span>';
                }
                if (st === 1) cls += ' miss';
                if (st === 2) {
                    cls += ' hit';
                    inner = '<span class="bs-wreck"></span>';
                }
                if (st === 3) {
                    cls += ' sunk';
                    inner = '<span class="bs-wreck"></span>';
                }
                if (isEnemy && st === 0 && !this.busy && this.turn === 'player') {
                    cls += ' aim';
                }
                const click = isEnemy && st === 0 ? ' onclick="BattleshipGame.firePlayer(' + r + ',' + c + ')"' : '';
                html += '<div class="' + cls + '"' + click + '>' + inner + '</div>';
            }
        }
        return html;
    },

    render() {
        const pName = (typeof App !== 'undefined' && App.accountData && App.accountData.displayName) || 'Игрок';
        const canReroll = this.pShots.every(row => row.every(v => v === 0)) &&
            this.bShots.every(row => row.every(v => v === 0));
        const rerollBtn = canReroll
            ? '<button type="button" class="secondary" style="margin-top:4px;font-size:.74rem;padding:4px 8px;" onclick="BattleshipGame.rerollPlayerFleet()">Переставить</button>'
            : '';

        this.box.innerHTML =
            '<div class="bs-wrap">' +
                '<div class="bs-head">' +
                    this.fleetTableHtml(this.pShips, pName) +
                    '<div class="bs-crest">' +
                        '<div class="bs-crest-title">Морской Бой</div>' +
                        '<div class="bs-skull">☠️</div>' +
                        rerollBtn +
                    '</div>' +
                    this.fleetTableHtml(this.bShips, 'Соперник') +
                '</div>' +
                '<div class="bs-msg">' + this.msg + '</div>' +
                '<div class="bs-boards">' +
                    '<div class="bs-map"><div class="bs-grid">' + this.buildGridHtml(false) + '</div></div>' +
                    '<div class="bs-map"><div class="bs-grid">' + this.buildGridHtml(true) + '</div></div>' +
                '</div>' +
            '</div>';
    }
};
