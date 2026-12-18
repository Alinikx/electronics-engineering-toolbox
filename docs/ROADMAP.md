# Roadmap

Versions are proposed milestones, subject to technical verification.

| Version | Scope | Validation gates |
|---|---|---|
| 0.1.0 | Ohm/power, resistor networks, LED, loaded divider, E12–E192, RC low/high pass | Deterministic calculations, domain errors, static Pages compatibility |
| 0.2.0 | RL filters, series RLC responses and resonance; I²C pull-up range, crystal load capacitance | Reference topology, bus timing modes and parasitics, datasheet examples |
| 0.3.0 | LDO loss/efficiency, buck/boost first-pass sizing, ripple and inductor current | Explicit CCM assumptions, worst-case limits, datasheet comparison |
| 0.4.0 | Thermal resistance models, MOSFET conduction/switching loss | Temperature-dependent RDS(on), switching model and thermal limits |
| 0.5.0 | RS485/CAN termination, PCB trace resistance and voltage drop; temperature rise estimate | Distinguish topology and biasing, verify copper data and thermal model; no unsupported current-rating claims |
| 0.6.0 | CRC presets and configurable parameters, decimal/binary/hex/signed conversion | Published known-answer vectors, bit widths, overflow behavior |
| 1.0.0 | Stabilization, accessibility, localization, integration documentation | Broad cross-browser testing, validated examples, release audit |

## Definition of done

Every tool must define units, equations, input domain, assumptions and model validity; include verified references and representative numerical test cases; reject invalid inputs; be usable on mobile. Do not ship a calculator with an unverified engineering model.

