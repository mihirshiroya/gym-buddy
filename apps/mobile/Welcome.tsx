import { Intro } from "./ui";
import Svg, { Path } from "react-native-svg";
import { athlete } from "./design";
import React, { useState } from "react";
import { Text } from "./Type";
import {
  View,
  ScrollView,
  Pressable,
  Image,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  Flame,
  Footprints,
  Dumbbell,
  Leaf,
  Clock3,
  CalendarDays,
  House,
  Bell,
  Activity,
  Bike,
  Building2,
  Mountain,
  Zap,
} from "lucide-react-native";
import { ui, Tile, Action, art } from "./ui";
import { palette as c } from "./theme";
import { Safety } from "./Safety";
import { reminder } from "./reminder";
import { defaults } from "./Plan";
import { api } from "./cloud";
import type { Exercise } from "../../packages/contracts/catalogue";
import { generate, type Profile } from "../../packages/engine";
const steps = [
  [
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
  [
    "How often do you train?",
    "We’ll match the starting pace to your routine.",
    ["Just getting started", "Getting back into it", "I train regularly"],
    [Footprints, Activity, Zap],
  ],
  [
    "Where will you train?",
    "Choose the setup you’ll use most.",
    ["Home · no equipment", "Home · bands", "Gym · weights", "Gym · machines"],
    [House, Mountain, Building2, Dumbbell],
  ],
  [
    "How many days a week?",
    "Choose a rhythm you can repeat.",
    ["2 days", "3 days", "4 days", "5 days"],
    [CalendarDays],
  ],
  [
    "How much time do you have?",
    "Choose a typical session length.",
    ["10 minutes", "20 minutes", "30 minutes", "45 minutes"],
    [Clock3],
  ],
] as const;
export function Welcome({ finish }: { finish: (plan?: Profile) => void }) {
  const [step, to] = useState(-1),
    [answers, set] = useState([0, 1, 2, 1, 1]),
    [slide, show] = useState(0),
    [blocked, stop] = useState(""),
    [hour, choose] = useState(8),
    [notice, say] = useState("");
  const [focus, level, equipment, days, length] = answers;
  const goal = (["strength", "consistency", "cardio", "mobility"] as const)[
    focus
  ];
  const profile: Profile = {
    ...defaults,
    focus: goal,
    goal: goal === "consistency" ? "cardio" : goal,
    experience: level === 2 ? "regular" : "new",
    level: (["new", "returning", "regular"] as const)[level],
    equipment: [
      ["none"],
      ["none", "band"],
      ["none", "weights"],
      ["none", "machine"],
    ][equipment],
    days: days + 2,
    minutes: [10, 20, 30, 45][length],
  };
  const [library, load] = useState<Exercise[]>();
  const [failed, fail] = useState(false);
  function preview() {
    to(6);
    fail(false);
    load(undefined);
    api<Exercise[]>("preview/exercises")
      .then(load)
      .catch(() => fail(true));
  }
  const moves = generate(profile, library ?? [], {
    positive: false,
    pregnancy: false,
    emergency: false,
    severity: 0,
    limited: false,
    sudden: false,
    region: "",
  }).moves;
  const q = steps[step];
  const opening = step === -1 && slide === 0;
  return (
    <SafeAreaView
      style={{
        backgroundColor: opening ? c.accent : c.canvas,
        flex: 1,
        paddingTop: StatusBar.currentHeight ?? 0,
      }}
    >
      <StatusBar
        barStyle={opening ? "light-content" : "dark-content"}
        backgroundColor={opening ? c.accent : c.canvas}
      />
      {opening && (
        <LinearGradient
          pointerEvents="none"
          colors={["#E8495F", c.accent, "#971D3B"]}
          style={{ position: "absolute", inset: 0, overflow: "hidden" }}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 390 844"
            preserveAspectRatio="none"
          >
            <Path
              fill="#ffffff32"
              d="M0 0H245 Q162 132 0 172Z M0 844 Q236 818 390 657V844Z"
            />
            <Path
              fill="#ffffff18"
              d="M0 0H164Q106 100 0 114Z M0 642Q129 784 281 790L0 844Z"
            />
          </Svg>
        </LinearGradient>
      )}
      <ScrollView
        key={step}
        contentContainerStyle={{
          flexGrow: 1,
          width: "100%",
          maxWidth: 480,
          alignSelf: "center",
        }}
      >
        {step === -1 ? (
          <View style={{ flex: 1, minHeight: 600 }}>
            {opening ? (
              <View
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingTop: 64,
                }}
              >
                <Svg width={184} height={110} viewBox="0 0 210 124">
                  <Path fill={c.onAccent} d={athlete} />
                  <Path
                    fill={c.onAccent}
                    d={athlete}
                    transform="translate(210 0) scale(-1 1)"
                  />
                </Svg>
                <Text
                  accessibilityRole="header"
                  style={{
                    fontFamily: "Bold",
                    color: c.onAccent,
                    fontSize: 43,
                    letterSpacing: -2.5,
                  }}
                >
                  Gym Buddy
                </Text>
              </View>
            ) : (
              <View style={{ flex: 1, minHeight: 280 }}>
                <Image
                  source={[art.run, art.gym, art.bowl][slide]}
                  style={{
                    width: "100%",
                    height: "100%",
                    position: "absolute",
                  }}
                />
                <LinearGradient
                  colors={["transparent", c.canvas]}
                  style={{
                    height: 125,
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                  }}
                />
              </View>
            )}
            <View
              style={{
                paddingHorizontal: 18,
                paddingBottom: 12,
                gap: 10,
                marginTop: -20,
              }}
            >
              {!opening && (
                <Text
                  style={[
                    ui.title,
                    { fontSize: 40, lineHeight: 43, textAlign: "center" },
                  ]}
                >
                  {
                    [
                      "Your fitness,\nmade personal.",
                      "A plan that\nmoves with you.",
                      "Your meals,\nmade simple.",
                    ][slide]
                  }
                </Text>
              )}
              <Text
                style={[
                  ui.body,
                  {
                    textAlign: "center",
                    fontSize: 16,
                    color: opening ? c.onAccent : c.muted,
                    paddingHorizontal: 18,
                  },
                ]}
              >
                {
                  [
                    "Workouts, meals and progress, together in one daily routine.",
                    "Adapt your workout to your time, equipment and energy.",
                    "Review portions, save recipes and log your meals.",
                  ][slide]
                }
              </Text>
              <View style={[ui.row, { justifyContent: "center", gap: 0 }]}>
                {[0, 1, 2].map((i) => (
                  <Pressable
                    key={i}
                    accessibilityRole="button"
                    accessibilityLabel={"Slide " + (i + 1)}
                    onPress={() => show(i)}
                    style={{ padding: 12 }}
                  >
                    <View
                      style={{
                        width: slide === i ? 22 : 7,
                        height: 7,
                        borderRadius: 5,
                        backgroundColor:
                          slide === i
                            ? opening
                              ? c.onAccent
                              : c.accent
                            : opening
                              ? "#0003"
                              : c.line,
                      }}
                    />
                  </Pressable>
                ))}
              </View>
              <Action
                inverse={opening}
                label="Get started"
                onPress={() => to(0)}
              />
              <Pressable
                accessibilityRole="button"
                style={{ padding: 12 }}
                onPress={() => finish()}
              >
                <Text
                  style={[
                    ui.label,
                    {
                      textAlign: "center",
                      fontSize: 14,
                      color: opening ? c.onAccent : c.text,
                    },
                  ]}
                >
                  Already a member? Sign in
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={ui.page}>
            <View style={ui.row}>
              <Pressable
                accessibilityLabel="Back"
                accessibilityRole="button"
                style={ui.icon}
                onPress={() => {
                  stop("");
                  to(step - 1);
                }}
              >
                <ArrowLeft color={c.text} />
              </Pressable>
              {step < 6 && (
                <>
                  <View
                    style={{
                      width: "55%",
                      backgroundColor: c.line,
                      borderRadius: 8,
                    }}
                  >
                    <View
                      style={{
                        height: 5,
                        borderRadius: 8,
                        width: (((step + 1) * 100) / 6 + "%") as `${number}%`,
                        backgroundColor: c.accent,
                      }}
                    />
                  </View>
                  <Text>{step + 1}/6</Text>
                </>
              )}
            </View>
            {q ? (
              <>
                <Intro
                  section={
                    [
                      "Your goal",
                      "Training history",
                      "Equipment",
                      "Weekly schedule",
                      "Session length",
                    ][step]
                  }
                  title={q[0]}
                  detail={q[1]}
                />
                {q[2].map((x, i) => (
                  <Tile
                    key={x}
                    label={x}
                    selected={answers[step] === i}
                    icon={q[3][i] ?? q[3][0]}
                    onPress={() =>
                      set(answers.map((a, j) => (step === j ? i : a)))
                    }
                  />
                ))}
                <View style={{ flex: 1 }} />
                <Action label="Continue" onPress={() => to(step + 1)} />
              </>
            ) : step === 5 ? (
              <Safety
                state={blocked || "Safety"}
                change={(s) => stop(s === "Pregnancy" ? "Blocked" : s)}
                begin={preview}
              />
            ) : step === 6 ? (
              <>
                <Intro
                  section="Your training plan"
                  title={steps[0][2][focus]}
                />
                <Text style={ui.body}>
                  {steps[1][2][level]} · {steps[2][2][equipment]}
                </Text>
                <View style={ui.row}>
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (day, index) => {
                      const planned = Array.from(
                        { length: profile.days },
                        (_, i) => Math.floor((7 * i) / profile.days),
                      ).includes(index);
                      return (
                        <View
                          key={day}
                          style={{
                            flex: 1,
                            alignItems: "center",
                            backgroundColor: planned ? c.shade : c.surface,
                            borderRadius: 9,
                            paddingVertical: 12,
                            gap: 5,
                          }}
                        >
                          <Text style={ui.small}>{day}</Text>
                          {planned ? (
                            <Dumbbell size={16} color={c.accent} />
                          ) : (
                            <Text>–</Text>
                          )}
                        </View>
                      );
                    },
                  )}
                </View>
                <View style={ui.box}>
                  <Text style={ui.head}>{profile.days} days a week</Text>
                  <Text style={ui.body}>
                    {Array.from(
                      { length: profile.days },
                      (_, i) =>
                        ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][
                          Math.floor((i * 7) / profile.days)
                        ],
                    ).join(" · ")}{" "}
                    · {profile.minutes} minutes
                  </Text>
                  {moves.length ? (
                    moves.map((move, i) => (
                      <View style={ui.row} key={move.id}>
                        <Text style={ui.small}>0{i + 1}</Text>
                        <Text style={[ui.label, { flex: 1 }]}>
                          {move.title}
                        </Text>
                        <Text style={ui.small}>
                          {move.equipment === "none"
                            ? "Bodyweight"
                            : move.equipment}
                        </Text>
                      </View>
                    ))
                  ) : failed ? (
                    <>
                      <Text accessibilityRole="alert">
                        Unable to load your session.
                      </Text>
                      <Action label="Retry preview" light onPress={preview} />
                    </>
                  ) : (
                    <Text style={ui.small}>
                      {library
                        ? "No compatible session is published yet. You can still use the journal."
                        : "Finding compatible exercises…"}
                    </Text>
                  )}
                </View>
                <Action label="Use this plan" onPress={() => to(7)} />
                <Action label="Adjust answers" light onPress={() => to(0)} />
              </>
            ) : (
              <>
                <View
                  style={[
                    ui.icon,
                    { width: 96, height: 96, backgroundColor: c.accent },
                  ]}
                >
                  <Bell size={44} color={c.onAccent} />
                </View>
                <Intro section="Optional reminders" title="A little nudge?" />
                <Text style={ui.body}>
                  Choose an optional daily check-in on this device.
                </Text>
                {[8, 12, 18].map((h) => (
                  <Tile
                    key={h}
                    label={h + ":00"}
                    selected={hour === h}
                    onPress={() => choose(h)}
                  />
                ))}
                {!!notice && <Text style={ui.body}>{notice}</Text>}
                <Action
                  label={notice ? "Continue" : "Set reminder"}
                  onPress={async () => {
                    if (notice) return finish(profile);
                    try {
                      say(await reminder(hour));
                    } catch {
                      say("Could not schedule a reminder.");
                    }
                  }}
                />
                {!notice && (
                  <Action
                    label="Maybe later"
                    light
                    onPress={() => finish(profile)}
                  />
                )}
              </>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
