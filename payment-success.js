(() => {
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo') === '1';
  const fallbackSource = params.get('from') === 'b' ? 'b' : 'a';
  const store = window.CertificateCheckout;
  const order = demo ? store.demoOrder(fallbackSource) : store.load();
  const byId = (id) => document.getElementById(id);
  const source = order?.source || fallbackSource;
  document.querySelector('[data-certificates-link]').href = source === 'b' ? 'index-b.html' : 'index.html';

  if (!order?.paid) {
    document.title = 'Заказ не найден — Туту';
    byId('startOrder').href = store.sourceUrl(order || { source }, !!order);
    byId('successEmpty').hidden = false;
    return;
  }

  const multiple = order.source === 'b' && order.qty > 1;
  const recipient = order.delivery === 'recipient';
  const scheduled = recipient && order.when === 'date';
  document.title = 'Спасибо за покупку! — Туту';
  byId('orderNumber').textContent = order.orderNumber;
  const downloadTarget = multiple ? 'сертификаты' : 'сертификат';
  byId('deliveryMessage').textContent = multiple
    ? 'Сертификаты будут отправлены на почту'
    : 'Сертификат будет отправлен на почту';
  byId('deliveryEmail').textContent = recipient ? order.recipientEmail : order.buyerEmail;
  if (scheduled) {
    const time = byId('deliveryTime');
    time.dateTime = order.sendDate + 'T' + order.sendTime + ':00+03:00';
    time.textContent = store.scheduledTime(order, true);
    byId('deliverySchedule').hidden = false;
  }
  byId('receiptNote').hidden = !recipient;
  byId('downloadNote').textContent = scheduled
    ? 'Скачать сертификат можно уже сейчас.'
    : 'Также вы можете скачать ' + downloadTarget + ' по кнопке ниже.';

  const button = byId('downloadCertificate');
  const label = byId('downloadLabel');
  const buttonText = 'Скачать ' + downloadTarget;
  label.textContent = buttonText;
  button.addEventListener('click', async () => {
    button.disabled = true;
    label.textContent = 'Готовим PDF…';
    byId('downloadError').hidden = true;
    try {
      await window.downloadGiftCertificates(order);
    } catch (error) {
      console.error('Ошибка сборки PDF сертификата', error);
      byId('downloadError').hidden = false;
    } finally {
      button.disabled = false;
      label.textContent = buttonText;
    }
  });
  byId('successContent').hidden = false;
})();