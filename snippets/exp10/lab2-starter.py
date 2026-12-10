# lab2-starter.py: Lab work 2. A gas alarm: the alarm LED blinks while the sensor smells gas.
# Fill in the four TODOs. Gas module DO through the divider to GPIO27, alarm LED on GPIO22.
from gpiozero import LED, DigitalInputDevice
from signal import pause

gas = DigitalInputDevice(27, pull_up=None, active_state=False)   # DO goes LOW when it smells gas
alarm = LED(22)          # GPIO22 = physical pin 15

def gas_on():
    print("GAS DETECTED")
    # TODO 1: make the alarm LED blink, 0.2 s on and 0.2 s off

def gas_off():
    print("Air is clear")
    # TODO 2: turn the alarm LED off

# TODO 3: call gas_on when the gas input becomes active
# TODO 4: call gas_off when it becomes inactive

print("Gas alarm running. Ctrl+C to stop.")
pause()                  # sleep forever; gpiozero calls the functions when the input changes
