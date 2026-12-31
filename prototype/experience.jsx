import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  CalendarDays,
  Bell,
  Plus,
  Zap,
  Flame,
  Droplets,
  ChevronRight,
  Clock3,
  Heart,
  Search,
  Star,
  Check,
  Play,
  Dumbbell,
  Utensils,
  AlarmClock,
  Activity,
  ShieldCheck,
  HeartPulse,
  UserRound,
  Settings,
  Camera,
  Footprints,
  ChartNoAxesColumn,
  CloudOff,
  Bookmark,
  Salad,
  Leaf,
  Carrot,
  EggFried,
  Coffee,
  Apple,
  Timer,
  RefreshCw,
  MessageCircle,
  Trash2,
  ArrowLeft,
  TriangleAlert,
  Download,
  Lock,
  Smartphone,
  Share2,
  BadgeCheck,
  CircleHelp,
  Minus,
  Target,
} from "lucide-react";
import { useGym, Header, Row, Button } from "./main";
import gym from "./art/gym.webp";
import run from "./art/run.webp";
import bowl from "./art/bowl.webp";

const recipes = [
  [
    "Harvest chicken bowl",
    "Protein",
    520,
    25,
    "Chicken, avocado, quinoa, chickpeas, greens and lemon.",
    "Combine cooked quinoa and chickpeas. Add cooked chicken, greens and sliced avocado. Finish with lemon.",
  ],
  [
    "Green quinoa bowl",
    "Vegan",
    410,
    15,
    "Quinoa, chickpeas, avocado, spinach and lime.",
    "Toss cooked quinoa with chickpeas and spinach. Top with avocado and lime juice.",
  ],
  [
    "Avocado toast",
    "Breakfast",
    310,
    10,
    "Bread, avocado, tomato and pepper.",
    "Toast the bread, mash the avocado and top with tomato and pepper. Contains wheat.",
  ],
  [
    "Apple oat bites",
    "Snacks",
    180,
    10,
    "Apple, oats and sunflower butter.",
    "Mix oats, grated apple and sunflower butter. Roll into small bites and chill.",
  ],
  [
    "Espresso oats",
    "Breakfast",
    340,
    10,
    "Oats, milk, espresso and banana.",
    "Soak oats in milk and espresso overnight in the fridge. Top with banana. Contains milk.",
  ],
];
const moves = {
  "Dumbbell row":
    "Support yourself on a stable bench. Keep your back neutral and draw one elbow toward your hip. Lower with control.",
  "Wall push-up":
    "Place palms on the wall at chest height. Bend your elbows gently and press back.",
  "Band pull":
    "Hold the band in front of your chest. Pull gently apart and return slowly.",
  "Easy march":
    "Stand near a stable support. Lift one foot at a time at a comfortable pace.",
  "Shoulder rolls":
    "Relax your arms and slowly circle your shoulders in a comfortable range.",
  "Palm press":
    "Gently press your palms together at chest level. Keep breathing, then release.",
};
const fmt = (n) => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
function Gauge({ value }) {
  return (
    <div className="gauge">
      <svg
        viewBox="0 0 340 193"
        role="img"
        aria-label={value + " of 2000 calories"}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <rect
            key={i}
            x="155"
            y="5"
            width="30"
            height="58"
            rx="10"
            transform={"rotate(" + (-91 + i * 14) + " 170 172)"}
            fill={i < Math.round((value * 14) / 2000) ? "var(--accent)" : "var(--line)"}
          />
        ))}
      </svg>
      <div>
        <Zap fill="var(--accent)" color="var(--accent)" size={19} />
        <small>Today · 20 Aug</small>
        <h1>{value} kcal</h1>
        <span>Goal 2,000 kcal</span>
      </div>
    </div>
  );
}
function Top({ title }) {
  const { go } = useGym();
  return (
    <header>
      <button
        className="icon"
        aria-label="Calendar"
        onClick={() => go("Calendar")}
      >
        <CalendarDays />
      </button>
      <b>{title}</b>
      <button
        aria-label="Notifications"
        className="icon dot"
        onClick={() => go("Notifications")}
      >
        <Bell fill="currentColor" />
      </button>
    </header>
  );
}
function Discover() {
  const { go, d, set } = useGym();
  const options = [
    ["All", Salad],
    ["Vegan", Leaf],
    ["Protein", EggFried],
    ["Snacks", Apple],
    ["Breakfast", Coffee],
  ];
  const list = recipes.filter(
    ([n, t]) =>
      (d.tab === "All" || d.tab === t) &&
      n.toLowerCase().includes(d.query.toLowerCase()) &&
      (!d.vegan || t === "Vegan"),
  );
  return (
    <div className="stack discover">
      <header>
        <div className="search">
          <Search />
          <input
            aria-label="Search recipes"
            placeholder="Search recipes"
            value={d.query}
            onChange={(e) => set({ query: e.target.value })}
          />
        </div>
        <button aria-label="Saved" className="icon" onClick={() => go("Saved")}>
          <Bookmark />
        </button>
      </header>
      <div className="cats">
        {options.map(([t, I]) => (
          <button
            key={t}
            aria-pressed={t === d.tab}
            onClick={() => set({ tab: t })}
          >
            <i>
              <I />
            </i>
            {t}
          </button>
        ))}
      </div>
      <div className="row">
        <h3>
          Trending recipes <em>{list.length}</em>
        </h3>
        <button onClick={() => go("Diet preferences")}>Filters</button>
      </div>
      {!list.length && (
        <>
          <p>No recipes match those filters.</p>
          <Button onClick={() => set({ query: "", tab: "All", vegan: false })}>
            Clear filters
          </Button>
        </>
      )}
      {list.map(([n, t, k, m]) => (
        <div key={n} className="card meal">
          <div className="row">
            <h3>{n}</h3>
            <button
              className="star"
              aria-label={d.saved.includes(n) ? "Unsave" : "Save recipe"}
              onClick={() =>
                set({
                  saved: d.saved.includes(n)
                    ? d.saved.filter((x) => x !== n)
                    : [...d.saved, n],
                })
              }
            >
              <Star fill={d.saved.includes(n) ? "var(--accent)" : "none"} />
            </button>
          </div>
          <small>
            <Clock3 /> {m} min · {t}
          </small>
          <button
            className="recipe"
            onClick={() => {
              set({ recipe: n });
              go("Recipe");
            }}
          >
            {n === recipes[0][0] ? (
              <img src={bowl} alt={n} />
            ) : (
              <span className="foodart">
                {t === "Vegan" ? (
                  <Leaf />
                ) : t === "Snacks" ? (
                  <Apple />
                ) : (
                  <Coffee />
                )}
              </span>
            )}
            <span className="row">
              <span>
                Easy <mark />
              </span>
              <b>{k} kcal</b>
            </span>
          </button>
        </div>
      ))}
    </div>
  );
}
export function Experience({ name }) {
  const { d, set, go, reset } = useGym();
  const [choice, pick] = useState(""),
    [text, type] = useState(""),
    [count, amount] = useState(1),
    [reps, rep] = useState("10"),
    [weight, kg] = useState(""),
    [seconds, tick] = useState(name === "Rest" ? 60 : 0),
    [running, start] = useState(name === "Rest");
  useEffect(() => {
    if (!running) return;
    let i = setInterval(
      () => tick((n) => (name === "Rest" ? Math.max(0, n - 1) : n + 1)),
      1000,
    );
    return () => clearInterval(i);
  }, [running, name]);
  const week = [
    ["Mon", "Thu"],
    ["Mon", "Wed", "Sat"],
    ["Mon", "Tue", "Thu", "Sat"],
    ["Mon", "Tue", "Thu", "Fri", "Sun"],
  ][parseInt(d.Schedule) - 2];
  const strength = d.Equipment.startsWith("Gym")
    ? "Dumbbell row"
    : d.Equipment.endsWith("bands")
      ? "Band pull"
      : "Wall push-up";
  const workout =
    d.Goals === "Build strength"
      ? "Upper body strength"
      : d.Goals === "Improve endurance"
        ? "Steady cardio"
        : d.Goals === "Move more freely"
          ? "Gentle mobility"
          : "Everyday movement";
  const primary =
    d.Goals === "Build strength"
      ? strength
      : d.Goals === "Move more freely"
        ? "Shoulder rolls"
        : "Easy march";
  const exercises = [
    ...new Set([primary, "Shoulder rolls", "Palm press", "Easy march"]),
  ].slice(0, 3);
  const move = d.move || exercises[d.index || 0],
    image = move === "Dumbbell row" ? gym : run;
  const recipe = recipes.find((r) => r[0] === d.recipe) || recipes[0];
  const choices = (items, val, fn) => (
    <div className="chips">
      {items.map((x) => (
        <button className={val === x ? "on" : ""} key={x} onClick={() => fn(x)}>
          {x}
        </button>
      ))}
    </div>
  );
  const link = (label, to, Icon, sub) => (
    <Row key={label} icon={Icon} to={to} sub={sub}>
      {label}
    </Row>
  );
  const options = (items, key) =>
    items.map((x) => (
      <Row
        icon={Check}
        key={x}
        selected={key ? d[key] === x : choice === x}
        onClick={() => (key ? set({ [key]: x }) : pick(x))}
      >
        {x}
      </Row>
    ));
  const done =
    (patch, to = "Dashboard") =>
    () => {
      set(patch);
      go(to);
    };
  const stepper = (value, fn, max = 10) => (
    <div className="row card">
      <button
        aria-label="Decrease"
        className="icon pale"
        onClick={() => fn(Math.max(1, value - 1))}
      >
        <Minus />
      </button>
      <h2>{value}</h2>
      <button
        aria-label="Increase"
        className="icon pale"
        onClick={() => fn(Math.min(max, value + 1))}
      >
        <Plus />
      </button>
    </div>
  );
  const card = (
    <button className="training" onClick={() => go("Workout")}>
      <img src={d.Goals === "Build strength" ? gym : run} alt="" />
      <div>
        <small>{d.finished ? "COMPLETED" : "TODAY’S WORKOUT"}</small>
        <h2>{workout}</h2>
        <span>
          {d.minutes} min ·{" "}
          {d.Experience === "I train regularly" ? "Intermediate" : "Beginner"}
        </span>
      </div>
      <i>
        <Play fill="currentColor" />
      </i>
    </button>
  );
  const stats = (
    <div className="row stats" aria-label="Sample daily macros">
      {[
        ["Protein", "78 g", 74],
        ["Carbs", "142 g", 61],
        ["Fat", "42 g", 52],
      ].map(([n, v, w]) => (
        <div key={n}>
          <small>{n}</small>
          <b>{v}</b>
          <progress value={w} max="100" />
        </div>
      ))}
    </div>
  );
  const timer = (
    <div className="card timer">
      <h1>{fmt(seconds)}</h1>
      <button onClick={() => start(!running)}>
        {running ? "Pause" : "Start timer"}
      </button>
    </div>
  );
  const weekRow = (
    <div className="week">
      {"MTWTFSS".split("").map((letter, i) => (
        <span
          key={i}
          className={
            week.includes(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i])
              ? "planned"
              : ""
          }
        >
          {letter}
          <b>{18 + i}</b>
        </span>
      ))}
    </div>
  );
  const plan = (
    <>
      <h1>{d.Goals}</h1>
      <p>
        {d.Experience} · {d.Equipment}
      </p>
      {weekRow}
      <div className="card stack">
        <h2>{d.Schedule} a week</h2>
        <p>
          {week.join(" · ")} · {d.minutes} minutes
        </p>
        {exercises.map((x, i) => (
          <div className="row" key={x}>
            <b>
              {i + 1}. {x}
            </b>
            <small>{i ? "Support" : "Main"}</small>
          </div>
        ))}
      </div>
    </>
  );
  const safety = (
    <>
      <h1>Before you move</h1>
      <p>
        This plan is for adults. Stop if you feel unwell. Choose the first
        statement that applies.
      </p>
      {link(
        "Chest pressure, fainting or severe breathlessness",
        "Urgent help",
        TriangleAlert,
      )}
      {link("Pain, injury or medical restrictions", "Pain report", HeartPulse)}
      {link(
        "Pregnant, recently postpartum, under 18 or unsure",
        "Training paused",
        ShieldCheck,
      )}
      <Button
        onClick={done(
          { screened: true },
          d.paused
            ? "Training paused"
            : d.starting
              ? "Session"
              : "Plan preview",
        )}
      >
        I’m 18+ and none apply
      </Button>
    </>
  );
  const chart = (
    <div className="card stack">
      <h2>{d.finished ? 4 : 3} active days</h2>
      <p>Minutes trained this week</p>
      <div className="bars">
        {[28, 0, 34, d.finished ? d.minutes : 0, 0, 20, 0].map((v, i) => (
          <div key={i}>
            {v}
            <i
              style={{
                height: 6 + v * 3,
                background: v ? "var(--accent)" : "var(--line)",
              }}
            />
            {"MTWTFSS"[i]}
          </div>
        ))}
      </div>
    </div>
  );
  const log = (food, kcal) => () => {
    set({ kcal: d.kcal + kcal, journal: [{ food, kcal }, ...d.journal] });
    go("Journal");
  };
  function body() {
    switch (name) {
      case "Dashboard":
        return (
          <>
            <Top title="Dashboard" />
            <button className="plain" onClick={() => go("Journal")}>
              <Gauge value={d.kcal} />
            </button>
            {stats}
            <button
              className="add"
              aria-label="Add entry"
              onClick={() => go("Quick add")}
            >
              <Plus />
            </button>
            {card}
            <button className="card line" onClick={() => go("Water")}>
              <i>
                <Droplets />
              </i>
              <span>
                Hydration<small>{d.water * 250} ml today</small>
              </span>
              <div className="drops">
                {Array.from({ length: 8 }, (_, i) => (
                  <b key={i} className={i < d.water ? "full" : ""} />
                ))}
              </div>
              <ChevronRight />
            </button>
          </>
        );
      case "Plan preview":
        return (
          <>
            {plan}
            <p>Start with a comfortable pace. Your plan can change with you.</p>
            <Button to="Reminders">Use this plan</Button>
            <Button light to="Goals">
              Adjust answers
            </Button>
          </>
        );
      case "Reminders":
        return (
          <>
            <i className="big">
              <Bell />
            </i>
            <h1>A little nudge?</h1>
            <p>
              On {week.join(", ")} we’ll remind you at your chosen time. This
              preview won’t request device access.
            </p>
            <label>
              Reminder time
              <input
                type="time"
                value={d.notice}
                onChange={(e) => set({ notice: e.target.value })}
              />
            </label>
            <Button
              disabled={!d.notice}
              onClick={done(
                { remind: true },
                d.joined ? "Notifications" : "Create account",
              )}
            >
              Set reminder
            </Button>
            <Button
              light
              onClick={done(
                { remind: false },
                d.joined ? "Notifications" : "Create account",
              )}
            >
              {d.joined ? "Turn off" : "Maybe later"}
            </Button>
          </>
        );
      case "Create account":
      case "Sign in":
      case "Recovery code":
        return (
          <>
            <h1>
              {name === "Create account"
                ? "Save your plan"
                : name === "Sign in"
                  ? "Welcome back"
                  : "Recover access"}
            </h1>
            <p>
              Demo only. Use sample details. No credentials are sent or stored.
            </p>
            <label>
              Username
              <input defaultValue="alex_demo" autoComplete="off" />
            </label>
            {name === "Recovery code" && (
              <label>
                One-time code
                <input placeholder="Sample code" />
              </label>
            )}
            <label>
              {name === "Recovery code" ? "New password" : "Password"}
              <input
                type="password"
                autoComplete="new-password"
                defaultValue="sample-demo-only"
              />
            </label>
            {name === "Create account" && (
              <>
                <p>Choose what you’d sync with your account.</p>
                {["Workouts", "Food journal"].map((x) => (
                  <Row
                    key={x}
                    selected={d[x]}
                    icon={Check}
                    onClick={() => set({ [x]: !d[x] })}
                  >
                    {x}
                  </Row>
                ))}
              </>
            )}
            <Button onClick={done({ joined: true })}>
              {name === "Recovery code" ? "Reset and sign in" : name}
            </Button>
            {name === "Sign in"
              ? link("Use a recovery code", "Recovery code", Lock)
              : link("Already a member? Sign in", "Sign in", UserRound)}
            <Button light onClick={done({ joined: true })}>
              Explore as guest
            </Button>
          </>
        );
      case "Safety":
        return safety;
      case "Calendar":
        return (
          <>
            {weekRow}
            {planRows()}
            {link("Edit schedule", "Schedule", CalendarDays)}
          </>
        );
      case "Notifications":
        return (
          <>
            {link(
              d.remind
                ? "Workout reminder · " + d.notice
                : "Set a workout reminder",
              "Reminders",
              Bell,
            )}
            {link(
              "Your weekly review is ready",
              "Weekly review",
              ChartNoAxesColumn,
            )}
            {link("See your next workout", "Workout", Dumbbell)}
          </>
        );
      case "Quick add":
        return (
          <>
            {[
              ["Scan a meal", "Meal scan", Camera],
              ["Log food", "Add food", Utensils],
              ["Add water", "Water", Droplets],
              ["Start a workout", "Workout", Dumbbell],
              ["Recovery check-in", "Readiness", HeartPulse],
            ].map((a) => link(...a))}
          </>
        );
      case "Workout":
        return (
          <>
            <Top title="Training" />
            {weekRow}
            {card}
            <div className="row">
              <h3>Session plan</h3>
              <button onClick={() => go("Adapt")}>Adapt ↗</button>
            </div>
            {exercises.map((x, i) => (
              <Row
                key={x}
                icon={i ? Activity : Dumbbell}
                onClick={done({ move: x, index: i }, "Movement")}
                sub={i ? "Easy pace" : "Main movement"}
              >
                {x}
              </Row>
            ))}
            <Button
              onClick={done(
                { starting: true, move: null, index: 0, sets: [] },
                "Safety",
              )}
            >
              Start workout <Play />
            </Button>
            {link("Exercise library", "Exercises", Dumbbell)}
            {link("Ask your coach", "Coach", MessageCircle)}
          </>
        );
      case "Adapt":
        return (
          <>
            <h1>Make it fit</h1>
            <p>
              Choose today’s time and equipment. A shorter session keeps the
              main move first.
            </p>
            {choices(
              [10, 20, 30, 45].map((x) => x + " min"),
              d.minutes + " min",
              (x) => set({ minutes: parseInt(x) }),
            )}
            {options(questionsEquipment, "Equipment")}
            {link("Low energy or sore?", "Readiness", HeartPulse)}
            <Button to="Workout">See adjusted workout</Button>
          </>
        );
      case "Readiness":
        return (
          <>
            <h1>How do you feel?</h1>
            {options([
              "Ready to go",
              "Low energy",
              "Returning after a break",
              "Sore after training",
            ])}
            {choice && (
              <p>
                {choice === "Ready to go"
                  ? "Keep the planned session."
                  : "Try a shorter session or take a rest day. Stop if you feel pain."}
              </p>
            )}
            <Button
              disabled={!choice}
              onClick={done(
                { minutes: choice === "Ready to go" ? d.minutes : 10 },
                "Workout",
              )}
            >
              {choice && choice !== "Ready to go"
                ? "Use 10 minutes"
                : "Keep my plan"}
            </Button>
            {link("Report pain", "Pain report", HeartPulse)}
            <Button light to="Dashboard">
              Rest today
            </Button>
          </>
        );
      case "Exercises":
        return (
          <>
            <input
              placeholder="Find an exercise"
              aria-label="Search exercises"
              value={text}
              onChange={(e) => type(e.target.value)}
            />
            {Object.keys(moves)
              .filter((x) => x.toLowerCase().includes(text.toLowerCase()))
              .map((x) => (
                <Row
                  key={x}
                  icon={Dumbbell}
                  onClick={done({ move: x }, "Movement")}
                >
                  {x}
                </Row>
              ))}
            {!Object.keys(moves).some((x) =>
              x.toLowerCase().includes(text.toLowerCase()),
            ) && <p>No matching moves.</p>}
          </>
        );
      case "Movement":
        return (
          <>
            <img className="art" alt="" src={image} />
            <h1>{move}</h1>
            <p>{moves[move]}</p>
            <Button onClick={done({ starting: true }, "Safety")}>
              Use this move
            </Button>
            <Button light to="Exercises">
              Choose another
            </Button>
          </>
        );
      case "Session":
        return (
          <>
            <h1>{move}</h1>
            <p>{moves[move]}</p>
            {timer}
            <div className="row">
              <label>
                Reps
                <input
                  type="number"
                  value={reps}
                  onChange={(e) => rep(e.target.value)}
                />
              </label>
              <label>
                Load · kg
                <input
                  type="number"
                  value={weight}
                  placeholder="0"
                  onChange={(e) => kg(e.target.value)}
                />
              </label>
            </div>
            {d.sets.map((s, i) => (
              <small key={i}>{s}</small>
            ))}
            <Button
              disabled={
                !(
                  Number.isInteger(+reps) &&
                  +reps > 0 &&
                  +reps < 1000 &&
                  +weight >= 0 &&
                  +weight < 1000
                )
              }
              onClick={done(
                {
                  sets: [
                    ...d.sets,
                    move + " · " + reps + " reps × " + +weight + " kg",
                  ],
                },
                "Rest",
              )}
            >
              Log set
            </Button>
            <Button light to="Exercises">
              Swap exercise
            </Button>
            {link("End workout", "Session review", Check)}
            {link("Pain · stop", "Pain report", HeartPulse)}
            {link("Urgent help", "Urgent help", TriangleAlert)}
          </>
        );
      case "Rest":
        return (
          <>
            <h1>{seconds ? "Take a breather" : "Ready when you are"}</h1>
            {timer}
            <p>{d.sets.length} sets recorded</p>
            <Button to="Session">Another set</Button>
            <Button
              light
              onClick={done(
                { index: ((d.index || 0) + 1) % 3, move: null },
                "Session",
              )}
            >
              Next movement
            </Button>
            <Button light to="Session review">
              Finish workout
            </Button>
          </>
        );
      case "Session review":
        return (
          <>
            <h1>How did that feel?</h1>
            <p>{d.sets.length} sets logged</p>
            {options(["Easy", "Moderate", "Hard"])}
            <Button
              disabled={!choice}
              onClick={done({ finished: true, effort: choice }, "Complete")}
            >
              Save workout
            </Button>
            <Button light to="Dashboard">
              Discard
            </Button>
          </>
        );
      case "Complete":
        return (
          <>
            <i className="big">
              <Check />
            </i>
            <h1>Nice work!</h1>
            <p>
              {d.sets.length} sets · {d.effort || "Moderate"} effort
            </p>
            {chart}
            <Button to="Progress">See progress</Button>
            <Button light to="Share">
              Share a milestone
            </Button>
          </>
        );
      case "Pain report":
        return (
          <>
            <h1>Stop and rest</h1>
            <p>
              For sudden or severe pain, seek professional assessment. For
              urgent symptoms get emergency help now.
            </p>
            {link("Urgent help", "Urgent help", TriangleAlert)}
            <label>
              Where do you feel pain?
              <input placeholder="Example · knee" />
            </label>
            <p>Intensity · 1 mild to 10 severe</p>
            {stepper(count, amount)}
            <Button onClick={done({ paused: true }, "Training paused")}>
              End session and pause training
            </Button>
          </>
        );
      case "Training paused":
      case "Urgent help":
        return (
          <>
            <i className="big">
              <TriangleAlert />
            </i>
            <h1>
              {name === "Urgent help"
                ? "Stop exercising now"
                : "Training paused"}
            </h1>
            <p>
              {name === "Urgent help"
                ? "Seek emergency help now. Call 112 in India or your local emergency number. Do not resume."
                : "Get professional guidance before resuming exercise. The adult plan requires clearance after a safety hold."}
            </p>
            <Button onClick={done({ paused: true }, "Support")}>
              Review support options
            </Button>
          </>
        );
      case "Coach":
        return (
          <>
            <h1>What’s on your mind?</h1>
            <p>Choose a topic for a sample response.</p>
            {link("I have less time today", "Adapt", Clock3)}
            {link("I need a different exercise", "Exercises", RefreshCw)}
            {link("I feel sore", "Readiness", HeartPulse)}
            {link("I’m in pain", "Pain report", HeartPulse)}
            {link("Urgent symptoms", "Urgent help", TriangleAlert)}
          </>
        );
      default:
        return secondary();
    }
  }
  const questionsEquipment = [
    "Home · no equipment",
    "Home · bands",
    "Gym · weights",
  ];
  function planRows() {
    return week.map((x, i) => (
      <Row
        key={x}
        icon={CalendarDays}
        to="Workout"
        sub={workout + " · " + d.minutes + " min"}
      >
        {x} · Session {i + 1}
      </Row>
    ));
  }
  function secondary() {
    const [dish, kind, cal, mins, ingredients, directions] = recipe;
    const paid = d.plan === "Annual",
      promo = name === "Offer";
    switch (name) {
      case "Recipe":
        return (
          <>
            <h1>{dish}</h1>
            {dish === recipes[0][0] ? (
              <img className="art" src={bowl} alt={dish} />
            ) : (
              <i className="big">
                <Utensils />
              </i>
            )}
            <div className="row">
              <b>
                {mins} min · {kind}
              </b>
              <b>{cal} kcal / serving</b>
            </div>
            <h3>Ingredients</h3>
            <p>{ingredients}</p>
            <h3>Method</h3>
            <p>{directions}</p>
            <h3>Servings</h3>
            {stepper(count, amount)}
            <Button onClick={log(dish, cal * count)}>
              Log {cal * count} kcal
            </Button>
            <Button
              light
              onClick={() =>
                set({
                  saved: d.saved.includes(dish)
                    ? d.saved.filter((x) => x !== dish)
                    : [...d.saved, dish],
                })
              }
            >
              {d.saved.includes(dish) ? "Remove from saved" : "Save recipe"}
            </Button>
          </>
        );
      case "Saved":
        return (
          <>
            <h1>Your recipes</h1>
            {!d.saved.length && <p>Star a recipe to keep it here for later.</p>}
            {d.saved.map((x) => (
              <Row icon={Star} key={x} onClick={done({ recipe: x }, "Recipe")}>
                {x}
              </Row>
            ))}
            <Button to="Discover">Browse recipes</Button>
          </>
        );
      case "Diet preferences":
        return (
          <>
            <h1>Find your food</h1>
            <Row
              icon={Leaf}
              selected={d.vegan}
              onClick={() => set({ vegan: !d.vegan })}
            >
              Vegan only
            </Row>
            <p>
              Always check labels and ingredients for allergens. These sample
              recipes are not allergy-screened.
            </p>
            <Button onClick={done({ tab: "All", query: "" }, "Discover")}>
              Show matches
            </Button>
          </>
        );
      case "Meal scan":
        return (
          <>
            <div className="photo">
              <img src={bowl} alt="Sample bowl" />
              <span>Avocado</span>
              <span>Chicken</span>
              <span>Quinoa</span>
            </div>
            <h2>Scan your plate</h2>
            <p>
              Try a sample photo. Review the suggested ingredients and portions
              before logging.
            </p>
            <Button to="Confirm meal">
              <Camera /> Try sample scan
            </Button>
            <Button light to="Add food">
              Enter manually
            </Button>
          </>
        );
      case "Confirm meal": {
        const parts = [
          ["Chicken", 180],
          ["Quinoa", 150],
          ["Avocado", 100],
          ["Vegetables", 90],
        ];
        const removed = d.removed || [];
        const total =
          parts.reduce((v, [k, c]) => v + (removed.includes(k) ? 0 : c), 0) *
          count;
        return (
          <>
            <h1>{total} kcal</h1>
            <p>
              Estimated from the sample photo. Tap ingredients to include or
              remove them.
            </p>
            {parts.map(([k, c]) => (
              <Row
                icon={Check}
                key={k}
                selected={!removed.includes(k)}
                sub={c + " kcal per serving"}
                onClick={() =>
                  set({
                    removed: removed.includes(k)
                      ? removed.filter((v) => v !== k)
                      : [...removed, k],
                  })
                }
              >
                {k}
              </Row>
            ))}
            <h3>Servings</h3>
            {stepper(count, amount)}
            <Button disabled={!total} onClick={log("Scanned bowl", total)}>
              Confirm and log
            </Button>
            <Button light to="Add food">
              Correct manually
            </Button>
          </>
        );
      }
      case "Journal":
        return (
          <>
            <Gauge value={d.kcal} />
            <div className="row">
              <h2>Today’s meals</h2>
              <button
                className="icon"
                aria-label="Add meal"
                onClick={() => go("Add food")}
              >
                <Plus />
              </button>
            </div>
            {d.journal.map((item, i) => (
              <Row
                key={i}
                icon={Trash2}
                sub={"Remove · " + item.kcal + " kcal"}
                onClick={() =>
                  set({
                    kcal: d.kcal - item.kcal,
                    journal: d.journal.filter((_, j) => i !== j),
                  })
                }
              >
                {item.food}
              </Row>
            ))}
            {[
              ["Lunch", 730],
              ["Breakfast", 520],
            ].map(([n, k]) => (
              <div key={n} className="row card">
                <b>{n}</b>
                {k} kcal
              </div>
            ))}
            <Button to="Meal scan">
              <Camera /> Scan a meal
            </Button>
            {link("Hydration", "Water", Droplets, d.water * 250 + " ml")}
          </>
        );
      case "Add food":
        return (
          <>
            <h1>Log a meal</h1>
            <label>
              Food name
              <input
                placeholder="Example · oats"
                maxLength={48}
                value={text}
                onChange={(e) => type(e.target.value)}
              />
            </label>
            <label>
              Calories per serving
              <input
                type="number"
                placeholder="kcal"
                value={weight}
                onChange={(e) => kg(e.target.value)}
              />
            </label>
            <h3>Servings</h3>
            {stepper(count, amount)}
            <Button
              disabled={!text.trim() || !(+weight > 0 && +weight < 10000)}
              onClick={log(text.trim(), Math.round(+weight * count))}
            >
              Add to journal
            </Button>
            {link("Browse recipes", "Discover", Salad)}
          </>
        );
      case "Water":
        return (
          <>
            <i className="big">
              <Droplets />
            </i>
            <h1>{d.water * 250} ml</h1>
            <p>{d.water} glasses today · 250 ml each</p>
            <div className="drops water">
              {Array.from({ length: 8 }, (_, i) => (
                <b key={i} className={i < d.water ? "full" : ""} />
              ))}
            </div>
            <Button onClick={() => set({ water: d.water + 1 })}>
              Add a glass <Plus />
            </Button>
            <Button
              light
              disabled={!d.water}
              onClick={() => set({ water: d.water - 1 })}
            >
              Undo a glass
            </Button>
            <Button light to="Dashboard">
              Done
            </Button>
          </>
        );
      case "Progress":
        return (
          <>
            <Top title="Progress" />
            <h1>Keep it going.</h1>
            {chart}
            {link("Weekly review", "Weekly review", CalendarDays)}
            {link("Session history", "History", Clock3)}
            {link(
              "Training trends",
              d.plus ? "Trends" : "Plus",
              ChartNoAxesColumn,
              d.plus ? "Plus active" : "Explore Plus",
            )}
            {link("Account & settings", "Profile", Settings)}
          </>
        );
      case "History":
        return (
          <>
            {d.finished && (
              <div className="card stack">
                <h2>{workout}</h2>
                <p>
                  Today · {d.effort} · {d.sets.length} sets
                </p>
                {d.sets.map((s, i) => (
                  <small key={i}>{s}</small>
                ))}
              </div>
            )}
            {[
              "Mobility · 20 min",
              "Upper body · 34 min",
              "Cardio · 28 min",
            ].map((v, i) => (
              <details className="card" key={v}>
                <summary>
                  {v}
                  <ChevronRight />
                </summary>
                <p>
                  {["Saturday", "Wednesday", "Monday"][i]} ·{" "}
                  {["Easy", "Moderate", "Hard"][i]} effort
                </p>
              </details>
            ))}
            {link("Session offline?", "Offline", CloudOff)}
          </>
        );
      case "Weekly review":
        return (
          <>
            {chart}
            <h2>{d.finished ? 82 + d.minutes : 82} minutes of movement</h2>
            <p>
              Your busiest day was Wednesday. Plan the next week around the time
              you actually have.
            </p>
            {link("Adjust next week", "Edit plan", CalendarDays)}
            {link("Share a milestone", "Share", Share2)}
            <Button to="Dashboard">Go to today</Button>
          </>
        );
      case "Trends":
        return (
          <>
            <h1>Four weeks</h1>
            <p>Sample training history · Completed sets</p>
            {[18, 22, 16, 24 + d.sets.length].map((v, i) => (
              <div key={i} className="card stack">
                <div className="row">
                  Week {i + 1}
                  <b>{v} sets</b>
                </div>
                <progress max={Math.max(32, v)} value={v} />
              </div>
            ))}
            <p>Volume varies with exercise selection, rest and schedule.</p>
            {link("Review this week", "Weekly review", Activity)}
          </>
        );
      case "Share":
        return (
          <>
            <div className="card stack peach">
              <Dumbbell />
              <h1>{d.finished ? 4 : 3} active days</h1>
              <h2>One week at a time.</h2>
              <b>Gym Buddy</b>
            </div>
            <p>
              Only the milestone above appears in this preview. Your workouts
              and personal details stay private.
            </p>
            <Button onClick={() => pick("ready")}>
              {choice
                ? "Preview prepared · Nothing sent"
                : "Prepare share preview"}
            </Button>
            <Button light to="Progress">
              Done
            </Button>
          </>
        );
      case "Profile":
        return (
          <>
            <div className="card line">
              <i>
                <UserRound />
              </i>
              <span>
                Alex Morgan
                <small>{d.plus ? "Plus" : "Free"} · Sample profile</small>
              </span>
            </div>
            {link("Training plan", "Edit plan", Dumbbell)}
            {link("Reminders", "Reminders", Bell)}
            {link("Health connections", "Health data", HeartPulse)}
            {link("Privacy & data", "Privacy", Lock)}
            {link(
              d.plus ? "Manage Plus" : "Explore Plus",
              d.plus ? "Subscription" : "Plus",
              Zap,
            )}
            {link("Help & support", "Support", CircleHelp)}
            <Button light onClick={reset}>
              Sign out of demo
            </Button>
          </>
        );
      case "Edit plan":
        return (
          <>
            {plan}
            <Button onClick={done({ starting: false }, "Goals")}>
              Change preferences
            </Button>
            <Button light to="Adapt">
              Adapt today only
            </Button>
          </>
        );
      case "Health data":
        return (
          <>
            <h1>Your data, your call.</h1>
            <p>
              Choose what you’d like to import. This prototype won’t access your
              device.
            </p>
            {["Steps", "Sleep", "Weight", "Workouts from device"].map((x) => (
              <Row
                key={x}
                icon={Activity}
                selected={d[x]}
                onClick={() => set({ [x]: !d[x] })}
              >
                {x}
              </Row>
            ))}
            <Button onClick={() => pick("Connected in demo")}>
              {choice || "Preview connection"}
            </Button>
            <Button
              light
              onClick={() => {
                set({
                  Steps: false,
                  Sleep: false,
                  Weight: false,
                  "Workouts from device": false,
                });
                pick("Disconnected");
              }}
            >
              Disconnect
            </Button>
          </>
        );
      case "Privacy":
        return (
          <>
            <h2>Choose what to sync</h2>
            {["Workouts", "Food journal", "Usage analytics"].map((x) => (
              <Row
                key={x}
                icon={ShieldCheck}
                selected={d[x]}
                onClick={() => set({ [x]: !d[x] })}
              >
                {x}
              </Row>
            ))}
            <p>
              Usage events exclude health values and typed text. All prototype
              changes stay in this window.
            </p>
            {link("Export my data", "Export", Download)}
            {link("Recovery code", "Recovery code", Lock)}
            {link("Delete account", "Delete account", Trash2)}
          </>
        );
      case "Export":
        return (
          <>
            <h1>Your data</h1>
            <p>Preview the contents of your demo export.</p>
            <div className="card stack">
              <b>
                {d.Goals} · {d.Schedule}
              </b>
              <p>
                {d.sets.length} sets · {d.water * 250} ml · {d.kcal} kcal
              </p>
            </div>
            <Button
              onClick={() => {
                const a = document.createElement("a");
                a.href =
                  "data:application/json;charset=utf-8," +
                  encodeURIComponent(
                    JSON.stringify({
                      goal: d.Goals,
                      sets: d.sets,
                      meals: d.journal,
                      waterMl: d.water * 250,
                    }),
                  );
                a.download = "gym-buddy-demo.json";
                a.click();
              }}
            >
              Download sample JSON
            </Button>
          </>
        );
      case "Delete account":
        return (
          <>
            <h1>Reset your demo?</h1>
            <p>
              This clears the prototype session only. No real account or
              subscription is affected.
            </p>
            <Button onClick={reset}>Clear demo and restart</Button>
            <Button light to="Privacy">
              Cancel
            </Button>
          </>
        );
      case "Support":
        return (
          <>
            <h1>How can we help?</h1>
            {link("Emergency guidance", "Urgent help", TriangleAlert)}
            {link("Sync troubleshooting", "Offline", CloudOff)}
            {link("Billing & restore", "Restore", RefreshCw)}
            <details className="card">
              <summary>My training is paused</summary>
              <p>
                Seek professional assessment. A training restriction should be
                reviewed by a qualified professional before you resume.
              </p>
            </details>
            <Button to="Profile">Back to profile</Button>
          </>
        );
      case "Offline":
        return (
          <>
            <i className="big">
              <CloudOff />
            </i>
            <h1>{choice || "You’re offline"}</h1>
            <p>
              {choice
                ? "Your demo queue is empty."
                : "Your entries are waiting to sync. Retry after reconnecting."}
            </p>
            <Button onClick={() => pick("Back in sync")}>Retry sync</Button>
            <Button light to="Dashboard">
              Return home
            </Button>
          </>
        );
      case "Plus":
      case "Offer":
        return (
          <>
            <div className="card peach stack">
              <Zap />
              <h1>{promo ? "A lighter first year" : "Gym Buddy Plus"}</h1>
              <p style={{ color: "#432712" }}>
                {promo
                  ? "Example offer for eligible members."
                  : "Explore four-week trends, recovery insights and health imports."}
              </p>
            </div>
            {promo ? (
              <h2>₹1,499 for year one</h2>
            ) : (
              ["Annual", "Monthly"].map((x) => (
                <Row
                  key={x}
                  icon={CalendarDays}
                  selected={x === d.plan}
                  sub={x === "Annual" ? "₹1,999 per year" : "₹249 per month"}
                  onClick={() => set({ plan: x })}
                >
                  {x}
                </Row>
              ))
            )}
            <p>
              Illustrative prices. Renews at{" "}
              {promo || paid ? "₹1,999 per year" : "₹249 per month"} until
              cancelled in store settings. No payment in this demo.
            </p>
            <Button
              onClick={done(
                { plus: true, plan: promo ? "Annual" : d.plan },
                "Trends",
              )}
            >
              Preview Plus access
            </Button>
            <Button light to="Progress">
              Continue free
            </Button>
            {!promo && (
              <button className="link" onClick={() => go("Offer")}>
                See an example exit offer
              </button>
            )}
            {link("Restore purchases", "Restore", RefreshCw)}
          </>
        );
      case "Restore":
        return (
          <>
            <h1>Restore access</h1>
            <p>
              Use the same store account you subscribed with. This is a
              simulated check.
            </p>
            <Button
              onClick={() =>
                pick(d.plus ? "Plus active" : "No demo purchases found")
              }
            >
              Check purchases
            </Button>
            {choice && <p role="status">{choice}</p>}
            <Button light to="Profile">
              Done
            </Button>
          </>
        );
      case "Subscription":
        return (
          <>
            <h1>{d.plus ? d.plan + " membership" : "Free plan"}</h1>
            <p>
              Manage real subscriptions in your device’s store settings. This
              preview only changes the demo.
            </p>
            <Button onClick={done({ plus: !d.plus }, "Profile")}>
              {d.plus ? "End Plus preview" : "Try Plus preview"}
            </Button>
            {link("Restore purchases", "Restore", RefreshCw)}
          </>
        );
      default:
        throw Error("Unknown screen " + name);
    }
  }

  const main = ["Dashboard", "Workout", "Discover", "Progress"].includes(name);
  if (
    d.paused &&
    ["Session", "Movement", "Rest", "Workout", "Safety"].includes(name)
  )
    return (
      <div className="stack">
        <Header title="Training" />
        <i className="big">
          <ShieldCheck />
        </i>
        <h1>Training paused</h1>
        <p>
          Seek professional guidance before resuming. Reset the demo to explore
          a different scenario.
        </p>
        <Button to="Training paused">Review safety hold</Button>
        <Button light to="Dashboard">
          Back to today
        </Button>
      </div>
    );
  if (name === "Discover") return <Discover />;
  return (
    <div className="stack">
      {!main && <Header title={name} />}
      {body()}
    </div>
  );
}
