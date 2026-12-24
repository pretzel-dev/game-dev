# The Mirror League's ships, for the game: src/assets/mirror-ships.glb and its shade map. The designs are in new_powers.py.
#   python tools/blender/mirror_ships.py, then node tools/blender/pack.mjs src/assets/mirror-ships.glb if Blender could not compress it
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from new_powers import FLEETS, LOD
from kit import K, fleet, run

K.dress = dict(size=0.045, bays=0.15, tone=(0.88, 1.05), paint=0.012)
run('mirror_ships', 'mirror-ships', lambda: fleet(FLEETS['league'], LOD, 100, 1.8))
