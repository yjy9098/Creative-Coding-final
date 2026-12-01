from PlayerFunctions import clean_names
from RaceFunctions import get_loser, get_ranking, start_race


def run_game(names):
    """Run one race and return a complete result dictionary."""
    players = clean_names(names)

    if len(players) < 2:
        raise ValueError("At least two players are required.")

    scores, ranking = start_race(players)

    return {
        "players": players,
        "scores": scores,
        "ranking": ranking,
        "loser": get_loser(ranking),
    }


if __name__ == "__main__":
    result = run_game(["Jingyi", "Emma", "Tae"])
    print(result)
