// Собираем PDF из существующего шаблона А4. Все данные остаются в текущей вкладке.
window.downloadGiftCertificates = async (order) => {
  const frame = document.createElement('iframe');
  frame.className = 'certificate-export-frame';
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  frame.title = 'Шаблон сертификата для PDF';

  const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
  frame.src = 'certificate.html?v=payment-success-1&embed=1';
  document.body.append(frame);

  try {
    await loaded;
    const template = frame.contentWindow;
    const doc = frame.contentDocument;
    template.renderCert({
      design: order.design, custom: order.design === 'custom' ? order.custom : null, amount: order.amount,
      to: order.toName, from: order.fromName, msg: order.message, export: true
    });

    const loadScript = (path) => new Promise((resolve, reject) => {
      const script = doc.createElement('script');
      script.src = path;
      script.onload = resolve;
      script.onerror = reject;
      doc.head.append(script);
    });
    await Promise.all([
      loadScript('vendor/html-to-image-1.11.13.js'),
      loadScript('vendor/jspdf-4.2.1.umd.min.js'),
      doc.fonts.ready
    ]);

    const sheet = doc.getElementById('sheet');
    const canvas = await template.htmlToImage.toCanvas(sheet, { pixelRatio: 2, preferredFontFormat: 'woff2' });
    const pageImage = canvas.toDataURL('image/jpeg', 0.94);
    const pdf = new template.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();
    for (let index = 0; index < order.qty; index++) {
      if (index > 0) pdf.addPage();
      pdf.addImage(pageImage, 'JPEG', 0, 0, width, height, 'certificate');
    }
    const filename = order.qty > 1 ? 'Подарочные сертификаты Туту.pdf' : 'Подарочный сертификат Туту.pdf';
    const url = URL.createObjectURL(pdf.output('blob'));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  } finally {
    frame.remove();
  }
};