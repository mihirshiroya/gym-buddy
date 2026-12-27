import React, { useState, useEffect, useContext, createContext } from "react";
import { createRoot } from "react-dom/client";
import {
  Renderer,
  defineComponent,
  createLibrary,
} from "@openuidev/react-lang";
import { z } from "zod/v4";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  House,
  ChartNoAxesColumn,
  ScanLine,
  Dumbbell,
  Salad,
  LayoutGrid,
  RotateCcw,
  Check,
  Bell,
  CalendarDays,
  X,
  UserRound,
  Flame,
  HeartPulse,
  Zap,
  Mountain,
  Clock3,
  Footprints,
  Activity,
  Building2,
  Bike,
  Leaf,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "./style.css";
import {colors,athlete} from "../apps/mobile/design";
Object.entries(colors).forEach(([name,value])=>document.documentElement.style.setProperty("--"+name,value));
import run from "./art/run.webp";
import gym from "./art/gym.webp";
import bowl from "./art/bowl.webp";
import { Experience } from "./experience";
const flows = {
  "Getting started": [
    "Welcome",
    "Goals",
    "Experience",
    "Equipment",
    "Schedule",
    "Time",
    "Safety",
    "Plan preview",
    "Reminders",
    "Create account",
    "Sign in",
    "Recovery code",
  ],
  "Today & training": [
    "Dashboard",
    "Calendar",
    "Notifications",
    "Quick add",
    "Workout",
    "Adapt",
    "Readiness",
    "Exercises",
    "Movement",
    "Session",
    "Rest",
    "Session review",
    "Complete",
    "Pain report",
    "Training paused",
    "Urgent help",
    "Coach",
  ],
  "Food & hydration": [
    "Discover",
    "Recipe",
    "Saved",
    "Meal scan",
    "Confirm meal",
    "Journal",
    "Add food",
    "Water",
    "Diet preferences",
  ],
  "Your progress": ["Progress", "History", "Weekly review", "Trends", "Share"],
  "Account & Plus": [
    "Profile",
    "Edit plan",
    "Health data",
    "Privacy",
    "Export",
    "Delete account",
    "Support",
    "Plus",
    "Offer",
    "Restore",
    "Subscription",
    "Offline",
  ],
};
const all = Object.values(flows).flat();
const questions = {
  Goals: [
    "What brings you here?",
    "Choose your main focus. You can change it anytime.",
    [
      "Build strength",
      "Stay consistent",
      "Improve endurance",
      "Move more freely",
    ],
    [Dumbbell, Flame, Bike, Leaf],
  ],
  Experience: [
    "How often do you train?",
    "We’ll match the starting pace to your routine.",
    ["Just getting started", "Getting back into it", "I train regularly"],
    [Footprints, Activity, Zap],
  ],
  Equipment: [
    "Where will you train?",
    "Choose the setup you’ll use most.",
    ["Home · no equipment", "Home · bands", "Gym · weights"],
    [House, Mountain, Building2],
  ],
  Schedule: [
    "How many days a week?",
    "Choose a rhythm you can repeat.",
    ["2 days", "3 days", "4 days", "5 days"],
    [CalendarDays, CalendarDays, CalendarDays, CalendarDays],
  ],
  Time: [
    "How much time do you have?",
    "Choose a typical session length.",
    ["10 minutes", "20 minutes", "30 minutes", "45 minutes"],
    [Clock3, Clock3, Clock3, Clock3],
  ],
};
const initial = {
  Goals: "Build strength",
  Experience: "Getting back into it",
  Equipment: "Gym · weights",
  Schedule: "3 days",
  Time: "20 minutes",
  water: 5,
  kcal: 1250,
  sets: [],
  journal: [],
  saved: [],
  minutes: 20,
  tab: "All",
  query: "",
  plan: "Annual",
  notice: "08:00",
  sync: true,
};
export const State = createContext();
export const useGym = () => useContext(State);
export function Button({ to, children, onClick, light, disabled }) {
  const { go } = useGym();
  return (
    <button
      disabled={disabled}
      className={light ? "cta pale" : "cta"}
      onClick={onClick || (() => go(to))}
    >
      {children}
    </button>
  );
}
export function Row({
  icon: Icon = ChevronRight,
  children,
  sub,
  to,
  selected,
  onClick,
}) {
  const { go } = useGym();
  return (
    <button
      className={"card line " + (selected ? "chosen" : "")}
      onClick={onClick || (() => go(to))}
    >
      <i>
        <Icon />
      </i>
      <span>
        {children}
        {sub && <small>{sub}</small>}
      </span>
      {selected ? <Check /> : <ChevronRight />}
    </button>
  );
}
export function Header({ title, right }) {
  const { back, go } = useGym();
  return (
    <header>
      <button className="icon" aria-label="Back" onClick={back}>
        <ArrowLeft />
      </button>
      <b>{title}</b>
      {right || (
        <button
          className="icon"
          aria-label="Profile"
          onClick={() => go("Profile")}
        >
          <UserRound />
        </button>
      )}
    </header>
  );
}
function Welcome() {
  const { go } = useGym(),
    [slide, change] = useState(0);
  return (
    <section className={"welcome"+(slide===0?" opening":"")}>
      {!slide&&<div className="duo"><svg viewBox="0 0 210 124" aria-hidden="true"><path d={athlete}/><path transform="translate(210 0) scale(-1 1)" d={athlete}/></svg><b>Gym Buddy</b></div>}
      <img
        src={[run, gym, bowl][slide]}
        alt={
          [
            "Runner in morning sunlight",
            "Strength training",
            "Fresh harvest bowl",
          ][slide]
        }
      />
      <strong className="wordmark">
        <Dumbbell /> Gym Buddy
      </strong>
      <div className="intro">
        <h1>
          {
            [
              <>
                Your fitness,
                <br />
                made personal.
              </>,
              <>
                A plan that
                <br />
                moves with you.
              </>,
              <>
                Your meals,
                <br />
                made simple.
              </>,
            ][slide]
          }
        </h1>
        <p>
          {
            [
              "Workouts, meals and progress, together in one daily routine.",
              "Adapt your workout to your time, equipment and energy.",
              "Scan a meal, check the ingredients and log your portion.",
            ][slide]
          }
        </p>
        <div className="dots">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              aria-label={"Slide " + (i + 1)}
              aria-pressed={i === slide}
              onClick={() => change(i)}
            />
          ))}
        </div>
        <Button to="Goals">
          Get started <ArrowRight />
        </Button>
        <button className="link" onClick={() => go("Sign in")}>
          Already a member? Sign in
        </button>
      </div>
    </section>
  );
}
function Question({ name, title, hint, options }) {
  const { go, d, set, back } = useGym(),
    idx = Object.keys(questions).indexOf(name);
  return (
    <div className="stack fill">
      <header>
        <button aria-label="Back" className="icon" onClick={back}>
          <ArrowLeft />
        </button>
        <progress max="6" value={idx + 1} />
        {idx + 1}/6
      </header>
      <h1>{title}</h1>
      <p>{hint}</p>
      {options.map((o, i) => (
        <Row
          key={o}
          icon={questions[name][3][i]}
          selected={d[name] === o}
          onClick={() => set({ [name]: o })}
        >
          {o}
        </Row>
      ))}
      <div className="push" />
      <Button
        onClick={() => {
          if (name === "Time") set({ minutes: parseInt(d.Time) });
          go(all[idx + 2]);
        }}
      >
        Continue <ArrowRight />
      </Button>
    </div>
  );
}
const Step = defineComponent({
  name: "Step",
  description: "A single personalisation question",
  props: z.object({
    name: z.string(),
    title: z.string(),
    hint: z.string(),
    options: z.array(z.string()),
  }),
  component: ({ props }) => <Question {...props} />,
});
const Page = defineComponent({
  name: "Page",
  description: "A Gym Buddy mobile screen",
  props: z.object({ name: z.enum(all) }),
  component: ({ props }) =>
    props.name === "Welcome" ? <Welcome /> : <Experience name={props.name} />,
});
const lib = createLibrary({ components: [Step, Page], root: "Page" });
const tabs = [
  ["Dashboard", House],
  ["Workout", Dumbbell],
  ["Quick add", ScanLine],
  ["Discover", Salad],
  ["Progress", ChartNoAxesColumn],
];
function Phone({ name, ctx }) {
  const question = questions[name];
  const program = question
    ? "root = Step(" +
      [name, ...question.slice(0, 3)].map((a) => JSON.stringify(a)).join(",") +
      ")"
    : "root = Page(" + JSON.stringify(name) + ")";
  const main = tabs.some(([n]) => n === name && n !== "Quick add");
  return (
    <State.Provider value={{ ...ctx, name }}>
      <article className={"phone " + (main ? "main" : "")} aria-label={name}>
        <div className="island" />
        <div
          className={"content " + (name === "Welcome" ? "bleed" : "")}
          key={name}
        >
          <Renderer library={lib} response={program} isStreaming={false} />
        </div>
        {main && (
          <nav>
            {tabs.map(([n, I],index) => (
              <button
                key={n}
                aria-label={n}
                className={name === n ? "active" : ""}
                onClick={() => ctx.go(n)}
              >
                <I />{index!==2&&<span>{["Today","Train","","Discover","Progress"][index]}</span>}
              </button>
            ))}
          </nav>
        )}
      </article>
    </State.Provider>
  );
}
function App() {
  const [d, update] = useState(initial),
    [stack, push] = useState([]),
    [menu, show] = useState(false),
    [width, resize] = useState(innerWidth),
    [height, size] = useState(innerHeight);
  const set = (patch) => update((old) => ({ ...old, ...patch }));
  useEffect(() => {
    const fn = () => {
      resize(innerWidth);
      size(innerHeight);
    };
    addEventListener("resize", fn);
    return () => removeEventListener("resize", fn);
  }, []);
  const mobile = width < 740,
    name = stack.at(-1) || "Welcome",
    gallery = !mobile && !stack.length;
  const go = (n) => {
    if (!all.includes(n)) throw Error(n);
    show(false);
    push((s) => (s.at(-1) === n ? s : [...s, n]));
  };
  const back = () => push((s) => s.slice(0, -1));
  const reset = () => {
    update(initial);
    push([]);
    show(false);
  };
  const scale = Math.max(
    0.35,
    Math.min(
      1.1,
      (height - 94) / (gallery ? 848 : 792),
      (width - 64) / (gallery ? 1188 : 366),
    ),
  );
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape") menu ? show(false) : back();
    };
    addEventListener("keydown", escape);
    return () => removeEventListener("keydown", escape);
  }, [menu]);
  return (
    <>
      <div className="bar">
        <button className="brand" onClick={() => push([])}>
          <i>
            <Dumbbell />
          </i>
          Gym Buddy
        </button>
        <div className="tools">
          {!gallery && !mobile && (
            <button onClick={() => push([])}>Showcase</button>
          )}
          <button onClick={reset} aria-label="Restart">
            <RotateCcw size={17} />
          </button>
          <button onClick={() => show(true)}>
            <LayoutGrid size={17} />
            {mobile ? "Screens" : "All screens · " + all.length}
          </button>
        </div>
      </div>
      <main>
        <div
          className={gallery ? "gallery" : "single"}
          style={{ "--scale": scale }}
        >
          {(gallery ? ["Dashboard", "Welcome", "Discover"] : [name]).map(
            (n) => (
              <Phone key={n} name={n} ctx={{ d, set, go, back, reset }} />
            ),
          )}
        </div>
      </main>
      {menu && (
        <div className="shade" onClick={() => show(false)}>
          <aside onClick={(e) => e.stopPropagation()}>
            <header>
              <h2>All screens</h2>
              <button
                className="icon"
                aria-label="Close"
                onClick={() => show(false)}
              >
                <X />
              </button>
            </header>
            <p>Interactive prototype · Sample data only</p>
            {Object.entries(flows).map(([k, list]) => (
              <section key={k}>
                <h3>{k}</h3>
                {list.map((n) => (
                  <button
                    className={name === n ? "current" : ""}
                    key={n}
                    onClick={() => go(n)}
                  >
                    {n}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </section>
            ))}
          </aside>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
