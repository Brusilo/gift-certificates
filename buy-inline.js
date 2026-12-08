(() => {
  // qty — сколько одинаковых сертификатов. При «Вручу лично» всегда лист А4 на одной стороне: двусторонний билет убрали
  const source = /(?:^|\/)index-b\.html$/.test(location.pathname) ? 'b' : 'a';
  const checkout = window.CertificateCheckout;
  const params = new URLSearchParams(location.search);
  const editSection = ['amount', 'greeting', 'design', 'delivery'].find((section) => section === params.get('edit')) || '';
  const navigationType = performance.getEntriesByType?.('navigation')[0]?.type;
  const restore = params.get('restore') === 'checkout' || navigationType === 'back_forward';
  const savedOrder = restore ? checkout?.load() : null;
  const restoredOrder = savedOrder?.source === source ? savedOrder : null;
  const state = { step: 1, amount: CONFIG.defaultAmount, qty: 1, design: CONFIG.defaultDesign, delivery: 'recipient', when: 'now', custom: null };
  if (restoredOrder) {
    const { amount, qty, design, custom, delivery, draft } = restoredOrder;
    Object.assign(state, { step: 2, amount, qty, design, custom, delivery, when: draft.when });
    Object.entries(draft.fields).forEach(([id, value]) => { if ($(id)) $(id).value = value; });
    // В заказе одна почта покупателя: скрытое поле черновика могло сохранить старый адрес.
    ['fromEmail', 'selfEmail'].forEach((id) => { $(id).value = restoredOrder.buyerEmail; });
    document.querySelector(`input[name="delivery"][value="${delivery}"]`).checked = true;
  }

  if (navigationType === 'reload' && [1, 2].includes(history.state?.certificateFormStep)) state.step = history.state.certificateFormStep;
  if (editSection) state.step = ['amount', 'greeting'].includes(editSection) ? 1 : 2;

  const greetingFields = ['toName', 'fromName', 'message'];
  const commonGreeting = { own: restoredOrder?.draft.ownMessage || '' };
  const commonValue = () => Object.fromEntries(greetingFields.map(id => [id, $(id).value]));

  // Оба способа доставки используют одну почту покупателя; пустое значение тоже переносим.
  const syncBuyerEmail = () => {
    const value = $(state.delivery === 'recipient' ? 'fromEmail' : 'selfEmail').value;
    ['fromEmail', 'selfEmail'].forEach((id) => {
      if ($(id).value !== value) { $(id).value = value; $(id).classList.remove('is-invalid'); }
    });
  };
  ['fromEmail', 'selfEmail'].forEach((id) => ['input', 'change'].forEach((event) => $(id).addEventListener(event, syncBuyerEmail)));

  let deliveryBeforeMany = restoredOrder?.draft.deliveryBeforeMany || null;
  const setDelivery = (v) => {
    // Читаем поле до смены способа: автозаполнение браузера может не вызвать input.
    syncBuyerEmail();
    state.delivery = v;
    document.querySelector(`input[name="delivery"][value="${v}"]`).checked = true;
  };
  if (source === 'b') initQty((n) => {
    state.qty = n;
    if (n > 1 && state.delivery === 'recipient') { deliveryBeforeMany = 'recipient'; setDelivery('self'); }
    if (n === 1 && deliveryBeforeMany) { setDelivery(deliveryBeforeMany); deliveryBeforeMany = null; }
    render();
  });

  const selectedDesign = () => state.design === 'custom'
    ? certificateDesign.renderable(state.custom)
    : findDesign(state.design);

  // Готовые открытки и свой дизайн используют одинаковый предпросмотр.
  buildPicker('designs', CONFIG.designs, 'card', (id) => { state.design = id; render(); });

  if ($('designStudio')) initDesignStudio({
    initialCustom: state.custom,
    fields: () => ({
      amount: amountValid() ? fmt(state.amount) : '— ₽',
      to: commonValue().toName.trim(),
      from: commonValue().fromName.trim()
    }),
    onApply: (custom) => {
      state.custom = custom;
      selectCustom();
    },
    onSelect: selectCustom
  });

  function selectCustom() {
    state.design = 'custom';
    render();
  }

  // Шаблоны поздравлений
  // Готовые поздравления: свой текст не теряется, кнопка «Мой текст» его возвращает
  const syncTemplates = initTemplates(render, () => commonGreeting);

  // Сумма
  const parseAmount = (v) => parseInt(String(v).replace(/\D/g, ''), 10) || 0;
  function setAmount(n, fromInput) {
    state.amount = n;
    if (!fromInput) $('amount').value = n ? n.toLocaleString('ru-RU') : '';
    render();
  }
  document.querySelectorAll('#amountChips .chip').forEach((c) =>
    c.addEventListener('click', () => setAmount(+c.dataset.amount))
  );
  $('amount').addEventListener('input', (e) => {
    state.amountErr = false;
    const n = parseAmount(e.target.value);
    e.target.value = n ? n.toLocaleString('ru-RU') : '';
    setAmount(n, true);
  });

  // Отправка
  document.querySelectorAll('input[name="delivery"]').forEach((r) =>
    r.addEventListener('change', () => { setDelivery(r.value); render(); })
  );
  document.querySelectorAll('#whenChips .chip').forEach((c) =>
    c.addEventListener('click', () => { state.when = c.dataset.when; render(); })
  );
  const today = new Date();
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $('sendDate').min = iso(today);
  if (!restoredOrder) $('sendDate').value = iso(today);
  initWhen();

  ['toName', 'fromName', 'message', 'sendDate', 'sendTime'].forEach((id) => $(id).addEventListener('input', render));

  const amountValid = () => state.amount >= CONFIG.minAmount && state.amount <= CONFIG.maxAmount;

  function render() {
    syncTemplates();
    // Шаги формы
    document.querySelectorAll('.fpart').forEach((p) => { p.hidden = +p.dataset.part !== state.step; });
    document.querySelectorAll('.fstep').forEach((b) => { b.setAttribute('aria-selected', +b.dataset.go === state.step); });
    const d = selectedDesign();
    const isCustom = state.design === 'custom';
    $('useCustomDesign')?.setAttribute('aria-pressed', isCustom);
    const amountOk = amountValid();
    const toRecipient = state.delivery === 'recipient';

    document.querySelectorAll('#amountChips .chip').forEach((c) => c.setAttribute('aria-pressed', +c.dataset.amount === state.amount));
    document.querySelectorAll('#whenChips .chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.when === state.when));

    // Сумма
    // Пустая сумма подсвечивается красным только после попытки идти дальше
    $('amount').classList.toggle('is-invalid', !amountOk && (state.amount > 0 || state.amountErr));
    // Сумма вне диапазона: подпись в поле красная. Под суммами пример, на что хватит
    fillEnough(amountOk ? state.amount : 0);
    // На кнопке сумма за все сертификаты
    $('payBtn').textContent = payText(state.qty, state.amount, amountOk);
    fitButton($('payBtn'));
    const amountText = amountOk ? fmt(state.amount) : '— ₽';
    syncPicker('designs', d.id, amountText);

    // Количество
    if (source === 'b') syncQty(state.qty);
    const many = state.qty > 1;

    // Отправка. Несколько сертификатов приходят покупателю одним файлом, письмо получателю тогда недоступно
    const recipientRadio = document.querySelector('input[name="delivery"][value="recipient"]');
    recipientRadio.disabled = many;
    $('deliveryChoice').hidden = many;
    $('selfEmailHint').textContent = `Пришлём на неё ${many ? certs(state.qty) : 'сертификат'} и чек`;

    // Вручу лично: лист А4 с той же открыткой, что в письме
    $('recipientBlock').hidden = !toRecipient;
    $('selfBlock').hidden = toRecipient;
    $('dateRow').hidden = state.when !== 'date';

    // Срок по правилам считается со дня покупки, даже при отложенной отправке
    const toName = commonValue().toName.trim();
    const fromName = commonValue().fromName.trim();
    const msg = commonValue().message.trim();
    const until = new Date(today);
    until.setMonth(until.getMonth() + CONFIG.validityMonths);
    // Имя не склоняем: «для Ани» автоматически не собрать, поэтому пишем как ввели
    const fields = { amount: amountText, to: toName, from: fromName, msg, till: untilText(until) };

    // Предпросмотр: на почту — письмо, вручу лично — лист А4
    $('emailPreview').hidden = !toRecipient;
    $('a4Preview').hidden = toRecipient;
    if (toRecipient) {
      // На открытке для письма «Кому» и «От кого»
      tkMount($('pvFront'), 'card', d); tkFill($('pvFront'), fields);
    } else {
      showA4($('pvA4'), { amountNum: amountOk ? state.amount : 0, to: toName, from: fromName, msg }, isCustom ? CONFIG.defaultDesign : d.id, isCustom ? state.custom : null);
    }

    // Телефон: над формой выбранная открытка
    tkMount($('pvMini'), 'card', d); tkFill($('pvMini'), fields);

    // Письмо
    $('msgCount').textContent = $('message').value.length;
    growMessage();
    fillLetter({ amountText, amountNum: amountOk ? state.amount : 0, to: toName, from: fromName, msg, design: d.id, till: untilText(until) });
  }

  // После проверки формы открываем страницу проверки заказа; реальная оплата не подключена.
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  function checkEmail(id) {
    const ok = emailOk($(id).value);
    // Без подписи под полем: неверное поле просто подсвечивается красным
    $(id).classList.toggle('is-invalid', !ok);
    return ok;
  }
  function stepOneOk() {
    // Ошибки только подсвечиваются красным, курсор никуда не переставляем
    const amountOk = amountValid();
    if (!amountOk) state.amountErr = true;
    if (!amountOk) { goStep(1); render(); return false; }
    return true;
  }
  // Переход между шагами. Если верх формы ушёл за экран, возвращаем его, чтобы шаг начинался с начала
  // Между шагами можно ходить свободно, проверка только при оплате
  function goStep(n) {
    if (n === state.step) return;
    state.step = n;
    if ([1, 2].includes(history.state?.certificateFormStep)) {
      try { history.replaceState({ ...history.state, certificateFormStep: n }, ''); } catch {}
    }
    render();
    fitButton($('payBtn'));
    const top = $('form').getBoundingClientRect().top;
    if (top < 0) $('form').scrollIntoView({ block: 'start' });
  }
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => goStep(+b.dataset.go)));

  function showCheckoutError() {
    let error = $('checkoutSaveError');
    if (!error) {
      error = document.createElement('p');
      error.id = 'checkoutSaveError';
      error.className = 'err';
      error.setAttribute('role', 'alert');
      $('payBtn').closest('.pay-row').after(error);
    }
    error.textContent = 'Не удалось перейти к оплате: браузер не сохранил данные заказа. Все поля остались на месте. Попробуйте ещё раз.';
    error.hidden = false;
  }

  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if ($('checkoutSaveError')) $('checkoutSaveError').hidden = true;
    if (!stepOneOk()) return;
    syncBuyerEmail();
    const emails = state.delivery === 'recipient'
      ? [checkEmail('toEmail'), checkEmail('fromEmail')].every(Boolean)
      : checkEmail('selfEmail');
    // Сначала проверяется первый шаг (выше), потом второй: при ошибке на втором открываем его
    if (!emails) { goStep(2); return; }


    const toRecipient = state.delivery === 'recipient';
    const item = commonValue();
    const draftFields = ['amount', ...greetingFields, 'toEmail', 'fromEmail', 'selfEmail', 'sendDate', 'sendTime'];
    const order = {
      version: 1, source, amount: state.amount, qty: state.qty, design: state.design, custom: state.custom,
      toName: item.toName.trim(), fromName: item.fromName.trim(), message: item.message.trim(),
      recipientEmail: toRecipient ? $('toEmail').value.trim() : '',
      buyerEmail: $(toRecipient ? 'fromEmail' : 'selfEmail').value.trim(),
      delivery: state.delivery, when: toRecipient ? state.when : 'now',
      sendDate: $('sendDate').value, sendTime: $('sendTime').value,
      draft: {
        step: 2, when: state.when, deliveryBeforeMany, ownMessage: commonGreeting.own || '',
        fields: Object.fromEntries(draftFields.map((id) => [id, $(id).value]))
      }
    };
    goStep(2);
    if (!checkout?.save(order)) { showCheckoutError(); return; }
    // Безопасная ссылка в истории позволяет восстановить форму и через кнопку браузера «Назад».
    try { history.replaceState(history.state, '', checkout.sourceUrl(order)); } catch {}
    location.assign('checkout.html?v=checkout-spacing-2&from=' + source);
  });

  // Как только поле поправили, красная подсветка уходит
  ['toName', 'fromName', 'toEmail', 'fromEmail', 'selfEmail'].forEach((id) => $(id).addEventListener('input', () => $(id).classList.remove('is-invalid')));

  render();
  if (editSection) {
    const target = {
      amount: $('amount').closest('.nom-row') || $('amount').closest('fieldset'),
      greeting: $('toName').closest('fieldset'),
      design: $('designField'),
      delivery: $('deliveryChoice').parentElement.closest('.field')
    }[editSection];
    // Ссылка одноразовая: browser Back / BFCache сохраняют позицию пользователя.
    const cleanUrl = (source === 'b' ? 'index-b.html' : 'index.html') +
      (params.get('restore') === 'checkout' ? '?restore=checkout' : '') + '#buy';
    try { history.replaceState({ ...history.state, certificateFormStep: state.step }, '', cleanUrl); } catch {}
    let editPending = true;
    addEventListener('pagehide', () => { editPending = false; }, { once: true });
    // Ждём картинки и шрифты; поздний переход к #buy не перебивает точную прокрутку.
    const revealSection = () => Promise.resolve(document.fonts?.ready).then(() => requestAnimationFrame(() => {
      if (!editPending) return;
      editPending = false;
      target?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }));
    if (document.readyState === 'complete') revealSection();
    else addEventListener('load', revealSection, { once: true });
  }
  addEventListener('resize', () => fitButton($('payBtn')));
})();
