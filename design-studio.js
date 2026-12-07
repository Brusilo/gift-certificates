function initDesignStudio({ fields, onApply, onSelect }) {
  const dialog = $('designStudio');
  const preview = $('studioPreview');
  const photos = $('studioScenes');
  const palettes = $('studioColors');
  const layouts = $('studioLayouts');
  const file = $('studioFile');
  const status = $('studioStatus');
  const apply = $('studioApply');
  const saved = $('useCustomDesign');
  let custom = null;
  let draft;
  let revision = 0;
  let upload = 0;

  function updatePreview() {
    draft.revision = ++revision;
    tkMount(preview, 'card', certificateDesign.renderable(draft));
    tkFill(preview, fields());
    palettes.querySelectorAll('input').forEach((radio) => { radio.checked = radio.value === draft.color; });
    photos.querySelectorAll('input').forEach((radio) => { radio.checked = !draft.photo && radio.value === draft.scene; });
    layouts.querySelectorAll('input').forEach((radio) => { radio.checked = radio.value === draft.layout; });
    layouts.disabled = draft.scene === 'plain' && !draft.photo;
    palettes.disabled = draft.layout === 'full' && !layouts.disabled;
    $('studioRemove').hidden = !draft.photo;
  }

  function addOption(container, group, key, data) {
    const option = document.createElement('label');
    option.className = 'studio-option';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = group;
    radio.value = key;
    const caption = document.createElement('span');
    caption.className = 'studio-choice';
    caption.textContent = data.name;
    if (data.main) caption.style.setProperty('--swatch', data.main);
    if (data.file) caption.style.setProperty('--scene', `url('${TK + data.file}')`);
    option.append(radio, caption);
    container.append(option);
  }

  Object.entries(certificateDesign.colors).forEach(([key, data]) => addOption(palettes, 'color', key, data));
  Object.entries(certificateDesign.scenes).forEach(([key, data]) => addOption(photos, 'scene', key, data));
  addOption(layouts, 'layout', 'frame', { name: 'Фото в рамке' });
  addOption(layouts, 'layout', 'full', { name: 'На весь фон' });

  function resetUpload() {
    upload += 1;
    file.value = '';
    status.textContent = '';
    apply.disabled = false;
  }

  dialog.addEventListener('change', (event) => {
    const { name, value } = event.target;
    if (!['color', 'scene', 'layout'].includes(name)) return;
    if (name === 'scene') {
      resetUpload();
      draft.photo = '';
      if (value === 'plain') draft.layout = 'frame';
    }
    draft[name] = value;
    updatePreview();
  });

  file.addEventListener('change', async () => {
    const selected = file.files[0];
    if (!selected) return;
    const request = ++upload;
    status.textContent = '';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) || selected.size > 10 * 1024 * 1024) {
      status.textContent = 'Выберите JPG, PNG или WebP до 10 МБ.';
      apply.disabled = false;
      file.value = '';
      return;
    }
    apply.disabled = true;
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
      draft.photo = canvas.toDataURL('image/jpeg', 0.84);
      status.textContent = 'Фото добавлено.';
      updatePreview();
    } catch {
      if (request === upload) {
        status.textContent = 'Не удалось открыть фото. Попробуйте другой файл.';
        file.value = '';
      }
    } finally {
      URL.revokeObjectURL(url);
      if (request === upload) apply.disabled = false;
    }
  });

  $('studioRemove').addEventListener('click', () => {
    resetUpload();
    draft.photo = '';
    updatePreview();
    file.focus();
  });
  $('openDesignStudio').addEventListener('click', () => {
    draft = { ...(custom || certificateDesign.defaults) };
    $('studioScroll').scrollTop = 0;
    dialog.showModal();
    updatePreview();
  });
  dialog.addEventListener('close', resetUpload);
  $('studioClose').addEventListener('click', () => dialog.close());
  $('studioCancel').addEventListener('click', () => dialog.close());
  apply.addEventListener('click', () => {
    custom = { ...draft };
    saved.hidden = false;
    $('openDesignStudio').textContent = 'Редактировать свой дизайн';
    onApply(custom);
    dialog.close();
  });
  saved.addEventListener('click', () => onSelect());
}
