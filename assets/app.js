/* ------------------------------------------------------------------ */
/* Stepper — drives every animation on the site.                       */
/*                                                                     */
/* Each page supplies a list of steps. A step has a title, a caption   */
/* body, and an apply() that mutates the stage for that step. Steps    */
/* must be idempotent and safe to run out of order, because prev/reset */
/* replays from step 0 rather than trying to invert the last apply.    */
/* ------------------------------------------------------------------ */

class Stepper {
  constructor(opts) {
    this.steps = opts.steps || [];
    this.reset0 = opts.reset || (() => {});
    this.delay = opts.delay || 1900;
    this.i = -1;
    this.timer = null;

    this.elDots = document.querySelector(opts.dots || '#dots');
    this.elTitle = document.querySelector(opts.title || '#stepTitle');
    this.elBody = document.querySelector(opts.body || '#stepBody');
    this.bPlay = document.querySelector(opts.play || '#bPlay');
    this.bNext = document.querySelector(opts.next || '#bNext');
    this.bPrev = document.querySelector(opts.prev || '#bPrev');
    this.bReset = document.querySelector(opts.resetBtn || '#bReset');

    this.buildDots();

    if (this.bPlay) this.bPlay.addEventListener('click', () => this.toggle());
    if (this.bNext) this.bNext.addEventListener('click', () => { this.pause(); this.next(); });
    if (this.bPrev) this.bPrev.addEventListener('click', () => { this.pause(); this.prev(); });
    if (this.bReset) this.bReset.addEventListener('click', () => { this.pause(); this.reset(); });

    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); this.pause(); this.next(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.pause(); this.prev(); }
      if (e.key === ' ') { e.preventDefault(); this.toggle(); }
    });

    this.reset();
  }

  buildDots() {
    if (!this.elDots) return;
    this.elDots.innerHTML = '';
    this.steps.forEach((_, k) => {
      const d = document.createElement('div');
      d.className = 'dot';
      d.title = `Step ${k + 1}`;
      d.addEventListener('click', () => { this.pause(); this.goto(k); });
      this.elDots.appendChild(d);
    });
  }

  /* Replay from the beginning up to n so every step's apply() has run
     in order. Cheap here, and removes the need for undo logic. */
  goto(n) {
    n = Math.max(-1, Math.min(n, this.steps.length - 1));
    this.reset0();
    for (let k = 0; k <= n; k++) this.steps[k].apply();
    this.i = n;
    this.paint();
  }

  next() {
    if (this.i >= this.steps.length - 1) { this.pause(); return; }
    this.i++;
    this.steps[this.i].apply();
    this.paint();
  }

  prev() { this.goto(this.i - 1); }

  reset() { this.goto(-1); }

  paint() {
    if (this.elDots) {
      [...this.elDots.children].forEach((d, k) => {
        d.classList.toggle('on', k === this.i);
        d.classList.toggle('done', k < this.i);
      });
    }
    const s = this.steps[this.i];
    if (this.elTitle) this.elTitle.textContent = s ? s.title : 'Ready';
    if (this.elBody) this.elBody.innerHTML = s ? s.body : 'Press <strong>Play</strong> to walk through it, or use the arrow keys to step at your own pace.';
    if (this.bPrev) this.bPrev.disabled = this.i < 0;
    if (this.bNext) this.bNext.disabled = this.i >= this.steps.length - 1;
  }

  toggle() { this.timer ? this.pause() : this.play(); }

  play() {
    if (this.i >= this.steps.length - 1) this.reset();
    this.setPlayLabel(true);
    const tick = () => {
      this.next();
      if (this.i >= this.steps.length - 1) { this.pause(); return; }
      this.timer = setTimeout(tick, this.delay);
    };
    this.timer = setTimeout(tick, 260);
  }

  pause() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.setPlayLabel(false);
  }

  setPlayLabel(playing) {
    if (this.bPlay) this.bPlay.textContent = playing ? 'Pause' : 'Play';
  }

  /* Swap in a different step list (used by scenario switchers). */
  load(steps) {
    this.pause();
    this.steps = steps;
    this.buildDots();
    this.reset();
  }
}

/* Highlight the current page in the top nav. */
document.addEventListener('DOMContentLoaded', () => {
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.topbar nav a').forEach((a) => {
    if (a.getAttribute('href') === here) a.classList.add('on');
  });
});
