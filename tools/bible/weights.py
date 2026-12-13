"""weights.py: load Tiny's rounded weights (written by train.py)."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def load():
    with open(os.path.join(HERE, "weights.json")) as handle:
        return json.load(handle)
