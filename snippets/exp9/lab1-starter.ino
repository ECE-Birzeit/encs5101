// lab1-starter.ino: Lab work 1. A four-floor elevator. Fill in the four TODOs.
// Kit wired as in the wiring table.

// MDA-007 kit wiring, as in the wiring table. Arrays are indexed by floor number: SENSOR[1] is floor 1.
const int BUTTON[5]    = {0, 30, 31, 32, 33};   // PA0-PA3: floor buttons, LOW while pressed
const int SENSOR[5]    = {0, 34, 35, 36, 37};   // PA4-PA7: photo sensors, HIGH while the car is at that floor
const int FLOOR_LED[5] = {0, 42, 43, 44, 45};   // PC4-PC7: floor LEDs
const int MOTOR_A  = 38;                        // PC0
const int MOTOR_B  = 39;                        // PC1
const int LED_DOWN = 40;                        // PC2: red square LED
const int LED_UP   = 41;                        // PC3: green square LED
const int LED_ON  = LOW;                        // the kit lights an LED on LOW.
const int LED_OFF = HIGH;                       // If yours light on HIGH, swap these two lines.

const int STOP = 0, UP = 1, DOWN = 2;

// Drive the motor and the two square LEDs. Both motor inputs HIGH = brake.
void setMotor(int dir) {
  digitalWrite(MOTOR_A, dir == UP   ? LOW : HIGH);
  digitalWrite(MOTOR_B, dir == DOWN ? LOW : HIGH);
  digitalWrite(LED_UP,   dir == UP   ? LED_ON : LED_OFF);
  digitalWrite(LED_DOWN, dir == DOWN ? LED_ON : LED_OFF);
}

// Set every kit pin up, with the motor stopped and all LEDs off
void setupKit() {
  int outputs[] = {MOTOR_A, MOTOR_B, LED_DOWN, LED_UP, FLOOR_LED[1], FLOOR_LED[2], FLOOR_LED[3], FLOOR_LED[4]};
  for (int pin : outputs) {
    pinMode(pin, OUTPUT);
    digitalWrite(pin, HIGH);
  }
  setMotor(STOP);
  for (int f = 1; f <= 4; f++) {
    pinMode(BUTTON[f], INPUT);       // the kit has its own pull-up resistors
    pinMode(SENSOR[f], INPUT);
    digitalWrite(FLOOR_LED[f], LED_OFF);
  }
}

// Move in dir until the car reaches floor, then stop
void moveUntil(int dir, int floor) {
  setMotor(dir);
  while (digitalRead(SENSOR[floor]) == LOW) {
    // wait: the sensor reads HIGH once the car is at that floor
  }
  setMotor(STOP);
}

int current = 1;             // the floor the car is at now

void goToFloor(int target) {
  if (target == current) return;
  // TODO 1: if target is above current, setMotor(UP); otherwise setMotor(DOWN)

  // TODO 2: wait while the target floor's sensor reads LOW

  setMotor(STOP);
  // TODO 3: the car is at target now: update current
}

void setup() {
  setupKit();
  moveUntil(DOWN, 1);        // homing, as in Example 3
  current = 1;
}

void loop() {
  for (int f = 1; f <= 4; f++) {
    if (digitalRead(BUTTON[f]) == LOW) {
      digitalWrite(FLOOR_LED[f], LED_ON);    // the request is accepted
      goToFloor(f);
      // TODO 4: the car has arrived: turn floor f's LED off
    }
  }
}
