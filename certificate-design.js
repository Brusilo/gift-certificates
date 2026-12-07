// Оформление, которое одинаково читают лендинг и лист А4.
const certificateDesign = (() => {
  const colors = {
    violet: { name: 'Лавандовый', main: '#A181FF' },
    light: { name: 'Светло-сиреневый', main: '#D6C8FF', logo: 'navy', whoDark: true },
    blue: { name: 'Синий', main: '#011F90' },
    plum: { name: 'Фиолетовый', main: '#5F17C5' },
    pink: { name: 'Розовый', main: '#BA61FF', logo: 'plain' }
  };
  const scenes = {
    meadow: { name: 'Чемодан в поле', file: 'studio-meadow.webp' },
    car: { name: 'Чемоданы на машине', file: 'studio-car.webp', position: '60% 50%' },
    stack: { name: 'Башня из чемоданов', file: 'studio-stack.webp' },
    plane: { name: 'Самолёт', file: 'studio-plane.webp', position: '90% 50%', align: 'xMaxYMid' },
    tents: { name: 'Палатки у озера', file: 'studio-tents.webp' },
    georgia: { name: 'Грузия', file: 'studio-georgia.webp', position: '60% 50%' },
    pavilion: { name: 'Беседка у воды', file: 'studio-pavilion.webp' },
    fruit: { name: 'Манго на пляже', file: 'studio-fruit.webp' },
    lanterns: { name: 'Китайские фонарики', file: 'studio-lanterns.webp' },
    phoenix: { name: 'Огненная птица', file: 'studio-phoenix.webp' },
    tutu: { name: 'Туту в горах', file: 'studio-tutu.webp' },
    plain: { name: 'Без фото' }
  };
  // Ранее выбранные варианты продолжают открываться в печатном предпросмотре.
  const legacyScenes = {
    lake: { file: 'studio-lake.webp' },
    pagoda: { file: 'blob-pagoda.jpg' },
    airport: { file: 'blob-airport.jpg' }
  };
  // Те же фирменные контуры, которые используются в готовых сертификатах.
  const shapes = {
    base: { name: 'Базовая форма' },
    frame: { name: 'Прямоугольная форма', hidden: true },
    step: { name: 'Ступенька' },
    window: { name: 'Карточка' },
    steps: { name: 'Две ступени' },
    flow: { name: 'Плавная форма' },
    swoop: { name: 'Изгиб', hidden: true },
    angle: { name: 'Скос', hidden: true },
    ledge: { name: 'Выступ', hidden: true },
    shelf: { name: 'Сложный край', hidden: true },
    softEdge: { name: 'Мягкая волна', hidden: true },
    notch: { name: 'Выемка', hidden: true },
    wave: { name: 'Волна', hidden: true },
    curve: { name: 'Дуга' },
    diagonal: { name: 'Диагональ' },
    shoulder: { name: 'Плавный уступ', hidden: true },
    doubleStep: { name: 'Два уступа' },
    roundedCorner: { name: 'Скруглённый край', hidden: true },
    scoop: { name: 'Изгиб с выемкой', hidden: true },
    bentEdge: { name: 'Ломаный край' },
    full: { name: 'Без формы' }
  };
  const defaults = { color: 'violet', customColor: '#A181FF', scene: 'meadow', layout: 'base', photo: '', revision: 0 };

  function luminance(hex) {
    const channels = hex.slice(1).match(/.{2}/g).map((part) => {
      const value = parseInt(part, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  }

  function customPalette(value) {
    const main = typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
      ? value.toUpperCase() : defaults.customColor;
    const light = luminance(main);
    const navyContrast = (light + 0.05) / (luminance('#011F90') + 0.05);
    const whiteContrast = 1.05 / (light + 0.05);
    const dark = navyContrast >= whiteContrast;
    return { main, logo: dark ? 'navy' : 'plain', whoDark: dark };
  }

  function renderable(options = defaults) {
    options = options || defaults;
    if (options.baseDefault && Array.isArray(CONFIG.designs)) {
      const base = CONFIG.designs.find((design) => design.id === CONFIG.defaultDesign) || CONFIG.designs[0];
      if (base) return { ...base, id: 'custom-base-' + (Number.isSafeInteger(options.revision) ? options.revision : 0) };
    }
    const color = options.color === 'custom' ? customPalette(options.customColor)
      : Object.hasOwn(colors, options.color) ? colors[options.color] : colors.violet;
    const scene = Object.hasOwn(scenes, options.scene) ? scenes[options.scene]
      : Object.hasOwn(legacyScenes, options.scene) ? legacyScenes[options.scene] : scenes.meadow;
    const uploaded = typeof options.photo === 'string' && options.photo.length <= 2000000 &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(options.photo);
    const photo = uploaded ? options.photo : scene.file ? TK + scene.file : '';
    const layout = Object.hasOwn(shapes, options.layout) ? options.layout : defaults.layout;
    const full = !!photo && layout === 'full';
    const revision = Number.isSafeInteger(options.revision) ? options.revision : 0;
    const { name, ...palette } = color;

    return {
      ...palette,
      id: 'custom-' + revision,
      name: 'Свой дизайн',
      photoPosition: uploaded ? '50% 50%' : scene.position || '50% 50%',
      photoAlign: uploaded ? 'xMidYMid' : scene.align || 'xMidYMid',
      ...(full ? { full: photo, logo: 'white', whoDark: false } : {
        photo, photoShape: layout, suit: !photo,
        ...(photo && layout === 'base' ? { suit: true } : {}),
        ...(photo && ['steps', 'band'].includes(layout) ? { whoDark: false, shadowL: true } : {})
      }),
      // На светлом однотонном фоне оба имени должны оставаться читаемыми.
      whoDarkRight: !full && !!palette.whoDark && (!photo || ['step', 'window', 'steps'].includes(layout))
    };
  }

  return { colors, scenes, shapes, defaults, renderable };
})();

