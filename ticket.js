// Подарочный билет Туту: лицевая сторона и оборот, как в макете для печати.
// Вариант оформления берётся из CONFIG.designs, тексты подставляются через tkFill.
const TK = 'assets/ticket/';
const TK_FIGMA_WINDOW = 'M46.802 124.532C79.0204 21.9146 115.339 0 252.722 0C390.105 0 412.879 21.9146 381.668 124.532L349.059 231.752C317.468 335.644 280.912 357.99 142.09 357.99C3.26858 357.99 -19.4642 335.644 13.1448 231.752L46.802 124.532Z';
const TK_BERRY = '#A181FF';
const TK_BLUEBERRY = '#011F90';
// Фигуры в мм от левого верхнего угла основной части 165 × 99 мм
const TK_STEP = 'M96 0 H165 V68 Q165 74 159 74 H112 Q106 74 107.6 68.2 L117.3 36 Q119 30 113 30 H93 Q87 30 88.6 24.2 L96 0 Z';
const TK_STEP_UP = TK_STEP.replace('M96 0 H165', 'M96.92 -3 H165'); // заходит за край билета на 3 мм
const TK_LOW = 'M-3 71 H63 Q67 71 65.9 74.84 L65.4 76.66 Q64.3 80.5 68.3 80.5 H90 Q95 80.5 93.6 85.3 L88.8 102 H-3 Z';
const TK_CARD = 'M7.70,9.13 Q10.32,0.00 19.82,0.00 L45.80,0.00 Q51.20,0.00 49.71,5.19 L43.50,26.87 Q40.88,36.00 31.38,36.00 L5.40,36.00 Q0.00,36.00 1.49,30.81 Z';
const TK_BASE = 'M12 0 H153 Q165 0 165 12 V87 Q165 99 153 99 H12 Q0 99 0 87 V12 Q0 0 12 0 Z';
const TK_ARCH = 'M76 99 V47 A47 47 0 0 1 170 47 V99 Z';
const TK_CIRCLE = 'M180 47 A52 52 0 1 1 76 47 A52 52 0 1 1 180 47 Z';
const TK_BAND = 'M-3 36 Q-3 30 3 29 L159 9 Q165 8 165 14 V52 Q165 58 159 59 L3 79 Q-3 80 -3 74 Z';
const TK_FLOW = 'M59 0 H165 V99 H95 C86 99 82 93 79 84 C75 72 69 63 57 59 C45 56 34 58 24 52 C7 44 5 28 16 15 C26 3 39 0 59 0 Z';
const TK_SWOOP = 'M89 0 H165 V99 H82 C89 92 92 81 85 72 C77 62 62 58 62 47 C62 36 75 31 84 24 C92 18 94 9 89 0 Z';
const TK_ANGLE = 'M108 0 H165 V99 H72 C63 99 60 94 64 87 L106 15 Q111 5 108 0 Z';
const TK_LEDGE = 'M77 0 H165 V99 H46 Q39 99 41 91 L48 69 Q50 63 43 63 H12 Q5 63 8 56 L23 17 Q26 10 33 10 H67 Q78 10 77 0 Z';
const TK_SHELF = 'M96 0 H165 V99 H66 C54 99 53 92 58 84 L70 65 Q75 56 64 56 H43 Q34 56 38 47 L54 17 Q57 10 66 10 H87 Q97 10 96 0 Z';
// Дополнительные силуэты взяты из зелёных графических блоков в Figma «Дизайношная (Copy)».
const TK_SOFT_EDGE = 'M67 0 H165 V99 H68 C57 99 52 92 56 82 C60 71 56 64 46 61 C31 56 23 48 23 36 C23 22 35 13 48 11 C58 9 63 5 67 0 Z';
const TK_NOTCH = 'M82 0 H165 V99 H74 C63 99 58 92 62 81 C66 70 62 64 51 62 L37 60 C22 58 13 49 13 37 C13 24 24 16 39 15 L58 14 C73 13 80 8 82 0 Z';
const TK_WAVE = 'M94 0 H165 V99 H83 C67 99 62 88 68 75 C74 61 66 53 53 50 C34 46 26 38 29 27 C32 15 46 10 69 11 C84 12 92 8 94 0 Z';
const TK_CURVE = 'M72 0 H165 V99 H77 C63 99 58 91 61 80 C65 67 62 58 49 54 C33 49 26 41 29 31 C33 19 47 15 58 13 C69 11 73 7 72 0 Z';
const TK_DIAGONAL = 'M110 0 H165 V99 H54 C48 99 45 94 49 88 L104 12 C108 6 111 2 110 0 Z';
const TK_SHOULDER = 'M83 0 H165 V99 H82 C69 99 64 93 66 84 C68 75 65 68 56 64 C42 58 37 50 42 41 C47 32 59 29 70 27 C80 25 84 19 83 0 Z';
const TK_DOUBLE_STEP = 'M98 0 H165 V99 H69 C62 99 59 94 62 88 L69 76 C72 70 69 66 63 66 H44 C38 66 36 61 39 55 L52 29 C55 23 60 22 66 22 H88 C95 22 99 15 98 0 Z';
const TK_ROUNDED_CORNER = 'M80 0 H165 V99 H72 C62 99 57 94 60 85 L72 49 C75 40 71 35 63 34 C52 33 47 27 50 18 C53 8 64 0 80 0 Z';
const TK_SCOOP = 'M90 0 H165 V99 H83 C71 99 66 93 69 84 C73 72 67 66 57 61 C44 55 39 46 43 37 C48 26 62 23 76 23 C86 23 91 15 90 0 Z';
const TK_BENT_EDGE = 'M101 0 H165 V99 H61 C55 99 52 94 56 88 L70 68 C74 61 71 57 64 57 H40 C33 57 31 52 35 45 L58 13 C62 7 68 7 75 7 H94 C100 7 103 4 101 0 Z';
// Контур из «Дизайношная (Copy)», страница «Новая графика гайд».
// Keep edge-aligned masks inside the SVG viewport to avoid a subpixel seam.
const TK_BASE_PHOTO_MASK = '<path d="M194.5 0L380 0.5L379.5 382L355.5 383L354.5 384L100.5 384L99.5 383L82.5 383L81.5 382L58.5 380L35.5 374L23.5 368L16.5 363L9 354.5L5 347.5L0 327.5L0 308.5L1 307.5L1 298.5L2 297.5L2 291.5L6 270.5L47 111.5L54 90.5L67 61.5L80 42.5L93.5 29L101.5 23L118.5 14L132.5 9L154.5 4L178.5 2L179.5 1L193.5 1Z" transform="translate(73 -2) scale(.2684210526 .2682291667)"/>';
const TK_PHOTO_VIEWBOX = '0.75 0.75 163.5 97.5';
let tkUid = 0;

// В готовых вариантах используются имена файлов, в конструкторе — готовый путь
// или JPEG data URL. Второй раз добавлять assets/ticket/ к ним нельзя.
const tkImageSrc = (src) => /^(?:data:image\/|assets\/|https?:\/\/|\/)/.test(src) ? src : TK + src;
const tkPhotoPosition = (d) => /^\d{1,3}% \d{1,3}%$/.test(d.photoPosition) ? d.photoPosition : '50% 50%';

// Встроенные фото получают готовую композицию в мм; загруженные фото сохраняют прежнее кадрирование.
function tkPhotoCrop(d) {
  const crop = d.photoCrop;
  if (!crop || typeof crop !== 'object' || /^data:image\//i.test(d.photo || d.full || '')) return null;
  const { x, y, width, height } = crop;
  if (![x, y, width, height].every(Number.isFinite) || Math.abs(x) > 1650 || Math.abs(y) > 990 ||
      width <= 0 || height <= 0 || width > 1650 || height > 990 ||
      x >= 165 || y >= 99 || x + width <= 0 || y + height <= 0) return null;
  return { x, y, width, height };
}

function tkCustomPhoto(d) {
  const shapes = {
    base: { path: TK_BASE_PHOTO_MASK, bounds: [73, -2, 102, 103] },
    frame: { path: `<path d="${TK_BASE}"/>`, bounds: [0, 0, 165, 99] },
    step: { path: `<path d="${TK_STEP}"/>`, bounds: [0, 0, 165, 99] },
    window: { path: `<path d="${TK_FIGMA_WINDOW}" transform="translate(75 9) scale(.22)"/>`, bounds: [0, 0, 165, 99] },
    steps: { path: `<path d="${TK_STEP}"/><path d="${TK_LOW}"/>`, bounds: [0, 0, 165, 99] },
    flow: { path: `<path d="${TK_FLOW}"/>`, bounds: [0, 0, 165, 99] },
    swoop: { path: `<path d="${TK_SWOOP}"/>`, bounds: [0, 0, 165, 99] },
    angle: { path: `<path d="${TK_ANGLE}"/>`, bounds: [0, 0, 165, 99] },
    ledge: { path: `<path d="${TK_LEDGE}"/>`, bounds: [0, 0, 165, 99] },
    shelf: { path: `<path d="${TK_SHELF}"/>`, bounds: [0, 0, 165, 99] },
    softEdge: { path: `<path d="${TK_SOFT_EDGE}"/>`, bounds: [0, 0, 165, 99] },
    notch: { path: `<path d="${TK_NOTCH}"/>`, bounds: [0, 0, 165, 99] },
    wave: { path: `<path d="${TK_WAVE}"/>`, bounds: [0, 0, 165, 99] },
    curve: { path: `<path d="${TK_CURVE}"/>`, bounds: [0, 0, 165, 99] },
    diagonal: { path: `<path d="${TK_DIAGONAL}"/>`, bounds: [0, 0, 165, 99] },
    shoulder: { path: `<path d="${TK_SHOULDER}"/>`, bounds: [0, 0, 165, 99] },
    doubleStep: { path: `<path d="${TK_DOUBLE_STEP}"/>`, bounds: [0, 0, 165, 99] },
    roundedCorner: { path: `<path d="${TK_ROUNDED_CORNER}"/>`, bounds: [0, 0, 165, 99] },
    scoop: { path: `<path d="${TK_SCOOP}"/>`, bounds: [0, 0, 165, 99] },
    bentEdge: { path: `<path d="${TK_BENT_EDGE}"/>`, bounds: [0, 0, 165, 99] }
  };
  const shape = shapes[d.photoShape];
  if (!shape) {
    return `<div class="tk-art tk-blob tk-custom-photo" style="background-image:url('${d.photo}');background-position:${tkPhotoPosition(d)}"></div>`;
  }
  const id = 'tkc' + (++tkUid);
  const crop = tkPhotoCrop(d);
  const [x, y, width, height] = crop ? [crop.x, crop.y, crop.width, crop.height] : shape.bounds;
  const align = /^x(?:Min|Mid|Max)Y(?:Min|Mid|Max)$/.test(d.photoAlign) ? d.photoAlign : 'xMidYMid';
  return `<svg class="tk-art tk-photo tk-custom-photo" style="top:-1px;width:calc(100% + 1px);height:calc(100% + 2px)" viewBox="${TK_PHOTO_VIEWBOX}" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="${id}">${shape.path}</clipPath></defs><rect width="165" height="99" fill="var(--main)"/>`
    + `<image href="${d.photo}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="${crop ? 'none' : align + ' slice'}" clip-path="url(#${id})"/></svg>`;
}

function tkArt(d) {
  let art = '';
  if (d.blob) art += `<div class="tk-art tk-blob" style="background-image:url('${TK + d.blob}')"></div>`;
  // Фото открытки для письма: обычный кадр, форму даёт маска большой формы
  if (d.photo) art += tkCustomPhoto(d);
  if (d.stepPhoto) {
    const id = 'tkc' + (++tkUid);
    const [x, y, w, h] = d.ix || [70, 0, 95, 74];
    art += `<svg class="tk-art tk-photo" viewBox="0 0 165 99" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="${id}"><path d="${TK_STEP}"/></clipPath></defs>`
      + `<image href="${TK + d.stepPhoto}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMinYMid slice" clip-path="url(#${id})"/></svg>`;
  }
  if (d.step || d.low) {
    art += '<svg class="tk-art tk-shapes" viewBox="0 -3 165 105" preserveAspectRatio="none" aria-hidden="true">'
      + (d.step ? `<path fill="${d.step}" d="${TK_STEP_UP}"/>` : '')
      + (d.low ? `<path fill="${d.low}" d="${TK_LOW}"/>` : '') + '</svg>';
  }
  // Фон открытки целиком из макета Figma (графика и фото), поверх только логотип, стикеры и имена
  if (d.art) art += `<div class="tk-art tk-full" style="background-image:url('${TK + d.art}')"></div>`;
  // Фото во весь фон
  if (d.full) {
    const crop = tkPhotoCrop(d);
    art += crop
      ? `<svg class="tk-art tk-full" viewBox="0 0 165 99" preserveAspectRatio="none" aria-hidden="true"><image href="${tkImageSrc(d.full)}" x="${crop.x}" y="${crop.y}" width="${crop.width}" height="${crop.height}" preserveAspectRatio="none"/></svg>`
      : `<div class="tk-art tk-full" style="background-image:url('${tkImageSrc(d.full)}');background-position:${tkPhotoPosition(d)}"></div>`;
  }
  // Силуэт машины из новой графики Туту, колёса синие
  if (d.carArt) art += `<img class="tk-art tk-car" src="${TK}car-art.svg?v=2" alt="">`;
  if (d.suit) art += `<img class="tk-art tk-suit" src="${TK}suitcase.webp" alt="">`;
  if (d.art3d) art += `<img class="tk-art tk-3d" src="${d.art3d}" alt="">`;
  return art;
}

// «Кому» и «От кого» внизу. На фото подпись непрозрачная и с тенью, на светлой ступеньке синяя
function tkWho(d, fit = 9) {
  // whoDark — «Кому» тёмно-синим (светлый фон), shadowL — «Кому» с тенью (фото во весь фон)
  const cls = ['tk-who', d.blob || d.photo || d.full || d.art ? 'solid' : '', d.full || d.shadowL ? 'solid-l' : '', (d.low && d.low.toUpperCase() !== TK_BLUEBERRY) || d.whoDark ? 'lowl' : '', d.whoDarkRight ? 'lowr' : ''].join(' ').replace(/\s+/g, ' ').trim();
  return `<div class="${cls}"><div class="l"><span class="tk-lab">Кому</span><b class="tk-val" data-f="to" data-fit="${fit}"></b></div><div class="r"><span class="tk-lab">От&nbsp;кого</span><b class="tk-val" data-f="from" data-fit="${fit}"></b></div></div>`;
}

// logo: 'navy' — весь логотип тёмно-синий (светлый и лавандовый фон), 'white' — белый с тенью (фото во весь фон), 'plain' — белый без тени (розово-фиолетовый фон)
const tkLogo = (d) => `<img class="tk-logo" src="${TK}${d.logo === 'navy' ? 'lg-navy.svg?v=2' : ['plain', 'white'].includes(d.logo) ? 'lg-white.svg' : [TK_BLUEBERRY, '#5F17C5'].includes(d.main.toUpperCase()) ? 'lg-on-navy.svg?v=2' : 'lg-on-violet.svg?v=2'}" alt="Туту">`;

// Стикеры: сверху сумма на лаймовом, под ней на красном «на путешествие». Читаются вместе: «5 000 ₽ на путешествие»
function tkStickers(d, certificateLabel = false) {
  const w = d.stkW || 15.6, s = d.stkS || 20.9;
  if (certificateLabel) {
    return `<div class="tk-stks tk-stks-label"><span class="tk-stk tk-stk-w" data-fit="15.6" data-max="108">Сертификат</span><span class="tk-stk tk-stk-s" data-f="amount" data-fit="22" data-max="112"></span></div>`;
  }
  return `<div class="tk-stks"><span class="tk-stk tk-stk-s" data-f="amount" data-fit="${s}" data-max="${d.stkSMax || 117}" style="--fs:${s}"></span><span class="tk-stk tk-stk-w" data-fit="${w}" data-max="${d.stkWMax || 112}" style="--fs:${w}">на&nbsp;путешествие</span></div>`;
}

// Открытка для письма: та же основная часть билета
function tkCardHtml(d) {
  return `<div class="tk tk-card${d.full || d.logo === 'white' ? ' tk-on-photo' : ''}${d.bigSuit ? ' tk-bigsuit' : ''}" style="--main:${d.main}">
<div class="tk-main">${tkArt(d)}${tkLogo(d)}
${tkStickers(d, d.certificateLabel)}
${tkWho(d, 10.5)}
</div></div>`;
}

function tkFrontHtml(d) {
  const icon = (f, cap, cls = '') => `<div class="tk-icon"><i><img class="${cls}" src="${TK}ic-${f}-w.svg" alt=""></i><span>${cap}</span></div>`;
  return `<div class="tk tk-front${d.full || d.logo === 'white' ? ' tk-on-photo' : ''}" style="--main:${d.main};--stub:${d.stub}">
<div class="tk-main">${tkArt(d)}${tkLogo(d)}
${tkStickers(d)}
${tkWho(d)}
</div>
<div class="tk-perf"></div>
<div class="tk-stub"><div class="tk-tt">Билет<br>к&nbsp;мечте</div>
<div class="tk-icons">${icon('train', 'Поезда')}${icon('plane', 'Самолёты', 'pl')}${icon('bus', 'Автобусы')}${icon('bed', 'Отели', 'bd')}</div>
<div class="tk-any">Любое направление<br>и&nbsp;любые даты</div></div>
</div>`;
}

function tkBackHtml(d) {
  const card = `<svg viewBox="0 0 51.2 36" preserveAspectRatio="none" aria-hidden="true"><path fill="${TK_BERRY}" d="${TK_CARD}"/></svg>`;
  return `<div class="tk tk-back" style="--stub:${d.stub}">
<div class="tk-stub">
<div class="tk-qbox"><div class="tk-qr"><img src="${TK}qr.svg?v=conditions-1" alt="QR-код"></div><a class="tk-qcap" href="https://www.tutu.ru/2read/poezda/gift_sertificat/" target="_blank" rel="noopener">Подробные условия использования сертификата</a></div>
<div class="tk-sup"><b>Поддержка 24/7</b>в&nbsp;чате на&nbsp;tutu.ru<br>и&nbsp;в&nbsp;приложении Туту</div>
</div>
<div class="tk-perf"></div>
<div class="tk-main">
<div class="tk-wish"><p class="tk-msg" data-f="msg"></p></div>
<div class="tk-info">
<div class="tk-steps"><img class="tk-arr" src="${TK}arrow-navy.svg" style="left:33.5%" alt=""><img class="tk-arr" src="${TK}arrow-navy.svg" style="left:66.5%" alt="">
<div class="tk-step">${card}<span class="tk-n">1</span><p>Выберите билеты,<br>отель или авто<br>на&nbsp;Туту</p></div>
<div class="tk-step">${card}<span class="tk-n">2</span><p>При оплате<br>введите код<br>сертификата</p></div>
<div class="tk-step">${card}<span class="tk-n">3</span><p>Заказ дороже&nbsp;–<br>доплатите картой,<br>остаток<br>пришлём новым<br>сертификатом</p></div>
</div>
<div class="tk-code"><div class="tk-code-l"><span>Код сертификата</span><span class="tk-till" data-f="till"></span></div><b class="tk-code-c">XXXX-XXXX-XXXX-XXXX-XXXX</b></div>
</div>
</div>
</div>`;
}

// Рисует сторону билета в обёртке .tk-box. Пересобирает разметку, только если сменился вариант оформления.
// Билет в скрытом блоке не измерить, поэтому имена подгоняем ещё раз, когда он появляется или меняет размер
const tkObserver = new ResizeObserver((entries) => entries.forEach((e) => tkFit(e.target)));
function tkMount(box, side, d) {
  if (!box.dataset.tkObserved) { tkObserver.observe(box); box.dataset.tkObserved = '1'; }
  const key = side + ':' + d.id;
  if (box.dataset.tk === key) return;
  box.dataset.tk = key;
  box.innerHTML = side === 'back' ? tkBackHtml(d) : side === 'card' ? tkCardHtml(d) : tkFrontHtml(d);
}

// Тексты билета. Пустое поле показывает подсказку бледнее, длинное имя уменьшается, чтобы влезть.
const tkSenderGenitive = new Map([
  ['ваня', 'Вани'], ['иван', 'Ивана'], ['маша', 'Маши'], ['петя', 'Пети'],
  ['саша', 'Саши'], ['аня', 'Ани'], ['оля', 'Оли'], ['дима', 'Димы']
]);

function tkFill(box, f) {
  const set = (name, value, placeholder) => {
    const el = box.querySelector(`[data-f="${name}"]`);
    if (!el) return;
    el.textContent = value || placeholder || '';
    el.classList.toggle('is-empty', !value && !!placeholder);
  };
  set('amount', f.amount);
  const to = (f.to || '').trim();
  const from = (f.from || '').trim();
  const senderOnly = !to && !!from;
  const sender = senderOnly
    ? 'От ' + (tkSenderGenitive.get(from.toLocaleLowerCase('ru-RU')) || from.replace(/^от\s+/iu, ''))
    : from;
  const names = { to, from: sender };
  for (const name of ['to', 'from']) {
    set(name, names[name]);
    const field = box.querySelector('[data-f="' + name + '"]');
    if (!field) continue;
    field.parentElement.hidden = !names[name];
    const label = field.parentElement.querySelector('.tk-lab');
    if (label) label.hidden = name === 'from' && senderOnly;
  }
  // На обороте только поздравление: имя получателя и дарителя уже есть на лицевой стороне.
  // Без поздравления там крупно «Подарок на поездку»
  const msg = box.querySelector('[data-f="msg"]');
  if (msg) {
    msg.textContent = (f.msg || '').trim() || 'Пусть впереди будет много отличных путешествий!';
    msg.classList.toggle('is-default', !(f.msg || '').trim());
  }
  set('till', f.till ? 'Действует до ' + f.till : '');
  tkFit(box);
}

// Длинный текст уменьшаем до ширины поля, у стикера с поводом — до data-max мм

const tkContrastSamples = new WeakMap();
const tkLinear = Array.from({length: 256}, (_, i) => {
  const value = i / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
});
const tkLuminance = (r, g, b) => 0.2126 * tkLinear[r] + 0.7152 * tkLinear[g] + 0.0722 * tkLinear[b];
const tkDarkLuminance = tkLuminance(13, 11, 104);

async function tkSampleUploadedArt(main, svg, photo) {
  const canvas = document.createElement('canvas');
  canvas.width = 165;
  canvas.height = 99;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const image = new Image();
  if (svg) {
    const copy = svg.cloneNode(true);
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.removeAttribute('style');
    copy.setAttribute('width', '165');
    copy.setAttribute('height', '99');
    copy.querySelector('rect')?.setAttribute('fill', getComputedStyle(main).getPropertyValue('--main').trim());
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy));
  } else {
    image.src = photo;
  }
  await image.decode();
  if (svg) {
    ctx.drawImage(image, 0, 0, 165, 99);
  } else {
    const scale = Math.max(165 / image.naturalWidth, 99 / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    ctx.drawImage(image, (165 - width) / 2, (99 - height) / 2, width, height);
  }
  return ctx.getImageData(0, 0, 165, 99).data;
}

function tkApplyPhotoContrast(main, pixels) {
  const bounds = main.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  for (const field of main.querySelectorAll('.tk-who > div:not([hidden])')) {
    if (!pixels) {
      field.dataset.photoContrast = 'white';
      continue;
    }
    const rect = field.getBoundingClientRect();
    const left = Math.max(0, Math.floor((rect.left - bounds.left) * 165 / bounds.width));
    const right = Math.min(165, Math.ceil((rect.right - bounds.left) * 165 / bounds.width));
    const top = Math.max(0, Math.floor((rect.top - bounds.top) * 99 / bounds.height));
    const bottom = Math.min(99, Math.ceil((rect.bottom - bounds.top) * 99 / bounds.height));
    let white = Infinity;
    let dark = Infinity;
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        const i = (y * 165 + x) * 4;
        const light = tkLuminance(pixels[i], pixels[i + 1], pixels[i + 2]);
        white = Math.min(white, 1.05 / (light + 0.05));
        dark = Math.min(dark, (Math.max(light, tkDarkLuminance) + 0.05) /
          (Math.min(light, tkDarkLuminance) + 0.05));
      }
    }
    field.dataset.photoContrast = white >= dark ? 'white' : 'dark';
  }
}

function tkFitPhotoContrast(tk) {
  if (!tk.classList.contains('tk-card')) return;
  const main = tk.querySelector('.tk-main');
  const svg = main.querySelector('svg.tk-custom-photo');
  const photo = svg?.querySelector('image')?.getAttribute('href') ||
    main.querySelector('.tk-full')?.style.backgroundImage.match(/data:image\/jpeg;base64,[A-Za-z0-9+/=]+/)?.[0];
  if (!photo?.startsWith('data:image/jpeg;base64,')) return;

  let sample = tkContrastSamples.get(main);
  if (!sample) {
    sample = { pixels: null };
    tkContrastSamples.set(main, sample);
    const finish = (pixels) => {
      sample.pixels = pixels;
      if (main.isConnected) tkApplyPhotoContrast(main, pixels);
    };
    tkSampleUploadedArt(main, svg, photo).then(finish, () => finish(null));
  }
  tkApplyPhotoContrast(main, sample.pixels);
}

function tkFit(box) {
  const tk = box.querySelector('.tk');
  if (!tk) return;
  const mmPx = tk.offsetWidth / (tk.classList.contains('tk-card') ? 165 : 215);
  box.querySelectorAll('[data-fit]').forEach((el) => {
    // имена подгоняются вместе, ниже в tkFitNames
    if (el.dataset.f === 'to' || el.dataset.f === 'from') return;
    const base = +el.dataset.fit;
    el.style.fontSize = '';
    const room = el.dataset.max ? +el.dataset.max * mmPx : el.clientWidth;
    const need = el.dataset.max ? el.offsetWidth : el.scrollWidth;
    if (!room || need <= room) return;
    const k = Math.max(0.45, room / need * 0.98);
    el.style.fontSize = `calc(${(base * k).toFixed(2)} * var(--mm))`;
  });
  tkFitWish(box, mmPx);
  tkFitNames(box, mmPx);
  tkOverhang(box, mmPx);
  tkFitPhotoContrast(tk);
}

// «Кому» и «От кого»: если два имени вместе не помещаются в строку (или одно шире своего места),
// уменьшаются оба одинаково, чтобы имена были одного размера
function tkFitNames(box, mmPx) {
  const who = box.querySelector('.tk-who');
  if (!who || !who.offsetWidth) return;
  const els = [...who.querySelectorAll('.tk-val')];
  els.forEach((e) => { e.style.fontSize = ''; });
  const ws = els.map((e) => e.scrollWidth);
  const total = ws.reduce((a, b) => a + b, 0);
  if (!total) return;
  // между именами не меньше 8 мм
  const room = who.clientWidth - 8 * mmPx;
  let k = Math.min(1, room / total);
  els.forEach((e, i) => { const max = parseFloat(getComputedStyle(e).maxWidth); if (max && ws[i]) k = Math.min(k, max / ws[i]); });
  if (k >= 1) return;
  k = Math.max(0.45, k * 0.98);
  els.forEach((e) => { e.style.fontSize = `calc(${(+e.dataset.fit * k).toFixed(2)} * var(--mm))`; });
}

// Нижний стикер выступает правее суммы минимум на 5 мм. Если не дотягивает, плашка удлиняется, а текст встаёт по центру
function tkOverhang(box, mmPx) {
  const red = box.querySelector('.tk-stk-w'), lime = box.querySelector('.tk-stk-s');
  if (!red || !lime || !red.offsetWidth) return;
  red.style.minWidth = '';
  const need = lime.offsetLeft + lime.offsetWidth + 5 * mmPx - red.offsetLeft;
  if (red.offsetWidth < need) red.style.minWidth = `calc(${(need / mmPx).toFixed(2)} * var(--mm))`;
}

// Поздравление на обороте: самый крупный размер до 9 мм, при котором текст помещается в верхнюю зону и не больше 4 строк
function tkFitWish(box, mmPx) {
  const zone = box.querySelector('.tk-wish'), el = box.querySelector('.tk-wish .tk-msg');
  if (!zone || !el || !zone.clientHeight) return;
  const room = zone.clientHeight - 2 * mmPx;
  const lh = el.classList.contains('is-default') ? 1.1 : 1.18;
  for (let fs = 9; fs >= 5; fs -= 0.2) {
    el.style.fontSize = `calc(${fs.toFixed(1)} * var(--mm))`;
    const lines = Math.round((el.offsetHeight - 1.4 * mmPx) / (fs * mmPx * lh));
    if (el.offsetHeight <= room && lines <= 4) break;
  }
}

// Шрифты догружаются позже разметки, после них ширина имён меняется
document.fonts && document.fonts.ready.then(() => document.querySelectorAll('.tk-box').forEach(tkFit));

