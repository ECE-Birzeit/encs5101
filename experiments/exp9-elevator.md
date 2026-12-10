---
title: Elevator Control System
description: Wire the Arduino Mega to the MDA-007 elevator kit, read its floor buttons and photo sensors, drive its motor up and down, and build a four-floor elevator that stops at the requested floor.
short: "Elevator"
manual: "/ENCS5101-Manual.pdf#page=157"
---

# Elevator Control System

The **MDA-007** kit is a small model elevator: a car that a DC motor moves up and down a shaft with four floors. Each floor has a request button, an LED and a photo sensor that tells when the car is there. The kit has its own power supply and motor driver, so the Mega only reads buttons and sensors and sends logic signals. In this experiment you wire the two together, then build an elevator that goes to any floor you request.

## Objectives

- Wire the Mega to the kit's input and output signals, with a shared ground.
- Read active-low buttons and photo-interrupter position sensors.
- Drive a DC motor up, down and stop through a driver IC, from its truth table.
- Write a loop that moves until a sensor fires, and build a four-floor elevator from it.

::: tip Before the lab
Finish [Experiment 3](./exp3-arduino-intro) and [Experiment 4](./exp4-motor-control): this experiment uses `digitalRead()`, `digitalWrite()`, the Serial Monitor and the idea of a motor driver. Lab work 2 reuses the 7-segment display and its `digits` table from [Experiment 6](./exp6-timers-interrupts-adc#_7-segment-displays).
:::

## Background

### The kit's signals

The kit was designed around a parallel I/O chip with three ports, A, B and C, and its signals still carry those names. Port A carries the **inputs**: the four floor buttons and the four photo sensors. Port C carries the **outputs**: the motor, the two square direction LEDs and the four floor LEDs. Each group of four signals comes out on its own 8-pin header:

![The kit's I/O control: photo sensors on PA4–PA7, floor buttons on PA0–PA3, floor LEDs on PC4–PC7, motor on PC0 and PC1](/images/exp9/kit-io.png)

| Signal | What it is | Level |
| --- | --- | --- |
| PA0–PA3 | Floor buttons 1F–4F | `LOW` while pressed, `HIGH` otherwise (the kit has its own pull-ups) |
| PA4–PA7 | Photo sensors 1F–4F | `HIGH` while the car is at that floor, `LOW` otherwise |
| PC0, PC1 | Motor driver inputs | See [the motor driver](#the-motor-driver) |
| PC2, PC3 | Red (down) and green (up) square LEDs | Lit on `LOW` |
| PC4–PC7 | Floor LEDs 1F–4F | Lit on `LOW` |

On each header, pin 1 is the kit's **+5 V** and pin 8 is its **GND**. Pins 2–5 carry the four signals.

::: warning Never connect the kit's +5 V to the Mega
The kit and the Mega each have their own supply. Join only the signal pins and **one GND**. Without the shared ground the Mega cannot read the kit's levels, and with the two +5 V pins joined, two supplies fight each other.
:::

### Photo sensors

Each floor has a **photo-interrupter**: an infrared LED facing a phototransistor across a narrow slot. A flag on the car passes through the slot when the car reaches that floor.

![Elevator input sensor circuit: four photo-interrupters, each phototransistor pulled up to 5V through 5.6 kilohms, outputs on PA4–PA7](/images/exp9/sensor-circuit.png)

While the slot is open, light reaches the phototransistor, it conducts, and it pulls its output `LOW`. When the car's flag blocks the light, the transistor turns off and the 5.6 kΩ pull-up takes the output `HIGH`. So **`HIGH` means the car is at this floor**. Between floors all four sensors read `LOW`.

### The motor driver

The motor runs on the kit's 12 V supply through a **6209** motor driver, an H-bridge in one IC like the L298N of [Experiment 4](./exp4-motor-control#the-h-bridge-direction). Its two logic inputs come from PC0 and PC1:

![Motor driver circuit: the 6209 IC, with its two logic inputs on PC0 and PC1 and its outputs to the motor](/images/exp9/motor-driver.png)

| PC0 | PC1 | Motor |
| --- | --- | --- |
| `HIGH` | `HIGH` | Brake: stopped |
| `LOW` | `HIGH` | Up |
| `HIGH` | `LOW` | Down |
| `LOW` | `LOW` | Brake: stopped |

The driver turns the motor only when its two inputs **differ**; equal inputs short the motor's leads and brake it. The examples keep both `HIGH` when stopped. Which of the two differing states moves the car up depends on how the motor is wired, so [Example 2](#example-2-jog-the-car) checks it.

### Move until the sensor fires

The car has no position encoder, only the four sensors. To go to a floor, start the motor in the right direction and keep it running until that floor's sensor reads `HIGH`:

```cpp
setMotor(UP);
while (digitalRead(SENSOR[4]) == LOW) {
  // wait: the car has not reached floor 4 yet
}
setMotor(STOP);
```

The `while` loop does nothing but check the sensor, thousands of times a second, so the motor stops within a millisecond of the flag entering the slot. At power-up the program does not know where the car is, so it first drives the car down to floor 1. This is called **homing**.

### Arrays indexed by floor

All the sketches keep the kit's pins in arrays, with element 0 unused, so that `SENSOR[3]` is the sensor of floor 3:

```cpp
const int SENSOR[5] = {0, 34, 35, 36, 37};   // SENSOR[1] is floor 1 ... SENSOR[4] is floor 4
```

Then one `for (int f = 1; f <= 4; f++)` loop handles all four floors, instead of four copies of the same code.

## Materials

- Arduino Mega 2560 and USB cable
- MDA-007 elevator kit with its power supply
- Male–female Dupont wires, about 17
- For Lab work 2: common-cathode 7-segment display and 7 × 330 Ω resistors

## Wiring

Wire the kit with its power **off**. Every example and lab work uses this wiring, so wire it once:

| Kit header | Kit signal | Mega pin |
| --- | --- | --- |
| A-LOW | PA0–PA3, buttons 1F–4F | 30, 31, 32, 33 |
| A-HIGH | PA4–PA7, sensors 1F–4F | 34, 35, 36, 37 |
| C-LOW | PC0, PC1, motor | 38, 39 |
| C-LOW | PC2, PC3, red and green LEDs | 40, 41 |
| C-HIGH | PC4–PC7, floor LEDs 1F–4F | 42, 43, 44, 45 |
| Any header, pin 8 | GND | GND |

Every sketch starts with the same block of pin names, and the same `setMotor()` and `setupKit()` functions. If you move a wire, change its number in that block in every sketch.

## Examples

### Example 1: check the kit

Switch the kit on. Open the Serial Monitor at 9600 baud.

<<< @/snippets/exp9/check.ino{cpp}

At start the six LEDs light one at a time: red, green, then floors 1–4. Then the Serial Monitor shows a line every 0.3 s. Press each button and watch its `1`. The car is resting at a floor, so one sensor should read `1` and the others `0`.

::: tip If your LEDs are the other way round
If all the LEDs are lit and each one goes **off** in turn, your kit lights LEDs on `HIGH`. Swap the two lines `LED_ON = LOW` and `LED_OFF = HIGH` in this and every later sketch. Check every signal here before you move the motor: a wrong wire is easy to find now and hard to find later.
:::

### Example 2: jog the car

<<< @/snippets/exp9/jog.ino{cpp}

Hold **4F** and the car should go up with the green LED lit; hold **1F** and it should go down with the red one. Release the button and it stops. `setMotor()` sets the two motor inputs and the two square LEDs together, so the LEDs always match the motor.

If the car goes **down** when you hold 4F, swap the wires on pins 38 and 39.

::: danger Keep the car inside the shaft
Release the button before the car reaches the top or the bottom. If the car ever keeps going past floor 4 or floor 1, switch the kit's power off at once.
:::

### Example 3: home, then go to a floor

<<< @/snippets/exp9/home.ino{cpp}

At reset the car drives down to floor 1 and stops there. Then **4F** sends it all the way up to floor 4, and **1F** sends it back down. `moveUntil()` is the [move-until-sensor loop](#move-until-the-sensor-fires) as a function. While the car is moving, the program is stuck in that loop, so other buttons are ignored until it arrives.

## Lab work

Each lab work starts from a sketch that already works except for a few lines marked `TODO`. Copy it into the IDE, fill in the TODOs, and upload.

### Lab work 1: a four-floor elevator

Press any floor button and the car goes to that floor and stops there. The floor's LED lights when you press its button, and goes off when the car arrives. The green LED is on while going up, the red one while going down.

<<< @/snippets/exp9/lab1-starter.ino{cpp}

::: tip Hints
- **TODO 1:** `if (target > current) setMotor(UP); else setMotor(DOWN);`
- **TODO 2:** the same loop as in `moveUntil()`, with `target` as the floor: `while (digitalRead(SENSOR[target]) == LOW) { }`
- **TODO 3:** `current = target;`. Forget it and the car always thinks it is at floor 1.
- **TODO 4:** `digitalWrite(FLOOR_LED[f], LED_OFF);`
- Test it in this order: 1 → 2, 2 → 4, 4 → 3, 3 → 1. Each trip should stop exactly at its floor.
:::

### Lab work 2: show the floor number

Add a 7-segment display that always shows the floor the car is at. While the car moves, the number changes as it passes each floor, the way a real elevator's display does.

Keep the kit wiring. Wire the 7-segment as in [Experiment 6](./exp6-timers-interrupts-adc#example-1-a-digit-from-one-register): segments a–g through 330 Ω each to pins 22–28, and its common pin to GND. Pins 22–28 are port A, so one write to `PORTA` draws a digit.

<<< @/snippets/exp9/lab2-starter.ino{cpp}

::: tip Hints
- **TODO 1:** `DDRA = 0xFF;`
- **TODO 2:** `if (digitalRead(SENSOR[f]) == HIGH) PORTA = digits[f];`. The car passes floor 3 on its way from 1 to 4, and floor 3's sensor reads `HIGH` for a moment.
- **TODO 3:** `PORTA = digits[current];`
:::

## Common problems

| Symptom | Cause and fix |
| --- | --- |
| Nothing on the kit responds | The kit's power is off, or there is no GND wire between the kit and the Mega. |
| The Serial Monitor shows every button as pressed | No common GND, or the button wires are on the wrong header. |
| All four sensors read `0` with the car at a floor | The car stopped just past the slot. Jog it a little with Example 2 until the sensor reads `1`. |
| The LEDs are on when they should be off | Your kit lights LEDs on `HIGH`: swap `LED_ON` and `LED_OFF`. |
| The car goes the wrong way | Swap the wires on pins 38 and 39. |
| The car never stops and hits the end | The sensor wire for that floor is wrong or loose, so the loop never sees `HIGH`. Switch the kit off, then check that floor with Example 1. |
| The car goes to floor 1 at every reset | That is the homing in `setup()`, and it is meant to. |
| Buttons pressed while moving are ignored | The program is inside the move loop. Handling them is in Things to try. |

## Things to try

- **Remember requests.** Keep a `bool requested[5]` array. Check the buttons inside the move loop too, set their entry, and serve them in order of travel, stopping at requested floors on the way.
- **Doors.** When the car arrives, blink the floor LED three times (the doors open), and only then accept the next request.
- **Safety stop.** Give `moveUntil()` a time limit with `millis()`: if the sensor has not fired after a few seconds, stop the motor and blink both square LEDs.
- **Call from the Serial Monitor.** Type a floor number 1–4 to send the car there, as in [Experiment 4's lab work](./exp4-motor-control#lab-work-1-serial-speed-control).
- **Return home.** After 20 s with no request, send the car back to floor 1.
