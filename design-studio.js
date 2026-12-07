function initDesignStudio({ fields, onApply, onSelect }) {
  const dialog = $('designStudio');
  const preview = $('studioPreview');
  const scrollArea = $('studioScroll');
  const photos = $('studioScenes');
  const palettes = $('studioColors');
  const layouts = $('studioLayouts');
  const file = $('studioFile');
  const status = $('studioStatus');
  const apply = $('studioApply');
  const saved = $('useCustomDesign');
  const opener = $('openDesignStudio');
  const customColor = $('studioCustomColor');
  let custom = null;
  let draft;
  let revision = 0;
  let upload = 0;

  function updatePreview() {
    draft.revision = ++revision;
    const hasPhoto = !!draft.photo || !!certificateDesign.scenes[draft.scene]?.file;
    const fullPhoto = hasPhoto && draft.layout === 'full';
    tkMount(preview, 'card', certificateDesign.renderable(draft));
    tkFill(preview, fields());
    palettes.querySelectorAll('input[type="radio"]').forEach((radio) => { radio.checked = radio.value === draft.color; });
    photos.querySelectorAll('input').forEach((radio) => { radio.checked = !draft.photo && radio.value === draft.scene; });
    layouts.querySelectorAll('input').forEach((radio) => { radio.checked = radio.value === draft.layout; });
    layouts.disabled = !hasPhoto;
    palettes.disabled = fullPhoto;
    $('studioRemove').hidden = !draft.photo;
    $('studioUploadText').textContent = draft.photo ? 'Заменить своё фото' : 'Загрузить своё фото';
    customColor.value = draft.customColor || certificateDesign.defaults.customColor;
    $('studioCustomChoice').classList.toggle('is-selected', draft.color === 'custom');
  }

  function addOption(container, group, key, data) {
    const option = document.createElement('label');
    option.className = 'studio-option studio-option--' + group;
    if (group === 'scene' && data.file) option.classList.add('studio-option--photo');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = group;
    radio.value = key;
    const choice = document.createElement('span');
    choice.className = 'studio-choice';
    const visual = document.createElement('span');
    visual.className = 'studio-option-visual';
    visual.setAttribute('aria-hidden', 'true');
    if (group === 'scene') {
      if (data.file) {
        const img = document.createElement('img');
        img.src = TK + data.file;
        img.alt = '';
        img.decoding = 'async';
        img.style.objectPosition = data.position || '50% 50%';
        visual.append(img);
      } else {
        visual.classList.add('studio-no-photo');
        visual.innerHTML = '<svg viewBox="0 0 40 30"><rect x="3" y="3" width="34" height="24" rx="4"/><path d="m4 24 10-10 7 7 5-5 10 10M5 4l30 22"/></svg>';
      }
    } else if (group === 'layout') {
      // Контуры одинакового цвета: не меняются вместе с фото и палитрой.
      const photo = 'assets/ticket/studio-tents.webp';
      const masked = (id, path, viewBox) => `<svg viewBox="${viewBox}" role="presentation"><defs><clipPath id="studio-shape-${id}">${path}</clipPath></defs><image href="${photo}" x="0" y="0" width="165" height="99" preserveAspectRatio="xMidYMid slice" clip-path="url(#studio-shape-${id})"/></svg>`;
      const icons = {
        frame: masked('frame', '<path d="' + TK_CARD + '" transform="translate(24 0) scale(2.35 2.75)"/>', '20 0 125 99'),
        step: masked('step', '<path d="' + TK_STEP + '"/>', '86 0 79 75'),
        window: masked('window', '<path d="' + TK_FIGMA_WINDOW + '" transform="translate(75 9) scale(.22)"/>', '70 8 96 82'),
        steps: masked('steps', '<path d="' + TK_STEP + '"/><path d="' + TK_LOW + '"/>', '0 0 165 99'),
        flow: masked('flow', '<path d="' + TK_FLOW + '"/>', '0 0 165 99'),
        swoop: masked('swoop', '<path d="' + TK_SWOOP + '"/>', '60 0 105 99'),
        angle: masked('angle', '<path d="' + TK_ANGLE + '"/>', '60 0 105 99'),
        ledge: masked('ledge', '<path d="' + TK_LEDGE + '"/>', '0 0 165 99'),
        shelf: masked('shelf', '<path d="' + TK_SHELF + '"/>', '30 0 135 99'),
        full: '<svg viewBox="0 0 165 99" role="presentation"><image href="' + photo + '" x="0" y="0" width="165" height="99" preserveAspectRatio="xMidYMid slice"/></svg>'
      };
      visual.innerHTML = icons[key];
    } else {
      visual.style.backgroundColor = data.main;
      option.title = data.name;
    }
    const caption = document.createElement('span');
    caption.className = 'studio-option-caption';
    if (group === 'scene' && data.file) option.title = data.name;
    if (group === 'layout' || (group === 'scene' && data.file)) {
      caption.classList.add('sr-only');
      option.title = data.name;
    }
    caption.textContent = data.name;
    const check = document.createElement('span');
    check.className = 'studio-option-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = '<svg viewBox="0 0 16 16"><path d="m4 8 3 3 5-6"/></svg>';
    choice.append(visual, caption, check);
    option.append(radio, choice);
    if (group === 'color') container.insertBefore(option, $('studioCustomChoice'));
    else container.append(option);
  }

  Object.entries(certificateDesign.scenes).forEach(([key, data]) => addOption(photos, 'scene', key, data));
  Object.entries(certificateDesign.shapes).forEach(([key, data]) => addOption(layouts, 'layout', key, data));
  Object.entries(certificateDesign.colors).forEach(([key, data]) => addOption(palettes, 'color', key, data));

  function chooseCustomColor() {
    if (!draft) return;
    draft.color = 'custom';
    draft.customColor = customColor.value.toUpperCase();
    updatePreview();
  }
  customColor.addEventListener('input', chooseCustomColor);
  customColor.addEventListener('change', chooseCustomColor);

  function resetUpload() {
    upload += 1;
    file.value = '';
    status.textContent = '';
    status.classList.remove('is-error');
    apply.disabled = false;
    apply.removeAttribute('aria-busy');
  }

  dialog.addEventListener('change', (event) => {
    const { name, value } = event.target;
    if (!['color', 'scene', 'layout'].includes(name)) return;
    if (name === 'scene') {
      resetUpload();
      draft.photo = '';
      if (value === 'plain' && draft.layout === 'full') draft.layout = 'frame';
    }
    draft[name] = value;
    updatePreview();
  });

  file.addEventListener('change', async () => {
    const selected = file.files[0];
    if (!selected) return;
    const request = ++upload;
    status.textContent = '';
    status.classList.remove('is-error');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) || selected.size > 10 * 1024 * 1024) {
      status.textContent = 'Выберите JPG, PNG или WebP до 10 МБ.';
      status.classList.add('is-error');
      apply.disabled = false;
      apply.removeAttribute('aria-busy');
      file.value = '';
      return;
    }
    apply.disabled = true;
    apply.setAttribute('aria-busy', 'true');
    status.textContent = 'Загружаем фото…';
    const url = URL.createObjectURL(selected);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (request !== upload) return;
      const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#FFFFFF';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      let photo = canvas.toDataURL('image/jpeg', 0.84);
      if (photo.length > 2000000) photo = canvas.toDataURL('image/jpeg', 0.65);
      if (photo.length > 2000000) throw new Error('Photo is too large');
      draft.photo = photo;
      status.textContent = 'Ваше фото добавлено';
      updatePreview();
    } catch {
      if (request === upload) {
        status.textContent = 'Не удалось открыть фото. Попробуйте другой файл.';
        status.classList.add('is-error');
      }
    } finally {
      URL.revokeObjectURL(url);
      if (request === upload) {
        apply.disabled = false;
        apply.removeAttribute('aria-busy');
        file.value = '';
      }
    }
  });

  $('studioRemove').addEventListener('click', () => {
    resetUpload();
    draft.photo = '';
    updatePreview();
    file.focus();
  });
  opener.addEventListener('click', () => {
    resetUpload();
    draft = { ...(custom || certificateDesign.defaults) };
    document.documentElement.classList.add('studio-open');
    dialog.showModal();
    scrollArea.scrollTop = 0;
    updatePreview();
  });
  dialog.addEventListener('close', () => {
    resetUpload();
    document.documentElement.classList.remove('studio-open');
  });
  $('studioClose').addEventListener('click', () => dialog.close());
  $('studioCancel').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  apply.addEventListener('click', () => {
    custom = { ...draft };
    saved.hidden = false;
    opener.textContent = 'Редактировать свой дизайн';
    onApply(custom);
    dialog.close();
  });
  saved.addEventListener('click', () => onSelect());

  // На широком экране сертификат закреплён по центру видимой области настроек.
  // При смене ширины также подгоняем текст, в том числе после поворота телефона.
  const previewObserver = new ResizeObserver(() => {
    if (!dialog.open) return;
    tkFit(preview);
    const paddingTop = parseFloat(getComputedStyle(scrollArea).paddingTop) || 0;
    const centerTop = (scrollArea.clientHeight - preview.getBoundingClientRect().height) / 2;
    scrollArea.style.setProperty('--studio-preview-top', Math.max(0, centerTop - paddingTop) + 'px');
  });
  previewObserver.observe(preview);
  previewObserver.observe(scrollArea);
}

