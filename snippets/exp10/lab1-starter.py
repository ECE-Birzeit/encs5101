# lab1-starter.py: Lab work 1. A night light: the LED turns on for motion, but only in the dark.
# Fill in the three TODOs. Wiring: the Example 2 and Example 3 circuits together.
from gpiozero import LED, MotionSensor, LightSensor
from time import sleep

led = LED(17)
pir = MotionSensor(4)
ldr = LightSensor(18)

DARK = 0.0               # TODO 1: a light level between your dark and your lit readings from Example 3

print("Night light running. Ctrl+C to stop.")
while True:
    motion = pir.motion_detected
    dark = ldr.value < DARK
    print(f"motion: {motion}  dark: {dark}")
    # TODO 2: if there is motion and it is dark, turn the LED on
    # TODO 3: otherwise turn the LED off
    sleep(0.2)
