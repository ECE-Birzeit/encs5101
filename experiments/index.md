# Experiment Navigator

Each guide replaces the matching chapter of the [department manual](/ENCS5101-Manual.pdf){target="_blank"}. It keeps what you need in the lab and drops the rest. Linked experiments are ready; the rest are coming soon. Set up the tools in the [Setup Guide](/setup/) before your first lab.

| No. | Experiment | Topics |
| :-: | --- | --- |
| 1 | [ARM Assembly and Keil uVision5](./exp1-arm-basics) | Program skeleton, core registers and flags, data-processing and load/store instructions, the Keil simulator |
| 2 | [Flow Control Instructions](./exp2-flow-control) | `CMP` and condition codes, branches and loops, `IT` blocks, byte strings and arrays |
| 3 | [Introduction to Microcontrollers and Arduino](./exp3-arduino-intro) | Arduino Mega 2560, sketches, LEDs, push buttons and pull resistors, edge detection, `millis()` timing, keypad and Serial Monitor |
| 4 | [DC Motor and Stepper Control](./exp4-motor-control) | Motor drivers, PWM speed, the L298N H-bridge for direction, Serial commands, a 28BYJ-48 stepper with the `Stepper` library |
| 5 | [Assembly Programming on Arduino](./exp5-avr-assembly) | Address spaces and addressing modes, port registers and pin mapping, AVR assembly functions called from a sketch |
| 6 | [Registers, Timers, Interrupts and ADC](./exp6-timers-interrupts-adc) | Port registers and a 7-segment display, Timer1 overflow interrupts, external interrupts, the ADC with a TMP36 |
| 7 | [Serial Communication](./exp7-serial-communication) | UART frames and baud rate, two Megas linked with `Serial1`, the I²C bus and addresses, an I²C LCD, reading a second Arduino over I²C |
| 8 | [LabVIEW with Arduino](./exp8-labview) | Front panels and block diagrams, data flow, While and For loops, the LINX toolkit, writing a pin and reading the LDR from a VI, a light-based security key |
| 9 | Elevator Control System | The MDA-007 elevator kit: DC motor, photo-interrupter position sensing, limit switches |
| 10 | Introduction to Raspberry Pi | Linux on a single-board computer, GPIO from Python |

::: info
Lab work is graded by your TA during the session. The **Lab work** section at the end of each guide is the work you hand in, not a worked solution.
:::

## How each guide is laid out

- **Objectives**: what you can do by the end.
- **Background**: only the theory the lab work actually uses, with a quick-reference table you can keep open.
- **Examples**: complete programs to build and step through. Predict each result before you run it.
- **Lab work**: the hand-in tasks, with hints.
- **Common problems**: the mistakes everyone makes once.
