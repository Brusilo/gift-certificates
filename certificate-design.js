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
    meadow: { name: 'Поле', file: 'blob-meadow.jpg' },
    car: { name: 'Дорога', file: 'blob-car.jpg' },
    pool: { name: 'Бассейн', file: 'blob-pool.jpg' },
    pagoda: { name: 'Пагода', file: 'blob-pagoda.jpg' },
    airport: { name: 'Аэропорт', file: 'blob-airport.jpg' },
    stack: { name: 'Чемоданы', file: 'ph-stack.jpg' },
    plain: { name: 'Без фото' }
  };
  // Те же фирменные контуры, которые используются в готовых сертификатах.
  const shapes = {
    frame: { name: 'Волна' },
    step: { name: 'Ступенька' },
    window: { name: 'Окно' },
    full: { name: 'Без формы' }
  };
  const defaults = { color: 'violet', customColor: '#A181FF', scene: 'meadow', layout: 'frame', photo: '', revision: 0 };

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
    const color = options.color === 'custom' ? customPalette(options.customColor)
      : Object.hasOwn(colors, options.color) ? colors[options.color] : colors.violet;
    const scene = Object.hasOwn(scenes, options.scene) ? scenes[options.scene] : scenes.meadow;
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
      ...(full ? { full: photo, logo: 'white', whoDark: false } : { photo, photoShape: layout, suit: !photo }),
      // На светлом однотонном фоне оба имени должны оставаться читаемыми.
      whoDarkRight: !full && !!palette.whoDark && (!photo || layout === 'step' || layout === 'window')
    };
  }

  return { colors, scenes, shapes, defaults, renderable };
})();

