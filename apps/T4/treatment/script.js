const form = document.querySelector('#checkout-form');
const panels = [...document.querySelectorAll('.step-panel')];
const markers = [...document.querySelectorAll('[data-step-marker]')];
const errorSummary = document.querySelector('#error-summary');
const errorList = document.querySelector('#error-list');
const statusMessage = document.querySelector('#status-message');
const successState = document.querySelector('#success-state');
const payButton = document.querySelector('#pay-button');
const paymentError = document.querySelector('#payment-error');
const couponMessage = document.querySelector('#coupon-message');
const couponInput = document.querySelector('#coupon');
let currentStep = 1;
let couponApplied = false;
let paymentAttempts = 0;
let lang = 'zh';

const copy = {
  zh: {
    secure: '安全结账', checkout: '结账', title: '把好天气留给路上。', lede: '只差三步，Atlas 20L 会在本周内出发。',
    checkoutProgress: '结账进度', stressControls: '展示压力状态', stepAddress: '地址', stepDelivery: '配送', stepPayment: '付款', stepOne: '第 1 步', stepTwo: '第 2 步', stepThree: '第 3 步',
    addressHeading: '配送地址', addressHint: '我们只会将这些信息用于本次订单的配送通知。', useSaved: '使用已保存地址', nameLabel: '收件人姓名', phoneLabel: '手机号码', addressLabel: '街道与门牌号', cityLabel: '城市', postalLabel: '邮政编码', saveAddress: '将此地址保存到 Atlas 账户', continueDelivery: '继续选择配送',
    deliveryHeading: '什么时候到？', standardDelivery: '标准配送', standardDetail: '2–4 个工作日', free: '免费', eveningDelivery: '晚间配送', eveningDetail: '明晚 18:00–22:00', eveningPrice: '¥18', promoLabel: '优惠码', apply: '应用', backAddress: '返回地址', continuePayment: '继续付款',
    paymentHeading: '确认付款', paymentMethod: 'Visa ···· 4242', paymentNote: '已加密保存的付款方式', edit: '编辑', readyTitle: '准备好了', readyDetail: '确认后，我们将发送订单与配送通知。', paymentFailed: '未能完成付款', paymentFailedDetail: '银行暂时没有响应。你的订单和优惠不会丢失。', backDelivery: '返回配送', payNow: '确认并支付',
    orderConfirmed: '订单已确认', successTitle: '你的 Atlas 已在路上。', successDetail: '确认邮件已发送至 maya@atlas.example。晚间配送会在明晚抵达。', orderNumber: '订单号', deliveryWindow: '配送时段', successWindow: '明晚 18:00–22:00', newOrder: '开始新订单', yourOrder: '你的订单', oneItem: '1 件商品', productDetail: '午夜蓝 · 20 升', qty: '数量 1', subtotal: '小计', discount: 'ATLAS20', shipping: '配送', shippingFree: '免费', total: '总计', taxNote: '含税费；结账前不会产生任何费用。', preview: '预览',
    errorTitle: '请完成以下项目', required: '请填写', couponSuccess: 'ATLAS20 已应用，已节省 ¥80。', couponError: '请输入有效的优惠码 ATLAS20。', loading: '正在向银行请求授权…', retryPayment: '重新尝试付款', failedStatus: '付款失败。可以重试。', successStatus: '付款成功，订单已确认。', saved: '已填入保存的地址。', editNotice: '付款方式已验证，可继续确认付款。'
  },
  de: {
    secure: 'Sicherer Checkout mit verschlüsselter Zahlungsabwicklung', checkout: 'Kasse', title: 'Gutes Wetter gehört auf die Straße, nicht in den Warenkorb.', lede: 'Noch drei sorgfältige Schritte, dann startet dein Atlas 20L mit einer nachvollziehbaren Lieferung in dieser Woche.',
    checkoutProgress: 'Fortschritt beim Bezahlen', stressControls: 'Darstellung mit Sprach- und Schriftgrößen-Stresstest', stepAddress: 'Lieferadresse', stepDelivery: 'Lieferfenster', stepPayment: 'Zahlung bestätigen', stepOne: 'Schritt eins von drei', stepTwo: 'Schritt zwei von drei', stepThree: 'Schritt drei von drei',
    addressHeading: 'Wohin soll dein Atlas geliefert werden?', addressHint: 'Wir verwenden diese Angaben ausschließlich für Versandbenachrichtigungen, Rückfragen zur Zustellung und diese einzelne Bestellung.', useSaved: 'Gespeicherte Adresse übernehmen', nameLabel: 'Vollständiger Name der empfangenden Person', phoneLabel: 'Telefonnummer für die Zustellbenachrichtigung', addressLabel: 'Straße, Hausnummer und gegebenenfalls Wohnungszusatz', cityLabel: 'Stadt oder Gemeinde', postalLabel: 'Postleitzahl', saveAddress: 'Diese Adresse sicher in meinem Atlas-Konto speichern', continueDelivery: 'Weiter zum Lieferfenster',
    deliveryHeading: 'Wann passt die Zustellung am besten?', standardDelivery: 'Standardlieferung mit Sendungsverfolgung', standardDetail: 'In zwei bis vier Werktagen, sobald das Paket unser Lager verlässt', free: 'Kostenlos', eveningDelivery: 'Abendzustellung mit persönlicher Übergabe', eveningDetail: 'Morgen zwischen 18:00 und 22:00 Uhr an deine bestätigte Lieferadresse', eveningPrice: '18 €', promoLabel: 'Rabattcode für diese Bestellung', apply: 'Anwenden', backAddress: 'Zurück zur Adresse', continuePayment: 'Weiter zur sicheren Zahlung',
    paymentHeading: 'Bitte prüfe die Zahlung noch einmal', paymentMethod: 'Visa ···· 4242 als bevorzugte Zahlungsart', paymentNote: 'Verschlüsselt gespeichert und nur für diese Bestellung belastet', edit: 'Zahlungsart bearbeiten', readyTitle: 'Alles ist bereit für deine Bestätigung', readyDetail: 'Nach deiner Bestätigung senden wir sofort die Bestell- und Lieferbenachrichtigung an die hinterlegte E-Mail-Adresse.', paymentFailed: 'Die Zahlung konnte noch nicht abgeschlossen werden', paymentFailedDetail: 'Deine Bank antwortet gerade nicht. Adresse, Lieferfenster und Rabatt bleiben sicher erhalten; du kannst ohne erneute Eingabe wiederholen.', backDelivery: 'Zurück zum Lieferfenster', payNow: 'Verbindlich bestellen',
    orderConfirmed: 'Bestellung bestätigt', successTitle: 'Dein Atlas ist unterwegs.', successDetail: 'Die ausführliche Bestätigung wurde an maya@atlas.example gesendet. Die Abendzustellung trifft morgen im ausgewählten Zeitfenster ein.', orderNumber: 'Bestellnummer', deliveryWindow: 'Bestätigtes Lieferfenster', successWindow: 'Morgen, 18:00–22:00 Uhr', newOrder: 'Neue Bestellung beginnen', yourOrder: 'Deine Bestellung', oneItem: '1 Artikel', productDetail: 'Mitternachtsblau · 20 Liter', qty: 'Menge 1', subtotal: 'Zwischensumme', discount: 'ATLAS20', shipping: 'Versand', shippingFree: 'Kostenlos', total: 'Gesamtsumme', taxNote: 'Steuern sind enthalten. Vor deiner Bestätigung entstehen keine Kosten.', preview: 'Vorschau',
    errorTitle: 'Bitte vervollständige diese Angaben', required: 'Bitte ausfüllen:', couponSuccess: 'ATLAS20 wurde angewendet. Du sparst 80 ¥.', couponError: 'Bitte verwende den gültigen Code ATLAS20.', loading: 'Die Bank wird um eine Autorisierung gebeten…', retryPayment: 'Zahlung erneut versuchen', failedStatus: 'Zahlung fehlgeschlagen. Du kannst sie sicher wiederholen.', successStatus: 'Zahlung erfolgreich. Bestellung bestätigt.', saved: 'Gespeicherte Adresse wurde übernommen.', editNotice: 'Die Zahlungsart wurde geprüft. Du kannst die Bestellung bestätigen.'
  }
};

function t(key) { return copy[lang][key] || key; }
function announce(message) { statusMessage.textContent = message; }
function updateTotals() {
  const delivery = document.querySelector('input[name="delivery"]:checked').value;
  const shipping = delivery === 'evening' ? 18 : 0;
  const discount = couponApplied ? 80 : 0;
  const total = 398 + shipping - discount;
  document.querySelector('#discount-value').textContent = couponApplied ? '−¥80' : '—';
  document.querySelector('#shipping-value').textContent = shipping ? '¥18' : t('shippingFree');
  document.querySelector('#total-value').textContent = `¥${total}`;
  document.querySelector('#pay-amount').textContent = `¥${total}`;
}
function showStep(step, focus = true) {
  currentStep = step;
  errorSummary.hidden = true;
  panels.forEach(panel => { panel.hidden = Number(panel.dataset.step) !== step; });
  markers.forEach(marker => {
    const markerStep = Number(marker.dataset.stepMarker);
    marker.classList.toggle('is-active', markerStep === step);
    marker.classList.toggle('is-done', markerStep < step);
  });
  if (focus) document.querySelector(`[data-step="${step}"] h2`).focus?.();
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
}
function validateAddress() {
  const fields = [...document.querySelectorAll('[data-step="1"] input[required]')];
  const invalid = fields.filter(field => !field.value.trim());
  fields.forEach(field => field.setAttribute('aria-invalid', String(invalid.includes(field))));
  if (!invalid.length) return true;
  errorList.replaceChildren();
  invalid.forEach(field => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${field.id}`;
    link.textContent = `${t('required')} ${field.previousElementSibling.textContent}`;
    link.addEventListener('click', () => field.focus());
    item.append(link); errorList.append(item);
  });
  errorSummary.hidden = false;
  errorSummary.focus();
  announce(t('errorTitle'));
  return false;
}
function applyCoupon() {
  if (couponInput.value.trim().toUpperCase() === 'ATLAS20') {
    couponApplied = true; couponInput.setAttribute('aria-invalid', 'false'); couponMessage.className = 'field-message is-success'; couponMessage.textContent = t('couponSuccess');
  } else {
    couponApplied = false; couponInput.setAttribute('aria-invalid', 'true'); couponMessage.className = 'field-message is-error'; couponMessage.textContent = t('couponError'); couponInput.focus();
  }
  updateTotals();
}
function processPayment() {
  paymentAttempts += 1;
  payButton.disabled = true;
  paymentError.hidden = true;
  payButton.querySelector('span:first-child').textContent = t('loading');
  announce(t('loading'));
  window.setTimeout(() => {
    payButton.disabled = false;
    payButton.querySelector('span:first-child').textContent = t('payNow');
    if (paymentAttempts === 1) {
      paymentError.hidden = false;
      payButton.querySelector('span:first-child').textContent = t('retryPayment');
      announce(t('failedStatus'));
      paymentError.focus?.();
      return;
    }
    panels.forEach(panel => { panel.hidden = true; });
    document.querySelector('.steps').hidden = true;
    successState.hidden = false;
    successState.focus();
    announce(t('successStatus'));
  }, 700);
}
function translate(nextLanguage) {
  lang = nextLanguage;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'de';
  document.title = lang === 'zh' ? 'Atlas Checkout — 安全结账' : 'Atlas Checkout — Sicher bezahlen';
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach(node => { node.setAttribute('aria-label', t(node.dataset.i18nAria)); });
  document.querySelectorAll('[data-language]').forEach(button => {
    const active = button.dataset.language === lang;
    button.classList.toggle('is-selected', active); button.setAttribute('aria-pressed', String(active));
  });
  updateTotals();
  if (couponApplied) { couponMessage.className = 'field-message is-success'; couponMessage.textContent = t('couponSuccess'); }
  if (!paymentError.hidden) payButton.querySelector('span:first-child').textContent = t('retryPayment');
}

document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => {
  const step = Number(button.dataset.next);
  if (step === 1 && !validateAddress()) return;
  showStep(step + 1);
}));
document.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click', () => showStep(Number(button.dataset.back) - 1)));
document.querySelectorAll('[data-step="1"] input[required]').forEach(field => field.addEventListener('input', () => field.setAttribute('aria-invalid', 'false')));
document.querySelector('#use-saved').addEventListener('click', () => {
  Object.assign(document.querySelector('#name'), { value: 'Maya Chen' }); document.querySelector('#phone').value = '138 0000 4242'; document.querySelector('#address').value = '向阳路 28 号 1203'; document.querySelector('#city').value = '上海'; document.querySelector('#postal').value = '200021'; document.querySelector('#save-address').checked = true;
  document.querySelectorAll('[data-step="1"] input[required]').forEach(field => field.setAttribute('aria-invalid', 'false')); announce(t('saved'));
});
document.querySelector('#apply-coupon').addEventListener('click', applyCoupon);
couponInput.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); applyCoupon(); } });
document.querySelectorAll('input[name="delivery"]').forEach(input => input.addEventListener('change', updateTotals));
payButton.addEventListener('click', processPayment);
document.querySelector('#edit-payment').addEventListener('click', () => announce(t('editNotice')));
document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => translate(button.dataset.language)));
document.querySelector('#type-scale').addEventListener('click', event => { const active = document.documentElement.classList.toggle('type-stress'); event.currentTarget.classList.toggle('is-selected', active); event.currentTarget.setAttribute('aria-pressed', String(active)); });
document.querySelector('#restart').addEventListener('click', () => { form.reset(); couponApplied = false; paymentAttempts = 0; couponMessage.textContent = ''; paymentError.hidden = true; successState.hidden = true; document.querySelector('.steps').hidden = false; updateTotals(); showStep(1); });
updateTotals();
