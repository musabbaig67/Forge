const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const paths = [
  "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  "M2 10v4m3-7v10m3-12v14m8-14v14m3-12v10m3-7v4M8 12h8",
  "M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v6l4 2",
  "M3 3v18h18M7 16v-5m5 5V5m5 11V9",
  "M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 6 4 6m10-6h4q0 6-4 6M12 14v5m-4 2h8",
  "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
  "M4 12h16M12 4v16",
  "M6 6l12 12M6 18 18 6",
  "M5 12l5 5L20 7",
  "M3 21l1-5L17 3l4 4L8 20zM14 6l4 4",
  "M3 6h18v15H3zM7 3v5m10-5v5M3 11h18",
  "M3 20h18V4H3zM9 10l3 3 3-3M7 7h10",
  "M9 6l6 6-6 6",
  "M3 16l6-6 4 4 8-9m-6 0h6v6",
  "M12 3v2m0 14v2M3 12h2m14 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
];
const icon = (i) =>
  `<svg aria-hidden="true" class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[i]}"/></svg>`;
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (label, action, cls = "", title = "") =>
  `<button type="button" class="${cls}" onclick="${action}" ${title ? 'aria-label="' + title + '"' : ""}>${label}</button>`;
const fmt = (v) => v.toLocaleString("en-US", { maximumFractionDigits: 1 }),
  sum = (a) => a.reduce((t, n) => t + n, 0);
const iso = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const date = (s) => new Date(s + "T12:00:00"),
  now = () => iso(new Date()),
  ago = (n) => {
    let d = new Date();
    d.setDate(d.getDate() - n);
    return iso(d);
  };
const pretty = (s) =>
  date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const key = "forge-1:" + location.pathname.replace(/index[.]html$/, ""),
  dlg = $("dialog"),
  form = $("form");
let data,
  revision = 0,
  page = 0,
  range = 28,
  metric = 0,
  lift = "",
  busy = false,
  timer;
const empty = () => ({
  name: "Athlete",
  goal: 4,
  workouts: [],
  weights: [],
  templates: [],
  catalog: [],
});
const basics = [
  "Bench Press",
  "Incline Dumbbell Press",
  "Overhead Press",
  "Triceps Extension",
  "Barbell Row",
  "Lat Pulldown",
  "Biceps Curl",
  "Deadlift",
  "Back Squat",
  "Leg Press",
  "Romanian Deadlift",
  "Calf Raise",
  "Pull-Up",
  "Push-Up",
  "Lateral Raise",
];
function sample() {
  const d = empty();
  d.demo = true;
  d.name = "Demo athlete";
  const types = ["Push Day", "Pull Day", "Leg Day", "Upper Body"];
  const list = [
    [0, 1, 2, 3],
    [7, 4, 5, 6],
    [8, 9, 10, 11],
    [0, 4, 2, 6],
  ];
  let j = 0;
  for (let i = 83; i >= 0; i--) {
    if (
      ![0, 2, 4, 5].includes(i % 7) ||
      [9, 22, 30, 33, 44, 56, 65, 72, 79].includes(i)
    )
      continue;
    let t = j % 4;
    const items = list[t].map((k) => {
      let base = [140, 45, 75, 35, 100, 100, 20, 230, 190, 290, 130, 90][k];
      let top =
        base + 5 * Math.floor(j / (k === 7 ? 5 : 6)) + (j % 5 === 0 ? 5 : 0);
      return {
        name: basics[k],
        sets: [0, 1, 2, 3]
          .slice(0, 3 + Number((j + k) % 3 === 1))
          .map((m) => ({
            reps: (k === 7 ? 5 : 8) + (j % 3) - m,
            weight: top - 10 + m * 5,
          })),
      };
    });
    d.workouts.push({
      sample: true,
      day: ago(i),
      name: types[t],
      items,
      notes: "",
    });
    d.weights.push({
      sample: true,
      day: ago(i),
      weight: +(182 - j * 0.11 + Math.sin(j) * 0.6).toFixed(1),
    });
    j++;
  }
  d.templates = d.workouts.slice(-4).map((w) => structuredClone(w));
  return d;
}
function notice(msg) {
  clearTimeout(timer);
  $("output").textContent = msg;
  timer = setTimeout(() => ($("output").textContent = ""), 3300);
}
function error(msg) {
  if (dlg.open) $("#error").textContent = msg;
  else alert(msg);
}
function save(next, msg = "Saved") {
  if (busy) return;
  busy = true;
  try {
    if (
      JSON.parse(localStorage.getItem(key) || "null")?.revision !==
      (revision || undefined)
    )
      throw Error("Reload to see newer changes.");
    localStorage.setItem(
      key,
      JSON.stringify({ data: next, revision: revision + 1 }),
    );
    revision++;
    data = next;
    dlg.close();
    render();
    notice(msg);
  } catch (e) {
    error(e.message);
  } finally {
    busy = false;
  }
}
function copy() {
  return structuredClone(data);
}
const sets = (w) => w.items.flatMap((e) => e.sets),
  volume = (w) => sum(sets(w).map((s) => s.reps * s.weight));
const latest = (a) =>
  a
    .map((w, i) => ({ ...w, i }))
    .reverse()
    .sort((a, b) => b.day.localeCompare(a.day));
function records(ws) {
  const best = new Map();
  for (const w of latest(ws))
    for (const e of w.items)
      for (const s of e.sets) {
        const id = e.name.toLowerCase(),
          old = best.get(id);
        if (
          !old ||
          s.weight > old.weight ||
          (s.weight === old.weight && s.reps > old.reps)
        )
          best.set(id, { ...s, name: e.name, day: w.day });
      }
  return [...best.values()].sort(
    (a, b) => b.day.localeCompare(a.day) || b.weight - a.weight,
  );
}
const pages = [
  "Dashboard",
  "Workouts",
  "History",
  "Analytics",
  "Records",
  "Templates",
];
function go(n) {
  page = n;
  render();
  scrollTo(0, 0);
}
function render() {
  const d = data;
  $("nav").innerHTML = pages
    .map((p, i) =>
      btn(icon(i) + p, "go(" + i + ")", page === i ? "active" : ""),
    )
    .join("");
  $("#user").innerHTML = btn(
    `<span class="avatar">${esc(d.name[0]?.toUpperCase())}</span><span>${esc(d.name.slice(0, 14))}<small>${d.demo ? "Sample data" : "This browser"}</small></span>${icon(14)}`,
    "settings()",
    "",
    "Profile and data",
  );
  $("header").innerHTML =
    `<div><h1>${pages[page]}</h1><p>${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p></div><div class="actions">${d.demo && innerWidth > 600 ? btn("Clear demo", "fresh()", "secondary") : ""}${btn(icon(6) + " Log workout", "editor()", "primary")}</div>`;
  $("section").innerHTML = [
    dashboard,
    workouts,
    historyView,
    analytics,
    recordPage,
    templates,
  ][page]();
  if (page === 2) filterHistory();
}
function fresh() {
  if (
    data.demo &&
    confirm(
      "Remove sample entries? Your own workouts, templates and weigh-ins will stay.",
    )
  ) {
    const d = copy();
    for (const k of ["workouts", "templates", "weights"])
      d[k] = d[k].filter((w) => !w.sample);
    delete d.demo;
    if (d.name === "Demo athlete") d.name = "Athlete";
    page = 0;
    save(d, "Your journal is ready");
  }
}
const badge = (id, c = "") => `<span class="badge ${c}">${icon(id)}</span>`;
const bar = (a, b = "") => `<div class="bar"><h2>${a}</h2>${b}</div>`;
const blank = (s) => `<div class="empty">${s}</div>`;
function spark(nums, c) {
  let low = Math.min(...nums),
    span = Math.max(...nums) - low || 1;
  return `<svg class="spark" viewBox="0 0 100 42" preserveAspectRatio="none"><polyline points="${nums.map((n, i) => (i * 100) / (nums.length - 1) + "," + (38 - (33 * (n - low)) / span)).join(" ")}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
}
function stats() {
  let all = data.workouts,
    weights = latest(data.weights),
    last = weights[0];
  let since = (n) => all.filter((w) => w.day >= ago(n - 1));
  let a = since(28),
    b = since(56).filter((w) => w.day < ago(27));
  let totals = (ws) => [
    ws.length,
    sum(ws.map(volume)),
    ws.flatMap(sets).length,
  ];
  let values = totals(a),
    old = totals(b);
  let series = Array.from({ length: 12 }, (_, i) =>
    totals(
      all.filter((w) => w.day >= ago(83 - i * 7) && w.day <= ago(77 - i * 7)),
    ),
  );
  let diff =
    last && weights[1] ? +(last.weight - weights[1].weight).toFixed(2) : null;
  return (
    '<div class="stats">' +
    ["Workouts", "Total volume", "Total sets", "Body weight"]
      .map((title, i) => {
        let delta =
          i === 3
            ? diff == null
              ? "Latest entry"
              : (diff > 0 ? "+" : "") + fmt(diff) + " lb"
            : old[i]
              ? (values[i] >= old[i] ? "+" : "") +
                fmt(100 * (values[i] / old[i] - 1)) +
                "%"
              : "Last 28 days";
        return `<article class="stat" title="${i === 3 ? "Change from previous entry" : "Last 28 days vs preceding 28 days"}"><div class="row">${badge([10, 1, 5, 11][i], "c" + i)}${title}</div><div class="number">${i === 3 ? (last ? fmt(last.weight) : "—") : fmt(values[i])} <small>${i % 2 ? "lb" : ""}</small></div><small><span class="delta">${delta}</span> ${i !== 3 && old[i] ? "vs prior 28d" : ""}</small>${spark(
          i === 3
            ? weights
                .slice(0, 12)
                .reverse()
                .map((w) => w.weight)
            : series.map((a) => a[i]),
          ["#8260ef", "#78b938", "#f19742", "#4798ee"][i],
        )}</article>`;
      })
      .join("") +
    "</div>"
  );
}
function goal() {
  let start = (new Date().getDay() + 6) % 7,
    days = Array.from({ length: 7 }, (_, i) => ago(start - i)),
    ws = data.workouts.filter((w) => days.includes(w.day)),
    n = ws.length;
  return `<article class="goal">${bar("Weekly goal", btn(icon(9), "settings()", "icon", "Edit weekly goal"))}<div class="ring"><svg viewBox="0 0 180 180" width="176"><circle cx="90" cy="90" r="75" fill="none" stroke="#37383f" stroke-width="13"/><circle cx="90" cy="90" r="75" fill="none" stroke="#c2f865" stroke-width="13" pathLength="100" stroke-dasharray="${Math.min(100, (n * 100) / data.goal)} 100" stroke-linecap="round" transform="rotate(-90 90 90)"/></svg><div><b>${n}<span> / ${data.goal}</span></b><br><small>workouts</small></div></div><div class="days">${days
    .map((d, i) => {
      let ok = ws.some((w) => w.day === d);
      return `<div>${"MTWTFSS"[i]}<strong class="${ok ? "done " : ""}${i === start ? "today" : ""}">${ok ? icon(8) : date(d).getDate()}</strong></div>`;
    })
    .join("")}</div></article>`;
}
function workoutRows(ws) {
  return (
    '<div class="list">' +
    (ws
      .map((w, j) =>
        btn(
          `${badge(1, "c" + (j % 4))}<span>${esc(w.name)}<small>${pretty(w.day)} · ${w.items.length} exercise${w.items.length === 1 ? "" : "s"} · ${sets(w).length} set${sets(w).length === 1 ? "" : "s"}</small></span><span class="end">${fmt(volume(w))} lb</span>${icon(12)}`,
          "editor(" + w.i + ")",
          "item",
        ),
      )
      .join("") || blank("Log your first workout to see it here.")) +
    "</div>"
  );
}
function recordList(limit) {
  return (
    '<div class="list">' +
    (records(data.workouts)
      .slice(0, limit)
      .map((r) =>
        btn(
          `${badge(4, "gold")}<span>${esc(r.name)}<small>${pretty(r.day)} · ${r.reps} reps</small></span><span class="end">${fmt(r.weight)} lb</span>`,
          "strength(" +
            records(data.workouts).findIndex((x) => x.name === r.name) +
            ")",
          "item",
        ),
      )
      .join("") || blank("Your best sets will appear here.")) +
    "</div>"
  );
}
function strength(i) {
  lift = records(data.workouts)[i].name;
  metric = 1;
  go(3);
}
function dashboard() {
  return (
    stats() +
    `<div class="grid">${chart(0)}${goal()}<article>${bar("Recent workouts", btn("View all", "go(2)", "link"))}${workoutRows(latest(data.workouts).slice(0, 4))}</article><article>${bar("Personal records", btn("View all", "go(4)", "link"))}${recordList(4)}</article></div>`
  );
}
function recordPage() {
  return (
    '<article><p class="muted">Heaviest set per exercise, with reps as the tiebreaker. Select a lift to see its trend.</p>' +
    recordList() +
    "</article>"
  );
}
function historyView() {
  return '<article class="stack"><div class="fields"><label>Workout or exercise<input id="search" type="search" oninput="filterHistory()"></label><label>Date<input id="when" type="date" onchange="filterHistory()"></label></div><div id="results"></div></article>';
}
function filterHistory() {
  let q = $("#search").value.toLowerCase(),
    d = $("#when").value;
  $("#results").innerHTML = workoutRows(
    latest(data.workouts).filter(
      (w) =>
        (!d || d === w.day) &&
        [w.name, ...w.items.map((e) => e.name)].some((s) =>
          s.toLowerCase().includes(q),
        ),
    ),
  );
}
function templates() {
  return (
    "<article>" +
    bar("Saved templates", btn("+ New template", "editor(-1,true)")) +
    data.templates
      .map(
        (w, i) =>
          `<div class="bar wrap item"><div>${esc(w.name)}<small>${w.items.length} exercise${w.items.length === 1 ? "" : "s"} · ${sets(w).length} set${sets(w).length === 1 ? "" : "s"}</small></div><div class="actions">${btn("Edit", "editor(" + i + ",true)")}${btn("Use template", "editor(" + i + ",false,true)", "primary")}</div></div>`,
      )
      .join("") +
    (!data.templates.length
      ? blank("Save a workout as a template to repeat it later.")
      : "") +
    "</article>"
  );
}
function workouts() {
  return (
    "<article>" +
    bar("Repeat a workout", btn("Templates", "go(5)")) +
    latest(data.workouts)
      .slice(0, 6)
      .map((w) =>
        btn(
          badge(1) +
            esc(w.name) +
            "<small>" +
            pretty(w.day) +
            '</small><span class="end">Repeat</span>',
          "editor(" + w.i + ",false,true,true)",
          "item",
        ),
      )
      .join("") +
    "</article>" +
    catalog()
  );
}

function series(m) {
  let points = new Map();
  if (m === 2) {
    for (let w of latest(data.weights).reverse()) points.set(w.day, w.weight);
  } else
    for (let w of data.workouts) {
      if (m === 0) points.set(w.day, (points.get(w.day) || 0) + volume(w));
      else
        for (let e of w.items)
          if (e.name.toLowerCase() === lift.toLowerCase())
            for (let s of e.sets)
              points.set(w.day, Math.max(points.get(w.day) || 0, s.weight));
    }
  return [...points]
    .sort(([a], [b]) => a.localeCompare(b))
    .filter(([day]) => day >= ago(range - 1));
}
function chart(m) {
  let a = series(m),
    v = a.map((x) => x[1]);
  let tabs =
    '<div class="tabs">' +
    [7, 28, 90]
      .map((n, i) =>
        btn(
          ["7D", "4W", "90D"][i],
          "range=" + n + ";render()",
          range === n ? "on" : "",
        ),
      )
      .join("") +
    "</div>";
  let head = bar(["Training volume", "Strength", "Body weight"][m], tabs);
  if (!a.length)
    return (
      "<article>" + head + blank("No entries in this period.") + "</article>"
    );
  let max = Math.max(...v),
    min = m ? Math.max(0, Math.floor(Math.min(...v) - 2)) : 0;
  let step = Math.max(
    1,
    Math.ceil((max - min) / 4 / (max > 500 && m === 0 ? 500 : 1)) *
      (max > 500 && m === 0 ? 500 : 1),
  );
  let x = (i) => (v.length === 1 ? 50 : (i * 100) / (v.length - 1)),
    y = (n) => 100 - ((n - min) * 25) / step;
  let line = v.map((n, i) => (i ? "L" : "M") + x(i) + " " + y(n)).join(" ");
  let labels = new Set(
    Array.from(
      { length: Math.min(v.length, innerWidth < 600 ? 4 : 6) },
      (_, i) =>
        Math.round(
          (i * (v.length - 1)) /
            Math.max(1, Math.min(v.length, innerWidth < 600 ? 4 : 6) - 1),
        ),
    ),
  );
  return `<article class="chart">${head}<div class="number">${fmt(m ? v.at(-1) : sum(v))} <small>lb</small></div><small>${["Total weight lifted · per training day", "Heaviest set · per training day", "Latest reading · per logged day"][m]}</small><div class="graph"><div class="plot">
 ${Array.from({ length: 5 }, (_, i) => `<div class="tick" style="bottom:${25 * i}%"><span>${fmt(min + step * i)}</span></div>`).join("")}
 <svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="grad" x2="0" y2="1"><stop stop-color="#7654f0" stop-opacity=".25"/><stop offset="1" stop-color="#7654f0" stop-opacity=".01"/></linearGradient></defs><path d="${line} L100 100 H0Z" fill="${v.length > 1 ? "url(#grad)" : "none"}"/><path d="${line}" fill="none" stroke="#7356eb" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
 ${a.map(([day, n], i) => `<button class="dot" style="left:${x(i)}%;top:${y(n)}%" aria-label="${pretty(day)} · ${fmt(n)} lb"></button>${labels.has(i) ? '<span class="xt" style="left:' + x(i) + '%">' + pretty(day) + "</span>" : ""}`).join("")}</div></div></article>`;
}
function analytics() {
  let lifts = records(data.workouts).map((w) => w.name);
  if (!lifts.includes(lift)) lift = lifts[0] || "";
  let a = series(metric),
    v = a.map((p) => p[1]),
    mean = sum(v) / v.length,
    mid = (v.length - 1) / 2;
  let slope =
    sum(v.map((n, i) => (i - mid) * (n - mean))) /
    sum(v.map((_, i) => (i - mid) ** 2));
  let forecast =
    v.length >= 5
      ? fmt(Math.max(0, mean + slope * (v.length - mid))) + " lb"
      : "Needs 5 logged days";
  return `<div class="bar wrap"><div class="tabs">${["Volume", "Strength", "Body weight"].map((s, i) => btn(s, "metric=" + i + ";render()", metric === i ? "on" : "")).join("")}</div>${btn("+ Weigh in", "weigh()")} </div>
 ${metric === 1 ? '<label>Exercise<select onchange="lift=this.value;render()">' + lifts.map((l) => "<option " + (lift === l ? "selected" : "") + ">" + esc(l) + "</option>").join("") + "</select></label>" : ""}
 <div class="grid">${chart(metric)}<article class="stack">${bar("Next entry estimate", badge(13))}<h2 class="number">${forecast}</h2><p class="muted">Linear trend across ${v.length} logged days in this range. Days are spaced by entry. This estimate is descriptive and can vary with your routine.</p></article></div>
 <div class="grid"><article><h2>Training trends</h2>${[7, 30]
   .map((n) => {
     const group = (i) =>
       data.workouts.filter(
         (w) => w.day >= ago((i + 1) * n - 1) && w.day <= ago(i * n),
       );
     return [0, 1]
       .map(
         (i) =>
           `<div class="item bar"><span>${i ? "Prior" : "Last"} ${n} days<small>${group(i).length} workouts</small></span><span class="end">${fmt(sum(group(i).map(volume)))} lb</span></div>`,
       )
       .join("");
   })
   .join("")}</article>
 <article><h2>Measurements</h2>${
   latest(data.weights)
     .map((w) =>
       btn(
         esc(w.day) +
           '<span class="end">' +
           fmt(w.weight) +
           " lb" +
           (w.height ? " · " + w.height + " in" : "") +
           "</span>" +
           icon(9),
         "weigh(" + w.i + ")",
         "item",
       ),
     )
     .join("") || blank("Add a weigh-in above.")
 }</article></div>`;
}
function modal(title, body, submit, action, extra = "") {
  form.innerHTML =
    bar(title, btn(icon(7), "dlg.close()", "icon", "Close")) +
    body +
    '<div id="error" role="alert" class="danger"></div><div class="actions">' +
    extra +
    (submit ? '<button class="primary">' + submit + "</button>" : "") +
    "</div>";
  form.onsubmit = (e) => {
    e.preventDefault();
    try {
      action(Object.fromEntries(new FormData(form)));
    } catch (e) {
      error(e.message);
    }
  };
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
const field = (title, id, val = "", attr = 'required maxlength="80"') =>
  `<label>${title}<input name="${id}" value="${esc(val)}" ${attr}></label>`;
const dayField = (v) =>
  field("Date", "day", v || now(), 'type="date" required max="' + now() + '"');
const number = (min = 1, step = 1) =>
  `type="number" min="${min}" step="${step}" max="99999" required`;
function remove(k, i) {
  if (confirm("Delete this entry?")) {
    let d = copy();
    d[k].splice(i, 1);
    save(d, "Deleted");
  }
}
const del = (k, i) =>
  i < 0 ? "" : btn("Delete", "remove('" + k + "'," + i + ")", "danger");
function weigh(i = -1) {
  const w = data.weights[i] || {};
  modal(
    "Body measurements",
    dayField(w.day) +
      field("Weight (lb)", "weight", w.weight, number(0.01, 0.01)) +
      field(
        "Height (in, optional)",
        "height",
        w.height || "",
        number(0.01, 0.01).replace("required", ""),
      ),
    "Save",
    (f) => {
      let d = copy();
      d.weights[i < 0 ? d.weights.length : i] = {
        day: f.day,
        weight: +f.weight,
        height: +f.height,
      };
      save(d);
    },
    del("weights", i),
  );
}
function exercises() {
  return [
    ...new Set([
      ...basics.filter((n) => !(data.hidden || []).includes(n)),
      ...data.catalog.map((c) => c.name),
      ...[...data.workouts, ...data.templates].flatMap((w) =>
        w.items.map((e) => e.name),
      ),
    ]),
  ].sort();
}
function addSet(box, s = { reps: 8, weight: 0 }) {
  box
    .querySelector(".sets")
    .insertAdjacentHTML(
      "beforeend",
      `<div class="row">${field("Reps", "reps", s.reps, number())}${field("Weight (lb)", "weight", s.weight, number(0, 0.01))}${btn(icon(7), "this.parentNode.remove()", "icon", "Remove set")}</div>`,
    );
}
function addItem(e = { name: "", sets: [{ reps: 8, weight: 0 }] }) {
  $("#items").insertAdjacentHTML(
    "beforeend",
    `<fieldset><div class="row"><input required aria-label="Exercise" maxlength="80" list="exercises" placeholder="Choose or type exercise" value="${esc(e.name)}">${btn(icon(7), "this.closest('fieldset').remove()", "icon", "Remove exercise")}</div><div class="sets stack"></div>${btn("+ Add set", "addSet(this.closest('fieldset'))")}${field("Exercise notes", "note", e.note, 'maxlength="500"')}</fieldset>`,
  );
  e.sets.forEach((s) => addSet($("#items").lastElementChild, s));
}
function editor(i = -1, t = false, reuse = false, repeat = false) {
  let k = t ? "templates" : "workouts",
    w = data[reuse && !repeat ? "templates" : k][i] || { items: [] };
  if (reuse) i = -1;
  modal(
    (i < 0 ? "New " : "Edit ") + (t ? "template" : "workout"),
    field(t ? "Template name" : "Workout name", "name", w.name) +
      (t ? "" : dayField(reuse ? now() : w.day)) +
      field("Notes", "notes", w.notes, 'maxlength="500"') +
      '<datalist id="exercises">' +
      exercises()
        .map((n) => "<option>" + esc(n) + "</option>")
        .join("") +
      '</datalist><div id="items" class="stack"></div>' +
      btn("+ Add exercise", "addItem()") +
      (t
        ? ""
        : '<label style="display:flex"><input style="width:auto" type="checkbox" name="template"> Also save as a new template</label>'),
    "Save " + (t ? "template" : "workout"),
    (f) => {
      const items = $$("fieldset").map((b) => ({
        name: b.querySelector("input").value.trim(),
        note: b.querySelector("[name=note]").value,
        sets: [...b.querySelectorAll(".sets .row")].map((r) => ({
          reps: +r.querySelector("[name=reps]").value,
          weight: +r.querySelector("[name=weight]").value,
        })),
      }));
      if (
        !f.name.trim() ||
        !items.length ||
        items.some((e) => !e.name || !e.sets.length)
      )
        return error("Enter a name and at least one set for each exercise.");
      const d = copy(),
        entry = {
          name: f.name.trim(),
          items,
          notes: f.notes,
          day: f.day || now(),
        };
      d[k][i < 0 ? d[k].length : i] = entry;
      if (f.template) d.templates.push(structuredClone(entry));
      save(d);
    },
    del(k, i),
  );
  if (w.items.length) w.items.forEach(addItem);
  else addItem();
}
const groups = [
  "Chest",
  "Chest",
  "Shoulders",
  "Arms",
  "Back",
  "Back",
  "Arms",
  "Back",
  "Legs",
  "Legs",
  "Legs",
  "Legs",
  "Back",
  "Chest",
  "Shoulders",
];
function catalog() {
  const rows = exercises().map((n) => {
    let i = data.catalog.findIndex((e) => e.name === n);
    return {
      name: n,
      i,
      group: data.catalog[i]?.group || groups[basics.indexOf(n)] || "Other",
    };
  });
  return `<article>${bar("Exercise catalog", btn("+ Add", "exercise()"))}<br><select aria-label="Muscle group" onchange="for(let b of document.querySelectorAll('[data-group]'))b.hidden=!!this.value&&b.dataset.group!==this.value"><option value="">All muscle groups</option>${[...new Set(rows.map((r) => r.group))].map((g) => "<option>" + esc(g) + "</option>").join("")}</select>${rows.map((r, i) => '<div data-group="' + esc(r.group) + '">' + btn(esc(r.name) + '<small class="end">' + esc(r.group) + "</small>" + icon(9), "exercise(" + i + ")", "item") + "</div>").join("")}</article>`;
}
function exercise(i = -1) {
  const name = exercises()[i],
    idx = data.catalog.findIndex((e) => e.name === name),
    w = data.catalog[idx] || { name, group: groups[basics.indexOf(name)] };
  modal(
    "Exercise",
    field("Exercise name", "name", name) +
      field("Muscle group", "group", w.group) +
      field("Description", "description", w.description, 'maxlength="500"'),
    "Save",
    (f) => {
      let d = copy();
      f.name = f.name.trim();
      if (
        !f.name ||
        !f.group.trim() ||
        exercises().some(
          (n) => n !== name && n.toLowerCase() === f.name.toLowerCase(),
        )
      )
        return error("Enter a unique name and muscle group.");
      d.catalog[idx < 0 ? d.catalog.length : idx] = f;
      for (let a of [...d.workouts, ...d.templates])
        for (let e of a.items) if (e.name === name) e.name = f.name;
      if (name !== f.name && basics.includes(name))
        (d.hidden ??= []).push(name);
      save(d);
    },
    [...data.workouts, ...data.templates].some((w) =>
      w.items.some((e) => e.name === name),
    )
      ? ""
      : i < 0
        ? ""
        : btn("Delete", "removeExercise(" + i + ")", "danger"),
  );
}

function backup() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  a.download = "forge-" + now() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function validate(d) {
  const num = (v) => Number.isFinite(v) && v >= 0 && v <= 9999999,
    str = (v) => typeof v === "string",
    day = (v) => str(v) && /^\d{4}-\d{2}-\d{2}$/.test(v) && iso(date(v)) === v;
  if (
    !str(d.name) ||
    !d.name.trim() ||
    !Number.isInteger(d.goal) ||
    d.goal < 1 ||
    d.goal > 50 ||
    ![d.workouts, d.templates, d.weights, d.catalog, d.hidden || []].every(
      Array.isArray,
    ) ||
    !d.catalog.every((e) => str(e.name) && str(e.group)) ||
    !d.weights.every(
      (w) => day(w.day) && num(w.weight) && (!w.height || num(w.height)),
    ) ||
    ![...d.workouts, ...d.templates].every(
      (w) =>
        str(w.name) &&
        day(w.day) &&
        Array.isArray(w.items) &&
        w.items.every(
          (e) =>
            str(e.name) &&
            Array.isArray(e.sets) &&
            e.sets.every((s) => num(s.weight) && num(s.reps)),
        ),
    )
  )
    throw Error("Invalid journal.");
  return d;
}
async function restore(file) {
  if (!file) return;
  try {
    let d = validate(JSON.parse(await file.text()));
    if (
      confirm(
        "Replace this journal with " +
          d.workouts.length +
          " workouts? Export a backup first if you need the current data.",
      )
    )
      save(d, "Imported");
  } catch {
    error("Select a valid Forge JSON export.");
  }
}
function settings() {
  modal(
    "Profile & data",
    field("Display name", "name", data.name) +
      field(
        "Weekly workout goal",
        "goal",
        data.goal,
        'type="number" min="1" max="50" required',
      ) +
      '<p class="muted">' +
        "Stored in this browser only. Export before clearing site data." +
      "</p>" +
      btn("Export journal (.json)", "backup()") +
      '<label>Import journal<input type="file" accept=".json" onchange="restore(this.files[0])"></label>' +
      (data.demo
        ? btn("Clear sample data and start fresh", "fresh()", "danger")
        : ""),
    "Save",
    (f) => {
      if (!f.name.trim()) return error("Enter a name.");
      let d = copy();
      d.goal = +f.goal;
      d.name = f.name.trim();
      save(d);
    },
  );
}
function init() {
  try {
    const state = JSON.parse(localStorage.getItem(key) || "null");
    data = state?.data ? validate(state.data) : sample();
    revision = state?.revision || 0;
    render();
  } catch (e) {
    console.error(e);
    $("section").textContent =
      "Could not open your journal. Check your browser storage, then reload.";
  }
}
init();
function removeExercise(i) {
  if (!confirm("Delete unused exercise?")) return;
  const name = exercises()[i],
    d = copy();
  d.catalog = d.catalog.filter((e) => e.name !== name);
  if (basics.includes(name)) (d.hidden ??= []).push(name);
  save(d, "Deleted");
}
