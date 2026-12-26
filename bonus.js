const DailyBonus = {
    rewardAmount: 1000,
    cooldownMs: 24 * 60 * 60 * 1000, // 24 часа

    init() {
        const headerRight = document.querySelector('header > div:last-child');
        if (!headerRight) return;

        const btn = document.createElement('button');
        btn.id = 'daily-bonus-btn';
        btn.className = 'bonus-btn';
        btn.onclick = () => this.claim();

        // Вставляем кнопку перед балансом
        headerRight.insertBefore(btn, headerRight.firstChild);

        this.updateButtonState();
        setInterval(() => this.updateButtonState(), 1000);
    },

    getRemainingMs() {
        if (!App.accountData || !App.accountData.lastBonusTime) return 0;
        const passed = Date.now() - App.accountData.lastBonusTime;
        return Math.max(0, this.cooldownMs - passed);
    },

    updateButtonState() {
        const btn = document.getElementById('daily-bonus-btn');
        if (!btn || !App.accountData) return;

        const left = this.getRemainingMs();
        if (left === 0) {
            btn.disabled = false;
            btn.classList.remove('claimed');
            btn.innerHTML = `🎁 Бонус +${this.rewardAmount} 🪙`;
        } else {
            btn.disabled = true;
            btn.classList.add('claimed');
            const hrs = String(Math.floor(left / 3600000)).padStart(2, '0');
            const mins = String(Math.floor((left % 3600000) / 60000)).padStart(2, '0');
            const secs = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
            btn.innerHTML = `⏳ ${hrs}:${mins}:${secs}`;
        }
    },

    claim() {
        if (!App.accountData) return;
        if (this.getRemainingMs() > 0) return;

        App.accountData.balance += this.rewardAmount;
        App.accountData.lastBonusTime = Date.now();
        App.saveCurrentAccount();
        this.updateButtonState();

        alert(`🎁 Ежедневный бонус получен!\nНа ваш счёт зачислено +${this.rewardAmount} 🪙.`);
    }
};

document.addEventListener('DOMContentLoaded', () => DailyBonus.init());
