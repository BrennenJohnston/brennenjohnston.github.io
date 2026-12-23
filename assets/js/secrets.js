/**
 * The site's secrets: the Run box on the Secrets page, and what its words
 * set going on every page.
 * @license GPL-3.0-or-later
 */
import { motionIsOn } from './motion.js';

const STORAGE_KEY_FISH = 'fish';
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
};
const FISH_BUTTON = { free: 'Free the fish', back: 'Call Wanda back' };
const WRAP_BUTTON = { next: 'Pop the next one', fresh: 'Get a new sheet' };
const DESKTOP_BUTTON = { show: 'Show desktop', back: 'Bring the page back' };
const SECRETS = new Map([
  ['free the fish', () => _setFish(true)],
  ['pop', _openWrap],
]);

let _fishFree = false;

function _savedFish() {
  try {
    return localStorage.getItem(STORAGE_KEY_FISH) === 'free';
  } catch (error) {
    console.warn('[Secrets] Could not read whether the fish is free:', error);
    return false;
  }
}

function _saveFish(free) {
  try {
    if (free) localStorage.setItem(STORAGE_KEY_FISH, 'free');
    else localStorage.removeItem(STORAGE_KEY_FISH);
  } catch (error) {
    console.warn('[Secrets] Could not save whether the fish is free:', error);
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
  _saveFish(free);
  if (!free) _say(SAID.back);
  else if (!WIDE.matches) _say(SAID.narrow);
  else _say(motionIsOn() ? SAID.freed : SAID.still);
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
    button.addEventListener('click', () => _setFish(!_fishFree));
    button.hidden = false;
  }
  _installWrap();
  box.hidden = false;
}

_useFish(_savedFish());
_installRunBox();
_installDesktop();
window.addEventListener('pageshow', (event) => {
  if (event.persisted) _useFish(_savedFish());
});
