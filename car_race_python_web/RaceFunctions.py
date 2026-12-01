"""The main race calculations."""

from RandomFunctions import random_score


def start_race(players):
    """Give every player a random score."""
    scores = {}
    for player in players:
        scores[player] = random_score()
    return scores


def get_ranking(scores):
    """Return players from highest score to lowest score."""
    return sorted(scores, key=scores.get, reverse=True)


def get_loser(scores):
    """The lowest score is the person who pays."""
    return min(scores, key=scores.get)
