# motion.py: Example 2. The LED is on while the PIR sensor sees motion.
from gpiozero import LED, MotionSensor
from time import sleep

led = LED(17)
pir = MotionSensor(4)    # GPIO4 = physical pin 7

print("Waiting for the PIR to settle...")
pir.wait_for_no_motion()
print("Ready. Ctrl+C to stop.")

while True:
    if pir.motion_detected:
        led.on()
    else:
        led.off()
    sleep(0.1)
