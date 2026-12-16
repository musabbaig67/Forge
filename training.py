"""Local import and analytics for Forge. Never upload your database to GitHub."""
import argparse
import json
import sqlite3
from pathlib import Path
from datetime import date


def convert(path):
    db = sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True)
    db.row_factory = sqlite3.Row
    def rows(sql, *args):
        return [dict(row) for row in db.execute(sql, args)]
    users = rows("SELECT name FROM User WHERE user_id = 1")
    data = dict(name=(users[0]["name"] if users else None) or "Athlete",
                goal=4, workouts=[], templates=[], weights=[], catalog=[])
    data["catalog"] = rows("""SELECT exercise_name AS name, muscle_group_name AS 'group', description
                              FROM Exercise JOIN Muscle_Group USING(muscle_group_id)""")
    data["weights"] = rows("""SELECT log_date AS day, height, body_weight AS weight
                              FROM Body_Progress WHERE user_id=1 ORDER BY progress_id""")
    for w in rows("SELECT workout_id, workout_date AS day, workout_name AS name, notes FROM Workout WHERE user_id=1 ORDER BY workout_id"):
        items = rows("""SELECT workout_exercise_id, exercise_name AS name, notes AS note
                        FROM Workout_Exercise JOIN Exercise USING(exercise_id)
                        WHERE workout_id=? ORDER BY exercise_order""", w.pop("workout_id"))
        for item in items:
            item["sets"] = rows("SELECT reps, weight FROM Exercise_Set WHERE workout_exercise_id=? ORDER BY set_number",item.pop("workout_exercise_id"))
        data["workouts"].append(dict(w,items=items))
    for t in rows("SELECT template_id, template_name AS name, notes FROM Workout_Template WHERE user_id=1"):
        items = {}
        for e in rows("""SELECT * FROM Template_Exercise JOIN Exercise USING(exercise_id)
                         WHERE template_id=? ORDER BY exercise_order, template_exercise_id""", t.pop("template_id")):
            item = items.setdefault(e["exercise_order"],dict(name=e["exercise_name"],sets=[]))
            for _ in range(e["planned_sets"]):
                item["sets"].append(dict(reps=e["planned_reps"],weight=e["planned_weight"]))
        data["templates"].append(dict(t,day=date.today().isoformat(),items=list(items.values())))
    db.close()
    return data


def analyze(data):
    import pandas as pd
    import numpy as np
    records = [(w["day"], e["name"], s["weight"], s["reps"])
               for w in data["workouts"] for e in w["items"] for s in e["sets"]]
    if not records:
        print("No sets recorded.")
        return
    df = pd.DataFrame(records,columns=["day","exercise","weight","reps"])
    df.day = pd.to_datetime(df.day)
    df["volume"] = df.weight * df.reps
    for period in ["W-SUN","MS"]:
        print(df.resample(period,on="day").volume.sum().rename("Volume (lb)").to_string())
    for lift,group in df.groupby("exercise"):
        y = group.groupby("day").weight.max().to_numpy()
        print(lift, "best (lb)", max(y))
        if len(y) >= 5:
            model = np.polyfit(np.arange(len(y)),y,1)
            print("Next logged day trend (lb)",round(max(0,np.polyval(model,len(y))),1))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source",type=Path)
    parser.add_argument("--out",type=Path)
    args = parser.parse_args()
    data = json.loads(args.source.read_text()) if args.source.suffix==".json" else convert(args.source)
    if args.out:
        with args.out.open("x",encoding="utf-8") as f:
            json.dump(data,f)
    else:
        analyze(data)
