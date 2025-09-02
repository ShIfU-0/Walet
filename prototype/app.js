(function () {
	const screens = {
		home: document.getElementById('screen-home'),
		pagar: document.getElementById('screen-pagar'),
		cobrar: document.getElementById('screen-cobrar'),
		historial: document.getElementById('screen-historial'),
		credito: document.getElementById('screen-credito'),
		frijolitos: document.getElementById('screen-frijolitos'),
		cashout: document.getElementById('screen-cashout')
	};

	const tabButtons = Array.from(document.querySelectorAll('.tabbar [data-nav]'));
	const quickActions = Array.from(document.querySelectorAll('.quick-actions [data-nav]'));

	function navigate(key) {
		Object.values(screens).forEach(s => s.classList.remove('active'));
		Object.values(screens).forEach(s => s.scrollTop = 0);
		screens[key].classList.add('active');
		tabButtons.forEach(b => b.classList.toggle('active', b.dataset.nav === key));
		window.location.hash = '#' + key;
	}

	// Navigation events
	tabButtons.forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.nav)));
	quickActions.forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.nav)));
	window.addEventListener('hashchange', () => {
		const key = location.hash.replace('#', '') || 'home';
		if (screens[key]) navigate(key);
	});
	if (!location.hash) navigate('home'); else navigate(location.hash.replace('#',''));

	// Pagar interactions
	const inputAmount = document.getElementById('pay-amount');
	const summaryAmount = document.getElementById('summary-amount');
	const btnConfirmPay = document.getElementById('btn-confirm-pay');
	const modal = document.getElementById('modal');
	const btnCloseModal = document.getElementById('btn-close-modal');
	const payNonce = document.getElementById('pay-nonce');
	const payExpiry = document.getElementById('pay-expiry');

	inputAmount.addEventListener('input', () => {
		const val = Number(inputAmount.value || 0);
		summaryAmount.textContent = toMoney(val);
		btnConfirmPay.disabled = !(val > 0);
	});

	btnConfirmPay.addEventListener('click', () => {
		const amount = Number(inputAmount.value || 0);
		if (!(amount > 0)) return;
		const nonce = cryptoRandom();
		const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
		openModal(nonce, expiresAt);
		appendHistory({ type: 'pay', title: `Pago offline`, amount: -amount, status: 'pending' });
	});

	btnCloseModal.addEventListener('click', () => {
		modal.classList.add('hidden');
		modal.classList.remove('show');
	});

	function openModal(nonce, expiresAt) {
		payNonce.textContent = nonce;
		updateExpiryCountdown(expiresAt);
		modal.classList.remove('hidden');
		modal.classList.add('show');
	}

	function updateExpiryCountdown(expiresAt) {
		function tick() {
			const ms = expiresAt.getTime() - Date.now();
			if (ms <= 0) { payExpiry.textContent = 'Expirado'; return; }
			const m = Math.floor(ms / 60000);
			const s = Math.floor((ms % 60000) / 1000).toString().padStart(2, '0');
			payExpiry.textContent = `${m}:${s}`;
			requestAnimationFrame(tick);
		}
		tick();
	}

	// Cobrar interactions
	const voucherInput = document.getElementById('voucher-input');
	const voucherValidation = document.getElementById('voucher-validation');
	const btnValidateVoucher = document.getElementById('btn-validate-voucher');
	const btnAcceptVoucher = document.getElementById('btn-accept-voucher');

	btnValidateVoucher.addEventListener('click', () => {
		try {
			const obj = JSON.parse(voucherInput.value);
			const ok = validateVoucherShape(obj);
			voucherValidation.textContent = ok ? '✓ Firma válida (simulada) • dentro de límites' : '✗ Voucher inválido';
			voucherValidation.style.color = ok ? '#80ed99' : '#ff6b6b';
			btnAcceptVoucher.disabled = !ok;
		} catch (e) {
			voucherValidation.textContent = '✗ JSON inválido';
			voucherValidation.style.color = '#ff6b6b';
			btnAcceptVoucher.disabled = true;
		}
	});

	btnAcceptVoucher.addEventListener('click', () => {
		btnAcceptVoucher.disabled = true;
		voucherValidation.textContent = '✓ Aceptado (pendiente de conciliación)';
		voucherValidation.style.color = '#80ed99';
		appendHistory({ type: 'collect', title: 'Cobro offline', amount: Number(randomInRange(20,120).toFixed(2)), status: 'pending' });
	});

	// Historial (simple in-memory)
	const historyList = document.getElementById('history-list');
	const historyFilter = document.getElementById('history-filter');
	const history = [];

	function appendHistory(item) {
		history.unshift({ ...item, id: cryptoRandom(), ts: new Date() });
		renderHistory();
	}

	function renderHistory() {
		const filter = historyFilter.value;
		historyList.innerHTML = '';
		const items = history.filter(i => filter === 'all' ? true : filter === 'pending' ? i.status === 'pending' : i.status !== 'pending');
		for (const it of items) {
			const li = document.createElement('li');
			li.textContent = `${it.title} ${it.amount >= 0 ? '+' : ''}${toMoney(it.amount)} · ${it.status === 'pending' ? 'Pend.' : 'Conc.'}`;
			historyList.appendChild(li);
		}
	}
	historyFilter.addEventListener('change', renderHistory);

	// Crédito simulator
	const loanAmount = document.getElementById('loan-amount');
	const loanTerm = document.getElementById('loan-term');
	const btnSimulate = document.getElementById('btn-simulate');
	const offer = document.getElementById('offer');

	btnSimulate.addEventListener('click', () => {
		const principal = Number(loanAmount.value || 0);
		const termDays = Number(loanTerm.value);
		if (principal <= 0) return;
		const apr = 0.38; // demo
		const n = Math.ceil(termDays / 30);
		const monthlyRate = apr / 12;
		const installment = (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n));
		offer.classList.remove('hidden');
		offer.innerHTML = `APR: ${(apr*100).toFixed(0)}% • Cuota: ${toMoney(installment)} x ${n}<br/>Primer pago: ${nextDate(30).toLocaleDateString()}`;
	});

	// Cash-out
	const btnCreateCashout = document.getElementById('btn-create-cashout');
	const cashoutOrder = document.getElementById('cashout-order');
	const cashoutOtp = document.getElementById('cashout-otp');

	btnCreateCashout.addEventListener('click', () => {
		const otp = String(Math.floor(100000 + Math.random() * 900000));
		cashoutOtp.textContent = otp;
		cashoutOrder.classList.remove('hidden');
		appendHistory({ type: 'cashout', title: 'Cash‑out agente', amount: -Number((Math.random()*300+50).toFixed(2)), status: 'pending' });
	});

	// Net status toggle (simulate offline)
	const netDot = document.getElementById('net-status-dot');
	const netText = document.getElementById('net-status-text');
	setInterval(() => {
		const online = Math.random() > 0.9 ? !netDot.classList.contains('offline') : netDot.classList.contains('offline');
		netDot.classList.toggle('offline', !online);
		netDot.classList.toggle('online', online);
		netText.textContent = online ? 'Online' : 'Offline';
	}, 7000);

	// Utils
	function toMoney(n) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(n||0)); }
	function nextDate(days) { const d = new Date(); d.setDate(d.getDate()+days); return d; }
	function cryptoRandom() { return 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36); }
	function randomInRange(min, max) { return Math.random() * (max - min) + min; }
	function validateVoucherShape(o) {
		return o && typeof o === 'object' && ['amount','currency','nonce','payerId','payeeId','payerDeviceId','expiresAt'].every(k => k in o);
	}

	// Initial render
	renderHistory();
})();

