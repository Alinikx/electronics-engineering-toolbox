# Architecture

## Decision record: v0.1.0

A static single-page application with native ES modules was selected over a framework. This keeps distribution small, reproducible, accessible on project-relative GitHub Pages URLs and independent of a package registry at runtime. No network request is required for calculations.

Data flow: form input → unit normalization → pure SI calculation → structured results → formatted UI. Errors are handled before rendering results; invalid values never retain an apparently valid previous result. Navigation uses URL hash fragments and does not require server rewrites.

The core owns formulas, input validation and preferred value tables. The app registry owns human-readable field definitions, display units, descriptions and output mapping. In future releases, extract registries into calculator-specific modules once complexity grows; keep math independent of the DOM.

## Calculator contract

- Stable calculator identifier and title.
- Explicit input units, optional values and ranges.
- SI numerical core, finite numbers, domain validation; v0.1 inputs generally restricted to positive 1e-12–1e12 in SI (zero accepted where meaningful).
- Named outputs with units and deterministic rounding at display only.
- Model equation, assumptions, limits and checked references.
- Numeric regression tests (reference cases, edge cases, invalid inputs).
- Graphs must have accessible numerical alternatives.

## Privacy and performance

Inputs are held in memory; theme preference uses localStorage (with a safe fallback). No analytics, cookies, tracking or remote APIs. External reference links navigate only when clicked. Hosting providers may still log access. Canvas chart uses device-pixel ratio and redraws on resize.

## Verification

Run `npm test` locally and in CI. Before releases, test keyboard navigation, error states, dark mode and both desktop/mobile layouts. Validate numerical examples independently and document any approximations. The v0.1.0 toolset is not a replacement for SPICE or datasheet review.

