import { Intro } from "./ui";
import { Group } from "./ui";
import { Activity as BodyActivity } from "./Activity";
import { Adapt } from "./Adapt";
import { Buddy } from "./Buddy";
import { evolution } from "../../packages/engine/rig";
import { api as sendUsage } from "./cloud";
import { nextTarget } from "../../packages/engine/recovery";
import { CheckIn } from "./CheckIn";
import { Privacy } from "./Privacy";
import { Coach } from "./Coach";
import { Habits } from "./Habits";
import { Review } from "./Review";
import { Sets, type SetLog } from "./Sets";
import { Library } from "./Library";
import { Safety } from "./Safety";
import React, { useState, useEffect } from "react";
import { Text } from "./Type";
import {
  SafeAreaView,
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  StatusBar,
} from "react-native";
import {
  ArrowRight,
  Check,
  SlidersHorizontal,
  Footprints,
  Wind,
  StretchHorizontal,
  ChevronRight,
} from "lucide-react-native";
import { uid, type Cloud } from "./cloud";
import Local from "./local";
import { Daily, Head, Dock, WorkoutCard, Shortcuts, tabs } from "./Dash";
import { Action, Tile, ui } from "./ui";
import { Imports } from "./Imports";
import { Subscription } from "./Subscription";
import { reminder } from "./reminder";
import { palette as c } from "./theme";

import { generate } from "../../packages/engine";
import { samples, type Exercise } from "../../packages/contracts/catalogue";
import { Plan, defaults } from "./Plan";
const key = "gym-buddy.demo.v1";
type Log = {
  outcome?: "partial" | "complete" | "skipped";
  id?: string;
  sets?: SetLog[];
  date: string;
  minutes: number;
  effort: string;
};
function moveDuration(minutes: number) {
  const seconds = minutes * 20;
  return (
    Math.floor(seconds / 60) +
    " min" +
    (seconds % 60 ? " " + (seconds % 60) + " sec" : "")
  );
}
function date(d: Date) {
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export default function App({
  cloud,
  status,
  exit,
  guest,
}: {
  guest?: Exercise[];
  cloud?: Cloud;
  status?: string;
  exit?: () => void;
}) {
  const Storage = cloud ?? Local;
  const training = !cloud || cloud.consent.training;

  const [screen, display] = useState("Today"),
    [minutes, setMinutes] = useState(6),
    [index, setIndex] = useState(0);
  useEffect(() => {
    if (!cloud?.consent.analytics) return;
    const event =
      screen === "Plan"
        ? "plan_open"
        : screen === "Library"
          ? "library_open"
          : screen === "Privacy"
            ? "settings_open"
            : null;
    if (event)
      void sendUsage("analytics", cloud.session, { event }).catch(() => {});
  }, [screen, cloud]);
  const [logs, setLogs] = useState<Log[]>([]),
    [error, warn] = useState(""),
    [ready, enable] = useState(false);
  const [seconds, time] = useState(0),
    [running, run] = useState(false);
  useEffect(() => {
    Storage.getItem(key)
      .then((value) => {
        setLogs(JSON.parse(value ?? "[]"));
        enable(true);
      })
      .catch(() => warn("History unavailable. Reopen to retry."));
  }, []);
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + seconds * 1000;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      time(remaining);
      if (!remaining) run(false);
    }, 250);
    return () => clearInterval(id);
  }, [running]);
  const [recovered, setRecovered] = useState("");
  const today = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(today.getDate() - ((today.getDay() + 6) % 7) + i);
    return d;
  });
  const [gear, setGear] = useState<string[]>();
  const [profile, setProfile] = useState(defaults);
  useEffect(() => {
    Storage.getItem(key + ".profile")
      .then((v) => {
        if (v) {
          const restored = JSON.parse(v) ?? defaults;
          setProfile(restored);
          setMinutes(restored.minutes ?? 6);
        }
      })
      .catch(() => warn("Preferences unavailable."));
  }, []);
  const [detail, expand] = useState(-1);
  const [sets, setSets] = useState<SetLog[]>([]);
  const [swaps, swap] = useState<Record<number, string>>({});
  const [resume, restore] = useState(false);
  const [draftId, newDraft] = useState(uid);
  const catalogue = cloud ? cloud.catalogue : (guest ?? samples);
  const catalogueVersion = JSON.stringify(catalogue);
  const draftKey = key + ".draft";
  useEffect(() => {
    Storage.getItem(draftKey)
      .then((raw) => {
        if (!raw) return;
        const d = JSON.parse(raw);
        if (!training || d.catalogueVersion !== catalogueVersion) {
          warn("Session unavailable because permissions or exercises changed.");
          return;
        }
        newDraft(d.draftId);
        setMinutes(d.minutes);
        setIndex(d.index);
        setSets(d.sets);
        swap(d.swaps);
        setProfile(d.profile);
        setGear(d.gear);
        time(d.seconds);
        restore(true);
      })
      .catch(() => warn("Could not restore interrupted session."));
  }, []);
  useEffect(() => {
    if (screen !== "Move" && screen !== "Feedback") return;
    Storage.setItem(
      draftKey,
      JSON.stringify({
        minutes,
        index,
        sets,
        swaps,
        profile,
        gear,
        seconds,
        draftId,
        catalogueVersion,
      }),
    ).catch(() => warn("Could not save session draft."));
  }, [screen, minutes, index, sets, swaps, profile, gear, seconds]);
  function clearDraft() {
    setRecovered("");
    restore(false);
    newDraft(uid());
    setGear(undefined);
    setMinutes(profile.minutes ?? 6);
    setSets([]);
    swap({});
    Storage.removeItem(draftKey).catch(() => warn("Could not clear draft."));
  }

  function preferences(p: typeof defaults) {
    swap({});
    if (gear || p.minutes !== profile.minutes) {
      setMinutes(p.minutes ?? 6);
      setGear(undefined);
    }
    setProfile(p);
    Storage.setItem(key + ".profile", JSON.stringify(p)).catch(() =>
      warn("Could not save preferences."),
    );
  }
  const sessionProfile = {
    ...profile,
    minutes,
    ...(gear ? { equipment: gear, travel: false } : {}),
  };
  const plan = generate(
    sessionProfile,
    training && !cloud?.holds.length ? catalogue : [],
    {
      positive: false,
      pregnancy: false,
      emergency: false,
      severity: 0,
      limited: false,
      sudden: false,
      region: "",
    },
  );
  const moves = plan.moves.map((e, i) => ({
    ...(plan.eligible.find((x) => x.id === swaps[i]) ?? e),
    icon: [Footprints, StretchHorizontal, Wind][i],
    color: [c.shade, c.raised, c.surface][i],
  }));
  const move = moves[index];
  function checkIn(outcome: string) {
    if (cloud && training)
      cloud
        .screen(
          {
            positive: outcome === "Blocked",
            emergency: outcome === "Emergency",
            pregnancy: outcome === "Pregnancy",
            severity: 0,
            sudden: false,
            limited: false,
            region: "",
          },
          sessionProfile,
        )
        .catch(() => warn("Check-in could not be saved."));
    if (outcome !== "clear") {
      clearDraft();
      run(false);
      go(outcome === "Pregnancy" ? "Blocked" : outcome);
    }
  }

  const alternative = plan.eligible.find(
    (e) => e.pattern !== "rest" && !moves.some((m) => m.id === e.id),
  );
  function open(i: number) {
    run(false);
    time(minutes * 20);
    setIndex(i);
    go("Move");
  }
  async function save(next: Log[]) {
    enable(false);
    try {
      await Storage.setItem(key, JSON.stringify(next));
      setLogs(next);
      clearDraft();
      warn("");
      go(next[0]?.outcome === "complete" ? "Complete" : "Progress");
    } catch {
      warn("Could not save on this device. Try again.");
    } finally {
      enable(true);
    }
  }
  const [previous, rememberScreen] = useState<string[]>([]);
  const [libraryQuery, filterMoves] = useState("");
  function go(next: string) {
    run(false);
    if (screen === next) return;
    if (
      ["Move", "Feedback"].includes(screen) &&
      ![
        "Feedback",
        "Move",
        "Pain",
        "Emergency",
        "Progress",
        "Complete",
        "Today",
      ].includes(next)
    )
      return;
    if (["Plan", "Adapt"].includes(next) && resume) next = "Safety";
    if (!training && ["Plan", "Recovery", "Adapt"].includes(next))
      next = "Privacy";
    rememberScreen((path) =>
      tabs.includes(next) ? [] : [...path.slice(-12), screen],
    );
    if (next !== "Library") filterMoves("");
    display(next);
  }
  function back() {
    if (
      [
        "Move",
        "Feedback",
        "Emergency",
        "Blocked",
        "Safety",
        "Complete",
        "Pain",
      ].includes(screen)
    ) {
      go("Today");
      return;
    }
    const target = previous.at(-1);
    if (
      !target ||
      [
        "Move",
        "Feedback",
        "Safety",
        "Complete",
        "Emergency",
        "Blocked",
        "Pain",
      ].includes(target)
    ) {
      go("Today");
      return;
    }
    rememberScreen(previous.slice(0, -1));
    display(target);
  }
  const buddy = evolution(logs);
  const loggedCount = logs.filter((l) => l.outcome !== "skipped").length;
  const sessions = logs.filter(
    (l) => l.outcome !== "skipped" && week.map(date).includes(l.date),
  );
  const days = new Set(sessions.map((l) => l.date)).size;
  const mins = sessions.reduce((n, l) => n + l.minutes, 0);
  const shortcut = (
    <Shortcuts name={screen} go={go} cloud={cloud} days={days} mins={mins} />
  );
  const start = (
    <WorkoutCard
      title={
        !training
          ? "Training settings"
          : resume && moves.length
            ? "Resume session"
            : moves.length
              ? "Start session"
              : "Edit plan"
      }
      minutes={minutes}
      goal={profile.goal}
      start={() => {
        if (ready) go(!training ? "Privacy" : moves.length ? "Safety" : "Plan");
      }}
    />
  );
  const schedule = (
    <View style={[ui.row, { gap: 5 }]}>
      {week.map((d, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            gap: 7,
            paddingVertical: 12,
            alignItems: "center",
            borderWidth: 1,
            borderColor: plan.week.includes(i) ? c.accent : c.line,
            backgroundColor: plan.week.includes(i) ? c.shade : c.raised,
            borderRadius: 9,
          }}
        >
          <Text>{"MTWTFSS"[i]}</Text>
          {sessions.some((l) => l.date === date(d)) ? (
            <Check color={c.accent} size={20} />
          ) : (
            <Text style={ui.label}>{d.getDate()}</Text>
          )}
        </View>
      ))}
    </View>
  );
  const syncLabel = cloud ? (status ?? "") : guest ? "GUEST" : "LOCAL DEMO";
  const weekly = (
    <View style={ui.box}>
      <View style={ui.row}>
        <Text style={ui.head}>This week</Text>
        <Text style={[ui.small, { color: c.accent }]}>
          {days} of {profile.days} active days
        </Text>
      </View>
      {schedule}
      <View style={{ height: 5, borderRadius: 3, backgroundColor: c.raised }}>
        <View
          style={{
            height: 5,
            borderRadius: 3,
            backgroundColor: c.accent,
            width: `${Math.min(100, (days * 100) / profile.days)}%`,
          }}
        />
      </View>
      <Text style={ui.small}>
        {mins} min logged · {sessions.length}{" "}
        {sessions.length === 1 ? "session" : "sessions"}
      </Text>
    </View>
  );
  const hold =
    training &&
    !moves.length &&
    (cloud?.holds.length ? (
      <View style={[ui.box, { backgroundColor: c.shade }]}>
        <Text style={ui.head} accessibilityRole="alert">
          Training paused
        </Text>
        <Text style={ui.body}>
          Seek professional assessment. After review, reopen online.
        </Text>
        <Text selectable style={ui.small}>
          Report reference · {cloud.holds.join(", ")}
        </Text>
        <Action
          light
          label="Review support options"
          onPress={() => go("Support")}
        />
      </View>
    ) : (
      <Text>No compatible published session available.</Text>
    ));
  function button(label: string, action: () => void, disabled = false) {
    return (
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={action}
        style={({ pressed }) => [
          s.row,
          s.button,
          { opacity: disabled || pressed ? 0.65 : 1 },
        ]}
      >
        <Text style={[s.bold, { color: c.text, flex: 1 }]}>{label}</Text>
        <ArrowRight color={c.accent} />
      </Pressable>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <StatusBar barStyle="dark-content" backgroundColor={c.canvas} />
      <View
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 520,
          alignSelf: "center",
          paddingTop: StatusBar.currentHeight ?? 0,
        }}
      >
        <ScrollView
          key={screen}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 12, gap: 11 }}
        >
          {guest && exit && screen === "Today" && (
            <View style={ui.box}>
              <Text style={ui.small}>
                Guest session · Entries disappear when you leave or reload.
                Device reminders stay active until turned off.
              </Text>
              <Action
                light
                label="Exit guest and clear entries"
                onPress={exit}
              />
            </View>
          )}
          {![
            "Move",
            "Feedback",
            "Pain",
            "Blocked",
            "Emergency",
            "Safety",
          ].includes(screen) && (
            <Head status={syncLabel} screen={screen} go={go} back={back} />
          )}
          {(!tabs.includes(screen) || screen === "Quick add") && (
            <View style={s.row}>
              {[
                "Move",
                "Details",
                "Feedback",
                "Pain",
                "Blocked",
                "Recovery",
              ].includes(screen) ? (
                <Pressable
                  accessibilityRole="button"
                  style={{
                    padding: 14,
                    backgroundColor: c.danger,
                    borderRadius: 9,
                  }}
                  onPress={() => {
                    run(false);
                    checkIn("Emergency");
                  }}
                >
                  <Text style={s.bold}>Urgent help</Text>
                </Pressable>
              ) : (
                <Pressable onPress={() => go("Offline")}>
                  <Text style={[ui.small, { fontSize: 12 }]}>{syncLabel}</Text>
                </Pressable>
              )}
            </View>
          )}
          {error && (
            <Text accessibilityRole="alert" style={{ color: c.warning }}>
              {error}
            </Text>
          )}
          {screen === "Weekly review" ? (
            <>
              <Intro
                section="Weekly review"
                title={mins + " minutes of movement"}
              />
              {schedule}
              <Review
                logs={sessions}
                dates={week.map(date)}
                goal={profile.days}
              />
              <Text style={ui.body}>
                {days} active {days === 1 ? "day" : "days"} this week. Plan your
                next session around the time you have available.
              </Text>
              <Action label="Adjust next week" onPress={() => go("Plan")} />
              <Action
                light
                label="Share a milestone"
                onPress={() => go("Share")}
              />
            </>
          ) : screen === "Trends" ? (
            cloud?.plus ? (
              <>
                <Intro section="Four weeks" title="Training trends" />
                <Review
                  end={date(today)}
                  logs={logs}
                  dates={week.map(date)}
                  goal={profile.days}
                />
                <Action
                  label="Review this week"
                  onPress={() => go("Weekly review")}
                />
              </>
            ) : (
              <Action label="Explore Plus" onPress={() => go("Plus")} />
            )
          ) : screen === "Calendar" ? (
            <>
              <Group title="Your schedule">{schedule}</Group>
              {hold}
              <Text style={ui.head}>
                This week · {days} active {days === 1 ? "day" : "days"}
              </Text>
              {plan.week.map((i) => (
                <Tile
                  key={i}
                  label={date(week[i])}
                  sub={
                    sessions.filter((l) => l.date === date(week[i])).length
                      ? "Logged · " +
                        sessions
                          .filter((l) => l.date === date(week[i]))
                          .reduce((n, l) => n + l.minutes, 0) +
                        " min"
                      : minutes + " min · " + profile.goal
                  }
                  onPress={() => go("Workout")}
                />
              ))}
              <Action label="Your week" onPress={() => go("Plan")} />
            </>
          ) : [
              "Notifications",
              "Quick add",
              "Profile",
              "Support",
              "Share",
              "Offline",
            ].includes(screen) ? (
            shortcut
          ) : screen === "Reminders" ? (
            <>
              <Intro
                section="Device settings"
                title="Daily reminders"
                detail="Choose a time in your local time zone."
              />
              {[8, 12, 18, null].map((h) => (
                <Action
                  key={String(h)}
                  light
                  label={h ? h + ":00" : "Turn off"}
                  onPress={() =>
                    reminder(h)
                      .then(warn)
                      .catch(() => warn("Could not update reminders."))
                  }
                />
              ))}
            </>
          ) : [
              "Health data",
              "Plus",
              "Restore",
              "Offer",
              "Subscription",
            ].includes(screen) ? (
            <>
              {cloud ? (
                screen === "Health data" ? (
                  <>
                    <Intro
                      section="Health connections"
                      title="Choose what to sync"
                    />
                    <Text style={ui.body}>
                      Import steps, sleep, weight or workout time individually
                      from Apple Health or Health Connect. Requires Plus and
                      device permission.
                    </Text>
                    {!cloud.plus && (
                      <Action label="Explore Plus" onPress={() => go("Plus")} />
                    )}
                    <Action
                      light
                      label="Privacy settings"
                      onPress={() => go("Privacy")}
                    />
                    <Imports cloud={cloud} />
                  </>
                ) : (
                  <>
                    <Subscription key={screen} cloud={cloud} mode={screen} />
                    {screen !== "Restore" && (
                      <Action
                        label="Restore purchases"
                        light
                        onPress={() => go("Restore")}
                      />
                    )}
                    {screen === "Plus" && (
                      <Action
                        label="Check available offers"
                        light
                        onPress={() => go("Offer")}
                      />
                    )}
                    <Action
                      label={
                        cloud.plus
                          ? "View progress"
                          : screen === "Restore"
                            ? "Done"
                            : "Continue free"
                      }
                      onPress={() => go("Progress")}
                    />
                  </>
                )
              ) : (
                <Text>Sign in to use this feature.</Text>
              )}
            </>
          ) : screen === "Today" || screen === "Workout" ? (
            <>
              {hold}
              {screen === "Today" ? (
                <Daily day={date(today)} cloud={cloud} go={go}>
                  {start}
                  {weekly}
                </Daily>
              ) : (
                <>
                  {weekly}
                  {start}
                </>
              )}
              <View
                style={[
                  s.row,
                  { backgroundColor: c.surface, padding: 12, borderRadius: 9 },
                ]}
              >
                <Text style={s.section}>Your session</Text>
                <Pressable
                  accessibilityRole="button"
                  style={[
                    s.inline,
                    { backgroundColor: c.shade, borderRadius: 9, padding: 12 },
                  ]}
                  onPress={() =>
                    !training
                      ? go("Privacy")
                      : resume
                        ? go("Safety")
                        : go("Adapt")
                  }
                >
                  <SlidersHorizontal color={c.accent} size={16} />
                  <Text style={s.bold}>Adapt</Text>
                </Pressable>
              </View>
              {moves.map((m, i) => (
                <Pressable
                  key={m.title}
                  accessibilityRole="button"
                  style={[s.row, ui.box]}
                  onPress={() => {
                    if (resume) return go("Safety");
                    setIndex(i);
                    go("Details");
                  }}
                >
                  <View style={[s.inline, { flex: 1 }]}>
                    <View
                      style={[
                        s.icon,
                        { backgroundColor: m.color, width: 50, height: 50 },
                      ]}
                    >
                      <m.icon color={c.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.bold}>{m.title}</Text>
                      <Text style={s.detail}>{moveDuration(minutes)}</Text>
                    </View>
                  </View>
                  <ChevronRight color={c.muted} />
                </Pressable>
              ))}
              {resume && button("Discard interrupted session", clearDraft)}
              {training && !resume && button("Your week", () => go("Plan"))}
              {cloud &&
                training &&
                !resume &&
                button("Recovery check-in", () => go("Recovery"))}
              {button("Move library", () => go("Library"))}
              {button("Session guide", () => go("Coach"))}
            </>
          ) : ["Habits", "Water", "Discover", "Add food", "Meal scan"].includes(
              screen,
            ) ? (
            cloud && !cloud.consent.nutrition ? (
              button("Enable journal in settings", () => go("Privacy"))
            ) : (
              <Habits day={date(today)} cloud={cloud} screen={screen} go={go} />
            )
          ) : [
              "Progress",
              "History",
              "Weekly review",
              "Trends",
              "Complete",
            ].includes(screen) ? (
            <>
              {screen === "Progress" && (
                <>
                  {" "}
                  <BodyActivity
                    browse={(muscle) => {
                      filterMoves(muscle);
                      go("Library");
                    }}
                    logs={logs}
                    go={go}
                    dates={Array.from({ length: 30 }, (_, i) =>
                      date(
                        new Date(
                          today.getFullYear(),
                          today.getMonth(),
                          today.getDate() - i,
                        ),
                      ),
                    )}
                  />
                  <View style={[ui.row, ui.box]}>
                    <View style={{ flex: 1 }}>
                      <Text style={ui.head}>{mins} min</Text>
                      <Text style={ui.small}>This week</Text>
                    </View>
                    <View
                      style={{ height: 36, width: 1, backgroundColor: c.line }}
                    />
                    <View style={{ flex: 1, paddingLeft: 9 }}>
                      <Text style={[ui.head, { color: c.accent }]}>
                        {buddy.xp} XP
                      </Text>
                      <Text style={ui.small}>
                        Buddy · Level {buddy.level + 1}
                      </Text>
                    </View>
                  </View>
                </>
              )}
              {screen === "Complete" && (
                <>
                  <Intro section="Workout complete" title="Nice work!" />
                  <Text style={ui.head}>
                    {logs[0]?.minutes} min · {days} active{" "}
                    {days === 1 ? "day" : "days"} this week
                  </Text>
                  <Action
                    light
                    label="Share a milestone"
                    onPress={() => go("Share")}
                  />
                  <Text style={ui.body}>
                    {logs[0]?.sets?.length ?? 0}{" "}
                    {logs[0]?.sets?.length === 1 ? "set" : "sets"} ·{" "}
                    {logs[0]?.effort} effort
                  </Text>
                  <Action label="See progress" onPress={() => go("Progress")} />
                </>
              )}
              {screen === "Progress" && (
                <Review
                  end={cloud?.plus ? date(today) : undefined}
                  logs={logs}
                  dates={week.map(date)}
                  goal={profile.days}
                />
              )}
              {screen === "Progress" && shortcut}
              <View style={[s.card, { backgroundColor: c.surface }]}>
                <Text style={s.small}>TOTAL TIME</Text>
                <Text style={s.h}>
                  {logs.reduce((n, l) => n + l.minutes, 0)} min
                </Text>
                <Text style={s.bold}>
                  {loggedCount} {loggedCount === 1 ? "session" : "sessions"}
                </Text>
              </View>
              {["Progress", "Complete"].includes(screen) && (
                <View style={ui.box}>
                  <Text style={ui.head}>
                    Meet Buddy · Level {buddy.level + 1}
                  </Text>
                  <Buddy level={buddy.level} />
                  <Text style={ui.label}>
                    {buddy.xp} XP ·{" "}
                    {buddy.next
                      ? buddy.next - buddy.xp + " to next level"
                      : "Top level"}
                  </Text>
                  <Text style={ui.small}>
                    10 XP per active day, plus 2 for each different move logged,
                    up to five. Rest days keep your progress.
                  </Text>
                </View>
              )}
              {screen !== "Complete" &&
                (!logs.length ? (
                  <View style={ui.box}>
                    <Text style={ui.body}>
                      Completed sessions will appear here.
                    </Text>
                    <Action
                      label="Browse workouts"
                      onPress={() => go("Workout")}
                    />
                  </View>
                ) : (
                  logs.map((l, i) => (
                    <Pressable
                      accessibilityRole="button"
                      key={i}
                      style={ui.box}
                      accessibilityState={{ expanded: detail === i }}
                      onPress={() => expand(i === detail ? -1 : i)}
                    >
                      <View style={s.row}>
                        <Text style={s.bold}>{l.date}</Text>
                        <Text>
                          {l.minutes} min · {l.effort}
                        </Text>
                      </View>
                      {detail === i && (
                        <View style={{ gap: 8, padding: 14 }}>
                          <Text>{l.outcome ?? "complete"}</Text>
                          {l.sets?.map((set, j) => (
                            <Text key={j}>
                              {[
                                set.move,
                                set.reps + " reps",
                                set.kg + " kg",
                                set.rir !== undefined ? "RIR " + set.rir : null,
                                set.rpe ? "RPE " + set.rpe : null,
                                set.metres ? set.metres + " m" : null,
                                set.seconds ? set.seconds + " s" : null,
                                set.group,
                                set.note,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </Text>
                          ))}
                        </View>
                      )}
                    </Pressable>
                  ))
                ))}
              {screen === "History" &&
                !!logs.length &&
                button("Clear history", () => go("Delete"))}
              {button("Data and reminders", () => go("Privacy"))}
            </>
          ) : (
            <>
              {cloud && ["Pain", "Recovery"].includes(screen) ? (
                <CheckIn
                  cloud={cloud}
                  pain={screen === "Pain"}
                  onReadiness={(ok) => setRecovered(ok ? date(today) : "")}
                  shorten={() => {
                    setMinutes(3);
                    go("Today");
                  }}
                />
              ) : screen === "Privacy" ? (
                <Privacy
                  cloud={cloud}
                  exit={exit}
                  prefix={key}
                  done={() => {
                    clearDraft();
                    setLogs([]);
                    setProfile(defaults);
                    setMinutes(6);
                    setIndex(0);
                    warn("");
                    enable(true);
                    go("Today");
                  }}
                />
              ) : screen === "Coach" ? (
                <Coach
                  cloud={cloud}
                  help={() => checkIn("Emergency")}
                  shorten={() => {
                    if (!resume && training) setMinutes(3);
                    go("Today");
                  }}
                />
              ) : screen === "Plan" ? (
                <Plan
                  profile={profile}
                  set={preferences}
                  weeks={plan.weeks}
                  week={plan.week}
                />
              ) : screen === "Library" ? (
                <Library
                  initialQuery={libraryQuery}
                  catalogue={catalogue}
                  eligible={
                    resume || !moves.length
                      ? []
                      : plan.eligible.filter((e) => e.pattern !== "rest")
                  }
                  select={(candidate) => {
                    if (!moves.some((m) => m.id === candidate.id))
                      swap({ ...swaps, 0: candidate.id });
                    go("Workout");
                  }}
                />
              ) : screen === "Delete" ? (
                <>
                  <Text style={s.h}>Clear workout history?</Text>
                  {button("Delete permanently", () => save([]), !ready)}
                </>
              ) : screen === "Adapt" ? (
                <Adapt
                  minutes={minutes}
                  equipment={
                    gear ?? (profile.travel ? ["none"] : profile.equipment)
                  }
                  apply={(duration, equipment) => {
                    swap({});
                    setGear(equipment);
                    setMinutes(duration);
                    setRecovered("");
                    go("Workout");
                  }}
                  check={cloud ? () => go("Recovery") : undefined}
                  pain={() => go("Pain")}
                />
              ) : ["Safety", "Emergency", "Blocked", "Pain"].includes(
                  screen,
                ) ? (
                <Safety
                  state={screen}
                  change={checkIn}
                  begin={() => {
                    checkIn("clear");
                    if (!move) {
                      go("Today");
                      return;
                    }
                    if (resume) {
                      setRecovered("");
                      restore(false);
                      go("Move");
                    } else open(0);
                  }}
                />
              ) : screen === "Feedback" ? (
                <>
                  <Intro
                    section="Session review"
                    title="How did it feel?"
                    detail={
                      sets.length +
                      (sets.length === 1
                        ? " logged set · "
                        : " logged sets · ") +
                      minutes +
                      " min"
                    }
                  />
                  <Text>
                    {cloud
                      ? "Save to your account. Offline entries sync when connected."
                      : "Save this session on this device only."}
                  </Text>
                  {["Easy", "Moderate", "Hard"].map((e) => (
                    <View key={e}>
                      {button(
                        e,
                        () =>
                          save([
                            {
                              id: draftId,
                              outcome: "complete",
                              date: date(today),
                              minutes,
                              effort: e,
                              sets,
                            },
                            ...logs,
                          ]),
                        !ready,
                      )}
                    </View>
                  ))}
                </>
              ) : (
                <>
                  <Intro
                    section={"Move " + (index + 1) + " / 3"}
                    title={move.title}
                    detail={move.cue}
                  />
                  <Buddy
                    key={move.id}
                    name={move.title}
                    seated={move.seated}
                    equipment={move.equipment}
                    level={buddy.level}
                  />
                  {screen === "Details" && (
                    <>
                      <Text style={ui.body}>{move.regression}</Text>
                      <Action
                        label="Start session"
                        onPress={() => go("Safety")}
                      />
                    </>
                  )}
                  {screen === "Move" && (
                    <>
                      <View style={[ui.box, { alignItems: "center" }]}>
                        <Text style={ui.label}>Movement timer</Text>
                        <View
                          style={{
                            width: "100%",
                            height: 5,
                            backgroundColor: c.raised,
                          }}
                        >
                          <View
                            style={{
                              width: `${Math.max(0, 100 - (seconds * 100) / (minutes * 20))}%`,
                              height: 5,
                              backgroundColor: c.blue,
                            }}
                          />
                        </View>
                        <Text style={s.h}>
                          {Math.floor(seconds / 60)}:
                          {String(seconds % 60).padStart(2, "0")}
                        </Text>
                      </View>
                      {seconds
                        ? button(running ? "Pause" : "Start timer", () =>
                            run(!running),
                          )
                        : button(index === 2 ? "Finish" : "Next move", () =>
                            index === 2 ? go("Feedback") : open(index + 1),
                          )}
                      {alternative &&
                        index < 2 &&
                        !sets.some((x) => x.move === move.title) &&
                        button("Swap · " + alternative.title, () => {
                          swap({ ...swaps, [index]: alternative.id });
                          open(index);
                        })}
                      <Sets
                        pause={() => run(false)}
                        key={move.id}
                        target={
                          cloud?.plus && move.pattern === "strength"
                            ? nextTarget(
                                logs,
                                date(today),
                                move.title,
                                catalogue
                                  .filter((e) => e.region === move.region)
                                  .map((e) => e.title),
                                recovered === date(today),
                                ["machine", "weights"].includes(move.equipment),
                              )
                            : undefined
                        }
                        name={move.title}
                        sets={sets}
                        add={(item) => setSets([...sets, item])}
                        previous={logs
                          .flatMap((l) => l.sets ?? [])
                          .find((x) => x.move === move.title)}
                      />
                      {button("Pain · stop", () => {
                        run(false);
                        clearDraft();
                        go("Pain");
                      })}
                      {button(
                        sets.length || index || seconds < minutes * 20
                          ? "Save partial session"
                          : "Skip session",
                        () => {
                          run(false);
                          const elapsed = (index + 1) * minutes * 20 - seconds;
                          const outcome =
                            sets.length || elapsed ? "partial" : "skipped";
                          save([
                            {
                              id: draftId,
                              date: date(today),
                              minutes: Math.floor(elapsed / 60),
                              effort:
                                outcome === "partial" ? "Partial" : "Skipped",
                              sets,
                              outcome,
                            },
                            ...logs,
                          ]);
                        },
                        !ready,
                      )}
                      <Text>
                        Stop immediately if you feel pain or discomfort.
                      </Text>
                    </>
                  )}
                </>
              )}
              {button(
                screen === "Move"
                  ? "Stop session"
                  : screen === "Plan" ||
                      screen === "Pain" ||
                      screen === "Recovery"
                    ? "Done"
                    : "Cancel",
                () => {
                  run(false);
                  if (
                    ["Move", "Feedback", "Blocked", "Emergency"].includes(
                      screen,
                    )
                  )
                    clearDraft();
                  go(screen === "Delete" ? "Progress" : "Today");
                },
              )}
            </>
          )}
        </ScrollView>
        {![
          "Move",
          "Feedback",
          "Safety",
          "Pain",
          "Emergency",
          "Blocked",
        ].includes(screen) && <Dock screen={screen} go={go} />}
      </View>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inline: { flexDirection: "row", gap: 9, alignItems: "center" },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  h: { fontFamily: "Bold", fontSize: 34, color: c.text, letterSpacing: -1.3 },
  section: {
    fontWeight: "800",
    fontSize: 22,
    color: c.text,
    letterSpacing: -0.8,
  },
  bold: { fontFamily: "Bold", fontSize: 16, color: c.text },
  small: { fontWeight: "800", fontSize: 11, letterSpacing: 1, color: c.text },
  detail: { fontSize: 16, lineHeight: 24, color: c.muted },
  button: {
    paddingHorizontal: 22,
    paddingVertical: 16,
    backgroundColor: c.raised,
    borderRadius: 9,
  },
  card: { padding: 17, gap: 12, borderRadius: 9 },
});
