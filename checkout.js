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
  const sourceLink = (path) => {
    const url = new URL(path, location.href);
    url.searchParams.set('v', 'checkout-spacing-2');
    return url.href;
  };
  document.querySelectorAll('[data-source-link]').forEach((link) => { link.href = sourceLink(sourcePage + '#buy'); });
  document.querySelectorAll('[data-edit-link]').forEach((link) => {
    link.href = sourceLink(store ? store.sourceUrl(order || { source }, !!order && !demo, link.dataset.editLink || '') : sourcePage + '#buy');
  });

  if (!order) {
    byId('checkoutEmpty').hidden = false;
    return;
  }

  const total = order.amount * order.qty;
  const quantity = countText(order.qty);
  const recipient = order.delivery === 'recipient';
  byId('checkoutContent').hidden = false;
  byId('demoTag').hidden = !demo;

  byId('certificateTitle').textContent = order.qty > 1 ? 'Ваши сертификаты' : 'Ваш сертификат';
  const design = order.design === 'custom' && order.custom
    ? certificateDesign.renderable(order.custom) : findDesign(order.design);
  tkMount(byId('checkoutCertificate'), 'card', design);
  tkFill(byId('checkoutCertificate'), { amount: money(order.amount), to: order.toName, from: order.fromName, msg: order.message });

  for (const [label, value] of [['Кому', order.toName], ['От кого', order.fromName]]) {
    const row = document.createElement('div'), term = document.createElement('dt'), definition = document.createElement('dd');
    term.textContent = label;
    definition.textContent = value || 'Не указано';
    definition.classList.toggle('is-empty', !value);
    row.append(term, definition);
    byId('greetingNames').append(row);
  }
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
  byId('deliveryLead').textContent = recipient ? 'На почту получателя' : 'На вашу почту';
  byId('deliveryTime').textContent = deliveryTime();

  byId('orderQuantity').textContent = String(order.qty);
  byId('nominalLabel').textContent = order.qty > 1 ? 'Номинал каждого' : 'Номинал';
  byId('orderNominal').textContent = money(order.amount);
  byId('deliveryContacts').classList.toggle('single-contact', !recipient);
  byId('recipientContact').hidden = !recipient;
  byId('buyerContact').hidden = false;
  byId('recipientEmail').textContent = recipient ? order.recipientEmail : '';
  byId('recipientEmailNote').textContent = recipient ? 'Пришлём на неё сертификат' : '';
  byId('buyerEmail').textContent = order.buyerEmail;
  byId('buyerEmailNote').textContent = recipient ? 'Пришлём на неё чек после оплаты'
    : 'Пришлём на неё ' + (order.qty > 1 ? 'сертификаты' : 'сертификат') + ' и чек';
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
  const buyerForm = byId('buyerForm');
  if (buyerForm) {
    const fields = buyerForm.elements;
    fields.email.value = order.buyerEmail;
    function updateBuyer() {
      const first = fields['given-name'].value.trim();
      const last = fields['family-name'].value.trim();
      for (const name of ['given-name', 'family-name']) {
        const input = fields[name];
        input.setCustomValidity(input.value.trim() ? '' : 'Заполните поле');
      }
      const phone = fields.tel.value.trim();
      fields.tel.setCustomValidity(/^[+\d\s()\-]+$/.test(phone) && /^\d{7,15}$/.test(phone.replace(/\D/g, '')) ? '' : 'Введите номер телефона');
      byId('buyerChip').hidden = !(first && last);
      byId('buyerChip').textContent = last + ' ' + first.charAt(0) + '.';
      if (fields.email.validity.valid) {
        byId('buyerEmail').textContent = fields.email.value;
        if (!demo && fields.email.value !== order.buyerEmail) {
          order.buyerEmail = fields.email.value;
          order.draft.fields[recipient ? 'fromEmail' : 'selfEmail'] = order.buyerEmail;
          store.save(order);
        }
      }
    }
    buyerForm.addEventListener('input', updateBuyer);
    buyerForm.addEventListener('submit', event => event.preventDefault());
    updateBuyer();
  }

  byId('checkoutPay').addEventListener('click', () => {
    if (buyerForm && !buyerForm.reportValidity()) return;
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
