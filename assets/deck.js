(() => {
  'use strict';

  const root = document.documentElement;
  const slides = Array.from(document.querySelectorAll('.slide'));
  const links = Array.from(document.querySelectorAll('.slide-index a'));
  const stage = document.getElementById('stage');
  const counter = document.getElementById('counter');
  const announcement = document.getElementById('announcement');
  const previous = document.getElementById('previous');
  const next = document.getElementById('next');
  const photoDialog = document.getElementById('photo-dialog');
  const creditsDialog = document.getElementById('credits-dialog');
  const folder = document.getElementById('photo-folder');
  const presentButton = document.getElementById('present');
  const presentLabel = document.getElementById('present-label');
  const slideNumber = number => String(number).padStart(2, '0');
  const lastIndex = slides.length - 1;
  let current = 0;

  function render(index, announce = true) {
    current = Math.max(0, Math.min(index, lastIndex));
    for (const [i, slide] of slides.entries()) {
      slide.hidden = i !== current;
      if (i === current) {
        links[i].setAttribute('aria-current', 'step');
      } else {
        links[i].removeAttribute('aria-current');
      }
    }
    const title = slides[current].dataset.title;
    const countText = 'Slide ' + slideNumber(current + 1) + ' / ' + slideNumber(slides.length);
    counter.textContent = countText;
    document.querySelector('.present-count').textContent = countText + ' · ' + title;
    previous.disabled = current === 0;
    next.textContent = current === lastIndex ? 'Back to start' : 'Next slide';
    if (announce) {
      announcement.textContent = countText + '. ' + title;
    }
  }

  function indexFromHash() {
    return slides.findIndex(slide => '#' + slide.id === location.hash);
  }

  function goTo(index) {
    if (index < 0 || index > lastIndex || index === current) return;
    const scrolledPastTitle = stage.getBoundingClientRect().top < -40;
    history.pushState(null, '', '#' + slides[index].id);
    render(index);
    if (scrolledPastTitle) stage.scrollIntoView({block: 'start'});
  }

  function restoreLocation() {
    const hashIndex = indexFromHash();
    if (hashIndex >= 0 || location.hash === '') render(Math.max(hashIndex, 0));
  }

  for (const [i, link] of links.entries()) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button > 0) return;
      event.preventDefault();
      goTo(i);
    });
  }
  previous.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current === lastIndex ? 0 : current + 1));
  window.addEventListener('popstate', restoreLocation);
  window.addEventListener('hashchange', restoreLocation);

  function setPresentation(active) {
    root.classList.toggle('presenting', active);
    presentButton.setAttribute('aria-pressed', String(active));
    presentLabel.textContent = active ? 'Exit presentation' : (document.fullscreenEnabled ? 'Full screen' : 'Present');
  }
  presentButton.addEventListener('click', async () => {
    const active = root.classList.contains('presenting');
    if (active) {
      if (document.fullscreenElement) {
        try { await document.exitFullscreen(); } catch { /* The browser may have already exited. */ }
      }
      setPresentation(false);
      return;
    }
    if (document.fullscreenEnabled) {
      try { await root.requestFullscreen(); } catch { /* Embedded views can still use the presentation layout. */ }
    }
    setPresentation(true);
    window.scrollTo(0, 0);
  });
  document.addEventListener('fullscreenchange', () => setPresentation(Boolean(document.fullscreenElement)));

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (photoDialog.open || creditsDialog.open || event.target.closest?.('input, select, textarea, [contenteditable="true"]')) return;
    const keys = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: lastIndex};
    if (Object.hasOwn(keys, event.key)) {
      event.preventDefault();
      goTo(keys[event.key]);
    } else if (event.key === 'Escape' && !document.fullscreenElement) {
      setPresentation(false);
    }
  });

  let touchStart = null;
  stage.addEventListener('touchstart', event => {
    if (event.touches.length !== 1 || event.target.closest('a,button,select,label')) {
      touchStart = null;
      return;
    }
    touchStart = {x: event.touches[0].clientX, y: event.touches[0].clientY};
  }, {passive: true});
  stage.addEventListener('touchcancel', () => { touchStart = null; }, {passive: true});
  stage.addEventListener('touchend', event => {
    if (!touchStart || event.changedTouches.length !== 1) return;
    const released = event.changedTouches[0];
    const horizontal = released.clientX - touchStart.x;
    const vertical = released.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(horizontal) >= 55 && Math.abs(vertical) < Math.abs(horizontal) * 0.55) {
      goTo(current + (horizontal < 0 ? 1 : -1));
    }
  }, {passive: true});

  function updateUploadLink() {
    document.getElementById('upload-link').href =
      'https://github.com/Coalbee/mwobs-operations-highlights/upload/main/photos/' + encodeURIComponent(folder.value);
  }
  document.getElementById('open-photos').addEventListener('click', () => {
    folder.value = slides[current].dataset.key;
    updateUploadLink();
    photoDialog.showModal();
  });
  folder.addEventListener('change', updateUploadLink);
  document.getElementById('open-credits').addEventListener('click', () => creditsDialog.showModal());
  for (const closeButton of document.querySelectorAll('.close-dialog')) {
    closeButton.addEventListener('click', () => closeButton.closest('dialog').close());
  }

  function readableFilename(path) {
    const stem = path.split('/').pop().replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]+/, '');
    const words = stem.replace(/[-_]+/g, ' ').trim();
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  function makeGallery(slide, photos) {
    const figure = slide.querySelector('figure');
    const captionText = figure.querySelector('.caption-text');
    let picker;
    let selected = 0;
    let requestNumber = 0;

    function show(index) {
      const photo = photos[index];
      const source = photo.path.split('/').map(encodeURIComponent).join('/');
      const caption = photo.caption || readableFilename(photo.path) || slide.dataset.title;
      const request = ++requestNumber;
      const image = new Image();
      image.className = 'photo';
      image.alt = photo.alt || caption;
      image.onload = () => {
        if (request !== requestNumber) return;
        const old = figure.querySelector('.photo');
        if (old) old.replaceWith(image); else figure.prepend(image);
        const drawing = figure.querySelector('.diagram');
        if (drawing) drawing.hidden = true;
        const pin = figure.querySelector('.pin');
        if (pin) pin.hidden = !photo.location;
        captionText.textContent = caption;
        selected = index;
        if (picker) picker.value = String(index);
      };
      image.onerror = () => {
        if (request !== requestNumber) return;
        if (picker) picker.value = String(selected);
        announcement.textContent = 'This photo could not be loaded.';
      };
      image.src = source;
    }

    if (photos.length > 1) {
      const label = document.createElement('label');
      label.className = 'gallery-picker';
      picker = document.createElement('select');
      picker.setAttribute('aria-label', 'Choose a photo for ' + slide.dataset.title);
      for (const [i, photo] of photos.entries()) {
        const option = document.createElement('option');
        option.value = String(i);
        option.textContent = 'Photo ' + (i + 1) + ' of ' + photos.length;
        option.title = photo.caption || readableFilename(photo.path);
        picker.append(option);
      }
      picker.addEventListener('change', () => show(Number(picker.value)));
      label.append(picker);
      figure.append(label);
    }
    show(0);
  }

  async function loadPhotos() {
    if (location.protocol === 'file:') return;
    try {
      const response = await fetch('gallery.json');
      if (!response.ok) return;
      const photos = await response.json();
      for (const slide of slides) {
        const folder = 'photos/' + slide.dataset.key + '/';
        const entries = photos.filter(photo => typeof photo.path === 'string' &&
          photo.path.startsWith(folder) && !photo.path.slice(folder.length).includes('/') &&
          /\.(jpe?g|png|webp|avif)$/i.test(photo.path));
        if (entries.length) makeGallery(slide, entries);
      }
    } catch {
      // A source checkout served without Jekyll still has every slide and its default illustration.
    }
  }

  render(Math.max(indexFromHash(), 0), false);
  setPresentation(false);
  root.classList.add('enhanced');
  loadPhotos();
})();
