---
title: LabVIEW and LINX
description: Install LabVIEW Community Edition with the LINX (Hobbyist) toolkit, load the LINX firmware onto the Mega, and find blocks with Quick Drop.
order: 4
---

# LabVIEW and LINX

Experiment 8 programs the Arduino Mega from **LabVIEW**, a graphical programming environment. The Mega runs a fixed **LINX firmware** that waits for commands over USB, and your LabVIEW program on the PC sends them: "set pin 13 high", "read A0". The lab PCs already have everything installed.

::: warning Windows only
LabVIEW runs on macOS and Linux, but the LINX toolkit that talks to the Arduino does not. Use a Windows laptop or a lab PC.
:::

## 1. Install LabVIEW Community Edition

1. Download **LabVIEW Community Edition** from [ni.com](https://www.ni.com/en/support/downloads/software-products/download.labview.html). It is free for non-commercial use, and asks you to sign in with a free NI account.
2. Run the installer. It installs **NI Package Manager** first, then LabVIEW. Accept the defaults, and keep **NI-VISA** ticked: LabVIEW talks to the Mega through it, as a serial instrument.
3. Start LabVIEW and activate it with the same NI account when it asks.

The Community Edition comes with the **LINX** toolkit, called the **LabVIEW Hobbyist Toolkit** in newer versions. With another edition of LabVIEW, install it from **NI Package Manager**.

## 2. Load the LINX firmware onto the Mega

This is done once per board. It replaces the sketch on the Mega, the same way an upload from the Arduino IDE does.

1. Plug the Mega in, and **close the Arduino IDE**, or at least its Serial Monitor. Only one program can use the port at a time.
2. In LabVIEW, open **Tools → MakerHub → LINX → LINX Firmware Wizard**. In newer versions it is **Tools → Hobbyist → Firmware Wizard**.
3. Choose **Device Family: Arduino**, **Device Type: Arduino Mega 2560**, **Firmware Upload Method: Serial/USB**, and click **Next**.

![LINX Firmware Wizard, first page: Device Family, Device Type and Firmware Upload Method. Pick Arduino Mega 2560 as the Device Type.](/images/exp8/linx-wizard-device.jpg)

4. Pick the Mega's **COM port**, the same one the Arduino IDE shows, and click **Next**. If it is not in the list, click **Refresh**.

![LINX Firmware Wizard, second page: the COM port drop-down with COM4 and Refresh](/images/exp8/linx-wizard-port.jpg)
5. Keep the pre-built firmware version it offers, and click **Next**. The upload takes about a minute. When it says it is done, click **Finish**.

::: tip Going back to the Arduino IDE
Uploading any sketch from the Arduino IDE replaces the LINX firmware again. To use the Mega with LabVIEW after that, run the Firmware Wizard once more.
:::

## 3. Find a block with Quick Drop

LabVIEW has two windows for every program, called a **VI** (virtual instrument):

| Window | What it holds | Palette (right-click on an empty spot) |
| --- | --- | --- |
| **Front panel** (grey) | The user interface: switches, knobs, LEDs, charts | **Controls** palette |
| **Block diagram** (white) | The program: blocks joined by wires | **Functions** palette |

<kbd>Ctrl</kbd>+<kbd>E</kbd> switches between them. The guides give each block's palette path, but the paths move between LabVIEW versions. The quickest way is **Quick Drop**: press <kbd>Ctrl</kbd>+<kbd>Space</kbd>, type part of the block's name (for example `Digital Write`), pick it from the list, and click where it should go.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| No **MakerHub** or **Hobbyist** entry in the Tools menu | The LINX / Hobbyist toolkit is not installed. Install it from NI Package Manager, then restart LabVIEW. |
| The LINX blocks are not in the Functions palette | Use Quick Drop and search for the block's name. It finds them even when the palette does not show them. |
| The wizard fails, or says it is done but nothing happens | Another program has the port: close the Arduino IDE and PuTTY, unplug and replug the Mega, and run the wizard again. |
| Error 5003 or a timeout when a VI starts | The board does not have the LINX firmware (a sketch was uploaded since), or the wrong COM port is selected in the VI. |
