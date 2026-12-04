---
title: LabVIEW with Arduino
description: Build LabVIEW VIs from blocks and wires, then control the Arduino Mega's pins and read its analog input from a VI with the LINX toolkit.
short: "LabVIEW with Arduino"
manual: "/ENCS5101-Manual.pdf#page=148"
---

# LabVIEW with Arduino

So far every program was text. **LabVIEW** builds programs from **blocks** joined by **wires** instead, and gives each one a ready-made user interface of switches, knobs, LEDs and charts. Engineers use it to control test benches and collect measurements. In this experiment you first build small LabVIEW programs on their own. Then the **LINX** toolkit connects LabVIEW to the Arduino Mega, so a switch on the PC screen lights an LED on the board, and the board's light sensor draws a chart on the screen.

## Objectives

- Build a VI from a front panel and a block diagram, with controls, indicators, wires and a While Loop.
- Use arithmetic, comparison and Boolean blocks to make decisions in a VI.
- Load the LINX firmware onto the Mega, and open, use and close it from a VI.
- Write a digital pin and read an analog pin from LabVIEW.
- Collect readings into an array with a For Loop, and compare it with another array.

::: tip Before the lab
Follow [Setup → LabVIEW and LINX](/setup/labview) on a Windows PC. It needs a free NI account and takes a while to install. The lab PCs already have it. You also use the LDR divider and `analogRead()` voltages from [Experiment 6](./exp6-timers-interrupts-adc#the-adc).
:::

## Background

### A VI: front panel and block diagram

A LabVIEW program is called a **VI**, a *virtual instrument*. Every VI has two windows, and <kbd>Ctrl</kbd>+<kbd>E</kbd> switches between them:

| Window | What it holds | Add things from |
| --- | --- | --- |
| **Front panel** (grey) | The user interface. **Controls** are inputs (switches, numeric boxes, knobs); **indicators** are outputs (LEDs, numeric displays, charts). | The **Controls** palette: right-click on an empty spot |
| **Block diagram** (white) | The program. Each control and indicator appears here as a **terminal**, and you wire terminals to blocks. | The **Functions** palette: right-click on an empty spot |

The quickest way to find any block is **Quick Drop**: <kbd>Ctrl</kbd>+<kbd>Space</kbd>, type part of its name, and click where it goes. The palette paths in this guide can differ in your LabVIEW version; the names do not.

### Data flows along the wires

A block runs as soon as **all of its inputs** have arrived, and then sends its results down its output wires. There is no line-by-line order as in C: the wires set the order. The wire's colour and thickness show its type:

| Wire colour | Type | Example |
| --- | --- | --- |
| Orange | Floating-point number (DBL) | A voltage, a temperature |
| Blue | Integer | A pin number, a loop count |
| Green | Boolean, true or false | A switch, an LED, the result of a comparison |
| Pink | String | A message |
| Thick wire | An array of that type | 4 readings, 4 bits |

A **broken** (dashed black) wire joins things that do not fit, such as a number into a Boolean input. Press <kbd>Ctrl</kbd>+<kbd>B</kbd> to delete every broken wire at once. While the VI has an error, the **Run** arrow in the toolbar is shown broken; click it to see the list of errors.

### Loops and decisions

A VI without a loop runs once and stops. These structures, under **Functions → Programming → Structures**, control what runs when:

| Structure | Like this in C | Used for |
| --- | --- | --- |
| **While Loop** | `do { ... } while (!stop);` | Running until the **stop** terminal (red square, bottom right) gets `True`. Right-click it → **Create Control** to get a Stop button on the front panel. |
| **For Loop** | `for (i = 0; i < N; i++)` | Running exactly **N** times. A value wired out of it through the border collects one element per iteration into an **array** (*auto-indexing*). |
| **Case Structure** | `if (...) { } else { }` | Running one of two pages, picked by a Boolean wired to its **?** terminal. |
| **Wait (ms)** | `delay(ms)` | Slowing a loop down, so it does not use 100 % of the CPU. |
| **Select** | `c ? a : b` | Picking one of two values, without a structure. |

### LINX: LabVIEW talks to the Arduino

LabVIEW runs on the PC, not on the Arduino. **LINX** puts a fixed firmware on the Mega that listens on the USB serial port for commands. LINX blocks in LabVIEW send those commands, so each block call is one round trip over USB:

![LabVIEW on the PC sends a command such as "Digital Write pin 13 HIGH" over USB to the LINX firmware on the Mega, which sets the pin and replies](/images/exp8/linx-link.svg)

Every LINX VI has the same three parts:

| Block | Where | Does |
| --- | --- | --- |
| **Open** (Serial) | Before the loop | Opens the COM port and checks the firmware. Gives a **LINX resource** (the board) and an **error** wire. |
| **Digital Write**, **Analog Read**, ... | Inside the loop | One command to the board each time it runs |
| **Close** | After the loop | Releases the COM port, so the next run, or the Arduino IDE, can open it |

The **LINX resource** wire and the **error** wire pass from block to block, Open → loop → Close. That chains them in order, and if one block fails, the ones after it do nothing and the error reaches the end. A **Simple Error Handler** at the very end shows the error in a dialog box.

| LINX block | Inputs | Output |
| --- | --- | --- |
| **Digital Write** (1 channel) | Channel: the pin number. Value: Boolean. | |
| **Analog Read** (1 channel) | Channel: `0` for A0 | The voltage, 0 to 5 V, already converted: no `* 5.0 / 1023` needed |

One round trip takes a few milliseconds. So LINX is good for switches, sensors and charts at tens of readings per second, not for fast timing such as PWM or reading an encoder: that still belongs in a sketch on the board.

## Materials

- Arduino Mega 2560 and USB cable
- A Windows PC with LabVIEW and LINX ([setup](/setup/labview))
- Breadboard and jumper wires
- LDR (light-dependent resistor) and 10 kΩ resistor

## Examples

Save each VI with **File → Save**. Run it with the **Run** arrow (<kbd>Ctrl</kbd>+<kbd>R</kbd>), and stop it with its own **Stop** button, not with the red **Abort** button in the toolbar: Abort skips **Close**, and the next run then finds the COM port still busy.

### Example 1: a simple alarm

No Arduino yet. A plant has a temperature sensor and a pressure sensor, each turning its quantity into a voltage:

| Sensor | Transfer function | Alarm when |
| --- | --- | --- |
| Temperature | 3.2 mV per °C | Above 100 °C, so above 0.32 V |
| Pressure | 0.3 V per kPa | Above 15 kPa, so above 4.5 V |

The VI takes the temperature and the pressure, works out each sensor's voltage, compares it with its limit, and lights an **alarm** LED if either is too high.

![The alarm VI's front panel: numeric controls for temperature (101) and pressure (14), and a lit alarm LED](/images/exp8/alarm-panel.jpg)

1. **Front panel.** From **Controls → Numeric**, place two **Numeric Controls** and name them `Temperature` and `Pressure`: double-click a label to rename it. From **Controls → Boolean**, place a **Round LED** named `alarm`.
2. **While Loop.** Switch to the block diagram (<kbd>Ctrl</kbd>+<kbd>E</kbd>). Choose **While Loop** and drag a rectangle around the three terminals. Right-click its stop terminal → **Create Control**: a **Stop** button appears on the front panel.
3. **To volts.** Place a **Multiply** block (Quick Drop: `Multiply`). Wire `Temperature` to its top input. Right-click the bottom input → **Create Constant**, and type `0.0032`. Do the same for pressure with `0.3`.
4. **Compare.** Place a **Greater?** block after each Multiply. Wire the voltage to its top input and a constant to the bottom: `0.32` for temperature, `4.5` for pressure.
5. **Combine.** Place an **Or** block, wire both green comparison outputs into it, and wire its output to `alarm`.
6. **Pace it.** Place a **Wait (ms)** inside the loop, with a constant `100` on its input.
7. Switch to the front panel and click **Run**. Type values into the two controls and watch the LED. Click **Stop** when you are done.

![The alarm VI's block diagram in a While Loop: temperature times 0.0032 compared with 0.32, pressure times 0.3 compared with 4.5, both into an Or wired to the alarm LED](/images/exp8/alarm-diagram.jpg)

::: details Check your numbers
- 101 °C × 3.2 mV/°C = **0.323 V**, above 0.32 V: the alarm lights, as in the picture.
- 14 kPa × 0.3 V/kPa = **4.2 V**, below 4.5 V: on its own, no alarm.
- 80 °C and 16 kPa give 0.256 V and 4.8 V: alarm, from the pressure.
:::

### Example 2: LED 13 from a switch

Load the LINX firmware onto the Mega first, as in [Setup → Load the LINX firmware](/setup/labview#_2-load-the-linx-firmware-onto-the-mega). No wiring: pin 13 is the on-board **L** LED.

1. **Open.** On the block diagram, place the LINX **Open** block (Quick Drop: `Open`, the one from LINX) on the left. Right-click its **Serial Port** input → **Create Control**: a **Serial Port** box appears on the front panel, to pick the COM port from.
2. **Loop.** Draw a **While Loop** to the right of Open, and add a **Stop** button to it as in Example 1.
3. **Digital Write.** Place the LINX **Digital Write** block inside the loop. Wire Open's **LINX Resource** output (the pink wire) to its LINX Resource input, and Open's **error out** to its **error in**. Right-click its **DO Channel** input → **Create Control**, and right-click its **Output Value** input → **Create Control**: a `DO Channel` box and a `Boolean` switch appear on the front panel.
4. **Close.** Place the LINX **Close** block to the right of the loop, and continue both the resource wire and the error wire from Digital Write into it. Place a **Simple Error Handler** after Close and wire the error into it.
5. Add a **Wait (ms)** of `50` inside the loop.

![The LED 13 block diagram: LINX Open with a Serial Port control on the left; inside the While Loop, Digital Write with a DO Channel control and a Boolean switch; LINX Close on the right](/images/exp8/led13-diagram.jpg)

6. On the front panel, pick the Mega's COM port in **Serial Port**, and set **DO Channel** to `13`. Right-click the switch → **Replace → Boolean → Vertical Toggle Switch** if you like a bigger one. Run the VI and flip the switch. The **L** LED follows it.

![The LED 13 front panel: Serial Port set to COM4, DO Channel set to 13, the Boolean switch and the STOP button](/images/exp8/led13-panel.jpg)

::: tip Stop on an error too
As it is, if the USB cable comes out, every Digital Write fails but the loop keeps running. Make the loop stop by itself: place **Unbundle By Name** on the error wire inside the loop to get its **status** (`True` on an error), and **Or** it with the Stop button before the stop terminal.
:::

### Example 3: read the light level

Wire the LDR divider: **5V → LDR → A0 → 10 kΩ → GND**. More light makes the LDR's resistance smaller, so the voltage at A0 goes **up**.

![5V through the LDR to pin A0, and from A0 through a 10 kΩ resistor to GND](/images/exp8/ldr-divider.svg)

1. Start from the Example 2 VI: **File → Save As**, keep a copy, and delete the switch and the Digital Write.
2. Place the LINX **Analog Read** block in its place inside the loop, chained on the resource and error wires. Right-click its **AI Channel** input → **Create Control**, and set the control to `0` on the front panel.
3. On the front panel, place a **Gauge** (**Controls → Numeric**). Right-click it → **Properties → Scale**, and set its maximum to `5`. Wire the Analog Read voltage to it. For a picture of the light over time, also wire it to a **Waveform Chart** (**Controls → Graph**).
4. Set the **Wait (ms)** to `100`, ten readings per second.
5. Run it. Cover the LDR with your hand, then shine your phone's torch on it, and watch the needle.

![The analog read block diagram: LINX Open with a Serial Port control; inside the While Loop, Analog Read with an Analog Channel control, wired to a Gauge; LINX Close on the right](/images/exp8/analog-read-diagram.jpg)

Write down two voltages: with the LDR **in room light**, and **covered** by your finger. You need them for [Lab work 2](#lab-work-2-a-light-security-key).

::: details Check your numbers
The voltage at A0 is $5 \times 10\,\text{k}\Omega / (R_\text{LDR} + 10\,\text{k}\Omega)$. A typical LDR is about 10 kΩ in room light, which gives **2.5 V**, and over 100 kΩ in the dark, which gives **below 0.5 V**. Yours will differ; what matters is that the two readings are far apart.
:::

## Lab work

LabVIEW has no text to fill in, so each lab work gives you the front panel and the blocks to use. The hints say how to wire them.

### Lab work 1: a liquid store

No Arduino. A tank stores a liquid, and the VI watches it.

| Front panel item | Kind |
| --- | --- |
| `Volume` | Numeric control, in litres |
| `Temperature` | Numeric control, in °C |
| `volume enable`, `Temperature enable` | Two switches |
| `Tank` | Tank indicator (**Controls → Numeric**), showing the volume, 0 to 10 |
| `Thermometer` | Thermometer indicator (**Controls → Numeric**), 0 to 100 |
| `led` | Round LED, which turns **red** when lit |
| `Message` | String indicator (**Controls → String & Path**) |

- When the volume is above **6 L** and `volume enable` is on, the LED lights red.
- When the temperature is above **60 °C** and `Temperature enable` is on, `Message` shows `The temperature of the liquid is high`. Otherwise it is empty.

![The liquid store front panel: volume 7 with volume enable on, so the tank shows 7 and the led is red; temperature 41 on the thermometer](/images/exp8/liquid-panel.jpg)

::: tip Hints
- **The red LED:** right-click the LED → **Properties → Appearance**, and set its **On** colour to red.
- **Tank and thermometer:** wire `Volume` straight to `Tank`, and `Temperature` to `Thermometer`.
- **The LED:** `Volume` → **Greater?** with a constant `6` → **And** with `volume enable` → `led`.
- **The message:** `Temperature` → **Greater?** with `60` → **And** with `Temperature enable`. Wire that Boolean to the **s** input of a **Select** block. Give its **t** input a string constant with the message (Quick Drop: `String Constant`), and its **f** input an empty string constant. Wire its output to `Message`.
- Put everything in a **While Loop** with a **Stop** button and a **Wait (ms)** of `100`, as in Example 1.
:::

### Lab work 2: a light security key

The password is **4 bits** of light. After you click **OK**, the VI reads the LDR once a second, four times: light is a `1`, dark (your finger over the LDR) is a `0`. It shows the 4 bits it read. If they match the password set on the front panel, a green LED lights; if not, a red one.

Start from your Example 3 VI, so Open, Close and the loop are already there.

| Front panel item | Kind |
| --- | --- |
| `OK` | Button (**Controls → Boolean → OK Button**) |
| `Password` | Array of 4 switches: a control |
| `Entered` | Array of 4 round LEDs: an indicator |
| `Correct`, `Wrong` | Two round LEDs, green and red |

To make an array on the front panel: place an **Array** shell from **Controls → Array, Matrix & Cluster**, drop a switch (for `Password`) or an LED (for `Entered`) into it, then drag its edge until 4 elements show. The index box on the left of each array shows which element is first.

![Two Boolean arrays on a front panel: an indicator array of round LEDs and a control array of switches](/images/exp8/arrays-panel.jpg)

::: tip Hints
- **Wait for OK:** inside the While Loop, place a **Case Structure** and wire `OK` to its **?** terminal. Everything below goes in its **True** page. The **False** page stays empty: wire the resource and error straight through it.
- **Four readings:** in the True page, place a **For Loop** and give its **N** a constant `4`. Inside it: **Wait (ms)** `1000`, then **Analog Read** on channel `0`, then **Greater?** against your threshold. Wire the Greater? output **out through the loop's border**: the tunnel shows `[ ]`, and the wire comes out thick, a Boolean array of 4. Wire it to `Entered`.
- **Your threshold:** halfway between your two Example 3 voltages. With 2.5 V and 0.4 V, use `1.45`.
- **Compare:** **Equal?** with `Entered` and `Password` compares them element by element, and gives 4 Booleans. **And Array Elements** turns them into one Boolean: `True` only if all 4 match. Wire it to `Correct`, and through a **Not** to `Wrong`.
- **The resource and error wires** go into the For Loop and out of it too. Right-click each output tunnel → **Disable Indexing**, or you get an array of resources instead of one.
:::

::: details Check your numbers
With `Password` set to on, off, on, on: keep the LDR in the light for the 1st second, cover it for the 2nd, uncover it for the 3rd and 4th. `Entered` shows the same pattern and `Correct` lights. Cover it for all four and `Entered` is all off: `Wrong`.
:::

## Common problems

| Symptom | Cause and fix |
| --- | --- |
| The **Run** arrow is broken | The VI has an error, usually a broken wire. Click the arrow to see the list, or press <kbd>Ctrl</kbd>+<kbd>B</kbd> to remove broken wires. |
| A wire will not connect | The types do not match, such as a number into a Boolean input. Hover over the input to see what it expects. |
| The VI runs once and stops | The blocks are not inside the While Loop. |
| The PC slows down while the VI runs | The loop has no **Wait (ms)**, so it runs as fast as it can. |
| Error 5003, or a timeout, as soon as the VI starts | The Mega has a sketch instead of the LINX firmware (any upload from the Arduino IDE replaces it), or the wrong COM port is picked. Run the Firmware Wizard again. |
| The VI worked once, then the port is busy | It was stopped with **Abort**, so Close never ran. Stop with the VI's Stop button. Close LabVIEW to free the port, or unplug and replug the Mega. |
| The Arduino IDE cannot upload | LabVIEW has the COM port open. Stop the VI, or close LabVIEW. |
| The gauge in Example 3 does not move | The LDR divider is wired to the wrong pin, or the AI Channel control is not set to `0`. |
| `Entered` always shows the same bits | The threshold is outside the range of your readings. Check both voltages again with Example 3. |
| The resource or error wire out of the For Loop is thick | Indexing is on for that tunnel. Right-click it → **Disable Indexing**. |

## Things to try

- Lengthen the key in Lab work 2 to **12 bits**: change N to 12, and add elements to both arrays. Does the VI need any other change?
- In Example 2, replace the switch with a **Knob** from 0 to 1 and the Digital Write with LINX **PWM Set Duty Cycle** on pin 13 (or on pin 9 with an external LED). The LED's brightness follows the knob.
- In Example 3, light an LED on pin 13 with Digital Write when the room goes dark: a night light, built from blocks.
- Log the light level to a file: add **Write To Measurement File** (Quick Drop) inside the loop, and open the file in Excel afterwards.
- Make the Example 1 alarm read real sensors: the TMP36 from [Experiment 6](./exp6-timers-interrupts-adc) on A1 for the temperature, with its own formula in place of the Divide, and a potentiometer on A2 standing in for the pressure sensor.
