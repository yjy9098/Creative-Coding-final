# Who Pays the Bill? - Python Web Game

Python is the core of this project. `project.py` calls the other Python files and calculates the race result. Flask provides the website interface. JavaScript is only used to animate the cars and display uploaded images in the browser.

## Files

- `project.py` - main Python program
- `app.py` - Flask web server and API route
- `PlayerFunctions.py` - cleans and validates player names
- `RandomFunctions.py` - creates random scores
- `RaceFunctions.py` - calculates scores, rankings, and the person who pays
- `templates/index.html` - page structure
- `static/style.css` - page design
- `static/script.js` - browser animation and image upload preview
- `requirements.txt` - Flask dependency

## Run locally

```bash
pip install -r requirements.txt
python app.py
```

Open `http://localhost:5000`.

## Test the Python code directly

```bash
python project.py
```

GitHub can store this complete project. GitHub Pages cannot run Python/Flask; use Render or PythonAnywhere if you want the Python website to be publicly hosted.
