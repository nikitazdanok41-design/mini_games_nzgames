const BilliardsGame = {
    canvas: null,
    ctx: null,
    balls: [],
    pockets: [],
    isAiming: false,
    mousePos: { x: 0, y: 0 },
    isPlayerTurn: true,
    playerScore: 0,
    botScore: 0,
    targetScore: 4,
    animId: null,
    moving: false,
    scoredThisTurn: false,

    start(container) {
        cancelAnimationFrame(this.animId);
        this.playerScore = 0;
        this.botScore = 0;
        this.isPlayerTurn = true;
        this.moving = false;
        this.scoredThisTurn = false;

        container.innerHTML = `
            <div class="billiards-wrapper">
                <div class="billiards-hud">
                    <div>${App.accountData.avatar} ${App.accountData.displayName}: <strong id="b-player-score" style="color: #fde047;">0</strong> / ${this.targetScore}</div>
                    <div class="status-banner" id="b-status" style="margin: 0;">Ваш ход! Зажмите белый шар и оттяните мышь для удара.</div>
                    <div>🤖 Бот: <strong id="b-bot-score" style="color: #38bdf8;">0</strong> / ${this.targetScore}</div>
                </div>
                <canvas id="billiards-canvas" width="760" height="400"></canvas>
            </div>
        `;

        this.canvas = document.getElementById('billiards-canvas');
        this.ctx = this.canvas.getContext('2d');

        const W = this.canvas.width;
        const H = this.canvas.height;
        const pad = 26;

        this.pockets = [
            { x: pad, y: pad },
            { x: W / 2, y: pad - 4 },
            { x: W - pad, y: pad },
            { x: pad, y: H - pad },
            { x: W / 2, y: H - pad + 4 },
            { x: W - pad, y: H - pad }
        ];

        this.setupBalls();
        this.bindEvents();
        this.loop();
    },

    setupBalls() {
        const W = this.canvas.width;
        const H = this.canvas.height;
        const r = 13;

        this.balls = [
            { id: 0, x: W * 0.25, y: H / 2, vx: 0, vy: 0, r: r, color: '#ffffff', isCue: true, sunk: false }
        ];

        const colors = ['#eab308', '#2563eb', '#e11d48', '#8b5cf6', '#f97316', '#10b981', '#0f172a'];
        const startX = W * 0.68;
        const startY = H / 2;
        let idx = 0;

        for (let col = 0; col < 3; col++) {
            for (let row = 0; row <= col; row++) {
                if (idx >= 6) break;
                const bx = startX + col * (r * 1.85);
                const by = startY - (col * r) + (row * r * 2.05);
                this.balls.push({
                    id: idx + 1,
                    x: bx,
                    y: by,
                    vx: 0,
                    vy: 0,
                    r: r,
                    color: colors[idx],
                    isCue: false,
                    sunk: false
                });
                idx++;
            }
        }

        this.balls.push({
            id: 7,
            x: startX + 3 * (r * 1.85),
            y: startY,
            vx: 0,
            vy: 0,
            r: r,
            color: colors[6],
            isCue: false,
            sunk: false
        });
    },

    bindEvents() {
        this.canvas.style.touchAction = 'none'; // Запрещаем прокрутку страницы при прицеливании пальцем

        const getPos = (clientX, clientY) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            return {
                x: (clientX - rect.left) * scaleX,
                y: (clientY - rect.top) * scaleY
            };
        };

        const startAim = (clientX, clientY) => {
            if (!this.isPlayerTurn || this.moving) return;
            const pos = getPos(clientX, clientY);
            const cue = this.balls[0];
            // Увеличиваем радиус захвата до 3.5x, чтобы было удобно попадать пальцем
            if (Math.hypot(pos.x - cue.x, pos.y - cue.y) <= cue.r * 3.5) {
                this.isAiming = true;
                this.mousePos = pos;
            }
        };

        const moveAim = (clientX, clientY) => {
            if (!this.isAiming) return;
            this.mousePos = getPos(clientX, clientY);
        };

        const releaseShot = () => {
            if (!this.isAiming) return;
            this.isAiming = false;
            const cue = this.balls[0];
            const dx = cue.x - this.mousePos.x;
            const dy = cue.y - this.mousePos.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 8) {
                const power = Math.min(dist * 0.14, 18);
                const angle = Math.atan2(dy, dx);
                cue.vx = Math.cos(angle) * power;
                cue.vy = Math.sin(angle) * power;
                this.moving = true;
                this.scoredThisTurn = false;
                const st = document.getElementById('b-status');
                if (st) st.innerText = 'Удар выполнен...';
            }
        };

        // События мыши (ПК)
        this.canvas.onmousedown = (e) => startAim(e.clientX, e.clientY);
        window.onmousemove = (e) => moveAim(e.clientX, e.clientY);
        window.onmouseup = () => releaseShot();

        // События касания пальцем (Смартфоны и планшеты)
        this.canvas.ontouchstart = (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            startAim(touch.clientX, touch.clientY);
        };
        this.canvas.ontouchmove = (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            moveAim(touch.clientX, touch.clientY);
        };
        this.canvas.ontouchend = (e) => {
            e.preventDefault();
            releaseShot();
        };
    },

    botShoot() {
        const cue = this.balls[0];
        const targets = this.balls.filter(b => !b.isCue && !b.sunk);
        if (targets.length === 0) return;

        const target = targets[Math.floor(Math.random() * targets.length)];
        let bestPocket = this.pockets[0];
        let minDist = Infinity;

        this.pockets.forEach(p => {
            const d = Math.hypot(p.x - target.x, p.y - target.y);
            if (d < minDist) {
                minDist = d;
                bestPocket = p;
            }
        });

        const angleToPocket = Math.atan2(bestPocket.y - target.y, bestPocket.x - target.x);
        const aimX = target.x - Math.cos(angleToPocket) * (target.r * 1.9);
        const aimY = target.y - Math.sin(angleToPocket) * (target.r * 1.9);

        const spread = (Math.random() - 0.5) * 0.14;
        const shotAngle = Math.atan2(aimY - cue.y, aimX - cue.x) + spread;
        const power = 11 + Math.random() * 4;

        cue.vx = Math.cos(shotAngle) * power;
        cue.vy = Math.sin(shotAngle) * power;
        this.moving = true;
        this.scoredThisTurn = false;
        const st = document.getElementById('b-status');
        if (st) st.innerText = '🤖 Бот нанёс удар...';
    },

    updatePhysics() {
        const W = this.canvas.width;
        const H = this.canvas.height;
        const pad = 26;
        let anyMoving = false;

        for (let b of this.balls) {
            if (b.sunk) continue;
            b.x += b.vx;
            b.y += b.vy;
            b.vx *= 0.985;
            b.vy *= 0.985;

            if (Math.hypot(b.vx, b.vy) < 0.08) {
                b.vx = 0;
                b.vy = 0;
            } else {
                anyMoving = true;
            }

            if (b.x - b.r < pad) { b.x = pad + b.r; b.vx *= -0.85; }
            if (b.x + b.r > W - pad) { b.x = W - pad - b.r; b.vx *= -0.85; }
            if (b.y - b.r < pad) { b.y = pad + b.r; b.vy *= -0.85; }
            if (b.y + b.r > H - pad) { b.y = H - pad - b.r; b.vy *= -0.85; }

            for (let p of this.pockets) {
                if (Math.hypot(b.x - p.x, b.y - p.y) < 22) {
                    if (b.isCue) {
                        b.x = W * 0.25;
                        b.y = H / 2;
                        b.vx = 0;
                        b.vy = 0;
                        this.scoredThisTurn = false;
                    } else {
                        b.sunk = true;
                        b.vx = 0;
                        b.vy = 0;
                        this.scoredThisTurn = true;
                        if (this.isPlayerTurn) {
                            this.playerScore++;
                            const ps = document.getElementById('b-player-score');
                            if (ps) ps.innerText = this.playerScore;
                        } else {
                            this.botScore++;
                            const bs = document.getElementById('b-bot-score');
                            if (bs) bs.innerText = this.botScore;
                        }
                    }
                }
            }
        }

        for (let i = 0; i < this.balls.length; i++) {
            for (let j = i + 1; j < this.balls.length; j++) {
                const b1 = this.balls[i];
                const b2 = this.balls[j];
                if (b1.sunk || b2.sunk) continue;

                const dx = b2.x - b1.x;
                const dy = b2.y - b1.y;
                const dist = Math.hypot(dx, dy);

                if (dist < b1.r + b2.r && dist > 0) {
                    const nx = dx / dist;
                    const ny = dy / dist;
                    const overlap = (b1.r + b2.r - dist) / 2;

                    b1.x -= nx * overlap;
                    b1.y -= ny * overlap;
                    b2.x += nx * overlap;
                    b2.y += ny * overlap;

                    const kx = b1.vx - b2.vx;
                    const ky = b1.vy - b2.vy;
                    const p = nx * kx + ny * ky;

                    b1.vx -= p * nx;
                    b1.vy -= p * ny;
                    b2.vx += p * nx;
                    b2.vy += p * ny;
                }
            }
        }

        if (this.moving && !anyMoving) {
            this.moving = false;

            if (this.playerScore >= this.targetScore) {
                cancelAnimationFrame(this.animId);
                return App.finishGame('win');
            }
            if (this.botScore >= this.targetScore) {
                cancelAnimationFrame(this.animId);
                return App.finishGame('lose');
            }

            const st = document.getElementById('b-status');
            if (this.scoredThisTurn) {
                if (this.isPlayerTurn) {
                    if (st) st.innerText = 'Отличный удар! Шар в лузе — ваш ход продолжается.';
                } else {
                    if (st) st.innerText = 'Бот забил шар и бьёт снова...';
                    setTimeout(() => this.botShoot(), 900);
                }
            } else {
                this.isPlayerTurn = !this.isPlayerTurn;
                if (this.isPlayerTurn) {
                    if (st) st.innerText = 'Ваш ход! Зажмите белый шар и оттяните мышь.';
                } else {
                    if (st) st.innerText = 'Ход переходит к боту...';
                    setTimeout(() => this.botShoot(), 900);
                }
            }
        }
    },

    draw() {
        const ctx = this.ctx;
        const W = this.canvas.width;
        const H = this.canvas.height;
        const pad = 26;

        ctx.fillStyle = '#5c2d16';
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = '#15803d';
        ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2);

        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W * 0.25, pad);
        ctx.lineTo(W * 0.25, H - pad);
        ctx.stroke();

        for (let p of this.pockets) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
            ctx.fillStyle = '#090d16';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#ca8a04';
            ctx.stroke();
        }

        if (this.isAiming) {
            const cue = this.balls[0];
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

                for (let b of this.balls) {
                    if (b.isCue || b.sunk) continue;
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

        for (let b of this.balls) {
            if (b.sunk) continue;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fillStyle = b.color;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.28, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.fill();

            if (!b.isCue) {
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 10px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(b.id, b.x, b.y);
            }
        }
    },

    loop() {
        if (!document.getElementById('billiards-canvas')) return;
        this.updatePhysics();
        this.draw();
        this.animId = requestAnimationFrame(() => this.loop());
    }
};
