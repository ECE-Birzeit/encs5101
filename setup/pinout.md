---
title: "Board Pinout"
short: "Board Pinout"
order: 3
description: "The Arduino Mega 2560 pinout: every header, the double header with pins 22–53, the pins with special jobs, and the pins each experiment uses."
---
# Board Pinout

One page to check before you wire anything. On every experiment page, the **Pinout** button opens the same two drawings without leaving the page.

## Headers

Every header except the double one at the end of the board. The board is drawn with the USB socket at the top.

[![Arduino Mega 2560 pinout: power and analog headers on the left, digital and communication headers on the right](/images/pinout/mega-headers.webp)](/images/pinout/mega-headers.webp){target="_blank"}

## Pins 22–53

The two-row header at the end of the board, with even pins in one row and odd pins in the other. Each row has **5V** at one end and **GND** at the other.

[![Arduino Mega 2560 double header: pins 22 to 52 in one row and 23 to 53 in the other, with 5V and GND at the ends](/images/pinout/mega-d22-d53.webp)](/images/pinout/mega-d22-d53.webp){target="_blank"}

<small>Click a drawing to open it full size. Pinout diagrams © Arduino, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Full version: [A000067 pinout (PDF)](https://docs.arduino.cc/resources/pinouts/A000067-full-pinout.pdf).</small>

## Pins with special jobs

| Job | Pins | Note |
| --- | --- | --- |
| USB serial (`Serial`) | 0 (RX), 1 (TX) | Leave free: uploads and the Serial Monitor use them. |
| Other UARTs | 19 / 18 (`Serial1`), 17 / 16 (`Serial2`), 15 / 14 (`Serial3`) | RX / TX |
| PWM, `analogWrite()` | 2–13, 44–46 | Marked `~` on the board |
| External interrupts, `attachInterrupt()` | 2, 3, 18, 19, 20, 21 | |
| I²C | 20 (SDA), 21 (SCL) | Also on the two unlabelled pins next to AREF |
| SPI | 50 (MISO), 51 (MOSI), 52 (SCK), 53 (SS) | |
| On-board LED **L** | 13 | Lit when pin 13 is `HIGH` |
| Analog inputs | A0–A15 | Also usable as digital pins 54–69 |

::: warning 5 V logic, 20 mA per pin
A `HIGH` output is 5 V. Keep each pin to 20 mA (40 mA is the absolute maximum), which is why every LED gets a 220 Ω resistor. Motors always go through a driver.
:::

## Pins used in each experiment

| Experiment | Part | Mega pins |
| --- | --- | --- |
| [3. Arduino intro](/experiments/exp3-arduino-intro) | LED, button | 13, 4 |
| | Lab work: 3 LEDs and a button | 2, 3, 4 and 5 |
| | Lab work: faster / slower buttons | 6, 7 (LED on 13) |
| | Keypad rows, columns | 22–25, 26–28 |
| [4. Motor control](/experiments/exp4-motor-control) | L298N ENA, IN1, IN2 | 10 (PWM), 8, 9 |
| | ULN2003 IN1–IN4 | 8, 9, 10, 11 |
| [5. AVR assembly](/experiments/exp5-avr-assembly) | LED, button | 13 (PB7), 4 (PG5) |
| | Lab work 1: two LEDs | 22, 23 (PA0, PA1) |
| | Lab work 2: two LEDs, button | 25, 27 (PA3, PA5); 23 (PA1) |
| [6. Timers, interrupts, ADC](/experiments/exp6-timers-interrupts-adc) | 7-segment display | 22–28 (PA0–PA6) |
| | Interrupt button, LED | 2, 13 |
| | TMP36, alarm LED | A0, 8 |
| [7. Serial communication](/experiments/exp7-serial-communication) | Board-to-board UART | 18 (TX1), 19 (RX1) |
| | I²C LCD, second board | 20 (SDA), 21 (SCL) |
| | Button, LED, potentiometer | 2, 8, A0 |
| [8. LabVIEW](/experiments/exp8-labview) | On-board LED, LDR divider | 13, A0 |
| [9. Elevator](/experiments/exp9-elevator) | Kit buttons, sensors (PA0–PA7) | 30–37 |
| | Kit motor, square LEDs, floor LEDs (PC0–PC7) | 38–45 |
| | 7-segment display (Lab work 2) | 22–28 (PA0–PA6) |
