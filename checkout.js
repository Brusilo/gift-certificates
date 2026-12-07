(() => {
  'use strict';

  const params = new URLSearchParams(location.search);
  const demo = params.get('demo') === '1';
  const fallbackSource = params.get('from') === 'a' ? 'a' : 'b';
  const byId = (id) => document.getElementById(id);
  const money = (value) => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
  const countText = (value) => {
    const last = value % 10, lastTwo = value % 100;
    return value + ' ' + (last === 1 && lastTwo !== 11 ? 'сертификат' : last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? 'сертификата' : 'сертификатов');
  };

  // The explicit demo URL is for design review; it never replaces the customer's saved order.
  const demoOrder = {
    version: 1, source: fallbackSource, amount: 1000, qty: 3,
    design: 'meadow', custom: null, toName: '', fromName: '',
    message: 'Пусть впереди будет много отличных путешествий!',
    recipientEmail: '', buyerEmail: 'you@example.com', delivery: 'self',
    when: 'now', sendDate: '', sendTime: '', draft: {}
  };
  const store = window.CertificateCheckout;
  const order = demo ? demoOrder : store?.load();
  const source = order?.source || fallbackSource;
  const sourcePage = source === 'a' ? 'index.html' : 'index-b.html';
  const editUrl = order && !demo && store ? store.sourceUrl(order, true) : sourcePage + '#buy';
  document.querySelectorAll('[data-source-link]').forEach((link) => { link.href = sourcePage + '#buy'; });
  document.querySelectorAll('[data-edit-link]').forEach((link) => { link.href = editUrl; });

  if (!order) {
    byId('checkoutEmpty').hidden = false;
    return;
  }

  const total = order.amount * order.qty;
  const quantity = countText(order.qty);
  const recipient = order.delivery === 'recipient' && !!order.recipientEmail;
  byId('checkoutContent').hidden = false;
  byId('demoTag').hidden = !demo;

  byId('certificateTitle').textContent = order.qty > 1 ? 'Ваши сертификаты' : 'Ваш сертификат';
  byId('certificateSubtitle').textContent = quantity + ' по ' + money(order.amount);
  byId('certificateCount').textContent = order.qty > 1 ? '× ' + order.qty : '';
  const design = order.design === 'custom' && order.custom
    ? certificateDesign.renderable(order.custom) : findDesign(order.design);
  tkMount(byId('checkoutCertificate'), 'card', design);
  tkFill(byId('checkoutCertificate'), { amount: money(order.amount), to: order.toName, from: order.fromName, msg: order.message });
  byId('designName').textContent = order.design === 'custom' ? 'Свой дизайн' : design.name;

  for (const [label, value] of [['Кому', order.toName], ['От кого', order.fromName]]) {
    if (!value) continue;
    const row = document.createElement('div'), term = document.createElement('dt'), definition = document.createElement('dd');
    term.textContent = label;
    definition.textContent = value;
    row.append(term, definition);
    byId('greetingNames').append(row);
  }
  byId('greetingNames').hidden = !order.toName && !order.fromName;
  byId('greetingText').textContent = order.message || 'Без поздравления';
  byId('greetingText').classList.toggle('is-empty', !order.message);
  byId('sameGreeting').hidden = order.qty === 1 || !order.message;

  function deliveryTime() {
    if (!recipient || order.when !== 'date') return 'Сразу после оплаты';
    const date = new Date(order.sendDate + 'T12:00:00');
    if (Number.isNaN(date.getTime())) return 'В выбранный день';
    const dateText = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
    return dateText + ', ' + (order.sendTime || '09:00') + ' мск';
  }
  byId('deliveryLead').textContent = recipient ? 'На почту получателю' : order.qty > 1 ? 'Все сертификаты — вам' : 'Вручить лично';
  byId('deliveryDescription').textContent = recipient
    ? 'Отправим сертификат с вашим поздравлением. Чек придёт на вашу почту.'
    : order.qty > 1 ? 'Отправим сертификаты и чек на вашу почту. Подарки можно переслать или вручить лично.'
    : 'Отправим сертификат и чек на вашу почту. Подарок можно распечатать и вручить лично.';
  byId('deliveryTime').textContent = deliveryTime();

  byId('orderQuantity').textContent = 'Вы покупаете ' + quantity;
  byId('orderEquation').textContent = order.qty + ' × ' + money(order.amount);
  byId('orderSubtotal').textContent = money(total);
  byId('buyerEmail').textContent = order.buyerEmail;
  byId('buyerEmailNote').textContent = recipient ? 'Пришлём чек об оплате' : 'Пришлём ' + (order.qty > 1 ? 'сертификаты' : 'сертификат') + ' и чек';
  byId('recipientEmail').textContent = recipient ? order.recipientEmail : 'Не указана';
  byId('recipientEmail').classList.toggle('is-empty', !recipient);
  byId('recipientEmailNote').textContent = recipient ? deliveryTime() : 'Необязательно при отправке себе';
  byId('totalAmount').textContent = money(total);
  byId('totalCaption').textContent = 'за ' + quantity;
  byId('detailAmount').textContent = money(order.amount);
  byId('detailQuantity').textContent = order.qty + ' шт.';
  byId('detailTotal').textContent = money(total);

  const methods = {
    wallet: { name: 'Кошелёк Туту', button: 'Пополнить и оплатить', caption: 'Пополнение через СБП', icon: 'sbp' },
    sbp: { name: 'СБП', button: 'Оплатить', caption: 'Через приложение вашего банка', icon: 'sbp' },
    card: { name: 'Банковская карта', button: 'Оплатить', caption: 'Банковская карта', icon: 'bank-card' },
    alfa: { name: 'Новая карта Альфа-Банка', button: 'Оплатить', caption: 'Новая карта Альфа-Банка', icon: 'alfa' },
    foreign: { name: 'Зарубежная карта', button: 'Оплатить', caption: 'Зарубежная карта', icon: 'bank-card' },
    digital: { name: 'Цифровой рубль', button: 'Оплатить', caption: 'Цифровой рубль', icon: 'digital-ruble' }
  };
  const selectedMethod = () => document.querySelector('input[name="payment"]:checked')?.value || 'wallet';
  function updatePayment() {
    const method = methods[selectedMethod()];
    byId('checkoutPay').textContent = method.button;
    byId('paymentCaptionText').textContent = method.caption;
    byId('paymentCaptionIcon').src = 'assets/checkout/' + method.icon + '.svg';
    updateMethodVisibility();
  }
  function updateMethodVisibility() {
    const expanded = byId('allMethods').getAttribute('aria-expanded') === 'true';
    byId('paymentMethods').classList.toggle('is-collapsed', !expanded);
    // Keep an extra method visible when it is selected, even after collapsing the alternatives.
    document.querySelectorAll('.extra-method').forEach((method) => {
      method.hidden = !expanded && !method.querySelector('input').checked;
    });
  }
  byId('paymentMethods').addEventListener('change', updatePayment);
  updatePayment();

  byId('allMethods').addEventListener('click', () => {
    const expand = byId('allMethods').getAttribute('aria-expanded') !== 'true';
    byId('allMethods').setAttribute('aria-expanded', String(expand));
    updateMethodVisibility();
  });
  document.querySelectorAll('input[name="bonus"]').forEach((input) => input.addEventListener('change', () => {
    byId('bonusNote').textContent = input.value === 'spend' ? 'Нет бонусов для списания' : '';
  }));
  byId('promoToggle').addEventListener('click', () => {
    const expand = byId('promoToggle').getAttribute('aria-expanded') !== 'true';
    byId('promoToggle').setAttribute('aria-expanded', String(expand));
    byId('promoFields').hidden = !expand;
    if (expand) byId('promoCode').focus({ preventScroll: true });
  });
  byId('promoFields').addEventListener('submit', (event) => {
    event.preventDefault();
    const empty = !byId('promoCode').value.trim();
    byId('promoCode').setAttribute('aria-invalid', String(empty));
    byId('promoMessage').hidden = false;
    byId('promoMessage').classList.toggle('is-error', empty);
    byId('promoMessage').textContent = empty ? 'Введите промокод или номер сертификата' : 'В прототипе код не применяется к сумме заказа.';
    if (empty) byId('promoCode').focus();
  });
  byId('promoCode').addEventListener('input', () => {
    byId('promoCode').removeAttribute('aria-invalid');
    byId('promoMessage').hidden = true;
  });
  byId('totalToggle').addEventListener('click', () => {
    const expand = byId('totalToggle').getAttribute('aria-expanded') !== 'true';
    byId('totalToggle').setAttribute('aria-expanded', String(expand));
    byId('priceDetails').hidden = !expand;
  });

  // No payment API, card form, or certificate issuance is invoked by this prototype.
  byId('checkoutPay').addEventListener('click', () => {
    byId('dialogOrder').textContent = quantity + ' по ' + money(order.amount);
    byId('dialogMethod').textContent = methods[selectedMethod()].name;
    byId('dialogTotal').textContent = money(total);
    byId('paymentDialog').showModal();
  });
  const closePayment = () => byId('paymentDialog').close();
  byId('closePaymentDialog').addEventListener('click', closePayment);
  byId('returnToOrder').addEventListener('click', closePayment);
  byId('paymentDialog').addEventListener('click', (event) => {
    if (event.target !== byId('paymentDialog')) return;
    const rect = byId('paymentDialog').getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closePayment();
  });
})();
