# Technical references

Checked 2026-12-18 for initial calculator scope.

- Fluke, [What is Ohm's Law?](https://www.fluke.com/en-us/learn/blog/electrical/what-is-ohms-law). Basis for V = IR; electrical power follows from P = VI.
- SparkFun, [Resistors](https://learn.sparkfun.com/tutorials/resistors). Series/parallel examples and LED current limitation. The LED model assumes fixed forward voltage and a series resistor; actual designs require worst-case device and supply data.
- Analog Devices, [Voltage Divider](https://www.analog.com/en/resources/glossary/voltage-divider.html). Divider relationship and effect of loading. Loaded model derived using parallel equivalence.
- Vishay, [E-Series Values, document 28372, revision 22-Aug-2012](https://www.vishay.com/docs/28372/e-series.pdf). Nominal preferred value data based on IEC 60063. E12 and E24 are discrete nominal tables; E48 and E96 use every fourth/second E192 entry respectively. No approximation by geometric rounding is used. IEC standard itself was not consulted directly.
- Analog Devices, [Basic Linear Design, chapter 8: Analog Filters](https://www.analog.com/media/en/training-seminars/design-handbooks/basic-linear-design/chapter8.pdf). Passive single-pole low/high-pass transfer functions and cutoff. Phase and magnitude are derived from those functions.

References support the models, not certification or component suitability. Future calculators require separate source verification.

