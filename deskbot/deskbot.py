"""Deskbot: run a motion script on the MuJoCo model or on the real servos.

The script language is the same one the browser simulator (index.html) runs, so
a routine written there runs here unchanged.

    python deskbot.py examples/hello.bot               # simulate headless, print a report
    python deskbot.py examples/hello.bot --view        # simulate in the MuJoCo viewer
    python deskbot.py examples/hello.bot --port /dev/ttyUSB0   # drive the real robot

Needs: pip install mujoco numpy            (simulation)
       pip install feetech-servo-sdk       (real servos; the SDK LeRobot uses)

Script commands (one per line, # starts a comment, angles in degrees, times in ms,
positions in mm on the desk: x forward, y left, z up, origin under the base):

    home [t]                  all joints to 0 (arm straight up)
    rest [t]                  folded resting pose
    move j1=30 j3=-20 [t=800] move the named joints, others stay
    look x y z [t]            turn the face towards a point (head first, base if needed)
    turn 40 [t]               head left (+) or right (-)
    tilt 20 [t]               head roll
    face happy                neutral happy sad blink heart cross surprised sleep off
    nod [n]   shake [n]       small yes / no gestures
    wait ms
    repeat n ... end
"""
import argparse
import math
import os
import sys
import time

import numpy as np

JOINTS = ["j1", "j2", "j3", "j4", "j5", "j6"]
LIMITS = {"j1": 170, "j2": 100, "j3": 135, "j4": 110, "j5": 170, "j6": 90}
REST = {"j1": 0, "j2": -30, "j3": 135, "j4": -105, "j5": 0, "j6": 0}

# Joint origins (parent frame, metres) and axes: same numbers as deskbot.urdf.
CHAIN = [
    ((0, 0, 0.090), (0, 0, 1)),
    ((0, 0, 0.030), (0, 1, 0)),
    ((0, 0, 0.120), (0, 1, 0)),
    ((0, 0, 0.110), (0, 1, 0)),
    ((0, 0, 0.040), (0, 0, 1)),
    ((0, 0, 0.045), (1, 0, 0)),
]
FACE = (0.041, 0, 0)


# ---------------------------------------------------------------- kinematics

def _rot(axis, a):
    x, y, z = axis
    c, s = math.cos(a), math.sin(a)
    C = 1 - c
    return np.array([
        [c + x * x * C, x * y * C - z * s, x * z * C + y * s],
        [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
        [z * x * C - y * s, z * y * C + x * s, c + z * z * C],
    ])


def face_frame(q):
    """Face centre position (m) and orientation (columns: forward, left, up) for joint angles in degrees."""
    R, p = np.eye(3), np.zeros(3)
    for (o, ax), j in zip(CHAIN, JOINTS):
        p = p + R @ np.array(o)
        R = R @ _rot(ax, math.radians(q[j]))
    return p + R @ np.array(FACE), R


def face_pose(q):
    p, R = face_frame(q)
    return p, R[:, 0]


def clamp(q):
    return {j: max(-LIMITS[j], min(LIMITS[j], v)) for j, v in q.items()}


HEAD = 45   # the head turns up to this far before the base joins in


def look_at(q, target_mm, tilt=0):
    """Point the face at a desk point (mm). Wrist bend and wrist turn aim it, face
    roll keeps it level (plus tilt), and the base turns only for targets more than
    HEAD degrees to the side. Same solver as index.html."""
    t = np.array(target_mm, float) / 1000
    q = dict(q)
    psi = math.degrees(math.atan2(t[1], t[0]))
    need = (psi - q["j1"] + 180) % 360 - 180
    j1p = q["j1"] + need - max(-HEAD, min(HEAD, need))
    V = ["j1", "j4", "j5"]

    def err(q):
        p, R = face_frame(q)
        d = (t - p) / np.linalg.norm(t - p)
        return np.concatenate([R[:, 0] - d, [0.03 * (q["j1"] - j1p), 0.004 * q["j5"]]])

    for _ in range(30):
        e = err(q)
        Jm = np.zeros((len(e), 3))
        for k, v in enumerate(V):
            q2 = dict(q)
            q2[v] += 0.5
            Jm[:, k] = (err(q2) - e) / 0.5
        dx = np.linalg.solve(Jm.T @ Jm + 1e-4 * np.eye(3), -Jm.T @ e)
        for k, v in enumerate(V):
            q[v] += dx[k]
        q = clamp(q)
    _, R = face_frame(q)
    q["j6"] += math.degrees(math.atan2(-R[2, 1], R[2, 2])) + tilt
    return clamp(q)


# ---------------------------------------------------------------- script

class ScriptError(Exception):
    pass


def parse(text):
    """Turn script text into a flat list of steps (repeats unrolled)."""
    lines = []
    for n, raw in enumerate(text.splitlines(), 1):
        s = raw.split("#", 1)[0].strip()
        if s:
            lines.append((n, s.split()))

    def block(i, depth):
        out = []
        while i < len(lines):
            n, w = lines[i]
            cmd = w[0].lower()
            if cmd == "end":
                if depth == 0:
                    raise ScriptError(f"line {n}: 'end' without 'repeat'")
                return out, i + 1
            if cmd == "repeat":
                times = _num(w, 1, n, 2)
                body, i = block(i + 1, depth + 1)
                out += body * int(times)
                continue
            out.append(_step(cmd, w, n))
            i += 1
        if depth:
            raise ScriptError("'repeat' is missing its 'end'")
        return out, i

    steps, _ = block(0, 0)
    return steps


def _num(w, k, n, default=None):
    if len(w) <= k:
        if default is None:
            raise ScriptError(f"line {n}: '{w[0]}' needs a number")
        return default
    try:
        return float(w[k])
    except ValueError:
        raise ScriptError(f"line {n}: '{w[k]}' is not a number")


FACES = ["neutral", "happy", "sad", "blink", "heart", "cross", "surprised", "sleep", "off"]


def _step(cmd, w, n):
    if cmd in ("home", "rest"):
        return ("move", dict.fromkeys(JOINTS, 0) if cmd == "home" else dict(REST), _num(w, 1, n, 900))
    if cmd == "move":
        q, t = {}, 600
        for kv in w[1:]:
            if "=" not in kv:
                raise ScriptError(f"line {n}: write joints as j1=30")
            k, v = kv.lower().split("=", 1)
            try:
                v = float(v)
            except ValueError:
                raise ScriptError(f"line {n}: '{v}' is not a number")
            if k == "t":
                t = v
            elif k in JOINTS:
                q[k] = v
            else:
                raise ScriptError(f"line {n}: no joint called '{k}'")
        return ("move", q, t)
    if cmd == "look":
        return ("look", (_num(w, 1, n), _num(w, 2, n), _num(w, 3, n)), _num(w, 4, n, 600))
    if cmd == "turn":
        return ("move", {"j5": _num(w, 1, n)}, _num(w, 2, n, 500))
    if cmd == "tilt":
        return ("move", {"j6": _num(w, 1, n)}, _num(w, 2, n, 400))
    if cmd == "face":
        if len(w) < 2 or w[1].lower() not in FACES:
            raise ScriptError(f"line {n}: faces are {', '.join(FACES)}")
        return ("face", w[1].lower())
    if cmd == "wait":
        return ("wait", _num(w, 1, n))
    if cmd in ("nod", "shake"):
        return (cmd, int(_num(w, 1, n, 2)))
    raise ScriptError(f"line {n}: unknown command '{cmd}'")


VMAX = 4.7   # STS3215 top speed, rad/s


def feasible(start, target, ms):
    """Stretch a move the servo cannot make in time, as index.html does.
    Minimum-jerk peak speed is 1.875 x distance / time."""
    need = max(1.875 * math.radians(abs(target[j] - start[j])) / (ms / 1000) for j in JOINTS)
    return ms * need / VMAX if need > VMAX else ms


def run(steps, bot):
    """Play parsed steps on a backend with get(), goto(q, ms), face(name), sleep(ms)."""
    goto = bot.goto
    bot.goto = lambda q, ms: goto(q, feasible(bot.get(), q, ms))
    for st in steps:
        kind = st[0]
        if kind == "move":
            q = bot.get()
            q.update(st[1])
            bot.goto(clamp(q), st[2])
        elif kind == "look":
            bot.goto(look_at(bot.get(), st[1]), st[2])
        elif kind == "face":
            bot.face(st[1])
        elif kind == "wait":
            bot.sleep(st[1])
        elif kind in ("nod", "shake"):
            j, a = ("j4", 12) if kind == "nod" else ("j5", 15)
            q0 = bot.get()
            for _ in range(st[1]):
                for d in (a, -a):
                    q = dict(q0)
                    q[j] = q0[j] + d
                    bot.goto(clamp(q), 300)
            bot.goto(q0, 300)


def ease(s):
    """Minimum-jerk easing: starts and stops gently, which servos and gears like."""
    return s * s * s * (10 - 15 * s + 6 * s * s)


# ---------------------------------------------------------------- simulation

class Sim:
    def __init__(self, view=False):
        import mujoco
        self.mj = mujoco
        here = os.path.dirname(os.path.abspath(__file__))
        self.m = mujoco.MjModel.from_xml_path(os.path.join(here, "deskbot.xml"))
        self.d = mujoco.MjData(self.m)
        self.q = dict(REST)                     # the robot powers up folded
        for i, j in enumerate(JOINTS):
            self.d.qpos[i] = math.radians(REST[j])
        mujoco.mj_forward(self.m, self.d)
        self.peak = dict.fromkeys(JOINTS, 0.0)
        self.vmax = 0.0
        self.tip = 0.0
        self.err = 0.0
        self.viewer = None
        if view:
            import mujoco.viewer
            self.viewer = mujoco.viewer.launch_passive(self.m, self.d)

    def get(self):
        return dict(self.q)

    def _tick(self, q):
        self.d.ctrl[:] = [math.radians(q[j]) for j in JOINTS]
        self.mj.mj_step(self.m, self.d)
        for i, j in enumerate(JOINTS):
            self.peak[j] = max(self.peak[j], abs(self.d.actuator_force[i]))
        self.vmax = max(self.vmax, float(np.max(np.abs(self.d.qvel[:6]))))
        com = self.d.subtree_com[self.m.body("base").id]          # whole robot
        self.tip = max(self.tip, float(math.hypot(com[0], com[1])))
        if self.viewer:
            self.viewer.sync()
            time.sleep(self.m.opt.timestep)

    def goto(self, target, ms):
        start = self.get()
        n = max(1, int(ms / 1000 / self.m.opt.timestep))
        for k in range(1, n + 1):
            e = ease(k / n)
            self._tick({j: start[j] + (target[j] - start[j]) * e for j in JOINTS})
        self.q = dict(target)
        # how far the physics lags the plan at the end of the move
        self.err = max(self.err, max(abs(math.degrees(self.d.qpos[i]) - target[j]) for i, j in enumerate(JOINTS)))

    def sleep(self, ms):
        for _ in range(int(ms / 1000 / self.m.opt.timestep)):
            self._tick(self.q)

    def face(self, name):
        print(f"  t={self.d.time:5.2f}s  face {name}")


# ---------------------------------------------------------------- real robot

class Servos:
    """Feetech STS3215 on a serial bus (Waveshare Bus Servo Adapter or the ESP32 bridge).
    Servo IDs 1-6 are j1-j6. Untested on hardware: check directions and centres first."""

    GOAL, TORQUE = 42, 40          # STS control-table addresses
    SIGN = {"j1": 1, "j2": 1, "j3": 1, "j4": 1, "j5": 1, "j6": 1}   # flip to -1 if a joint runs backwards

    def __init__(self, port, baud=1_000_000):
        import scservo_sdk as scs
        self.scs = scs
        self.port = scs.PortHandler(port)
        if not self.port.openPort() or not self.port.setBaudRate(baud):
            raise SystemExit(f"cannot open {port}")
        self.pk = scs.PacketHandler(0)
        for i in range(1, 7):
            self.pk.write1ByteTxRx(self.port, i, self.TORQUE, 1)
        self.q = dict.fromkeys(JOINTS, 0.0)
        self._send(self.q)

    def _send(self, q):
        w = self.scs.GroupSyncWrite(self.port, self.pk, self.GOAL, 2)
        for i, j in enumerate(JOINTS, 1):
            pos = int(round(2048 + self.SIGN[j] * q[j] * 4096 / 360))
            w.addParam(i, [pos & 0xFF, pos >> 8])
        w.txPacket()

    def get(self):
        return dict(self.q)

    def goto(self, target, ms):
        start, t0 = self.get(), time.monotonic()
        while True:
            s = min(1.0, (time.monotonic() - t0) * 1000 / max(ms, 1))
            e = ease(s)
            self._send({j: start[j] + (target[j] - start[j]) * e for j in JOINTS})
            if s >= 1:
                break
            time.sleep(0.02)                       # 50 Hz
        self.q = dict(target)

    def sleep(self, ms):
        time.sleep(ms / 1000)

    def face(self, name):
        print(f"face {name}  (send to the LED panel firmware)")


# ---------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script")
    ap.add_argument("--view", action="store_true", help="open the MuJoCo viewer")
    ap.add_argument("--port", help="serial port of the servo bus: drives the real robot")
    a = ap.parse_args()
    with open(a.script) as f:
        try:
            steps = parse(f.read())
        except ScriptError as e:
            sys.exit(f"{a.script}: {e}")
    bot = Servos(a.port) if a.port else Sim(a.view)
    run(steps, bot)
    if isinstance(bot, Sim):
        p, _ = face_pose(bot.q)
        print(f"\n{len(steps)} steps, {bot.d.time:.1f} s simulated")
        print(f"face ends at x={p[0]*1000:.0f} y={p[1]*1000:.0f} z={p[2]*1000:.0f} mm")
        print(f"largest lag behind the plan at the end of a move: {bot.err:.1f} deg")
        print(f"fastest joint: {bot.vmax:.1f} rad/s (STS3215 tops out near 4.7)")
        print(f"tipping: centre of mass up to {bot.tip*1000:.0f} mm from the middle (base edge 55 mm)")
        print("peak servo torque (STS3215 stall 2.9 N·m; keep under about 1 N·m):")
        for j in JOINTS:
            print(f"  {j}  {bot.peak[j]:.2f} N·m")


if __name__ == "__main__":
    main()
