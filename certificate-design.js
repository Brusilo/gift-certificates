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

  // Ручное кадрирование только каталожных фотографий: размеры исходника,
  // смысловой центр и отдельная композиция для каждой видимой формы.
  // Кадр всегда закрывает границы маски, а пропорции фото не меняются.
  const photoFrames = {
    base: [73, -2, 92, 103],
    step: [87, -1, 79, 76],
    window: [75, 9, 90, 79],
    steps: [-1, -1, 167, 101],
    flow: [8, -1, 158, 101],
    curve: [27, -1, 139, 101],
    diagonal: [47, -1, 119, 101],
    doubleStep: [37, -1, 129, 101],
    bentEdge: [32, -1, 134, 101],
    full: [0, 0, 165, 99]
  };
  const photoCompositions = {
    meadow: {
      size: [744, 416], focus: [0.5, 0.64],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 138, 60],
        step: [1, 143, 47],
        window: [1, 132, 54],
        steps: [1.4, 140, 57],
        flow: [1.25, 132, 62],
        curve: [1.2, 135, 62],
        diagonal: [1.12, 137, 62],
        doubleStep: [1.2, 137, 62],
        bentEdge: [1.2, 137, 62],
        full: [1.25, 132, 62]
      }
    },
    car: {
      size: [738, 412], focus: [0.6, 0.43],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 134, 46],
        step: [1, 137, 35],
        window: [1, 130, 44],
        steps: [1.25, 137, 56],
        flow: [1.25, 137, 56],
        curve: [1.1, 137, 50],
        diagonal: [1.03, 138, 48],
        doubleStep: [1.12, 137, 50],
        bentEdge: [1.13, 137, 51],
        full: [1.28, 137, 56]
      }
    },
    stack: {
      size: [744, 414], focus: [0.52, 0.47],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 136, 48],
        step: [1, 141, 37],
        window: [1, 131, 45],
        steps: [1.5, 139, 76],
        flow: [1.45, 140, 73],
        curve: [1.3, 140, 66],
        diagonal: [1.16, 140, 59],
        doubleStep: [1.3, 140, 66],
        bentEdge: [1.32, 140, 67],
        full: [1.5, 140, 76]
      }
    },
    plane: {
      size: [939, 308], focus: [0.85, 0.53],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 132, 53],
        step: [1, 137, 35],
        window: [1, 126, 46],
        steps: [1.3, 129, 33],
        flow: [1, 134, 44],
        curve: [1, 134, 44],
        diagonal: [1, 134, 45],
        doubleStep: [1, 134, 44],
        bentEdge: [1, 134, 44],
        full: [1, 134, 44]
      }
    },
    tents: {
      size: [796, 338], focus: [0.56, 0.74],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 131, 75],
        step: [1, 136, 58],
        window: [1, 130, 67],
        steps: [1.5, 136, 54, 0.616, 0.7],
        flow: [1, 132, 78],
        curve: [1, 132, 78],
        diagonal: [1, 132, 78],
        doubleStep: [1, 132, 78],
        bentEdge: [1, 132, 78],
        full: [1.05, 132, 77]
      }
    },
    georgia: {
      size: [644, 433], focus: [0.71, 0.56],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 132, 55],
        step: [1, 137, 40],
        window: [1, 130, 50],
        steps: [1.1, 137, 55],
        flow: [1.08, 136, 55],
        curve: [1, 136, 55],
        diagonal: [1, 137, 55],
        doubleStep: [1, 136, 55],
        bentEdge: [1, 136, 55],
        full: [1.15, 136, 55]
      }
    },
    pavilion: {
      size: [646, 408], focus: [0.72, 0.6],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 133, 56],
        step: [1, 138, 42],
        window: [1, 129, 52],
        steps: [1, 137, 61],
        flow: [1, 137, 60],
        curve: [1, 137, 58],
        diagonal: [1, 137, 58],
        doubleStep: [1, 137, 58],
        bentEdge: [1, 137, 58],
        full: [1.05, 138, 62]
      }
    },
    fruit: {
      size: [584, 518], focus: [0.66, 0.65],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 134, 64],
        step: [1, 139, 51],
        window: [1, 132, 59],
        steps: [1, 138, 69],
        flow: [1, 138, 68],
        curve: [1, 138, 65],
        diagonal: [1, 138, 65],
        doubleStep: [1, 138, 67],
        bentEdge: [1, 138, 67],
        full: [1, 138, 70]
      }
    },
    lanterns: {
      size: [646, 364], focus: [0.52, 0.55],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 131, 55],
        step: [1, 133, 43],
        window: [1, 127, 53],
        steps: [1.4, 135, 56],
        flow: [1.35, 134, 55],
        curve: [1.2, 135, 55],
        diagonal: [1.12, 135, 55],
        doubleStep: [1.22, 135, 55],
        bentEdge: [1.25, 135, 55],
        full: [1.4, 135, 56]
      }
    },
    phoenix: {
      size: [606, 404], focus: [0.52, 0.39],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 132, 45],
        step: [1, 138, 36],
        window: [1, 129, 42],
        steps: [1.4, 137, 45],
        flow: [1.35, 137, 45],
        curve: [1.22, 138, 45],
        diagonal: [1.14, 138, 45],
        doubleStep: [1.25, 138, 45],
        bentEdge: [1.28, 138, 45],
        full: [1.45, 138, 47]
      }
    },
    tutu: {
      size: [2048, 1143], focus: [0.56, 0.52],
      // [масштаб от cover, целевой X, целевой Y, необязательный центр X/Y]
      frames: {
        base: [1, 128, 55],
        step: [1, 131, 42],
        window: [1, 126, 50],
        steps: [1.05, 130, 51],
        flow: [1.05, 130, 51],
        curve: [1.05, 130, 51],
        diagonal: [1.02, 132, 50],
        doubleStep: [1.05, 131, 51],
        bentEdge: [1.05, 131, 51],
        full: [1.05, 130, 51]
      }
    }
  };

  function builtinPhotoCrop(sceneKey, layout) {
    const composition = photoCompositions[sceneKey];
    const frame = photoFrames[layout];
    const preset = composition?.frames[layout];
    if (!composition || !frame || !preset) return null;
    const [sourceWidth, sourceHeight] = composition.size;
    const [frameX, frameY, frameWidth, frameHeight] = frame;
    const [zoom, targetX, targetY, focusX = composition.focus[0], focusY = composition.focus[1]] = preset;
    const scale = Math.max(frameWidth / sourceWidth, frameHeight / sourceHeight) * zoom;
    const width = sourceWidth * scale;
    const height = sourceHeight * scale;
    // Сдвиг ограничен краями фото: внутри силуэта никогда нет пустых участков.
    const x = Math.min(frameX, Math.max(frameX + frameWidth - width, targetX - focusX * width));
    const y = Math.min(frameY, Math.max(frameY + frameHeight - height, targetY - focusY * height));
    return { x, y, width, height };
  }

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
    const sceneKey = Object.hasOwn(scenes, options.scene) ? options.scene
      : Object.hasOwn(legacyScenes, options.scene) ? null : defaults.scene;
    const photoCrop = !uploaded && photo && sceneKey ? builtinPhotoCrop(sceneKey, layout) : null;
    const revision = Number.isSafeInteger(options.revision) ? options.revision : 0;
    const { name, ...palette } = color;

    return {
      ...palette,
      id: 'custom-' + revision,
      name: 'Свой дизайн',
      ...(photoCrop ? { photoCrop } : {}),
      photoPosition: uploaded ? '50% 50%' : scene.position || '50% 50%',
      photoAlign: uploaded ? 'xMidYMid' : scene.align || 'xMidYMid',
      ...(full ? { full: photo, logo: 'white', whoDark: false } : {
        photo, photoShape: layout,
        ...(photo && ['steps', 'band'].includes(layout) ? { whoDark: false, shadowL: true } : {})
      }),
      // На светлом однотонном фоне оба имени должны оставаться читаемыми.
      whoDarkRight: !full && !!palette.whoDark && (!photo || ['step', 'window', 'steps'].includes(layout))
    };
  }

  return { colors, scenes, shapes, defaults, renderable };
})();

