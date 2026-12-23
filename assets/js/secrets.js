/**
 * The site's secrets: the Run box on the Secrets page, and what its words
 * set going on every page.
 * @license GPL-3.0-or-later
 */
import { motionIsOn } from './motion.js';

const STORAGE_KEY_FISH = 'fish';
const FISH_WORDS = 'free the fish';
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
};
const FISH_BUTTON = { free: 'Free the fish', back: 'Call Wanda back' };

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

function _installRunBox() {
  const box = document.getElementById('run-box');
  if (!box) return;
  const field = document.getElementById('run-word');
  box.addEventListener('submit', (event) => {
    event.preventDefault();
    const word = field.value.trim().toLowerCase().replace(/\s+/g, ' ');
    if (word === FISH_WORDS) _setFish(true);
    else _say(word ? SAID.unknown : SAID.empty);
  });
  for (const button of document.querySelectorAll('.fish-button')) {
    button.addEventListener('click', () => _setFish(!_fishFree));
    button.hidden = false;
  }
  box.hidden = false;
}

_useFish(_savedFish());
_installRunBox();
window.addEventListener('pageshow', (event) => {
  if (event.persisted) _useFish(_savedFish());
});
