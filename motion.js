'use strict';

const products = JSON.parse(document.getElementById('product-data').textContent);
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const body = document.body;
const heroCopy = document.getElementById('hero-copy');
const wallVideo = document.getElementById('wall-video');
let scrollFrame = 0;
let wallReady = false;
let displayedProgress = 0;
let lastFrameTime = 0;
const mobileWallQuery = window.matchMedia('(max-width: 760px), (pointer: coarse)');
const wallSequence = createWallSequence(document.getElementById('wall-sequence'), scheduleWall);
let sequenceActive = false;
let paintElapsed = 0;
let cinematicProgress = 0;
const paintDurationMilliseconds = 8000;
const wallMedia = document.querySelector('.wall-media');

function startWallPlayback() {
  if (sequenceActive || motionPreference.matches || !wallVideo.getAttribute('src')) return;
  // Muted inline video paints itself; scrolling only moves the camera on the page.
  wallVideo.playbackRate = 0.65;
  wallVideo.play().then(scheduleWall).catch(() => {
    body.classList.add('media-failed');
  });
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function setNavigationHeight() {
  const nav = document.querySelector('.bar').getBoundingClientRect();
  document.documentElement.style.setProperty('--nav-height', `${Math.ceil(nav.height)}px`);
  document.documentElement.style.setProperty('--nav-bottom', `${Math.ceil(nav.bottom)}px`);
}

function configureWallRenderer() {
  // iPhone scrolling uses images, so no video-start gesture or preload is needed.
  sequenceActive = mobileWallQuery.matches && wallSequence.supported && !motionPreference.matches;
  body.classList.toggle('image-wall', sequenceActive);
  wallSequence.setActive(sequenceActive);
  if (sequenceActive || motionPreference.matches) {
    wallVideo.pause();
    if (wallVideo.getAttribute('src')) {
      wallVideo.removeAttribute('src');
      wallVideo.load();
      wallReady = false;
    }
    if (sequenceActive) body.classList.remove('media-failed');
  } else if (!wallVideo.getAttribute('src')) {
    wallVideo.src = wallVideo.dataset.src;
  }
  startWallPlayback();
  scheduleWall();
}

function updateWall(timestamp) {
  scrollFrame = 0;
  if (motionPreference.matches || body.classList.contains('media-failed')) {
    wallMedia.style.transform = 'none';
    return;
  }
  const elapsed = lastFrameTime ? Math.min(50, timestamp - lastFrameTime) : 16.7;
  lastFrameTime = timestamp;
  const pageRange = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const cameraTarget = clamp(scrollY / pageRange, 0, 1);
  // A slow pullback and small vertical pan make depth follow the reader's pace.
  cinematicProgress += (cameraTarget - cinematicProgress) * (1 - Math.exp(-elapsed / 240));
  const scale = 1.16 - cinematicProgress * 0.16;
  const pan = (1 - cinematicProgress) * 1.5;
  wallMedia.style.transform = `translateY(${pan}%) scale(${scale})`;
  wallMedia.dataset.cameraProgress = cinematicProgress.toFixed(4);

  if (sequenceActive) {
    // Start the phone timeline after its first frame arrives, without a video gesture.
    const frame = Number(document.getElementById('wall-sequence').dataset.frame ?? -1);
    if (frame >= 0) paintElapsed = Math.min(paintDurationMilliseconds, paintElapsed + elapsed);
    displayedProgress = paintElapsed / paintDurationMilliseconds;
    wallSequence.render(displayedProgress);
  } else if (wallReady && Number.isFinite(wallVideo.duration)) {
    displayedProgress = clamp(wallVideo.currentTime / wallVideo.duration, 0, 1);
  }
  document.getElementById('wall-progress').style.width = `${displayedProgress * 100}%`;
  body.classList.toggle('wall-complete', displayedProgress >= 0.9998);
  if (displayedProgress < 1 || Math.abs(cameraTarget - cinematicProgress) > 0.00015) {
    scheduleWall();
  } else {
    lastFrameTime = 0;
  }
}

function scheduleWall() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateWall);
}

wallVideo.addEventListener('loadeddata', () => { wallReady = true; startWallPlayback(); scheduleWall(); });
wallVideo.addEventListener('ended', scheduleWall);
wallVideo.addEventListener('seeked', scheduleWall);
wallVideo.addEventListener('error', () => {
  if (!sequenceActive) body.classList.add('media-failed');
  heroCopy.inert = false;
});
window.addEventListener('scroll', scheduleWall, { passive: true });
mobileWallQuery.addEventListener('change', configureWallRenderer);
window.addEventListener('resize', () => { setNavigationHeight(); scheduleWall(); });
if ('ResizeObserver' in window) {
  const resize = new ResizeObserver(() => { setNavigationHeight(); scheduleWall(); });
  resize.observe(document.querySelector('.bar'));
  resize.observe(document.getElementById('top'));
}

// Both dialogs use native focus trapping, Escape handling and backdrop behavior.
const detailsDialog = document.getElementById('details-dialog');
const packDialog = document.getElementById('pack-dialog');
const packVideo = document.getElementById('pack-video');
const packStill = document.getElementById('pack-still');
const packContents = document.getElementById('pack-contents');
const openingStatus = document.getElementById('opening-status');
const pauseButton = document.getElementById('pack-pause');
const replayButton = document.getElementById('pack-replay');
const skipButton = document.getElementById('pack-skip');
const soundButton = document.getElementById('pack-sound');
const flipButton = document.getElementById('pack-flip');
const packTurn = document.getElementById('pack-turn');
const backPhoto = document.getElementById('pack-back-photo');
let lastDetailsTrigger = null;
let lastPackTrigger = null;
let currentPack = null;

function syncDialogScrollLock() {
  body.classList.toggle('dialog-open', detailsDialog.open || packDialog.open);
}

function appendList(list, items) {
  list.replaceChildren();
  items.forEach((text) => {
    const item = document.createElement('li');
    item.textContent = text;
    list.appendChild(item);
  });
}

function closeOnBackdrop(dialog, event) {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
    dialog.close();
  }
}

function showDetails(key, trigger, labelOnly = false) {
  const product = products.find((item) => item.id === key);
  if (key !== 'zip' && !product) return;
  lastDetailsTrigger = trigger;
  const facts = document.getElementById('dialog-facts');
  const list = document.getElementById('dialog-list');
  facts.replaceChildren();
  detailsDialog.classList.toggle('showing-label', labelOnly);
  facts.hidden = !labelOnly;
  list.hidden = labelOnly;
  document.getElementById('dialog-tag').textContent = key === 'zip' ? '4 packs · 28 guided prompts' : '7g · 7 guided prompts';
  document.getElementById('dialog-title').textContent = key === 'zip' ? 'The Whole Zip' : product.name;
  document.getElementById('dialog-summary').textContent = labelOnly ? 'Read the Product Facts on the back of your pack.' : key === 'zip' ? 'All four focused packs, including their templates and examples, in one digital bundle.' : product.result;
  if (labelOnly) {
    const label = document.getElementById(`${key}-facts`).querySelector('.facts').cloneNode(true);
    const photo = document.createElement('img');
    photo.className = 'label-art';
    photo.src = `media/pack-${key}-back-unified-v6.jpg`;
    photo.alt = `${product.name} 7g pouch back with Product Facts`;
    photo.width = 1024;
    photo.height = 1536;
    facts.append(photo, label);
  } else {
    appendList(list, key === 'zip' ? products.map((item) => `${item.name} — ${item.subtitle} · 7 guided prompts`) : product.steps);
  }
  detailsDialog.showModal();
  detailsDialog.scrollTop = 0;
  syncDialogScrollLock();
}

function resetPackFace() {
  packTurn.classList.remove('is-back');
  packTurn.querySelector('.pack-front-face').setAttribute('aria-hidden', 'false');
  packTurn.querySelector('.pack-back-face').setAttribute('aria-hidden', 'true');
  flipButton.setAttribute('aria-pressed', 'false');
  flipButton.textContent = 'Flip to back ↻';
}

function revealPackContents(message = 'Your pack is open. Here’s what’s inside.') {
  packContents.hidden = false;
  flipButton.hidden = false;
  openingStatus.textContent = message;
  skipButton.hidden = true;
}

function showOpenedStill() {
  if (!currentPack) return;
  packVideo.pause();
  packVideo.hidden = true;
  packStill.src = `media/pack-${currentPack.id}-opened-aroma-v7.jpg`;
  packStill.alt = `${currentPack.name} 7g pouch opened to show the resource cards inside`;
  packStill.hidden = false;
  pauseButton.hidden = true;
  revealPackContents();
}

function playPack() {
  resetPackFace();
  flipButton.hidden = true;
  packStill.hidden = true;
  packVideo.hidden = false;
  pauseButton.hidden = false;
  pauseButton.textContent = 'Pause';
  packContents.hidden = true;
  skipButton.hidden = false;
  openingStatus.textContent = 'Ripping the seal and opening your pack…';
  const request = packVideo.play();
  if (request) {
    request.catch(() => {
      // Some mobile browsers require a second explicit play gesture.
      if (!packDialog.open) return;
      pauseButton.textContent = 'Play';
      openingStatus.textContent = 'Tap Play to open your pack, or see what’s inside now.';
    });
  }
}

function openPack(key, trigger) {
  const product = products.find((item) => item.id === key);
  if (!product) return;
  currentPack = product;
  resetPackFace();
  flipButton.hidden = true;
  backPhoto.src = `media/pack-${key}-back-unified-v6.jpg`;
  backPhoto.alt = `${product.name} 7g Product Facts back`;
  lastPackTrigger = trigger;
  document.getElementById('pack-title').textContent = product.name;
  document.getElementById('pack-category').textContent = product.category;
  document.getElementById('pack-result').textContent = product.result;
  document.getElementById('pack-template').textContent = product.template;
  appendList(document.getElementById('pack-outline'), product.steps);
  packVideo.poster = `media/pack-${key}-front-names-v4.jpg`;
  packStill.hidden = true;
  packVideo.hidden = false;
  replayButton.hidden = motionPreference.matches;
  packDialog.showModal();
  packDialog.scrollTop = 0;
  syncDialogScrollLock();
  if (motionPreference.matches) {
    showOpenedStill();
    return;
  }
  const source = `media/pack-${key}-open-aroma-v7.mp4`;
  if (packVideo.getAttribute('src') !== source) {
    packVideo.src = source;
  } else {
    packVideo.currentTime = 0;
  }
  playPack();
}

document.querySelectorAll('[data-open]').forEach((button) => {
  button.addEventListener('click', () => openPack(button.dataset.open, button));
});
document.querySelectorAll('[data-label]').forEach((button) => {
  button.addEventListener('click', () => showDetails(button.dataset.label, button, true));
});
document.querySelectorAll('[data-details]').forEach((button) => {
  button.addEventListener('click', () => showDetails(button.dataset.details, button));
});

document.getElementById('dialog-close').addEventListener('click', () => detailsDialog.close());
detailsDialog.addEventListener('click', (event) => closeOnBackdrop(detailsDialog, event));
detailsDialog.addEventListener('close', () => {
  syncDialogScrollLock();
  if (lastDetailsTrigger) lastDetailsTrigger.focus({ preventScroll: true });
});
document.getElementById('pack-close').addEventListener('click', () => packDialog.close());
packDialog.addEventListener('click', (event) => closeOnBackdrop(packDialog, event));
packDialog.addEventListener('close', () => {
  packVideo.pause();
  syncDialogScrollLock();
  if (lastPackTrigger) lastPackTrigger.focus({ preventScroll: true });
});
packVideo.addEventListener('ended', () => { pauseButton.hidden = true; revealPackContents(); });
packVideo.addEventListener('error', () => { if (packDialog.open) showOpenedStill(); });
// The pack opens from a tap, so its approved tear sound can play with the video.
// Keep the visitor's sound choice when they replay or open a different pack.
soundButton.addEventListener('click', () => {
  packVideo.muted = !packVideo.muted;
  soundButton.textContent = packVideo.muted ? 'Sound off' : 'Sound on';
  soundButton.setAttribute('aria-pressed', String(!packVideo.muted));
});
pauseButton.addEventListener('click', () => {
  if (packVideo.paused) {
    const request = packVideo.play();
    if (request) request.then(() => { pauseButton.textContent = 'Pause'; }).catch(() => showOpenedStill());
  } else {
    packVideo.pause();
    pauseButton.textContent = 'Play';
  }
});
replayButton.addEventListener('click', () => {
  packVideo.currentTime = 0;
  playPack();
});
skipButton.addEventListener('click', () => showOpenedStill());
flipButton.addEventListener('click', () => {
  const back = packTurn.classList.toggle('is-back');
  packTurn.querySelector('.pack-front-face').setAttribute('aria-hidden', String(back));
  packTurn.querySelector('.pack-back-face').setAttribute('aria-hidden', String(!back));
  flipButton.setAttribute('aria-pressed', String(back));
  flipButton.textContent = back ? 'Back to front ↻' : 'Flip to back ↻';
});

function applyMotionPreference() {
  body.classList.toggle('reduced-motion', motionPreference.matches);
  body.classList.toggle('motion-enabled', !motionPreference.matches);
  heroCopy.inert = false;
  if (motionPreference.matches) {
    wallVideo.pause();
    if (packDialog.open) {
      replayButton.hidden = true;
      showOpenedStill();
    }
  }
  configureWallRenderer();
}
motionPreference.addEventListener('change', applyMotionPreference);
setNavigationHeight();
applyMotionPreference();

// Layout preview only: no email endpoint, persistence, sending or subscription.
document.getElementById('f').addEventListener('submit', (event) => {
  event.preventDefault();
  document.getElementById('form-status').textContent = 'Thanks for previewing the signup. No email was saved or submitted, and no subscription was created.';
});
