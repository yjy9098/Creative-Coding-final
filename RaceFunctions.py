# Race functions for the random car race.

from RandomFunctions import random_score


def start_race(players, finish_line=100):
    # Run a race with random speed changes.

    cars = []

    # Create one car dictionary for every player
    for player in players:
        cars.append({
            "name": player,
            "position": 0,
            "speed": 0,
            "finished": False
        })

    finished_order = []

    # Continue until every car reaches the finish line
    while len(finished_order) < len(cars):

        for car in cars:

            if not car["finished"]:

                # Generate a normal random speed
                car["speed"] = random_score(1, 12)

                # Generate a random number for special speed changes
                lucky_number = random_score(1, 100)

                # Sometimes the car suddenly becomes very fast
                if lucky_number <= 12:
                    car["speed"] = random_score(20, 35)

                # Sometimes the car suddenly becomes very slow
                elif lucky_number >= 88:
                    car["speed"] = random_score(1, 3)

                # A leading car may suddenly slow down
                if car["position"] >= 60:
                    slow_down_number = random_score(1, 100)

                    if slow_down_number <= 25:
                        car["speed"] = random_score(1, 2)

                # Move the car forward
                car["position"] += car["speed"]

                # Check whether the car reached the finish line
                if car["position"] >= finish_line:
                    car["position"] = finish_line
                    car["finished"] = True
                    finished_order.append(car["name"])

    # Give higher scores to players who finish earlier
    scores = {}

    for index in range(len(finished_order)):
        player_name = finished_order[index]
        scores[player_name] = len(finished_order) - index

    return scores, finished_order


def get_ranking(scores):
    # Return player names from highest score to lowest score.

    return sorted(
        scores,
        key=scores.get,
        reverse=True
    )


def get_loser(ranking):
    # Return the player who finished last.

    return ranking[-1]

def get_loser(ranking):
    """Return the player who finished last."""

    return ranking[-1]
