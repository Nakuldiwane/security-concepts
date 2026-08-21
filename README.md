# Security Concepts

Study material for security architecture interviews. Sixteen animated explainers — each pairing an
everyday analogy with a step-through animation of the real mechanism, including at least one scenario
where it fails — plus three pages on the interview itself: what job descriptions actually ask for, how to
prepare, and what to watch.

**Live site:** https://nakuldiwane.github.io/security-concepts/

## Concepts

Ordered as a path rather than a list. The first eight build on each other, and network depth comes first
because it is the ground most candidates cannot go deep on.

| # | Concept | Analogy |
|---|---------|---------|
| 01 | Firewall policy architecture | A bouncer reading a numbered list, top down |
| 02 | Segmentation | A ship's watertight compartments |
| 03 | IPS and IDS | A guard in the doorway, or watching a monitor |
| 04 | Load balancing and TLS termination | A call centre switchboard |
| 05 | TLS inspection | A mailroom that opens and reseals your post |
| 06 | Web application firewall | A clerk checking forms, two ways |
| 07 | DDoS defence | Fill the street, hold the phone lines, or order the expensive dish |
| 08 | Cloud network security | Moving into a serviced office tower |
| 09 | AWS IAM policy evaluation | An office building with seven checkpoints |
| 10 | RBAC vs ABAC | Fixed keyrings vs a rule at the door |
| 11 | Zero Trust vs the perimeter | Castle-and-moat vs a hotel keycard |
| 12 | STRIDE threat modelling | Walking around a new house |
| 13 | Kubernetes admission control | A restaurant kitchen and its head chef |
| 14 | Pipeline security and policy-as-code | Inspection stations on a factory line |
| 15 | SABSA and TOGAF | The consultant in the room while plans are drawn |
| 16 | AI agent authorisation | An intern with a supervisor, not a master keyring |

## Interview pages

| Page | What it covers |
|---|---|
| [Market](market.html) | 19 security architect job descriptions aggregated — which requirements appear most often, which products get named, and how the sectors differ |
| [Interview prep](interview-prep.html) | Why a product loop and a consulting loop test opposite things, how to build a STAR story that survives three follow-ups, and 78 practice questions across five rounds |
| [Resources](resources.html) | Courses, video series and free reading, grouped by the week you would use them in, with a note on why each earns its place |

## Running it locally

No build step and no dependencies — it is static HTML, CSS and vanilla JavaScript.

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Structure

```
index.html            landing page, concepts grouped by category
firewall-policy.html  …one page per concept
market.html           job description analysis
interview-prep.html   STAR method and question bank
resources.html        courses, videos and reading
assets/style.css      design tokens and shared components
assets/app.js         site map, nav rendering, and the Stepper class
```

### The site map lives in one place

`assets/app.js` holds a `CONCEPTS` array that is the single source of truth for concept order, the
number shown on each page, the grouped nav panel, and the prev/next links. Adding a page means adding
one line there rather than editing every file.

Each concept page therefore leaves three things empty for the script to fill:

```html
<nav></nav>
<div class="eyebrow" data-eyebrow></div>
<div class="prevnext" data-prevnext></div>
```

### Adding a concept

Add it to `CONCEPTS` in `assets/app.js`, then build the page. Each page defines a list of steps and hands
them to the shared `Stepper`. A step is a title, a caption body, and an `apply()` that mutates the stage:

```js
const steps = [
  {
    title: 'What this step shows',
    body: 'Caption text, may contain <strong>markup</strong>.',
    apply: () => { document.getElementById('thing').className = 'node ok'; },
  },
];

new Stepper({ steps, reset, delay: 2400 });
```

`apply()` must be idempotent, because `prev()` and `reset()` replay from step zero rather than trying to
invert the last step. Pages with a scenario switcher call `stepper.load(otherSteps)`, and their `reset()`
must redraw whatever the current scenario needs.

Controls are wired by convention to `#bPlay`, `#bPrev`, `#bNext`, `#bReset`, `#dots`, `#stepTitle` and
`#stepBody`. Keyboard: arrow keys step, space plays.

## Accuracy

These are teaching simplifications aimed at building intuition, not reference documentation. Processing
order on the firewall page follows PAN-OS; cloud terminology follows AWS unless stated; DDoS amplification
factors are approximate. Where a page touches vendor-specific behaviour it links to the authoritative
source. If something here contradicts the vendor docs, the vendor docs are right.

## Licence

MIT.
