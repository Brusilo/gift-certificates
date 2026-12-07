// Оформление, которое одинаково читают лендинг и лист А4.
const certificateDesign = (() => {
  const colors = {
    violet: { name: 'Лавандовый', main: '#A181FF' },
    light: { name: 'Светло-сиреневый', main: '#D6C8FF', logo: 'navy', whoDark: true },
    blue: { name: 'Синий', main: '#011F90' },
    plum: { name: 'Фиолетовый', main: '#5F17C5' }
  };
  const scenes = {
    meadow: { name: 'Поле', file: 'blob-meadow.jpg' },
    car: { name: 'Дорога', file: 'blob-car.jpg' },
    pool: { name: 'Бассейн', file: 'blob-pool.jpg' },
    pagoda: { name: 'Пагода', file: 'blob-pagoda.jpg' },
    plain: { name: 'Без фото' }
  };
  const defaults = { color: 'violet', scene: 'meadow', layout: 'frame', photo: '', revision: 0 };

  function renderable(options) {
    const color = Object.hasOwn(colors, options.color) ? colors[options.color] : colors.violet;
    const scene = Object.hasOwn(scenes, options.scene) ? scenes[options.scene] : scenes.meadow;
    const uploaded = typeof options.photo === 'string' && options.photo.length <= 2000000 &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(options.photo);
    const photo = uploaded ? options.photo : scene.file ? TK + scene.file : '';
    const full = photo && options.layout === 'full';
    const revision = Number.isSafeInteger(options.revision) ? options.revision : 0;
    const { name, ...palette } = color;

    return {
      ...palette,
      id: 'custom-' + revision,
      name: 'Свой дизайн',
      ...(full ? { full: photo, logo: 'white', whoDark: false } : { photo, suit: !photo })
    };
  }

  return { colors, scenes, defaults, renderable };
})();
