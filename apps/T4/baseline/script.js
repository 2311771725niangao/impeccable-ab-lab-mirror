const translations = {
  zh: { secure:'安全结账', eyebrow:'你的订单', title:'把日常送到家', typeScale:'200% 字号', stepAddress:'地址', stepDelivery:'配送', stepPayment:'付款', errorTitle:'请补全以下信息', step01:'01 / 配送地址', addressTitle:'送到哪里？', required:'* 必填', savedTitle:'地址已保存', edit:'编辑', name:'姓名', phone:'手机号', street:'街道与门牌号', city:'城市', postal:'邮编', continueDelivery:'保存并选择配送', backAddress:'返回地址', step02:'02 / 配送方式', deliveryTitle:'何时抵达？', standard:'标准配送', standardDetail:'明日 09:00–18:00 · 免运费', evening:'晚间配送', eveningDetail:'今晚 18:00–21:00 · 下班后送达', couponLabel:'优惠码', apply:'应用', continuePayment:'继续付款', backDelivery:'返回配送', step03:'03 / 付款确认', paymentTitle:'最后一步', cardTitle:'银行卡', cardDetail:'以加密方式处理你的付款', consent:'我同意服务条款，并授权 Atlas 处理本次付款。', paymentFailed:'付款未完成', paymentFailedDetail:'银行暂时无法确认这笔交易。你的订单尚未创建。', payNow:'支付 €42.00', retryPayment:'重新尝试付款', successKicker:'订单已确认', successTitle:'正在向你靠近', successCopy:'确认信已发送。晚间配送将于今天 18:00–21:00 到达。', orderNumber:'订单编号', summaryKicker:'订单摘要', summaryTitle:'今日补给', productName:'Atlas 日常组合', productMeta:'3 件基础好物', subtotal:'商品小计', discount:'ATLAS20 折扣', shipping:'配送费', total:'总计', taxNote:'含适用税费。付款前可随时返回修改。', couponApplied:'ATLAS20 已应用，已减免 €8.40。', couponInvalid:'请输入有效的 ATLAS20。', consentRequired:'请先同意服务条款。', errors:{ fullName:'请填写姓名。', phone:'请填写手机号。', street:'请填写街道与门牌号。', city:'请填写城市。', postal:'请填写邮编。' } },
  de: { secure:'Sicherer Checkout', eyebrow:'Deine Bestellung', title:'Alltag, bis vor deine Tür', typeScale:'200 % Schriftgröße', stepAddress:'Adresse', stepDelivery:'Lieferung', stepPayment:'Zahlung', errorTitle:'Bitte ergänze die folgenden Angaben', step01:'01 / LIEFERADRESSE', addressTitle:'Wohin dürfen wir liefern?', required:'* Pflichtfeld', savedTitle:'Adresse gespeichert', edit:'Bearbeiten', name:'Vollständiger Name', phone:'Telefonnummer für die Zustellung', street:'Straße und Hausnummer', city:'Stadt oder Gemeinde', postal:'Postleitzahl', continueDelivery:'Speichern & Lieferung wählen', backAddress:'Zurück zur Adresse', step02:'02 / LIEFEROPTION', deliveryTitle:'Wann soll es ankommen?', standard:'Standardlieferung', standardDetail:'Morgen 09:00–18:00 Uhr · kostenlos', evening:'Abendzustellung', eveningDetail:'Heute 18:00–21:00 Uhr · nach Feierabend', couponLabel:'Gutscheincode', apply:'Einlösen', continuePayment:'Weiter zur Zahlung', backDelivery:'Zurück zur Lieferung', step03:'03 / ZAHLUNG BESTÄTIGEN', paymentTitle:'Nur noch ein Schritt', cardTitle:'Bankkarte', cardDetail:'Deine Zahlung wird verschlüsselt verarbeitet', consent:'Ich akzeptiere die Nutzungsbedingungen und ermächtige Atlas, diese Zahlung zu verarbeiten.', paymentFailed:'Zahlung nicht abgeschlossen', paymentFailedDetail:'Deine Bank kann die Transaktion gerade nicht bestätigen. Es wurde keine Bestellung angelegt.', payNow:'€42,00 bezahlen', retryPayment:'Zahlung erneut versuchen', successKicker:'BESTELLUNG BESTÄTIGT', successTitle:'Sie ist unterwegs zu dir', successCopy:'Die Bestätigung wurde versendet. Deine Abendzustellung kommt heute zwischen 18:00 und 21:00 Uhr.', orderNumber:'Bestellnummer', summaryKicker:'BESTELLÜBERSICHT', summaryTitle:'Dein täglicher Vorrat', productName:'Atlas Alltags-Set', productMeta:'3 unverzichtbare Artikel', subtotal:'Zwischensumme', discount:'ATLAS20 Rabatt', shipping:'Lieferung', total:'Gesamtbetrag', taxNote:'Inklusive anfallender Steuern. Du kannst vorher jederzeit zurückgehen und ändern.', couponApplied:'ATLAS20 wurde eingelöst: €8,40 gespart.', couponInvalid:'Bitte gib den gültigen Code ATLAS20 ein.', consentRequired:'Bitte akzeptiere zuerst die Nutzungsbedingungen.', errors:{ fullName:'Bitte gib deinen Namen ein.', phone:'Bitte gib eine Telefonnummer ein.', street:'Bitte gib Straße und Hausnummer ein.', city:'Bitte gib deine Stadt ein.', postal:'Bitte gib deine Postleitzahl ein.' } }
};

const state = { language:'zh', step:1, coupon:false, delivery:'standard', paymentAttempted:false };
const form = document.querySelector('#checkoutForm');
const addressIds = ['fullName','phone','street','city','postal'];
const t = () => translations[state.language];
const money = (value) => state.language === 'de' ? `€${value.toFixed(2).replace('.', ',')}` : `€${value.toFixed(2)}`;

function localize() {
  document.documentElement.lang = state.language === 'zh' ? 'zh-CN' : 'de';
  document.querySelector('#languageToggle').textContent = state.language === 'zh' ? 'DE' : '中文';
  document.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = t()[node.dataset.i18n]; });
  document.querySelector('#coupon').placeholder = 'ATLAS20';
  updateTotals();
}
function setStep(next) {
  state.step = next;
  document.querySelectorAll('.flow-step').forEach((section) => { section.hidden = Number(section.dataset.step) !== next; });
  document.querySelectorAll('[data-step-indicator]').forEach((item) => {
    const number = Number(item.dataset.stepIndicator); item.classList.toggle('active', number === next); item.classList.toggle('done', number < next);
  });
  document.querySelector('#errorSummary').hidden = true;
  const focusTarget = document.querySelector(`.flow-step[data-step="${next}"] h2`);
  if (focusTarget) { focusTarget.setAttribute('tabindex', '-1'); focusTarget.focus(); }
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top:0, behavior: reduceMotion ? 'auto' : 'smooth' });
}
function validateAddress() {
  const errors = [];
  addressIds.forEach((id) => {
    const input = document.querySelector(`#${id}`); const message = input.value.trim() ? '' : t().errors[id];
    input.setAttribute('aria-invalid', Boolean(message)); document.querySelector(`#${id}-error`).textContent = message;
    if (message) errors.push({ id, message });
  });
  const summary = document.querySelector('#errorSummary'); const list = document.querySelector('#errorList');
  if (errors.length) {
    list.replaceChildren(...errors.map(({id,message}) => { const li = document.createElement('li'); const link = document.createElement('a'); link.href = `#${id}`; link.textContent = message; link.addEventListener('click', () => document.querySelector(`#${id}`).focus()); li.append(link); return li; }));
    summary.hidden = false; summary.focus(); return false;
  }
  return true;
}
function saveAddress() {
  const text = `${document.querySelector('#fullName').value.trim()} · ${document.querySelector('#street').value.trim()}, ${document.querySelector('#postal').value.trim()} ${document.querySelector('#city').value.trim()}`;
  document.querySelector('#savedAddressText').textContent = text;
  document.querySelector('#addressFields').hidden = true; document.querySelector('#savedAddress').hidden = false;
}
function updateTotals() {
  const shipping = state.delivery === 'evening' ? 4.9 : 0; const discount = state.coupon ? 8.4 : 0; const total = 42 - discount + shipping;
  document.querySelector('#discountValue').textContent = `−${money(discount)}`;
  document.querySelector('#shippingValue').textContent = money(shipping);
  document.querySelector('#totalValue').textContent = money(total);
  document.querySelector('#payButton span:first-child').textContent = state.paymentAttempted ? t().retryPayment : (state.language === 'de' ? `${money(total)} bezahlen` : `支付 ${money(total)}`);
}

form.addEventListener('submit', (event) => { event.preventDefault(); if (event.submitter?.dataset.action === 'save-address' && validateAddress()) { saveAddress(); setStep(2); } });
document.querySelector('#editAddress').addEventListener('click', () => { document.querySelector('#addressFields').hidden = false; document.querySelector('#savedAddress').hidden = true; document.querySelector('#fullName').focus(); });
document.querySelectorAll('[data-back]').forEach((button) => button.addEventListener('click', () => setStep(Number(button.dataset.back))));
document.querySelectorAll('input[name="delivery"]').forEach((input) => input.addEventListener('change', () => { state.delivery = input.value; updateTotals(); }));
document.querySelector('#applyCoupon').addEventListener('click', () => { const status = document.querySelector('#couponStatus'); state.coupon = document.querySelector('#coupon').value.trim().toUpperCase() === 'ATLAS20'; status.classList.toggle('is-error', !state.coupon); status.textContent = state.coupon ? t().couponApplied : t().couponInvalid; updateTotals(); });
document.querySelector('#continuePayment').addEventListener('click', () => setStep(3));
document.querySelector('#payButton').addEventListener('click', () => {
  const error = document.querySelector('#consentError');
  if (!document.querySelector('#consent').checked) { error.textContent = t().consentRequired; document.querySelector('#consent').setAttribute('aria-invalid', 'true'); document.querySelector('#consent').focus(); return; }
  error.textContent = ''; document.querySelector('#consent').setAttribute('aria-invalid', 'false');
  if (!state.paymentAttempted) { state.paymentAttempted = true; document.querySelector('#paymentFailure').hidden = false; document.querySelector('#paymentFailure').setAttribute('tabindex', '-1'); document.querySelector('#paymentFailure').focus(); updateTotals(); return; }
  document.querySelector('#checkoutForm').hidden = true; document.querySelector('#successState').hidden = false; document.querySelector('#successState').setAttribute('tabindex','-1'); document.querySelector('#successState').focus();
});
document.querySelector('#languageToggle').addEventListener('click', () => { state.language = state.language === 'zh' ? 'de' : 'zh'; localize(); });
document.querySelector('#typeToggle').addEventListener('click', (event) => { const expanded = document.documentElement.classList.toggle('large-type'); event.currentTarget.setAttribute('aria-pressed', String(expanded)); });
addressIds.forEach((id) => document.querySelector(`#${id}`).addEventListener('input', () => { const input = document.querySelector(`#${id}`); if (input.value.trim()) { input.setAttribute('aria-invalid','false'); document.querySelector(`#${id}-error`).textContent = ''; } }));
localize();
