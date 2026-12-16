# Forge · Workout tracker

A personal training journal for logging workouts, tracking personal records and visualizing progress. Built with HTML, CSS and JavaScript, with optional Python analytics.

## First run

Open docs/index.html in a browser or run `python3 -m http.server 8080 --directory docs --bind 127.0.0.1` from this folder (Windows: replace python3 with python). Visit http://127.0.0.1:8080. Use the same address each time for consistent browser storage.

Explore the sample workouts. Open the profile icon and choose **Clear sample data and start fresh** before logging real sessions. Set your name and weekly goal. Use **Log workout** to enter sets, with 0 lb for bodyweight. Save templates from the editor. Select a workout in History to edit it. Open Analytics to add measurements and Records to inspect a lift.

## GitHub Pages

1. Create a new repository. Upload the extracted files with the docs folder at the repository root. Keep your original coursework separate.
2. In Settings → Pages choose Deploy from a branch, main, /docs and Save. Use the URL GitHub displays after deployment. Only docs is needed for the static site.
The static site stores one journal per browser origin. Clearing browser data removes it. Anyone using the same browser profile can see it. Use Profile → Export journal for a backup, or Import journal to replace the current journal on another device. Keep database files and exports out of Git, including public Pages folders.

## Import the original gym_tracker.db

From a terminal in this folder run:

```
python3 training.py /path/to/gym_tracker.db --out forge-import.json
```

Choose the new file under Profile → Import journal. Import replaces the current journal, so export a backup first. This read-only converter expects the original nine-table schema, user 1, ISO dates, pounds and inches. It imports the display name, exercise catalog, sessions, sets, templates and measurements. Email and original database IDs are omitted. Exercises are identified by name. Templates are independent snapshots.

## Optional Python analysis

```
python3 -m pip install -r requirements.txt
python3 training.py forge-import.json
```

Pass a browser export or the original database. Pandas groups volume by calendar week and month. NumPy fits a line to each exercise's highest weight by logged day after five observations. The dashboard uses the same least-squares approach in JavaScript with the selected range and also supports volume and body weight estimates. Points are equally spaced by logged day. These are rough extrapolations with no validated prediction accuracy.

Volume sums reps × weight across sets. The dashboard cards compare rolling 28-day periods, weekly goals reset Monday, and Analytics compares rolling 7- and 30-day windows. A record is the highest weight with reps breaking ties. Bodyweight-only sets count toward sets and reps but add no external load.
