const ThousandGame = {
    suits: ['♠', '♣', '♦', '♥'],
    ranks: ['9', 'J', 'Q', 'K', '10', 'A'],
    pts: { '9': 0, 'J': 2, 'Q': 3, 'K': 4, '10': 10, 'A': 11 },
    power: { '9': 1, 'J': 2, 'Q': 3, 'K': 4, '10': 5, 'A': 6 },
    marriages: { '♥': 100, '♦': 80, '♣': 60, '♠': 40 },
    seats: ['player', 'west', 'east'],
    names: { player: 'Вы', west: 'Бот-Запад', east: 'Бот-Восток' },
    avatars: { player: '😎', west: '🧑‍🎓', east: '🕶️' },
    target: 300,

    box: null,
    hands: { player: [], west: [], east: [] },
    talon: [],
    scores: { player: 0, west: 0, east: 0 },
    roundPts: { player: 0, west: 0, east: 0 },
    phase: 'bid',
    bid: 100,
    bidder: 'player',
    passed: {},
    turn: 'player',
    trick: [],
    trump: null,
    busy: false,
    msg: '',

    addStyles() {
        if (document.getElementById('th3-styles')) return;
        const s = document.createElement('style');
        s.id = 'th3-styles';
        s.textContent = [
            '.th-table{max-width:780px;margin:0 auto;padding:14px;border-radius:18px;border:5px solid #c9972c;background:radial-gradient(circle at 50% 42%,#4e8c33 0%,#2d5d1e 100%);color:#fff;box-shadow:inset 0 0 28px rgba(0,0,0,.45),0 10px 24px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:12px;font-family:system-ui,sans-serif}',
            '.th-top,.th-bot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}',
            '.th-opp{display:flex;flex-direction:column;gap:5px;align-items:flex-start}',
            '.th-opp.east{align-items:flex-end}',
            '.th-user{display:flex;align-items:center;gap:8px;background:rgba(15,23,42,.55);padding:6px 10px;border-radius:12px;border:1.5px solid rgba(255,215,102,.35)}',
            '.th-user.turn{border-color:#fde047;box-shadow:0 0 12px rgba(253,224,71,.6)}',
            '.th-av{width:38px;height:38px;border-radius:9px;background:#1e293b;border:2px solid #eab308;display:flex;align-items:center;justify-content:center;font-size:1.3rem}',
            '.th-name{font-weight:800;font-size:.84rem;line-height:1.15}',
            '.th-sc{font-size:.76rem;color:#fde68a;font-weight:700}',
            '.th-backs{display:flex;padding-left:12px}',
            '.th-back{width:24px;height:36px;margin-left:-12px;border-radius:4px;border:1.5px solid #fef3c7;background:repeating-linear-gradient(45deg,#854d0e,#854d0e 4px,#a16207 4px,#a16207 8px)}',
            '.th-mid{display:grid;grid-template-columns:1fr 120px;gap:12px;align-items:center;min-height:152px}',
            '.th-center{display:flex;flex-direction:column;align-items:center;gap:8px}',
            '.th-slots{display:flex;gap:10px;justify-content:center}',
            '.th-slot{width:64px;height:92px;border-radius:8px;border:2px dashed rgba(254,240,138,.48);background:rgba(0,0,0,.16);display:flex;align-items:center;justify-content:center;font-size:.7rem;color:#fef08a;text-align:center}',
            '.th-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}',
            '.th-mar{background:#e7d5b4;color:#292524;border:2px solid #92400e;border-radius:10px;padding:7px 9px;font-size:.78rem;font-weight:800}',
            '.th-mar-h{text-align:center;background:#78350f;color:#fef3c7;border-radius:6px;padding:2px 4px;margin-bottom:5px;font-size:.74rem}',
            '.th-mar-r{display:flex;justify-content:space-between;padding:2px 4px;border-radius:4px}',
            '.th-mar-r.on{background:#fef08a;outline:1.5px solid #b45309}',
            '.th-hand{display:flex;justify-content:center;flex-wrap:wrap;gap:5px;min-height:90px}',
            '.th-card{width:56px;height:84px;border-radius:7px;background:linear-gradient(180deg,#fff 0%,#f1f5f9 100%);border:1.5px solid #94a3b8;color:#0f172a;padding:4px 5px;display:flex;flex-direction:column;justify-content:space-between;font-weight:800;box-shadow:0 3px 7px rgba(0,0,0,.38);user-select:none}',
            '.th-card.red{color:#dc2626}',
            '.th-card.play{cursor:pointer;transition:transform .12s}',
            '.th-card.play:hover{transform:translateY(-8px);border-color:#fde047}',
            '.th-card.off{opacity:.45;cursor:not-allowed}',
            '.th-c-top{font-size:.86rem;line-height:1;display:flex;justify-content:space-between}',
            '.th-c-mid{font-size:1.35rem;text-align:center;line-height:1}',
            '.th-c-bot{font-size:.74rem;line-height:1;text-align:right;transform:rotate(180deg)}',
            '.th-msg{text-align:center;font-weight:800;font-size:.86rem;color:#fef08a;min-height:20px;text-shadow:0 1px 2px rgba(0,0,0,.6)}',
            '@media(max-width:560px){.th-mid{grid-template-columns:1fr}.th-mar{display:flex;justify-content:space-around;align-items:center}.th-mar-h{margin:0}.th-card{width:46px;height:72px}}'
        ].join('');
        document.head.appendChild(s);
    },

    start(container) {
        this.addStyles();
        this.box = container;
        this.names.player = (App.accountData && App.accountData.displayName) || 'Вы';
        this.avatars.player = (App.accountData && App.accountData.avatar) || '😎';
        this.scores = { player: 0, west: 0, east: 0 };
        this.startRound(0);
    },

    makeDeck() {
        const d = [];
        for (const suit of this.suits) {
            for (const rank of this.ranks) {
                d.push({ suit, rank });
            }
        }
        for (let i = d.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const t = d[i];
            d[i] = d[j];
            d[j] = t;
        }
        return d;
    },

    sortHand(hand) {
        const ord = { '♦': 0, '♣': 1, '♥': 2, '♠': 3 };
        hand.sort((a, b) => (ord[a.suit] - ord[b.suit]) || (this.power[a.rank] - this.power[b.rank]));
    },

    nextSeat(seat) {
        return this.seats[(this.seats.indexOf(seat) + 1) % 3];
    },

    startRound(dealerIdx) {
        const deck = this.makeDeck();
        this.hands.player = deck.slice(0, 7);
        this.hands.west = deck.slice(7, 14);
        this.hands.east = deck.slice(14, 21);
        this.talon = deck.slice(21, 24);
        this.seats.forEach(s => this.sortHand(this.hands[s]));

        this.roundPts = { player: 0, west: 0, east: 0 };
        this.trump = null;
        this.trick = [];
        this.phase = 'bid';
        this.bid = 100;
        this.bidder = this.seats[(dealerIdx + 1) % 3];
        this.passed = { player: false, west: false, east: false };
        this.passed[this.bidder] = false;
        this.turn = this.nextSeat(this.bidder);
        this.busy = false;
        this.msg = 'Торги за прикуп! Текущая ставка: 100 (' + this.names[this.bidder] + ').';
        this.render();
        if (this.turn !== 'player') this.scheduleBot();
    },

    maxBotBid(seat) {
        const h = this.hands[seat];
        let est = 90 + h.reduce((acc, c) => acc + (this.pts[c.rank] >= 10 ? 10 : 0), 0);
        for (const s of this.suits) {
            if (h.some(c => c.suit === s && c.rank === 'Q') && h.some(c => c.suit === s && c.rank === 'K')) {
                est += Math.floor(this.marriages[s] * 0.5);
            }
        }
        return Math.min(160, Math.floor(est / 5) * 5);
    },

    playerBid(raise) {
        if (this.phase !== 'bid' || this.turn !== 'player' || this.busy) return;
        if (raise) {
            this.bid += 5;
            this.bidder = 'player';
            this.msg = 'Вы подняли заказ до ' + this.bid + '.';
        } else {
            this.passed.player = true;
            this.msg = 'Вы сказали «Пас».';
        }
        this.advanceBid();
    },

    advanceBid() {
        const active = this.seats.filter(s => !this.passed[s]);
        if (active.length <= 1) {
            this.bidder = active[0] || this.bidder;
            this.takeTalon();
            return;
        }
        let nxt = this.nextSeat(this.turn);
        while (this.passed[nxt]) nxt = this.nextSeat(nxt);
        this.turn = nxt;
        this.render();
        if (this.turn !== 'player') this.scheduleBot();
    },

    takeTalon() {
        this.hands[this.bidder].push(...this.talon);
        this.talon = [];
        this.sortHand(this.hands[this.bidder]);
        this.turn = this.bidder;

        if (this.bidder === 'player') {
            this.phase = 'discard';
            this.busy = false;
            this.msg = 'Прикуп ваш (заказ ' + this.bid + ')! Отдайте по 1 лишней карте обоим ботам (осталось 2).';
            this.render();
        } else {
            const others = this.seats.filter(s => s !== this.bidder);
            this.hands[this.bidder].sort((a, b) => this.power[a.rank] - this.power[b.rank]);
            others.forEach(o => {
                this.hands[o].push(this.hands[this.bidder].shift());
                this.sortHand(this.hands[o]);
            });
            this.sortHand(this.hands[this.bidder]);
            this.phase = 'play';
            this.msg = this.names[this.bidder] + ' забрал прикуп (' + this.bid + ') и раздал снос.';
            this.render();
            this.scheduleBot();
        }
    },

    scheduleBot() {
        this.busy = true;
        setTimeout(() => {
            this.busy = false;
            if (this.phase === 'bid') {
                const s = this.turn;
                if (this.bid + 5 <= this.maxBotBid(s)) {
                    this.bid += 5;
                    this.bidder = s;
                    this.msg = this.names[s] + ' поднял заказ до ' + this.bid + '.';
                } else {
                    this.passed[s] = true;
                    this.msg = this.names[s] + ': пас.';
                }
                this.advanceBid();
            } else if (this.phase === 'play' && this.turn !== 'player') {
                this.botPlay(this.turn);
            }
        }, 550);
    },

    legalCards(hand) {
        if (this.trick.length === 0) return hand;
        const leadSuit = this.trick[0].card.suit;
        const same = hand.filter(c => c.suit === leadSuit);
        if (same.length) return same;
        if (this.trump) {
            const tr = hand.filter(c => c.suit === this.trump);
            if (tr.length) return tr;
        }
        return hand;
    },

    announceMarriage(seat, card) {
        if (this.trick.length > 0) return;
        if (card.rank !== 'Q' && card.rank !== 'K') return;
        const pair = card.rank === 'Q' ? 'K' : 'Q';
        if (!this.hands[seat].some(c => c.suit === card.suit && c.rank === pair)) return;
        const bonus = this.marriages[card.suit];
        this.trump = card.suit;
        this.roundPts[seat] += bonus;
        this.msg = this.names[seat] + ': марьяж ' + card.suit + ' (+' + bonus + ')!';
    },

    onPlayerCard(idx) {
        if (this.busy || this.turn !== 'player') return;
        const hand = this.hands.player;
        if (this.phase === 'discard') {
            const gift = hand.splice(idx, 1)[0];
            const target = hand.length === 8 ? 'west' : 'east';
            this.hands[target].push(gift);
            this.sortHand(this.hands[target]);
            if (hand.length === 7) {
                this.phase = 'play';
                this.msg = 'Ваш первый ход! Дама + Король одной масти дают марьяж.';
            } else {
                this.msg = 'Отдайте ещё 1 карту второму сопернику.';
            }
            this.render();
            return;
        }
        if (this.phase !== 'play') return;
        const card = hand[idx];
        if (!this.legalCards(hand).includes(card)) return;
        hand.splice(idx, 1);
        this.announceMarriage('player', card);
        this.pushTrick('player', card);
    },

    botPlay(seat) {
        const hand = this.hands[seat];
        const allowed = this.legalCards(hand).slice();
        allowed.sort((a, b) => this.power[a.rank] - this.power[b.rank]);
        const pick = this.trick.length === 0 ? allowed[allowed.length - 1] : allowed[0];
        hand.splice(hand.indexOf(pick), 1);
        this.announceMarriage(seat, pick);
        this.pushTrick(seat, pick);
    },

    pushTrick(seat, card) {
        this.trick.push({ seat, card });
        if (this.trick.length < 3) {
            this.turn = this.nextSeat(seat);
            this.render();
            if (this.turn !== 'player') this.scheduleBot();
            return;
        }
        this.busy = true;
        this.render();
        setTimeout(() => this.resolveTrick(), 750);
    },

    resolveTrick() {
        const leadSuit = this.trick[0].card.suit;
        let winEntry = this.trick[0];
        for (let i = 1; i < 3; i++) {
            const cur = this.trick[i].card;
            const best = winEntry.card;
            const curTr = this.trump && cur.suit === this.trump;
            const bestTr = this.trump && best.suit === this.trump;
            if ((curTr && !bestTr) || (cur.suit === best.suit && this.power[cur.rank] > this.power[best.rank])) {
                winEntry = this.trick[i];
            } else if (!bestTr && !curTr && cur.suit === leadSuit && best.suit !== leadSuit) {
                winEntry = this.trick[i];
            }
        }
        const sum = this.trick.reduce((acc, t) => acc + this.pts[t.card.rank], 0);
        this.roundPts[winEntry.seat] += sum;
        this.trick = [];
        this.turn = winEntry.seat;
        this.busy = false;

        if (this.hands.player.length === 0) {
            this.scoreRound();
            return;
        }
        this.msg = 'Взятку забрал: ' + this.names[winEntry.seat] + ' (+' + sum + ').';
        this.render();
        if (this.turn !== 'player') this.scheduleBot();
    },

    scoreRound() {
        this.seats.forEach(s => {
            if (s === this.bidder) {
                this.scores[s] += this.roundPts[s] >= this.bid ? this.bid : -this.bid;
            } else {
                this.scores[s] += Math.round(this.roundPts[s] / 5) * 5;
            }
        });
        if (this.seats.some(s => this.scores[s] >= this.target)) {
            this.render();
            const best = Math.max(this.scores.player, this.scores.west, this.scores.east);
            const res = this.scores.player === best ? 'win' : 'lose';
            return setTimeout(() => App.finishGame(res), 400);
        }
        this.startRound(this.seats.indexOf(this.bidder));
    },

    cardHtml(c, cls, onclick) {
        const red = (c.suit === '♥' || c.suit === '♦') ? ' red' : '';
        const attr = onclick ? ' onclick="' + onclick + '"' : '';
        return '<div class="th-card' + red + (cls ? ' ' + cls : '') + '"' + attr + '>' +
            '<div class="th-c-top"><span>' + c.rank + '</span><span>' + c.suit + '</span></div>' +
            '<div class="th-c-mid">' + c.suit + '</div>' +
            '<div class="th-c-bot">' + c.rank + c.suit + '</div></div>';
    },

    renderOpp(seat, extraCls) {
        const backs = this.hands[seat].map(() => '<div class="th-back"></div>').join('');
        const cls = 'th-user' + (this.turn === seat ? ' turn' : '');
        return '<div class="th-opp' + (extraCls ? ' ' + extraCls : '') + '">' +
            '<div class="' + cls + '">' +
                '<div class="th-av">' + this.avatars[seat] + '</div>' +
                '<div>' +
                    '<div class="th-name">' + this.names[seat] + '</div>' +
                    '<div class="th-sc">' + this.scores[seat] + '/' + this.target + ' (+' + this.roundPts[seat] + ')</div>' +
                '</div>' +
            '</div>' +
            '<div class="th-backs">' + backs + '</div>' +
        '</div>';
    },

    render() {
        const mar = ['♥', '♦', '♣', '♠'].map(s =>
            '<div class="th-mar-r' + (this.trump === s ? ' on' : '') + '">' +
                '<span style="color:' + ((s === '♥' || s === '♦') ? '#dc2626' : '#0f172a') + '">' + s + '</span>' +
                '<span>+' + this.marriages[s] + '</span>' +
            '</div>'
        ).join('');

        const slots = this.seats.map(s => {
            const hit = this.trick.find(t => t.seat === s);
            return '<div class="th-slot">' + (hit ? this.cardHtml(hit.card, '', '') : this.names[s]) + '</div>';
        }).join('');

        const bidBtns = this.phase === 'bid' && this.turn === 'player' && !this.busy
            ? '<div class="th-actions">' +
                '<button type="button" onclick="ThousandGame.playerBid(true)">' + (this.bid + 5) + '</button>' +
                '<button type="button" class="secondary" onclick="ThousandGame.playerBid(false)">Пас</button>' +
              '</div>'
            : '';

        const allowed = this.phase === 'discard'
            ? this.hands.player
            : (this.phase === 'play' && this.turn === 'player' && !this.busy ? this.legalCards(this.hands.player) : []);

        const handHtml = this.hands.player.map((c, i) => {
            const ok = allowed.includes(c);
            return this.cardHtml(c, ok ? 'play' : 'off', ok ? 'ThousandGame.onPlayerCard(' + i + ')' : '');
        }).join('');

        const playerCls = 'th-user' + (this.turn === 'player' ? ' turn' : '');

        this.box.innerHTML =
            '<div class="th-table">' +
                '<div class="th-top">' + this.renderOpp('west', '') + this.renderOpp('east', 'east') + '</div>' +
                '<div class="th-mid">' +
                    '<div class="th-center">' +
                        '<div class="th-slots">' + slots + '</div>' +
                        bidBtns +
                        '<div class="th-msg">' + this.msg + '</div>' +
                    '</div>' +
                    '<div class="th-mar"><div class="th-mar-h">Марьяжи</div>' + mar + '</div>' +
                '</div>' +
                '<div class="th-bot">' +
                    '<div class="' + playerCls + '">' +
                        '<div class="th-av">' + this.avatars.player + '</div>' +
                        '<div>' +
                            '<div class="th-name">' + this.names.player + '</div>' +
                            '<div class="th-sc">' + this.scores.player + '/' + this.target + ' (+' + this.roundPts.player + ')</div>' +
                        '</div>' +
                    '</div>' +
                    '<div class="th-sc">Заказ: ' + this.bid + ' (' + this.names[this.bidder] + ') • ' + (this.trump ? 'Козырь: ' + this.trump : 'Без козыря') + '</div>' +
                '</div>' +
                '<div class="th-hand">' + handHtml + '</div>' +
            '</div>';
    }
};
