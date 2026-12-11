#This code creates a Flask web server, displays the game page, receives the list of players, and calls `run_game()` to generate the race result.

from flask import Flask, jsonify, render_template, request

from project import run_game


app = Flask(__name__)


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/api/race")
def race():
    data = request.get_json(silent=True) or {}
    names = data.get("players", [])

    try:
        result = run_game(names)
        return jsonify(result)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


if __name__ == "__main__":
    app.run(debug=True)
