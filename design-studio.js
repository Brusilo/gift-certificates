function initDesignStudio({ fields, onApply, onSelect, initialCustom = null }) {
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
  let custom = initialCustom ? { ...initialCustom } : null;
  let uploadedPhoto = custom?.photo || '';
  let draft;
  let revision = Number.isSafeInteger(custom?.revision) ? custom.revision : 0;
  let upload = 0;
  if (custom) {
    saved.hidden = false;
    opener.textContent = 'Редактировать свой дизайн';
  }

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
    const thumbnail = $('studioUploadThumb');
    thumbnail.hidden = !uploadedPhoto;
    thumbnail.setAttribute('aria-pressed', String(!!uploadedPhoto && draft.photo === uploadedPhoto));
    const thumbnailImage = thumbnail.querySelector('img');
    if (uploadedPhoto) {
      if (thumbnailImage.getAttribute('src') !== uploadedPhoto) thumbnailImage.src = uploadedPhoto;
    } else {
      thumbnailImage.removeAttribute('src');
    }
    $('studioRemove').hidden = !uploadedPhoto;
    $('studioUploadText').textContent = uploadedPhoto ? 'Заменить своё фото' : 'Загрузить своё фото';
    customColor.value = draft.customColor || certificateDesign.defaults.customColor;
    $('studioCustomChoice').classList.toggle('is-selected', draft.color === 'custom');
  }

  function addOption(container, group, key, data) {
    const option = document.createElement('label');
    option.className = 'studio-option studio-option--' + group;
    if (group === 'scene' && data.file) option.classList.add('studio-option--photo');
    if (group === 'layout' && key === 'full') option.classList.add('studio-option--no-shape');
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
      if (key === 'full') {
        visual.classList.add('studio-no-photo');
        visual.innerHTML = '<svg viewBox="0 0 40 30"><rect x="3" y="3" width="34" height="24" rx="5"/><path d="m4 24 10-10 7 7 5-5 10 10M5 4l30 22"/></svg>';
      } else {
        // Повторяем зелёные фото-блоки из графики Figma на фирменном лавандовом фоне.
        const masked = (path) => '<svg viewBox="' + TK_PHOTO_VIEWBOX + '" preserveAspectRatio="none" role="presentation"><g fill="#D0FF1A">' + path + '</g></svg>';
        const icons = {
          base: masked(TK_BASE_PHOTO_MASK),
          step: masked('<path d="' + TK_STEP + '"/>'),
          window: masked('<path d="' + TK_FIGMA_WINDOW + '" transform="translate(75 9) scale(.22)"/>'),
          steps: masked('<path d="' + TK_STEP + '"/><path d="' + TK_LOW + '"/>'),
          flow: masked('<path d="' + TK_FLOW + '"/>'),
          swoop: masked('<path d="' + TK_SWOOP + '"/>'),
          curve: masked('<path d="' + TK_CURVE + '"/>'),
          diagonal: masked('<path d="' + TK_DIAGONAL + '"/>'),
          doubleStep: masked('<path d="' + TK_DOUBLE_STEP + '"/>'),
          bentEdge: masked('<path d="' + TK_BENT_EDGE + '"/>')
        };
        visual.innerHTML = icons[key];
      }
    } else {
      visual.style.backgroundColor = data.main;
      option.title = data.name;
    }
    const caption = document.createElement('span');
    caption.className = 'studio-option-caption';
    if (group === 'scene' && data.file) option.title = data.name;
    if ((group === 'layout' && key !== 'full') || (group === 'scene' && data.file)) {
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
  Object.entries(certificateDesign.shapes).filter(([, data]) => !data.hidden).forEach(([key, data]) => addOption(layouts, 'layout', key, data));
  Object.entries(certificateDesign.colors).forEach(([key, data]) => addOption(palettes, 'color', key, data));

  function chooseCustomColor() {
    if (!draft) return;
    draft.baseDefault = false;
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
    draft.baseDefault = false;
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
      draft.baseDefault = false;
      uploadedPhoto = photo;
      draft.photo = photo;
      status.textContent = '';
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

  $('studioUploadThumb').addEventListener('click', () => {
    if (!uploadedPhoto) return;
    draft.baseDefault = false;
    draft.photo = uploadedPhoto;
    updatePreview();
  });
  $('studioRemove').addEventListener('click', () => {
    resetUpload();
    uploadedPhoto = '';
    if (draft.photo) {
      draft.photo = '';
      if (draft.scene === 'plain' && draft.layout === 'full') draft.layout = 'frame';
    }
    updatePreview();
    file.focus();
  });
  opener.addEventListener('click', () => {
    resetUpload();
    draft = { ...(custom || certificateDesign.defaults) };
    if (!uploadedPhoto && draft.photo) uploadedPhoto = draft.photo;
    if (!custom) draft.baseDefault = true;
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

