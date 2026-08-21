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

/* ------------------------------------------------------------------ */
/* Site map. This array is the single source of truth for concept      */
/* order, the numbering shown on each page, the grouped nav panel and  */
/* the prev/next links — so adding a page means editing one line here  */
/* rather than touching every file. Network comes first deliberately:  */
/* it is the spine the later concepts hang off.                        */
/* ------------------------------------------------------------------ */

const CONCEPTS = [
  { f: 'firewall-policy.html', s: 'Firewall policy',   t: 'Firewall policy architecture',     g: 'Network' },
  { f: 'segmentation.html',    s: 'Segmentation',      t: 'Segmentation',                     g: 'Network' },
  { f: 'ips-ids.html',         s: 'IPS and IDS',       t: 'IPS and IDS',                      g: 'Network' },
  { f: 'load-balancing.html',  s: 'Load balancing',    t: 'Load balancing and TLS termination', g: 'Network' },
  { f: 'tls-inspection.html',  s: 'TLS inspection',    t: 'TLS inspection',                   g: 'Network' },
  { f: 'waf.html',             s: 'WAF',               t: 'Web application firewall',         g: 'Application' },
  { f: 'ddos.html',            s: 'DDoS defence',      t: 'DDoS defence',                     g: 'Availability' },
  { f: 'cloud-network.html',   s: 'Cloud network',     t: 'Cloud network security',           g: 'Cloud' },
  { f: 'iam.html',             s: 'IAM evaluation',    t: 'AWS IAM policy evaluation',        g: 'Identity' },
  { f: 'rbac-abac.html',       s: 'RBAC vs ABAC',      t: 'RBAC vs ABAC',                     g: 'Identity' },
  { f: 'zero-trust.html',      s: 'Zero Trust',        t: 'Zero Trust vs the perimeter',      g: 'Architecture' },
  { f: 'stride.html',          s: 'STRIDE',            t: 'STRIDE threat modelling',          g: 'Design' },
  { f: 'k8s-admission.html',   s: 'K8s admission',     t: 'Kubernetes admission control',     g: 'Platform' },
  { f: 'pipeline.html',        s: 'Pipeline security', t: 'Pipeline security and policy-as-code', g: 'DevSecOps' },
  { f: 'sabsa-togaf.html',     s: 'SABSA and TOGAF',   t: 'SABSA and TOGAF',                  g: 'Frameworks' },
  { f: 'patterns.html',        s: 'Patterns',          t: 'Reference architectures and patterns', g: 'Governance' },
  { f: 'arch-governance.html', s: 'Design authority',  t: 'Architecture governance',          g: 'Governance' },
  { f: 'risk.html',            s: 'Risk',              t: 'Risk: assess, treat, accept, own', g: 'Governance' },
  { f: 'control-frameworks.html', s: 'Control frameworks', t: 'Control frameworks and crosswalks', g: 'Assurance' },
  { f: 'regulatory.html',      s: 'Regulatory drivers', t: 'Regulation as a design constraint', g: 'Assurance' },
  { f: 'third-party-risk.html', s: 'Third-party risk', t: 'Third-party and concentration risk', g: 'Assurance' },
  { f: 'metrics.html',         s: 'Metrics',           t: 'Metrics, KRIs and maturity',       g: 'Assurance' },
  { f: 'mcp-agent-auth.html',  s: 'AI agent auth',     t: 'AI agent authorisation',           g: 'Emerging' },
];

const EXTRAS = [
  { f: 'market.html', s: 'Market' },
  { f: 'interview-prep.html', s: 'Interview prep' },
  { f: 'resources.html', s: 'Resources' },
];

const num = (i) => String(i + 1).padStart(2, '0');
const here = () => location.pathname.split('/').pop() || 'index.html';

/* Build the topbar: one grouped panel plus quick links. */
function renderNav() {
  const nav = document.querySelector('.topbar nav');
  if (!nav) return;
  const cur = here();

  const groups = [];
  CONCEPTS.forEach((c, i) => {
    let grp = groups.find((g) => g.name === c.g);
    if (!grp) groups.push((grp = { name: c.g, items: [] }));
    grp.items.push({ ...c, i });
  });

  const col = (name, links) =>
    `<div class="ng"><div class="ngt">${name}</div>${links}</div>`;

  const panel = groups
    .map((g) =>
      col(
        g.name,
        g.items
          .map(
            (c) =>
              `<a href="${c.f}"${c.f === cur ? ' class="on"' : ''}>` +
              `<span class="num">${num(c.i)}</span>${c.s}</a>`
          )
          .join('')
      )
    )
    .join('') +
    col(
      'More',
      EXTRAS.map(
        (e) => `<a href="${e.f}"${e.f === cur ? ' class="on"' : ''}>${e.s}</a>`
      ).join('') + '<a href="index.html">All concepts</a>'
    );

  nav.innerHTML =
    `<div class="navmenu">
       <button class="navbtn" id="navBtn" aria-expanded="false" aria-haspopup="true">
         Concepts <span class="caret">▾</span>
       </button>
       <div class="navpanel" id="navPanel">${panel}</div>
     </div>` +
    EXTRAS.map(
      (e) =>
        `<a class="flatlink${e.f === cur ? ' on' : ''}" href="${e.f}">${e.s}</a>`
    ).join('');

  const btn = nav.querySelector('#navBtn');
  const pan = nav.querySelector('#navPanel');
  const setOpen = (v) => {
    pan.classList.toggle('open', v);
    btn.setAttribute('aria-expanded', String(v));
  };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!pan.classList.contains('open'));
  });
  document.addEventListener('click', (e) => {
    if (!pan.contains(e.target) && e.target !== btn) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
}

/* Fill in "Concept 03 · Network" and the prev/next footer from the map. */
function renderChrome() {
  const i = CONCEPTS.findIndex((c) => c.f === here());
  if (i < 0) return;
  const c = CONCEPTS[i];

  const eyebrow = document.querySelector('[data-eyebrow]');
  if (eyebrow) eyebrow.textContent = `Concept ${num(i)} · ${c.g}`;

  const pn = document.querySelector('[data-prevnext]');
  if (pn) {
    const prev = CONCEPTS[i - 1];
    const next = CONCEPTS[i + 1];
    pn.innerHTML =
      (prev
        ? `<a href="${prev.f}">← ${prev.t}</a>`
        : `<a href="index.html">← All concepts</a>`) +
      (next
        ? `<a href="${next.f}">Next: ${next.t} →</a>`
        : `<a href="index.html">All concepts →</a>`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderNav();
  renderChrome();
});
