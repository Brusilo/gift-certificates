// Данные проверки заказа живут только в текущей вкладке и не попадают в адрес страницы.
window.CertificateCheckout = (() => {
  const key = 'tutu.certificate.checkout.v1';
  const email = (value) => typeof value === 'string' && value.length <= 320 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  const identifier = (value) => typeof value === 'string' && /^[a-z][a-z0-9_-]{0,63}$/i.test(value);
  const record = (value) => value && typeof value === 'object' && !Array.isArray(value);
  const string = (value, limit, fallback = '') => typeof value === 'string' && value.length <= limit ? value : fallback;
  const today = () => {
    const date = new Date();
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value + 'T00:00:00Z')) && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;

  function customDesign(value) {
    if (!record(value)) return null;
    if (!identifier(value.color) || !identifier(value.scene) || !identifier(value.layout)) return null;
    const photo = value.photo === undefined ? '' : value.photo;
    if (typeof photo !== 'string' || photo.length > 2000000 ||
        (photo && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo))) return null;
    const customColor = value.customColor === undefined ? '#A181FF' : value.customColor;
    if (typeof customColor !== 'string' || !/^#[0-9a-f]{6}$/i.test(customColor)) return null;
    return {
      color: value.color, customColor, scene: value.scene, layout: value.layout, photo,
      revision: Number.isSafeInteger(value.revision) && value.revision >= 0 ? value.revision : 0,
      baseDefault: value.baseDefault === true
    };
  }

  function normalize(value) {
    if (!record(value) || value.version !== 1 || !['a', 'b'].includes(value.source)) return null;
    const config = typeof CONFIG === 'object' ? CONFIG : {};
    if (!Number.isInteger(value.amount) || value.amount < (config.minAmount || 100) || value.amount > (config.maxAmount || 200000) ||
        !Number.isInteger(value.qty) || value.qty < 1 || value.qty > (config.maxQty || 20)) return null;
    if (!['self', 'recipient'].includes(value.delivery) || (value.qty > 1 && value.delivery !== 'self')) return null;
    if (!email(value.buyerEmail) || (value.delivery === 'recipient' && !email(value.recipientEmail))) return null;
    if (!identifier(value.design) || (value.design !== 'custom' && Array.isArray(config.designs) && !config.designs.some((d) => d.id === value.design))) return null;
    const custom = value.custom == null ? null : customDesign(value.custom);
    if ((value.custom != null && !custom) || (value.design === 'custom' && (!custom || value.source !== 'b'))) return null;
    if (typeof value.toName !== 'string' || value.toName.length > 40 ||
        typeof value.fromName !== 'string' || value.fromName.length > 80 ||
        typeof value.message !== 'string' || value.message.length > 200) return null;
    const when = value.delivery === 'self' ? 'now' : value.when;
    if (!['now', 'date'].includes(when)) return null;
    const sendDate = value.sendDate || (when === 'now' ? today() : '');
    const sendTime = value.sendTime || (when === 'now' ? '09:00' : '');
    if (typeof sendDate !== 'string' || !validDate(sendDate) || typeof sendTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(sendTime)) return null;
    const order = {
      version: 1, source: value.source, amount: value.amount, qty: value.source === 'a' ? 1 : value.qty,
      design: value.design, custom, toName: value.toName.trim(), fromName: value.fromName.trim(), message: value.message.trim(),
      recipientEmail: value.delivery === 'recipient' ? value.recipientEmail.trim() : '',
      buyerEmail: value.buyerEmail.trim(), delivery: value.delivery, when, sendDate, sendTime
    };
    const draft = record(value.draft) ? value.draft : {};
    const fields = record(draft.fields) ? draft.fields : {};
    order.draft = {
      step: 2,
      when: ['now', 'date'].includes(draft.when) ? draft.when : when,
      deliveryBeforeMany: ['self', 'recipient'].includes(draft.deliveryBeforeMany) ? draft.deliveryBeforeMany : null,
      ownMessage: string(draft.ownMessage, 200),
      fields: {
        amount: value.amount.toLocaleString('ru-RU'), qty: String(order.qty),
        toName: string(fields.toName, 40, value.toName), fromName: string(fields.fromName, 80, value.fromName),
        message: string(fields.message, 200, value.message),
        toEmail: string(fields.toEmail, 320, order.recipientEmail),
        fromEmail: string(fields.fromEmail, 320, value.delivery === 'recipient' ? order.buyerEmail : ''),
        selfEmail: string(fields.selfEmail, 320, value.delivery === 'self' ? order.buyerEmail : ''),
        sendDate, sendTime
      }
    };
    return order;
  }

  function newOrderNumber() {
    return String(crypto.getRandomValues(new Uint32Array(1))[0]).padStart(10, '0');
  }

  function save(order, orderNumber = '') {
    try {
      const value = normalize(order);
      if (!value) return false;
      if (orderNumber) {
        value.paid = true;
        value.orderNumber = orderNumber;
      }
      sessionStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  }

  function load() {
    try {
      const value = sessionStorage.getItem(key);
      if (!value || value.length > 2100000) return null;
      const raw = JSON.parse(value);
      const order = normalize(raw);
      if (order && raw.paid === true) {
        order.paid = true;
        order.orderNumber = typeof raw.orderNumber === 'string' && /^\d{10}$/.test(raw.orderNumber)
          ? raw.orderNumber : newOrderNumber();
        if (order.orderNumber !== raw.orderNumber) save(order, order.orderNumber);
      }
      return order;
    } catch { return null; }
  }

  function sourceUrl(order, restore = true, section = '') {
    const query = [];
    if (restore) query.push('restore=checkout');
    if (['amount', 'greeting', 'design', 'delivery'].includes(section)) query.push('edit=' + section);
    return (order?.source === 'b' ? 'index-b.html' : 'index.html') + (query.length ? '?' + query.join('&') : '') + '#buy';
  }

  function complete(order) {
    return save(order, newOrderNumber());
  }

  function demoOrder(source) {
    return {
      version: 1, source, amount: 1000, qty: source === 'a' ? 1 : 3,
      design: 'meadow', custom: null, toName: '', fromName: '',
      message: 'Пусть впереди будет много отличных путешествий!',
      recipientEmail: '', buyerEmail: 'you@example.com', delivery: 'self',
      when: 'now', sendDate: '', sendTime: '', draft: {}, paid: true,
      orderNumber: source === 'a' ? '0000000001' : '0000000002'
    };
  }

  function scheduledTime(order, compact = false) {
    const date = new Date(order.sendDate + 'T12:00:00Z');
    const dateText = new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric', month: 'long', year: compact ? undefined : 'numeric', timeZone: 'UTC'
    }).format(date);
    return dateText + (compact ? ' в ' + order.sendTime : ', ' + order.sendTime + ' мск');
  }

  return { save, load, complete, demoOrder, sourceUrl, scheduledTime };
})();
