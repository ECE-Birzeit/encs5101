---
title: Introduction to Raspberry Pi
description: Program the Raspberry Pi's GPIO pins from Python with gpiozero, read a PIR motion sensor, measure light without an ADC, and run a night light and a gas alarm side by side.
short: "Raspberry Pi"
manual: "/ENCS5101-Manual.pdf#page=170"
pinout: false
---

# Introduction to Raspberry Pi

The **Raspberry Pi** is a complete computer on a card-sized board: it runs Linux, has USB, HDMI and a network port, and boots from an SD card. Along one edge it also has a row of **GPIO pins** that a program can switch and read, much like an Arduino's. In this experiment you write Python programs on the Pi that light an LED, sense motion and light, and watch for gas, then run two of them at the same time.

## Objectives

- Write and run Python programs on the Raspberry Pi from the terminal.
- Find a GPIO pin by its BCM number and its physical position, and keep every input at 3.3 V.
- Drive an LED and read digital sensors with the `gpiozero` library.
- Measure a resistive sensor without an ADC, by timing a capacitor's charge.
- Run programs in the background, list them, and stop them.

::: tip Before the lab
Read [Setup → Raspberry Pi](/setup/raspberry-pi), sections 2–4. If you have never used Python, note three differences from C: no `;` at the end of a line, no `{ }` (the **indentation** marks a block), and no types on variables.
:::

## Background

### A Pi is not an Arduino

| | Arduino Mega | Raspberry Pi |
| --- | --- | --- |
| What it is | A microcontroller: runs one program, from power-up | A computer: runs Linux and many programs at once |
| Program in | C++, compiled on your laptop and uploaded | Python (or C, or others), written and run on the Pi itself |
| Starts in | Under a second | 30 s or more, then you start your program |
| Pin voltage | 5 V | **3.3 V, and 5 V on a pin damages it** |
| Analog inputs | 16, through the ADC | **None** |
| Exact timing | Yes: nothing else runs | No: Linux can pause your program for a few milliseconds |

Use an Arduino for fast, exact control of hardware, and a Pi when you need a full computer: a screen, a network, files, a camera.

### The GPIO header

The 40-pin header has 26 GPIO pins; the others are 3.3 V, 5 V and GND. Every pin has two numbers: its **physical** position on the header, and its **BCM** GPIO number, which is the name the chip gives it. `gpiozero` uses the **BCM number**, so `LED(17)` means GPIO17, which is physical pin 11.

![The 40-pin GPIO header: physical pin numbers 1–40, the BCM GPIO name of each pin, and the pins used in this experiment](/images/exp10/gpio-header.svg)

::: danger 3.3 V only
A GPIO input must never see more than **3.3 V**, and the Pi has no protection. Many sensor modules run on 5 V and put 5 V on their output. Bring such an output down with a voltage divider, as in [Lab work 2](#lab-work-2-gas-alarm). A GPIO output gives only a few milliamps: enough for an LED through 330 Ω, not for a buzzer, motor or relay.
:::

### gpiozero

`gpiozero` gives each kind of device a class. Create one with its BCM pin number, then use it:

| Code | What it does |
| --- | --- |
| `led = LED(17)` | An LED on GPIO17 |
| `led.on()`, `led.off()`, `led.toggle()` | Switch it |
| `led.blink(on_time=0.5, off_time=0.5)` | Blink it in the background; the program carries on |
| `pir = MotionSensor(4)` | A PIR sensor on GPIO4 |
| `pir.motion_detected` | `True` while it sees motion |
| `ldr = LightSensor(18)` | An LDR and capacitor on GPIO18, see [below](#light-without-an-adc) |
| `ldr.value` | Light level, `0.0` (dark) to `1.0` (bright) |
| `d = DigitalInputDevice(27)` | Any on/off input on GPIO27 |
| `d.is_active` | `True` while the input is active |
| `d.when_activated = func` | Call `func` each time the input becomes active, while the program does something else |
| `sleep(0.5)` | Wait 0.5 s, from `time` |
| `pause()` | Wait forever, from `signal`, so `when_...` functions can run |

Stop a program with <kbd>Ctrl</kbd>+<kbd>C</kbd>. `gpiozero` turns its pins back off when the program ends.

### The PIR motion sensor

A **PIR** (passive infrared) sensor sees the heat that people give off. Its sensing element is split in two halves, wired to cancel each other out, so a still, warm room gives no output. When a warm body moves across its view, one half sees more than the other, and the output goes `HIGH` for a few seconds.

The usual module, the **HC-SR501**, has three pins: VCC (5 V), OUT and GND. It runs on 5 V, but its OUT pin gives **3.3 V**, so it connects straight to a GPIO pin. It has two trimmers: **Sx** sets the sensitivity (range), **Tx** the time the output stays `HIGH` after motion. It needs about **30–60 s** after power-up to settle, and gives false triggers meanwhile.

### Light without an ADC

The Pi has no analog inputs, so it cannot read the voltage of an LDR divider as the Mega did. It can measure **time** instead. Put the LDR in series with a capacitor:

![3.3V through the LDR to GPIO18, and from GPIO18 through a 1 microfarad capacitor to GND](/images/exp10/ldr-rc.svg)

`LightSensor` first makes GPIO18 an output and drives it `LOW`, which empties the capacitor. Then it makes the pin an input and times how long the capacitor takes to charge through the LDR, until the pin reads `HIGH`. The time grows with the resistance, $t \propto RC$: bright light (low resistance) charges it in about a millisecond, darkness takes far longer. `ldr.value` turns that time into a number from 0 (dark) to 1 (bright).

This works only for sensors that behave like a resistor, and it is less precise than an ADC: a busy Linux can delay the timing a little, so readings jump by a few hundredths.

### The gas sensor module

An **MQ** gas sensor (MQ-2, MQ-6 and others) has a small heater and a tin-oxide element whose resistance drops in gas. The **module** around it adds a comparator with a trimmer and gives two outputs: **AO**, an analog voltage the Pi cannot read, and **DO**, which goes **`LOW` when the gas is above the level set by the trimmer**. A small LED on the module lights at the same time.

The module needs 5 V for its heater, and its DO then swings 0–5 V. A divider of 10 kΩ and 20 kΩ brings that down to 0–3.3 V:

![Gas module DO through 10 kilohms to GPIO27, and from GPIO27 through 20 kilohms to GND](/images/exp10/gas-divider.svg)

$$
V_\text{GPIO} = 5\ \text{V} \times \frac{20\ \text{k}\Omega}{10\ \text{k}\Omega + 20\ \text{k}\Omega} = 3.33\ \text{V}
$$

No 20 kΩ? Two 10 kΩ in series make one. The heater needs 1–2 minutes to warm up, and it gets **hot**: do not touch the sensor's mesh.

### Running programs in the background

A program started with `python3 file.py` holds the terminal until it ends. Add `&` and it runs **in the background**, so the same terminal can start another one:

| Command | What it does |
| --- | --- |
| `python3 night_light.py &` | Start a program in the background. The shell prints its job number `[1]` and process ID. |
| `jobs` | List this terminal's background programs, with their job numbers |
| `kill %1` | Stop job 1 |
| `pkill -f gas_alarm.py` | Stop every program whose command line contains `gas_alarm.py` |
| `ps aux \| grep python` | List every Python program running on the Pi, from any terminal |

## Materials

- Raspberry Pi with its SD card, power supply, HDMI screen, keyboard and mouse
- HC-SR501 PIR motion sensor
- LDR and 1 µF capacitor
- MQ-2 or MQ-6 gas sensor module
- 2 LEDs and 2 × 330 Ω resistors
- 10 kΩ and 20 kΩ resistors (or 3 × 10 kΩ)
- Breadboard and male–female jumper wires

## Examples

Wire with the Pi **shut down and unplugged**. Make a folder for the experiment as in [Setup → Write and run a Python program](/setup/raspberry-pi#_3-write-and-run-a-python-program), and save each program there.

### Example 1: blink

Wire an LED and 330 Ω resistor from **GPIO17** (pin 11) to **GND** (pin 9), the LED's long leg towards GPIO17.

<<< @/snippets/exp10/blink.py{python}

Run it with `python3 blink.py`. The LED blinks, and the terminal prints `on` and `off`. Press <kbd>Ctrl</kbd>+<kbd>C</kbd> to stop it: Python prints a `KeyboardInterrupt` message, which is normal.

### Example 2: motion light

Keep the LED. Wire the PIR:

| PIR | Raspberry Pi |
| --- | --- |
| VCC | 5V (pin 2) |
| OUT | GPIO4 (pin 7) |
| GND | GND (pin 6) |

<<< @/snippets/exp10/motion.py{python}

Wait for `Ready`, keep still, then wave a hand in front of the sensor: the LED comes on, and goes off a few seconds after you stop. That delay is the **Tx** trimmer. Turn it fully anticlockwise for the shortest time, about 3 s.

### Example 3: measure the light

Keep the LED and the PIR. Wire the LDR from **3V3** (pin 1) to **GPIO18** (pin 12), and the 1 µF capacitor from GPIO18 to **GND** (pin 14), as in [the figure](#light-without-an-adc). If the capacitor is electrolytic, its `−` stripe goes to GND.

<<< @/snippets/exp10/light.py{python}

Write down the `light` value in normal room light, and with the LDR covered by your hand. Lab work 1 needs a level between the two.

## Lab work

Each lab work starts from a program that already runs except for a few lines marked `TODO`. Save it on the Pi, fill in the TODOs, and run it.

### Lab work 1: night light

The LED turns on when the PIR sees motion, but only in the dark. In daylight it stays off, whatever moves. Keep the circuits of Examples 1–3.

<<< @/snippets/exp10/lab1-starter.py{python}

::: tip Hints
- **TODO 1:** a number halfway between your two readings from Example 3, for example `DARK = 0.3`.
- **TODO 2 and 3** are one `if` / `else`. In Python the condition needs no brackets, and the line ends with `:`. Indent the lines inside each part by four more spaces:

  ```python
  if motion and dark:
      led.on()
  else:
      led.off()
  ```

- Test it four ways: move or keep still, with the LDR covered or not. The LED should light only when you move with the LDR covered.
:::

### Lab work 2: gas alarm

A second LED, the alarm, blinks while the sensor smells gas, and stops when the air is clear. Then run it **at the same time** as the night light.

Keep all the earlier circuits, and add:

| Part | Raspberry Pi |
| --- | --- |
| Gas module VCC | 5V (pin 4) |
| Gas module GND | GND (pin 25) |
| Gas module DO | Through the 10 kΩ / 20 kΩ divider to GPIO27 (pin 13), as in [the figure](#the-gas-sensor-module) |
| Alarm LED and 330 Ω | GPIO22 (pin 15) to GND (pin 20) |

<<< @/snippets/exp10/lab2-starter.py{python}

::: tip Hints
- **TODO 1:** `alarm.blink(on_time=0.2, off_time=0.2)`. It blinks by itself in the background until you call `alarm.off()`.
- **TODO 2:** `alarm.off()`
- **TODO 3:** `gas.when_activated = gas_on`, and **TODO 4** the same with `when_deactivated` and `gas_off`. Write the function name **without** `()`: you hand the function to gpiozero to call later. With `()` you call it once, right now.
- `active_state=False` makes `LOW` count as active, because DO goes `LOW` in gas.
- Let the heater warm up for 2 minutes. To test, hold an **unlit** lighter near the sensor and press its button for one second. If the module's own DO LED never lights, turn its trimmer until it just stays off in clean air.
:::

When the alarm works, stop it with <kbd>Ctrl</kbd>+<kbd>C</kbd>, and run both programs from one terminal:

```bash
python3 lab1-starter.py &
python3 lab2-starter.py &
jobs
```

Check that the night light and the alarm both still work. Then stop the gas alarm alone with `kill %2`, and check with `jobs` that only the night light is left. Stop it too with `kill %1`.

## Common problems

| Symptom | Cause and fix |
| --- | --- |
| `ModuleNotFoundError: No module named 'gpiozero'` | Run with `python3`. See [Setup → Troubleshooting](/setup/raspberry-pi#troubleshooting). |
| The LED never lights | It is the wrong way round, or on the wrong pin: `LED(17)` is GPIO17, **physical pin 11**, not pin 17. |
| The PIR triggers by itself | It has not settled yet: wait a minute after power-up. Or the sensitivity trimmer is too high, or it faces a heater or a window. |
| The PIR output stays on too long | Turn the **Tx** trimmer anticlockwise. |
| `light` is always 0.00 | The capacitor is missing or the wrong way round, or the LDR is not on 3V3. |
| `light` is always 1.00 or jumps around | The capacitor is too small, or it is on the wrong pin. |
| The gas alarm never goes off | The heater is still cold, or the trimmer is set too high. Watch the module's DO LED. |
| The gas alarm is always on | The trimmer is set too low: turn it until the DO LED just goes off in clean air. |
| `GPIO busy` when you start a program | Another running program already uses that pin. Find it with `jobs` and stop it. |
| The Pi rebooted when you plugged a wire in | You shorted 5V or 3V3 to GND. Always wire with the Pi off. |

## Things to try

- Log every motion to a file with the time: `open("motion.log", "a").write(...)`, with `datetime.now()` from `datetime`.
- Rewrite Example 2 with `pir.when_motion = led.on`, `pir.when_no_motion = led.off` and `pause()`, without any loop.
- Drive a small fan or buzzer for the gas alarm through an NPN transistor (2N2222 with 1 kΩ on its base) and a flyback diode, as the motor drivers of [Experiment 4](./exp4-motor-control#why-a-motor-needs-a-driver) do.
- Start the night light automatically at boot: add `@reboot python3 /home/<user>/exp10/lab1-starter.py &` to the table opened by `crontab -e`.
- Control the LED from your phone: a few lines of the `flask` web framework turn the Pi into a web server with on and off buttons.
