/**
 * The Motion switch. Unlike sounds, it starts on unless the device asks
 * otherwise. It shows or hides the layers of bubbles and of the freed fish,
 * which move only while they show.
 * @license GPL-3.0-or-later
 */
import { soundsStartOn } from './sound.js';

const STORAGE_KEY_MOTION = 'motion';
const MOTION_TEXT = { on: 'Motion: on', off: 'Motion: off' };
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
const MORE_CONTRAST = window.matchMedia('(prefers-contrast: more)');
const FORCED_COLORS = window.matchMedia('(forced-colors: active)');

let _motionOn = false;

/** Whether things on the page may move just now. */
export function motionIsOn() {
  return _motionOn;
}

function _motionStartsOn(saved) {
  return soundsStartOn({
    saved,
    reducedMotion: REDUCED_MOTION.matches,
    moreContrast: MORE_CONTRAST.matches,
    forcedColors: FORCED_COLORS.matches,
    forcedColorsCounts: true,
  });
}

function _savedMotion() {
  try {
    return localStorage.getItem(STORAGE_KEY_MOTION);
  } catch (error) {
    console.warn('[Motion] Could not read the motion setting:', error);
    return null;
  }
}

// Only a choice that differs from what the device asks for is kept, so a
// reader who asks the device for less motion later gets it here too.
function _saveMotion(on) {
  try {
    if (on === _motionStartsOn(null)) {
      localStorage.removeItem(STORAGE_KEY_MOTION);
    } else {
      localStorage.setItem(STORAGE_KEY_MOTION, on ? 'on' : 'off');
    }
  } catch (error) {
    console.warn('[Motion] Could not save the motion setting:', error);
  }
}

function _useMotion(on) {
  _motionOn = on;
  for (const layer of document.querySelectorAll('.bubbles, .wanda')) {
    layer.hidden = !on;
  }
  document.dispatchEvent(new Event('motionchange'));
  const button = document.getElementById('motion-switch');
  if (!button) return;
  button.querySelector('span').textContent = on
    ? MOTION_TEXT.on
    : MOTION_TEXT.off;
  button.hidden = false;
}

function _startMotion() {
  _useMotion(_motionStartsOn(_savedMotion()));
}

_startMotion();
document.getElementById('motion-switch')?.addEventListener('click', () => {
  _useMotion(!_motionOn);
  _saveMotion(_motionOn);
});
for (const wish of [REDUCED_MOTION, MORE_CONTRAST, FORCED_COLORS]) {
  wish.addEventListener('change', _startMotion);
}
// Back can show a page the browser kept as it was, from before the choice
// was changed on a later page.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) _startMotion();
});
