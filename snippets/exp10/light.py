# light.py: Example 3. Print the light level from the LDR, timed by the capacitor.
from gpiozero import LightSensor
from time import sleep

ldr = LightSensor(18)    # GPIO18 = physical pin 12, LDR to 3V3, 1 uF to GND

while True:
    print(f"light: {ldr.value:.2f}")    # 0.00 = dark ... 1.00 = bright
    sleep(0.5)
