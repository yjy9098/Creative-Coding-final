"""Main Python program for the random car race."""

from PlayerFunctions import clean_names
from RaceFunctions import get_loser, get_ranking, start_race


def run_game(names):
    """Run one race and return a complete result dictionary."""
    players = clean_names(names)

    if len(players) < 2:
        raise ValueError("At least two players are required.")

    scores = start_race(players)
    ranking = get_ranking(scores)

    return {
        "players": players,
        "scores": scores,
        "ranking": ranking,
        "loser": get_loser(scores),
    }


if __name__ == "__main__":
    result = run_game(["Jingyi", "Emma", "Tae"])
    print(result)
