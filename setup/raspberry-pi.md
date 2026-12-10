---
title: Raspberry Pi
description: Put Raspberry Pi OS on an SD card with Raspberry Pi Imager, boot the Pi, and write and run Python programs from the terminal.
order: 5
---

# Raspberry Pi

Experiment 10 uses a **Raspberry Pi**, a small computer that runs Linux. You program it **on the Pi itself**: with a screen, keyboard and mouse plugged in, it works like any desktop PC. The lab's Pis already have their SD cards ready, so you only need sections 2–4 in the lab.

## 1. Put Raspberry Pi OS on an SD card

Do this only for your own Pi or a blank card. You need a microSD card of 8 GB or more and a card reader.

1. On your laptop, download and install **Raspberry Pi Imager** from [raspberrypi.com/software](https://www.raspberrypi.com/software/).
2. Insert the card and open Imager. Under **Device**, choose your Pi model. Under **Operating System**, choose **Raspberry Pi OS**, the first entry: Imager offers the 32-bit or 64-bit version that suits the model. Under **Storage**, choose the SD card.
3. Click **Next**. When Imager asks whether to apply OS customisation, click **Edit Settings** and set a **username and password**, your **Wi-Fi** network if you need one, and your **time zone**. Save, then click **Yes**.
4. Imager erases the card, writes the system and checks it. This takes 5–15 minutes. When it says it is done, take the card out.

## 2. Boot the Pi

1. Insert the SD card into the slot under the Pi.
2. Plug in the **HDMI** screen, the USB **keyboard** and **mouse**, and the network cable if you use one.
3. Plug in the **power supply** last. There is no power switch: the Pi starts as soon as it has power. The red LED shows power, the green one flashes while it reads the card.
4. The first boot takes a minute or two longer than the next ones. Then the desktop appears.

::: warning Shut it down before unplugging it
Pulling the power while the Pi is writing to the card can damage the card's files. Use **Raspberry menu → Shutdown**, or type `sudo shutdown now` in a terminal, and unplug it once the green LED has stopped flashing.
:::

## 3. Write and run a Python program

Raspberry Pi OS comes with **Python 3** and the **gpiozero** library for the GPIO pins, so there is nothing to install.

1. Open a terminal: the black screen icon in the top bar, or <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>T</kbd>.
2. Make a folder for the experiment and go into it:

   ```bash
   mkdir exp10
   cd exp10
   ```

3. Open a new file in the **nano** editor:

   ```bash
   nano blink.py
   ```

   Type or paste the program. Save with <kbd>Ctrl</kbd>+<kbd>O</kbd> then <kbd>Enter</kbd>, and leave nano with <kbd>Ctrl</kbd>+<kbd>X</kbd>.

4. Run it:

   ```bash
   python3 blink.py
   ```

   It keeps running until you press <kbd>Ctrl</kbd>+<kbd>C</kbd>.

::: tip Prefer a window to nano?
**Raspberry menu → Programming → Thonny** is a simple Python editor with a **Run** and a **Stop** button. Save the file in your `exp10` folder and it works the same.
:::

Python cares about **indentation**: the lines inside an `if`, `while` or `def` must all start with the same number of spaces, usually four. Mixing tabs and spaces gives an `IndentationError`.

## 4. Find the pins

Type `pinout` in a terminal. It draws the board and lists every pin of the 40-pin header with its number. The guides use the **GPIO numbers** (`GPIO17`), not the physical pin positions (pin 11). [Experiment 10](/experiments/exp10-raspberry-pi#the-gpio-header) has a drawing of the header.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Nothing on the screen | Plug the HDMI cable in **before** the power. On a Pi with two HDMI ports, use the one next to the power socket. |
| A lightning bolt in the corner of the screen | The power supply is too weak. Use the official supply for your model. |
| `ModuleNotFoundError: No module named 'gpiozero'` | Run the program with `python3`, not with another Python. On an old system, install it with `sudo apt install python3-gpiozero`. |
| `GPIO busy` | Another program uses the same pin. Stop it with <kbd>Ctrl</kbd>+<kbd>C</kbd>, or find it with `jobs` or `ps aux \| grep python`. |
| `IndentationError` | The lines of one block do not start at the same column. |
