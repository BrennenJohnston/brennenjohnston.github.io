/**
 * The clock under the music player, on wide screens only. CoolClock draws the
 * face, and the words under it round the time to five minutes.
 * @license GPL-3.0-or-later
 */
import { motionIsOn } from './motion.js';

const WIDE = window.matchMedia('(min-width: 75rem)');
const SECOND_MS = 1000;
const MINUTE_MS = 60000;
// Twice the size it shows at, so that it stays sharp when the page is zoomed.
const DRAWN_RADIUS = 160;
// Firefox redraws so much for each tick that scrolling stutters, so there the
// clock changes once a minute.
const IS_FIREFOX = CSS.supports('-moz-appearance', 'none');
const HOURS =
  'twelve one two three four five six seven eight nine ten eleven'.split(' ');
const FIVES = ['', 'Five', 'Ten', 'Quarter', 'Twenty', 'Twenty-five', 'Half'];

let _clockReady = null;

/** The time in words, to the nearest five minutes: "Ten past four". */
export function timeInWords(hour, minute) {
  const fives = Math.round(minute / 5);
  const named = HOURS[(hour + (fives > 6 ? 1 : 0)) % 12];
  if (fives % 12 === 0) {
    return `${named[0].toUpperCase()}${named.slice(1)} o'clock`;
  }
  return fives > 6
    ? `${FIVES[12 - fives]} to ${named}`
    : `${FIVES[fives]} past ${named}`;
}

function _tellTime(hour, minute) {
  const exact = new Date(2000, 0, 1, hour, minute).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  const label = `Clock face: ${exact}`;
  if (this.canvas.getAttribute('aria-label') === label) return;
  this.canvas.setAttribute('aria-label', label);
  document.getElementById('clock-words').textContent = timeInWords(
    hour,
    minute,
  );
}

function _hasSecondHand() {
  return motionIsOn() && !IS_FIREFOX;
}

async function _makeClock() {
  await import('./borrowed/coolclock.js');
  // Its own nextTick gives setTimeout a line of text to run as code.
  window.CoolClock.prototype.nextTick = function () {
    const wait = this.tickDelay - (Date.now() % this.tickDelay);
    this.tickTimeout = setTimeout(() => this.tick(), wait);
  };
  window.CoolClock.prototype.extraRender = _tellTime;
  const clock = new window.CoolClock({
    canvasId: 'clock-face',
    displayRadius: DRAWN_RADIUS,
    showSecondHand: _hasSecondHand(),
  });
  clock.canvas.removeAttribute('style');
  document.querySelector('.clock').hidden = false;
  return clock;
}

async function _useClock() {
  if (!WIDE.matches && !_clockReady) return;
  _clockReady ??= _makeClock();
  const clock = await _clockReady;
  clock.stop();
  clock.showSecondHand = _hasSecondHand();
  clock.tickDelay = clock.showSecondHand ? SECOND_MS : MINUTE_MS;
  if (WIDE.matches) clock.start();
}

if (document.getElementById('clock-face')) {
  _useClock();
  document.addEventListener('motionchange', _useClock);
  WIDE.addEventListener('change', _useClock);
}
