# Deskbot

A red six-joint desk robot with an LED dot face, taken apart from photos and
rebuilt from parts you can buy. Not a game: a build plan and a simulator.

- `index.html`: 3D model (turn it, explode it, see inside, tap a part to find
  it in the parts list), joint sliders with holding torque and tipping, a
  motion-script simulator, the parts list, build steps and wiring.
  Open it through any local server (`python3 -m http.server`) so the Files tab
  can read the files beside it.
- `deskbot.urdf`: for ROS 2, Gazebo, Isaac Sim, PyBullet, Foxglove.
- `deskbot.xml`: MuJoCo model with servo-like position actuators
  (STS3215 stall torque 2.9 N·m).
- `deskbot.py`: runs a motion script in MuJoCo or on the real servos.
- `examples/hello.bot`: example script.

```sh
pip install mujoco numpy
python deskbot.py examples/hello.bot          # headless, prints a report
python deskbot.py examples/hello.bot --view   # MuJoCo viewer
pip install feetech-servo-sdk
python deskbot.py examples/hello.bot --port /dev/ttyUSB0   # real robot (untested)
```

## Design choices

| Original (from the photos) | This build |
|---|---|
| Custom brushless joints with planetary gears | Feetech STS3215 bus servos (same as the SO-101 arm, so LeRobot tools work); louder |
| LED eyes behind a speaker grille | WS2812B 8×8 panel behind a 24×24 hole grille, 3×3 holes per LED |
| Heavy round base, coiled cord | 1.2 kg steel disc in a 110 mm base, 12 V coiled DC cord |
| Camera variant | Seeed XIAO ESP32S3 Sense in the head |

Joints, from the base: j1 base turn, j2 shoulder, j3 elbow, j4 wrist bend,
j5 wrist turn, j6 face roll. Servo IDs 1 to 6 match. Link lengths (mm):
base 90, turret 30, upper arm 120, forearm 110, wrist 40 + 45, face 90×90.

What the numbers say: everyday poses need under 1 N·m per servo; arm stretched
straight out puts 1.2 N·m on the shoulder and the robot tips over (centre of
mass 56 mm out on a 55 mm base). Keep reach poses out of scripts or add weight.

Not done yet: the printed shells (only placeholder shapes so far), ESP32
firmware for the face and sound, and a hardware check of `--port` mode.
