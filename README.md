# Electronics Engineering Toolbox

Free, open-source, browser-based calculators for electronics engineers and embedded developers.

**Release:** v0.1.0 · **License:** MIT · **Runtime:** modern web browser

## Features

| Calculator | Outputs |
|---|---|
| Ohm's law & power | V, I, R and DC power from any two known values |
| Series & parallel resistors | Equivalent resistance for two or three resistors |
| LED resistor | Ideal and equal-or-higher preferred resistor, current and loss |
| Voltage divider | Loaded/unloaded output, source current, Rth and resistor dissipation |
| E-series | E12, E24, E48, E96, E192; closest and neighboring values |
| RC filter | Low-pass or high-pass, cutoff, time constant, gain, phase and interactive magnitude plot |

Each calculator provides equations, units, assumptions, limitations and links to technical sources. The app updates as inputs change, supports dark/light themes, mobile layouts and shareable calculator links (e.g. `#rc`). The theme is stored locally; numerical inputs are not persisted.

## Getting started

Install Python 3 (for the local HTTP server) and Node.js 22+ (for tests). No npm dependencies or build step are needed.

```bash
git clone https://github.com/Alinikx/electronics-engineering-toolbox.git
cd electronics-engineering-toolbox
python -m http.server 8000
```

Open http://localhost:8000. On Windows, use `py -m http.server 8000` if needed. Do not open index.html via file:// because ES modules require HTTP in typical browsers.

## Tests

```bash
npm test
```

The test suite uses the built-in Node test runner; GitHub Actions runs it on pushes and pull requests. The mathematical core is independent of the DOM.

## Deploy to GitHub Pages

1. Create a GitHub repository named `electronics-engineering-toolbox` under your account.
2. Push the contents of this folder to the default branch (`main`).
3. Open **Settings → Pages → Build and deployment**.
4. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.
5. The expected URL for account Alinikx is https://alinikx.github.io/electronics-engineering-toolbox/ (not provisioned by this release).

All assets use relative paths. No backend, API key, external CDN, or deployment secret is required. Link directly from your personal website, including individual calculators, for example:

```html
<a href="https://alinikx.github.io/electronics-engineering-toolbox/#rc">
  RC filter calculator
</a>
```

Alternatively, embed the page using an iframe on your own site if its security policy permits it; use an accessible title and sufficient height.

## Architecture

- `index.html`: static application shell.
- `src/calculations.js`: pure validated numerical functions, SI units.
- `src/app.js`: calculator registry, unit conversion, display, routing, canvas plot.
- `src/styles.css`: responsive layout and color themes.
- `test/`: numerical regression and validation tests.
- `docs/`: architecture, roadmap and source notes.
- `.github/workflows/ci.yml`: automated numerical checks.

See [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), [references](docs/REFERENCES.md) and [changelog](CHANGELOG.md).

## Scope and limitations

Calculations are estimates using explicit idealized models. Component tolerances, operating temperature, transient effects, noise, parasitic elements and regulatory requirements are not automatically evaluated. Do not treat results as a production or safety certification. Always verify component datasheets and test real hardware.

## Contributing

Open an issue describing the calculator, model, input/output units, boundary cases and technical references. Add a pure numerical function and tests before wiring it into the UI. Keep browser assets dependency-free unless an architectural decision is documented.

## License

MIT — see [LICENSE](LICENSE).

