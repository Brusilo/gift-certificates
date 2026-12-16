(() => {
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo') === '1';
  const fallbackSource = params.get('from') === 'b' ? 'b' : 'a';
  const store = window.CertificateCheckout;
  const order = demo ? store.demoOrder(fallbackSource) : store.load();
  const byId = (id) => document.getElementById(id);
  const source = order?.source || fallbackSource;
  document.querySelector('[data-home]').href = source === 'b' ? 'index-b.html' : 'index.html';

  if (!order?.paid) {
    document.title = 'Заказ не найден — Туту';
    byId('startOrder').href = store.sourceUrl(order || { source }, !!order);
    byId('successEmpty').hidden = false;
    return;
  }

  const multiple = order.qty > 1;
  const recipient = order.delivery === 'recipient';
  const scheduled = recipient && order.when === 'date';
  const subject = multiple ? 'Сертификаты' : 'Сертификат';
  document.title = 'Оплата прошла успешно — Туту';
  byId('deliveryMessage').textContent = subject + (scheduled ? ' отправим на почту' : ' ' + (multiple ? 'отправлены' : 'отправлен') + ' на почту');
  byId('deliveryEmail').textContent = recipient ? order.recipientEmail : order.buyerEmail;
  byId('deliveryEnd').textContent = scheduled ? ' ' + store.scheduledTime(order) + '.' : '.';
  byId('downloadNote').textContent = multiple
    ? 'Также их можно скачать здесь.'
    : scheduled ? 'Скачать его можно уже сейчас.' : 'Также его можно скачать здесь.';

  const button = byId('downloadCertificate');
  const label = byId('downloadLabel');
  const buttonText = multiple ? 'Скачать сертификаты' : 'Скачать сертификат';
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