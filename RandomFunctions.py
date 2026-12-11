#`random_score()` randomly determines the cars’ normal speed, sudden acceleration, and sudden slowdown, making every race different. 
#In the Python backend, it is mainly called by `RaceFunctions.py`.

import random


def random_score(low=1, high=100):
   
    return random.randint(low, high)
