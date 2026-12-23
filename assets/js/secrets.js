/**
 * The site's secrets: the Run box on the Secrets page, and what its words
 * set going on every page.
 * @license GPL-3.0-or-later
 */
import { motionIsOn } from './motion.js';

const STORAGE_KEY_FISH = 'fish';
const STORAGE_KEY_SNOW = 'snow';
const BUBBLES = 20;
const WIDE = window.matchMedia('(min-width: 75rem)');
const SAID = {
  empty: 'Type a secret word first.',
  unknown: 'Nothing happened. Try other words, or open a hint.',
  freed: 'Wanda is free! She swims behind every page until you call her back.',
  still:
    'Wanda is free, but she keeps still while Motion is off. Turn Motion on and she swims.',
  narrow:
    'Wanda is free! She only swims on wide screens, so here she stays in her picture.',
  back: 'Wanda is back home.',
  wrap: `Here is some bubble wrap, with ${BUBBLES} bubbles to pop.`,
  popped: `All ${BUBBLES} popped!`,
  away: 'The bubble wrap is put away.',
  snowing: 'It is snowing behind every page, until you stop it.',
  snowStill: 'The snow waits while Motion is off. Turn Motion on and it falls.',
  snowNarrow: 'It only snows on wide screens, so the sky stays clear here.',
  snowStopped: 'The snow has stopped.',
  snowFailed: 'The snow could not load. Check your connection and try again.',
};
const FISH_BUTTON = { free: 'Free the fish', back: 'Call Wanda back' };
const WRAP_BUTTON = { next: 'Pop the next one', fresh: 'Get a new sheet' };
const DESKTOP_BUTTON = { show: 'Show desktop', back: 'Bring the page back' };
const SNOW_BUTTON = { start: 'Let it snow', stop: 'Stop the snow' };
const SNOW_FLAKES = 80;
const SNOW_STEP_MS = 33;
const SECRETS = new Map([
  ['free the fish', () => _setFish(true)],
  ['pop', _openWrap],
  ['let it snow', () => _setSnow(true)],
]);

let _fishFree = false;
let _snowOn = false;
let _snowReady = null;
let _snowFalling = false;
let _snowedAt = 0;

function _isSaved(key) {
  try {
    return localStorage.getItem(key) !== null;
  } catch (error) {
    console.warn('[Secrets] Could not read a saved secret:', error);
    return false;
  }
}

function _save(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch (error) {
    console.warn('[Secrets] Could not save a secret:', error);
  }
}

function _useFish(free) {
  _fishFree = free;
  let layer = document.querySelector('.wanda');
  if (free && !layer) {
    layer = document.createElement('div');
    layer.className = 'wanda';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div><div><span></span></div></div>';
    layer.hidden = !motionIsOn();
    document.body.prepend(layer);
  } else if (!free) {
    layer?.remove();
  }
  const picture = document.getElementById('run-fish');
  if (picture) picture.hidden = !free;
  for (const button of document.querySelectorAll('.fish-button')) {
    button.textContent = free ? FISH_BUTTON.back : FISH_BUTTON.free;
  }
}

function _say(text) {
  document.getElementById('run-said').textContent = text;
}

function _setFish(free) {
  _useFish(free);
  _save(STORAGE_KEY_FISH, free ? 'free' : null);
  if (!free) _say(SAID.back);
  else if (!WIDE.matches) _say(SAID.narrow);
  else _say(motionIsOn() ? SAID.freed : SAID.still);
}

// Snowstorm is a script from 2003 that sets its names on the window, so it is
// fetched only once snow is due.
function _loadSnow() {
  _snowReady ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('./borrowed/snowstorm.js', import.meta.url);
    script.addEventListener('load', () => {
      _makeSnow(window.snowStorm);
      resolve();
    });
    script.addEventListener('error', () => {
      _snowReady = null;
      script.remove();
      reject(new Error('snowstorm.js did not load'));
    });
    document.head.append(script);
  });
  return _snowReady;
}

function _makeSnow(storm) {
  const layer = document.createElement('div');
  layer.className = 'snow';
  layer.setAttribute('aria-hidden', 'true');
  document.body.prepend(layer);
  Object.assign(storm, {
    targetElement: layer,
    flakeBottom: layer.offsetHeight,
    flakesMax: SNOW_FLAKES,
    flakesMaxActive: SNOW_FLAKES,
    followMouse: false,
    freezeOnBlur: false,
  });
  storm.start();
  // Its own timer runs faster on a faster screen, so _snowStep takes over.
  storm.freeze();
  for (const flake of storm.flakes) {
    // Its own wind can cross the window in 4 seconds. This is a light one.
    flake.setVelocities = () => {
      flake.vX = 0.2 + Math.random() * 0.4;
      flake.vY = 0.6 + Math.random() * 0.6;
    };
    flake.setVelocities();
    flake.y = Math.random() * layer.offsetHeight;
    flake.refresh();
  }
}

function _fitSnow() {
  if (!_snowFalling) return;
  const layer = document.querySelector('.snow');
  window.snowStorm.flakeBottom = layer.offsetHeight;
  window.snowStorm.resizeHandler();
}

function _snowStep(now) {
  if (document.querySelector('.snow').hidden) {
    _snowFalling = false;
    return;
  }
  // The 2 ms let a 60 Hz screen take every second frame.
  if (now - _snowedAt >= SNOW_STEP_MS - 2) {
    _snowedAt = now;
    window.snowStorm.snow();
  }
  requestAnimationFrame(_snowStep);
}

const _snowMayFall = () => _snowOn && motionIsOn() && WIDE.matches;

async function _useSnow(on) {
  _snowOn = on;
  const stop = document.getElementById('run-snow');
  if (stop) stop.hidden = !on;
  for (const button of document.querySelectorAll('.snow-button')) {
    button.textContent = on ? SNOW_BUTTON.stop : SNOW_BUTTON.start;
  }
  if (_snowMayFall()) await _loadSnow();
  const layer = document.querySelector('.snow');
  if (!layer) return;
  layer.hidden = !_snowMayFall();
  if (layer.hidden || _snowFalling) return;
  _snowFalling = true;
  _fitSnow();
  requestAnimationFrame(_snowStep);
}

async function _setSnow(on) {
  _save(STORAGE_KEY_SNOW, on ? 'falling' : null);
  try {
    await _useSnow(on);
  } catch (error) {
    console.warn('[Secrets] No snow:', error);
    _say(SAID.snowFailed);
    return;
  }
  if (!on) _say(SAID.snowStopped);
  else if (!WIDE.matches) _say(SAID.snowNarrow);
  else _say(motionIsOn() ? SAID.snowing : SAID.snowStill);
}

function _keepSnow(on = _snowOn) {
  _useSnow(on).catch((error) => console.warn('[Secrets] No snow:', error));
}

const _bubbles = () => [...document.querySelectorAll('#bubble-wrap div button')];

function _freshSheet() {
  const bubbles = Array.from({ length: BUBBLES }, (_, i) => {
    const bubble = document.createElement('button');
    bubble.type = 'button';
    bubble.setAttribute('aria-label', `Bubble ${i + 1}`);
    return bubble;
  });
  document.querySelector('#bubble-wrap div').replaceChildren(...bubbles);
  document.getElementById('wrap-next').textContent = WRAP_BUTTON.next;
  _say(SAID.wrap);
}

function _openWrap() {
  _freshSheet();
  document.getElementById('bubble-wrap').hidden = false;
  _bubbles()[0].focus();
}

function _pop(bubble) {
  const all = _bubbles();
  bubble.disabled = true;
  bubble.setAttribute('aria-label', `Bubble ${all.indexOf(bubble) + 1}, popped`);
  const popped = all.filter((one) => one.disabled).length;
  _say(popped < BUBBLES ? `${popped} of ${BUBBLES} popped.` : SAID.popped);
  if (popped === BUBBLES) {
    document.getElementById('wrap-next').textContent = WRAP_BUTTON.fresh;
  }
}

function _installWrap() {
  const wrap = document.getElementById('bubble-wrap');
  const next = document.getElementById('wrap-next');
  // A held key pops one bubble, not the whole sheet.
  wrap.addEventListener('keydown', (event) => {
    if (event.repeat && event.key !== 'Tab') event.preventDefault();
  });
  wrap.querySelector('div').addEventListener('click', (event) => {
    const bubble = event.target.closest('button');
    if (!bubble) return;
    const all = _bubbles();
    const at = all.indexOf(bubble);
    const after = [...all.slice(at + 1), ...all.slice(0, at)];
    // Focus goes first: a disabled button would drop it.
    const to = after.find((one) => !one.disabled) ?? next;
    to.focus({ preventScroll: event.detail > 0 });
    _pop(bubble);
  });
  next.addEventListener('click', () => {
    const bubble = _bubbles().find((one) => !one.disabled);
    if (bubble) _pop(bubble);
    else _freshSheet();
  });
  document.getElementById('wrap-away').addEventListener('click', () => {
    document.getElementById('run-word').focus();
    wrap.hidden = true;
    _say(SAID.away);
  });
  const open = document.getElementById('wrap-button');
  open.addEventListener('click', _openWrap);
  open.hidden = false;
}

function _installDesktop() {
  const button = document.getElementById('desktop-button');
  if (!button) return;
  const label = button.querySelector('span');
  const open = document.getElementById('desktop-open');
  let opener = null;
  const show = (from) => {
    opener = from;
    document.body.classList.add('show-desktop');
    label.textContent = DESKTOP_BUTTON.back;
    label.classList.remove('a11y-sr-only');
    button.title = '';
    button.focus({ preventScroll: true });
  };
  const back = () => {
    document.body.classList.remove('show-desktop');
    label.textContent = DESKTOP_BUTTON.show;
    label.classList.add('a11y-sr-only');
    button.title = DESKTOP_BUTTON.show;
    opener.focus({ preventScroll: true });
    opener = null;
  };
  button.addEventListener('click', () => (opener ? back() : show(button)));
  open?.addEventListener('click', () => show(open));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && opener) back();
  });
  button.hidden = false;
  if (open) open.hidden = false;
}

function _installRunBox() {
  const box = document.getElementById('run-box');
  if (!box) return;
  const field = document.getElementById('run-word');
  box.addEventListener('submit', (event) => {
    event.preventDefault();
    const word = field.value.trim().toLowerCase().replace(/\s+/g, ' ');
    const secret = SECRETS.get(word);
    if (secret) secret();
    else _say(word ? SAID.unknown : SAID.empty);
  });
  for (const button of document.querySelectorAll('.fish-button')) {
    button.addEventListener('click', () => {
      _setFish(!_fishFree);
      if (button.closest('[hidden]')) field.focus();
    });
    button.hidden = false;
  }
  for (const button of document.querySelectorAll('.snow-button')) {
    button.addEventListener('click', () => {
      _setSnow(!_snowOn);
      if (button.closest('[hidden]')) field.focus();
    });
    button.hidden = false;
  }
  _installWrap();
  box.hidden = false;
}

_useFish(_isSaved(STORAGE_KEY_FISH));
_keepSnow(_isSaved(STORAGE_KEY_SNOW));
_installRunBox();
_installDesktop();
document.addEventListener('motionchange', () => _keepSnow());
WIDE.addEventListener('change', () => _keepSnow());
window.addEventListener('resize', _fitSnow);
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  _useFish(_isSaved(STORAGE_KEY_FISH));
  _keepSnow(_isSaved(STORAGE_KEY_SNOW));
});
