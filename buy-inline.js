(() => {
  // qty — сколько одинаковых сертификатов. При «Вручу лично» всегда лист А4 на одной стороне: двусторонний билет убрали
  const state = { step: 1, amount: CONFIG.defaultAmount, qty: 1, design: CONFIG.defaultDesign, delivery: 'recipient', when: 'now', custom: null };

  const greetingFields = ['toName', 'fromName', 'message'];
  const commonGreeting = {};
  const commonValue = () => Object.fromEntries(greetingFields.map(id => [id, $(id).value]));

  let deliveryBeforeMany = null;
  const setDelivery = (v) => { state.delivery = v; document.querySelector(`input[name="delivery"][value="${v}"]`).checked = true; };
  initQty((n) => {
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
    r.addEventListener('change', () => { state.delivery = r.value; render(); })
  );
  document.querySelectorAll('#whenChips .chip').forEach((c) =>
    c.addEventListener('click', () => { state.when = c.dataset.when; render(); })
  );
  const today = new Date();
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $('sendDate').min = iso(today);
  $('sendDate').value = iso(today);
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
    syncQty(state.qty);
    const many = state.qty > 1;

    // Отправка. Несколько сертификатов приходят покупателю одним файлом, письмо получателю тогда недоступно
    const recipientRadio = document.querySelector('input[name="delivery"][value="recipient"]');
    recipientRadio.disabled = many;
    $('recipientHint').textContent = many ? 'Только для 1 сертификата' : 'Отправим сразу или в выбранный день';
    $('selfHint').textContent = many ? `Пришлём ${certs(state.qty)} вам на почту` : 'Пришлём сертификат вам на почту';
    $('selfEmailHint').textContent = many ? 'Пришлём на неё сертификаты и чек' : 'Пришлём на неё сертификат и чек';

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

  // Когда уйдёт письмо: для итога заказа
  function whenText() {
    return state.when === 'now' ? 'сразу после оплаты'
      : new Date($('sendDate').value + 'T00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + ' в ' + ($('sendTime').value || '09:00');
  }

  // Оплата: в прототипе только показываем, что ушло бы в заказ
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
    render();
    fitButton($('payBtn'));
    const top = $('form').getBoundingClientRect().top;
    if (top < 0) $('form').scrollIntoView({ block: 'start' });
  }
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => goStep(+b.dataset.go)));

  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!stepOneOk()) return;
    const emails = state.delivery === 'recipient'
      ? [checkEmail('toEmail'), checkEmail('fromEmail')].every(Boolean)
      : checkEmail('selfEmail');
    // Сначала проверяется первый шаг (выше), потом второй: при ошибке на втором открываем его
    if (!emails) { goStep(2); return; }


    const toRecipient = state.delivery === 'recipient';
    const item = commonValue();
    const orderGreeting = [item.toName.trim() && 'Кому: ' + item.toName.trim(),
      item.fromName.trim() && 'От кого: ' + item.fromName.trim(), item.message.trim()].filter(Boolean).join(' · ');
    showProto('Здесь будет оплата', [
      state.qty > 1 ? `${certs(state.qty)} по ${fmt(state.amount)}, итого ${fmt(state.qty * state.amount)}` : 'Номинал: ' + fmt(state.amount),
      (toRecipient ? 'Открытка: ' : 'Лист А4, открытка: ') + selectedDesign().name,
      toRecipient ? 'Отправка получателю: ' + whenText() : state.qty > 1 ? `Пришлём ${certs(state.qty)} вам на почту` : 'Пришлём сертификат вам на почту',
      ...(orderGreeting ? [(state.qty > 1 ? 'Поздравление для всех сертификатов: ' : 'Поздравление: ') + orderGreeting] : []),
    ]);
  });

  // Как только поле поправили, красная подсветка уходит
  ['toName', 'fromName', 'toEmail', 'fromEmail', 'selfEmail'].forEach((id) => $(id).addEventListener('input', () => $(id).classList.remove('is-invalid')));

  render();
  addEventListener('resize', () => fitButton($('payBtn')));
})();
