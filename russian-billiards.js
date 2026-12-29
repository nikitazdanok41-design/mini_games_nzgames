const RussianBilliardsGame = {
    logicalW: 720,
    logicalH: 360,
    viewScale: 0.8,
    dpr: 1,
    pad: 26,
    targetSunk: 8,

    box: null,
    canvas: null,
    ctx: null,
    rafId: null,
    pockets: new Array(),
    balls: new Array(),
    activeCueId: 0,
    isAiming: false,
    mousePos: { x: 0, y: 0 },
    turn: 'player',
    moving: false,
    playerSunk: 0,
    botSunk: 0,
    shotSunkCount: 0,
    shotHitOtherBall: false,

    start(container) {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        this.box = container;
        const pName = (typeof App !== 'undefined' && App.accountData && App.accountData.displayName) || 'Вы';

        container.innerHTML =
            '<div style="width:100%;margin:0 auto;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:8px;color:#fff;font-family:system-ui,sans-serif;">' +
                '<div style="width:100%;max-width:576px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:rgba(15,23,42,.65);padding:8px 12px;border-radius:10px;font-weight:800;font-size:.86rem;">' +
                    '<span id="rb-p-score">' + pName + ': 0 / ' + this.targetSunk + '</span>' +
                    '<span id="rb-status" style="color:#fde047;">Свободная пирамида: бейте любым шаром</span>' +
                    '<span id="rb-b-score">Бот: 0 / ' + this.targetSunk + '</span>' +
                '</div>' +
                '<canvas id="rb-canvas" style="border-radius:10px;box-shadow:0 10px 24px rgba(0,0,0,.45);touch-action:none;max-width:100%;height:auto;"></canvas>' +
            '</div>';

        this.canvas = document.getElementById('rb-canvas');
        this.dpr = Math.min(window.devicePixelRatio || 1, 3);
        const cssW = Math.round(this.logicalW * this.viewScale);
        const cssH = Math.round(this.logicalH * this.viewScale);
        this.canvas.width = Math.round(cssW * this.dpr);
        this.canvas.height = Math.round(cssH * this.dpr);
        this.canvas.style.width = cssW + 'px';
        this.canvas.style.height = 'auto';
        this.ctx = this.canvas.getContext('2d');

        const W = this.logicalW;
        const H = this.logicalH;
        const p = this.pad;
        this.pockets = new Array(
            { x: p, y: p },
            { x: W / 2, y: p - 2 },
            { x: W - p, y: p },
            { x: p, y: H - p },
            { x: W / 2, y: H - p + 2 },
            { x: W - p, y: H - p }
        );

        this.resetBalls();
        this.activeCueId = 0;
        this.turn = 'player';
        this.moving = false;
        this.isAiming = false;
        this.playerSunk = 0;
        this.botSunk = 0;
        this.shotSunkCount = 0;
        this.shotHitOtherBall = false;
        this.bindEvents();
        this.updateHud('Оттяните от бордового (или любого) шара');
        this.loop();
    },

    resetBalls() {
        const r = 13.5;
        const list = new Array({
            id: 0,
            isCueBall: true,
            x: 185,
            y: this.logicalH / 2,
            vx: 0,
            vy: 0,
            r: r,
            sunk: false
        });

        const startX = 485;
        const startY = this.logicalH / 2;
        let id = 1;
        for (let row = 0; row < 5; row++) {
            for (let col = 0; col <= row; col++) {
                list.push({
                    id: id,
                    isCueBall: false,
                    x: startX + row * (r * 1.78),
                    y: startY + (col - row / 2) * (r * 2.04),
                    vx: 0,
                    vy: 0,
                    r: r,
                    sunk: false
                });
                id += 1;
            }
        }
        this.balls = list;
    },

    getActiveBall() {
        const current = this.balls.find(b => b.id === this.activeCueId && !b.sunk);
        if (current) return current;
        const fallback = this.balls.find(b => !b.sunk);
        if (fallback) this.activeCueId = fallback.id;
        return fallback || null;
    },

    getPointerPos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const pt = e.touches && e.touches.length > 0
            ? e.touches.item(0)
            : (e.changedTouches && e.changedTouches.length > 0 ? e.changedTouches.item(0) : e);
        return {
            x: (pt.clientX - rect.left) * (this.logicalW / rect.width),
            y: (pt.clientY - rect.top) * (this.logicalH / rect.height)
        };
    },

    bindEvents() {
        const onDown = (e) => {
            if (this.turn !== 'player' || this.moving) return;
            const pos = this.getPointerPos(e);
            let nearest = null;
            let bestDist = 34;
            for (const b of this.balls) {
                if (b.sunk) continue;
                const d = Math.hypot(pos.x - b.x, pos.y - b.y);
                if (d < bestDist) {
                    bestDist = d;
                    nearest = b;
                }
            }
            if (nearest) {
                e.preventDefault();
                this.activeCueId = nearest.id;
                this.isAiming = true;
                this.mousePos = pos;
            }
        };
        const onMove = (e) => {
            if (!this.isAiming) return;
            e.preventDefault();
            this.mousePos = this.getPointerPos(e);
        };
        const onUp = () => {
            if (!this.isAiming) return;
            this.isAiming = false;
            const cue = this.getActiveBall();
            if (!cue) return;
            const dx = cue.x - this.mousePos.x;
            const dy = cue.y - this.mousePos.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 6) return;
            const power = Math.min(18.5, dist * 0.145);
            const angle = Math.atan2(dy, dx);
            cue.vx = Math.cos(angle) * power;
            cue.vy = Math.sin(angle) * power;
            this.moving = true;
            this.shotSunkCount = 0;
            this.shotHitOtherBall = false;
        };

        this.canvas.addEventListener('mousedown', onDown);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        this.canvas.addEventListener('touchstart', onDown, { passive: false });
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('touchend', onUp);
    },

    updateHud(text) {
        const pName = (typeof App !== 'undefined' && App.accountData && App.accountData.displayName) || 'Вы';
        const pEl = document.getElementById('rb-p-score');
        const bEl = document.getElementById('rb-b-score');
        const sEl = document.getElementById('rb-status');
        if (pEl) pEl.innerText = pName + ': ' + this.playerSunk + ' / ' + this.targetSunk;
        if (bEl) bEl.innerText = 'Бот: ' + this.botSunk + ' / ' + this.targetSunk;
        if (sEl && text !== undefined) sEl.innerText = text;
    },
    updatePhysics() {
        const W = this.logicalW;
        const H = this.logicalH;
        const p = this.pad;
        const substeps = 8;
        const stepFriction = Math.pow(0.985, 1 / substeps);
        let anyMoving = false;

        for (let step = 0; step < substeps; step++) {
            for (const b of this.balls) {
                if (b.sunk) continue;
                b.x += b.vx / substeps;
                b.y += b.vy / substeps;
                b.vx *= stepFriction;
                b.vy *= stepFriction;

                let fellInPocket = false;
                for (const pk of this.pockets) {
                    if (Math.hypot(b.x - pk.x, b.y - pk.y) < 23) {
                        b.vx = 0;
                        b.vy = 0;
                        b.sunk = true;
                        fellInPocket = true;
                        this.shotSunkCount += 1;
                        if (this.turn === 'player') this.playerSunk += 1;
                        else this.botSunk += 1;
                        break;
                    }
                }
                if (fellInPocket) continue;

                if (b.x - b.r < p) { b.x = p + b.r; b.vx = Math.abs(b.vx) * 0.9; }
                if (b.x + b.r > W - p) { b.x = W - p - b.r; b.vx = -Math.abs(b.vx) * 0.9; }
                if (b.y - b.r < p) { b.y = p + b.r; b.vy = Math.abs(b.vy) * 0.9; }
                if (b.y + b.r > H - p) { b.y = H - p - b.r; b.vy = -Math.abs(b.vy) * 0.9; }
            }

            for (let i = 0; i < this.balls.length; i++) {
                const a = this.balls.at(i);
                if (a.sunk) continue;
                for (let j = i + 1; j < this.balls.length; j++) {
                    const b = this.balls.at(j);
                    if (b.sunk) continue;
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const dist = Math.hypot(dx, dy);
                    const minDist = a.r + b.r;
                    if (dist > 0 && dist < minDist) {
                        this.shotHitOtherBall = true;
                        const nx = dx / dist;
                        const ny = dy / dist;
                        const overlap = minDist - dist;

                        const rvx = a.vx - b.vx;
                        const rvy = a.vy - b.vy;
                        const relNormal = rvx * nx + rvy * ny;

                        a.x -= nx * (overlap * 0.5);
                        a.y -= ny * (overlap * 0.5);
                        b.x += nx * (overlap * 0.5);
                        b.y += ny * (overlap * 0.5);

                        if (relNormal > 0) {
                            a.vx -= relNormal * nx;
                            a.vy -= relNormal * ny;
                            b.vx += relNormal * nx;
                            b.vy += relNormal * ny;
                        }
                    }
                }
            }
        }

        for (const b of this.balls) {
            if (b.sunk) continue;
            if (Math.hypot(b.vx, b.vy) < 0.08) {
                b.vx = 0;
                b.vy = 0;
            } else {
                anyMoving = true;
            }
        }

        if (this.moving && !anyMoving) {
            this.moving = false;
            this.onTurnStopped();
        }
    },

    onTurnStopped() {
        if (this.playerSunk >= this.targetSunk) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
            App.finishGame('win');
            return;
        }
        if (this.botSunk >= this.targetSunk) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
            App.finishGame('lose');
            return;
        }

        const keepTurn = this.shotSunkCount > 0 && this.shotHitOtherBall;
        if (!keepTurn) {
            this.turn = this.turn === 'player' ? 'bot' : 'player';
        }

        if (this.turn === 'player') {
            this.updateHud(keepTurn ? 'Шар в лузе! Ваш ход продолжается.' : 'Ваш ход! Выберите любой шар для удара.');
        } else {
            this.updateHud('Ход бота...');
            setTimeout(() => this.botShot(), 650);
        }
    },

    botShot() {
        if (!document.getElementById('rb-canvas') || this.turn !== 'bot' || this.moving) return;
        const alive = this.balls.filter(b => !b.sunk);
        if (alive.length < 2) return;
        const cue = alive.find(b => b.isCueBall) || alive.at(0);
        const target = alive.find(b => b.id !== cue.id);
        this.activeCueId = cue.id;
        const spread = (Math.random() - 0.5) * 0.07;
        const angle = Math.atan2(target.y - cue.y, target.x - cue.x) + spread;
        const power = 11.5 + Math.random() * 4;
        cue.vx = Math.cos(angle) * power;
        cue.vy = Math.sin(angle) * power;
        this.moving = true;
        this.shotSunkCount = 0;
        this.shotHitOtherBall = false;
    },
    draw() {
        const ctx = this.ctx;
        const W = this.logicalW;
        const H = this.logicalH;
        const pad = this.pad;
        const dpr = this.dpr || 1;

        ctx.save();
        ctx.setTransform(this.viewScale * dpr, 0, 0, this.viewScale * dpr, 0, 0);

        const woodGrad = ctx.createLinearGradient(0, 0, 0, H);
        woodGrad.addColorStop(0, '#5b2616');
        woodGrad.addColorStop(0.5, '#3f190e');
        woodGrad.addColorStop(1, '#260d06');
        ctx.fillStyle = woodGrad;
        ctx.fillRect(0, 0, W, H);

        const feltGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, 30, W * 0.5, H * 0.5, W * 0.58);
        feltGrad.addColorStop(0, '#228b65');
        feltGrad.addColorStop(0.75, '#16694b');
        feltGrad.addColorStop(1, '#0e4733');
        ctx.fillStyle = feltGrad;
        ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2);

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.lineWidth = 4;
        ctx.strokeRect(pad + 2, pad + 2, W - pad * 2 - 4, H - pad * 2 - 4);

        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W * 0.25, pad);
        ctx.lineTo(W * 0.25, H - pad);
        ctx.stroke();

        for (const p of this.pockets) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
            ctx.fillStyle = '#090d16';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#ca8a04';
            ctx.stroke();
        }

        if (this.isAiming) {
            const cue = this.getActiveBall();
            if (cue) {
                const dx = cue.x - this.mousePos.x;
                const dy = cue.y - this.mousePos.y;
                const pullDist = Math.hypot(dx, dy);

                if (pullDist > 2) {
                    const angle = Math.atan2(dy, dx);
                    const dirX = Math.cos(angle);
                    const dirY = Math.sin(angle);

                    let bestT = 1000;
                    if (dirX < -1e-6) bestT = Math.min(bestT, (pad + cue.r - cue.x) / dirX);
                    if (dirX > 1e-6) bestT = Math.min(bestT, (W - pad - cue.r - cue.x) / dirX);
                    if (dirY < -1e-6) bestT = Math.min(bestT, (pad + cue.r - cue.y) / dirY);
                    if (dirY > 1e-6) bestT = Math.min(bestT, (H - pad - cue.r - cue.y) / dirY);

                    let hitBall = null;
                    for (const b of this.balls) {
                        if (b.id === cue.id || b.sunk) continue;
                        const ocX = b.x - cue.x;
                        const ocY = b.y - cue.y;
                        const proj = ocX * dirX + ocY * dirY;
                        if (proj <= 0) continue;
                        const perpSq = (ocX * ocX + ocY * ocY) - proj * proj;
                        const hitR = cue.r + b.r;
                        if (perpSq <= hitR * hitR) {
                            const t = proj - Math.sqrt(hitR * hitR - perpSq);
                            if (t > 0 && t < bestT) {
                                bestT = t;
                                hitBall = b;
                            }
                        }
                    }

                    const ghostX = cue.x + dirX * bestT;
                    const ghostY = cue.y + dirY * bestT;

                    ctx.save();
                    ctx.strokeStyle = '#d9f99d';
                    ctx.lineWidth = 2;

                    ctx.beginPath();
                    ctx.moveTo(cue.x, cue.y);
                    ctx.lineTo(ghostX, ghostY);
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.arc(ghostX, ghostY, cue.r, 0, Math.PI * 2);
                    ctx.stroke();

                    if (hitBall) {
                        const bAngle = Math.atan2(hitBall.y - ghostY, hitBall.x - ghostX);
                        const bDirX = Math.cos(bAngle);
                        const bDirY = Math.sin(bAngle);

                        ctx.beginPath();
                        ctx.moveTo(hitBall.x, hitBall.y);
                        ctx.lineTo(hitBall.x + bDirX * 140, hitBall.y + bDirY * 140);
                        ctx.stroke();

                        const dot = dirX * bDirX + dirY * bDirY;
                        const tanX = dirX - dot * bDirX;
                        const tanY = dirY - dot * bDirY;
                        const tanLen = Math.hypot(tanX, tanY);
                        if (tanLen > 0.05) {
                            ctx.beginPath();
                            ctx.moveTo(ghostX, ghostY);
                            ctx.lineTo(ghostX + (tanX / tanLen) * 85, ghostY + (tanY / tanLen) * 85);
                            ctx.stroke();
                        }
                    }
                    ctx.restore();

                    ctx.strokeStyle = '#fde68a';
                    ctx.lineWidth = 5;
                    ctx.beginPath();
                    ctx.moveTo(cue.x - dirX * 20, cue.y - dirY * 20);
                    ctx.lineTo(this.mousePos.x, this.mousePos.y);
                    ctx.stroke();
                }
            }
        }

        for (const b of this.balls) {
            if (b.sunk) continue;

            ctx.beginPath();
            ctx.arc(b.x + 2.5, b.y + 3.5, b.r * 0.96, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fillStyle = b.isCueBall ? '#991b1b' : '#f5f0dc';
            ctx.fill();

            const shade = ctx.createRadialGradient(
                b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.1,
                b.x, b.y, b.r
            );
            shade.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
            shade.addColorStop(0.65, 'rgba(0, 0, 0, 0)');
            shade.addColorStop(1, 'rgba(0, 0, 0, 0.38)');
            ctx.fillStyle = shade;
            ctx.fill();

            if (!b.isCueBall) {
                ctx.fillStyle = '#334155';
                ctx.font = 'bold 9px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(b.id, b.x, b.y + 0.5);
            }
        }

        ctx.restore();
    },

    loop() {
        if (!document.getElementById('rb-canvas')) return;
        this.updatePhysics();
        this.draw();
        this.rafId = requestAnimationFrame(() => this.loop());
    }
};
