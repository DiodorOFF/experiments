const get = id => document.getElementById(id);
const film = get('film'), stage = get('stage'), play = get('play'), sound = get('sound');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const views = {original: get('photo'), color: get('colorPhoto'), animation: film};

function syncPlayback() {
  play.classList.toggle('playing', !film.paused);
  play.querySelector('span').textContent = film.ended ? 'Повторити' : film.paused ? 'Відтворити' : 'Пауза';
  sound.textContent = film.muted ? 'Увімкнути звук' : 'Вимкнути звук';
}

function resume() {
  film.play().catch(syncPlayback);
}

function showView(mode) {
  const animated = mode === 'animation';
  for (const [id, element] of Object.entries(views)) {
    element.hidden = id !== mode;
    get(id).setAttribute('aria-pressed', id === mode);
  }
  play.hidden = sound.hidden = !animated;
  get('expand').hidden = !document.fullscreenEnabled && (!animated || !film.webkitEnterFullscreen);
  if (!animated) {
    film.pause();
    if (film.currentTime) film.currentTime = 0;
  } else {
    if (!film.poster) film.poster = views.color.currentSrc || views.color.src;
    if (!reduced.matches) resume();
  }
}

for (const id of Object.keys(views)) get(id).onclick = () => showView(id);
film.onplay = film.onpause = film.onended = film.onvolumechange = syncPlayback;
play.onclick = () => film.paused ? resume() : film.pause();
sound.onclick = () => { film.muted = !film.muted; };
get('expand').onclick = () => {
  if (document.fullscreenEnabled) stage.requestFullscreen();
  else film.webkitEnterFullscreen();
};
stage.onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (!film.hidden) play.click();
};
showView('original');
syncPlayback();

const hint = get('memory-hint');
if (hint) {
  const still = views.original.cloneNode();
  still.removeAttribute('id');
  still.hidden = false;
  still.loading = 'lazy';
  hint.append(still);
  hint.insertAdjacentHTML('beforeend', `
    <p>Знайому сцену ми щоразу подумки збираємо заново. З роками в ній може зберегтися найменший рух, а от колір чи форма предмета вже вислизають.</p>
    <p>Схожу різницю вдалося <a href="https://www.nature.com/articles/s41467-021-23288-5">виміряти в експерименті з малюнками й фотографіями</a>. Через два дні учасники швидше згадували, чи була на зображенні жива істота, ніж те, чи був перед ними малюнок або знімок.</p>
  `);
}
