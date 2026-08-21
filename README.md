# Security Concepts

Study material for security architecture interviews. Eight animated explainers — each pairing an
everyday analogy with a step-through animation of the real mechanism — plus three pages on the
interview itself: what job descriptions actually ask for, how to prepare, and what to watch.

**Live site:** https://nakuldiwane.github.io/security-concepts/

## Concepts

| # | Concept | Analogy |
|---|---------|---------|
| 01 | AWS IAM policy evaluation | An office building with seven checkpoints |
| 02 | Zero Trust vs the perimeter | Castle-and-moat vs a hotel keycard |
| 03 | STRIDE threat modelling | Walking around a new house |
| 04 | TLS inspection | A mailroom that opens and reseals your post |
| 05 | RBAC vs ABAC | Fixed keyrings vs a rule at the door |
| 06 | Kubernetes admission control | A restaurant kitchen and its head chef |
| 07 | SABSA and TOGAF | The consultant in the room while plans are drawn |
| 08 | AI agent authorisation | An intern with a supervisor, not a master keyring |

## Interview pages

| Page | What it covers |
|---|---|
| [Market](market.html) | 19 security architect job descriptions aggregated — which requirements appear most often, which products get named, and how the sectors differ |
| [Interview prep](interview-prep.html) | Why a product loop and a consulting loop test opposite things, how to build a STAR story that survives three follow-ups, and 40 practice questions |
| [Resources](resources.html) | Udemy courses, YouTube series and free reading, grouped by the week you would use them in, with a note on why each earns its place |

## Running it locally

No build step and no dependencies — it is static HTML, CSS and vanilla JavaScript.

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Structure

```
index.html            landing page
iam.html              …one page per concept
market.html           job description analysis
interview-prep.html   STAR method and question bank
resources.html        courses, videos and reading
assets/style.css      design tokens and shared components
assets/app.js         the Stepper class that drives every animation
```

### Adding a concept

Each page defines a list of steps and hands them to the shared `Stepper`. A step is a title, a caption
body, and an `apply()` that mutates the stage:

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
invert the last step. Pages with a scenario switcher call `stepper.load(otherSteps)`.

Controls are wired by convention to `#bPlay`, `#bPrev`, `#bNext`, `#bReset`, `#dots`, `#stepTitle` and
`#stepBody`. Keyboard: arrow keys step, space plays.

## Accuracy

These are teaching simplifications aimed at building intuition, not reference documentation. Where a
page touches vendor-specific behaviour it links to the authoritative source — the AWS policy evaluation
reference, NIST SP 800-207 for Zero Trust, and so on. If something here contradicts the vendor docs,
the vendor docs are right.

## Licence

MIT.
