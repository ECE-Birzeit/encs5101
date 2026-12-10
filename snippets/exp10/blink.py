# blink.py: Example 1. Blink the LED on GPIO17 once a second.
# Run: python3 blink.py    Stop: Ctrl+C
from gpiozero import LED
from time import sleep

led = LED(17)            # GPIO17 = physical pin 11

while True:
    led.on()
    print("on")
    sleep(0.5)
    led.off()
    print("off")
    sleep(0.5)
