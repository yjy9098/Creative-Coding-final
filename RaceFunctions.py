from RandomFunctions import random_score


def start_race(players, finish_line=100):
    cars = []
    for player in players:
        cars.append({"name": player, "position": 0, "speed": 0, "finished": False})

    finished_order = []
    while len(finished_order) < len(cars):
        for car in cars:
            if car["finished"] == False:
                car["speed"] = random_score(1, 10)
                car["position"] = car["position"] + car["speed"]
                if car["position"] >= finish_line:
                    car["position"] = finish_line
                    car["finished"] = True
                    finished_order.append(car["name"])

    scores = {}
    for index in range(len(finished_order)):
   
        scores[finished_order[index]] = len(finished_order) - index
    return scores, finished_order


def get_ranking(scores):
    """Return players from highest score to lowest score."""
    return sorted(scores, key=scores.get, reverse=True)


def get_loser(ranking):
    """The last car to finish is the person who pays the bill."""
    return ranking[-1]
