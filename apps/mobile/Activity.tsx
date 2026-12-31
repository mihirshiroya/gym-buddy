import React, { useState } from "react";
import { View, Pressable, useWindowDimensions } from "react-native";
import Body, { type Slug } from "react-native-body-highlighter";
import {
  muscleName as label,
  activity,
  type ActivityLog,
} from "../../packages/engine/activity";
import { Text } from "./Type";
import { palette as c } from "./theme";
import { ui, Action } from "./ui";

// The SVG assets carry their own dark fills. Explicit entries clear them.
const regions: Slug[] =
  "abs adductors ankles biceps calves chest deltoids feet forearm gluteal hair hamstring hands head knees lower-back neck obliques quadriceps tibialis trapezius triceps upper-back".split(
    " ",
  ) as Slug[];
const colors = ["#C9DFF5", "#88BFF2", "#428FE0"];
export function Activity({
  logs,
  sessionOnly = false,
  browse,
  dates,
  go,
}: {
  logs: ActivityLog[];
  sessionOnly?: boolean;
  browse: (muscle: string) => void;
  dates: string[];
  go: (s: string) => void;
}) {
  const [days, setDays] = useState(7),
    [focus, select] = useState(""),
    [tab, choose] = useState("Overview");
  const width = useWindowDimensions().width;
  const { groups, total, unknown } = activity(logs, dates.slice(0, days));
  const selected = groups.find((g) => g.slug === focus);
  const data = groups.map(({ slug, share }) => ({
    slug: slug as Slug,
    intensity: share >= 0.2 ? 3 : share >= 0.1 ? 2 : 1,
    color: selected ? (focus === slug ? "#1163B7" : "#C9DFF5") : undefined,
  }));
  const diagram = regions.map(
    (slug) => data.find((g) => g.slug === slug) ?? { slug, color: "#E4E7EC" },
  );
  const sessions = logs.filter((l) => l.outcome !== "skipped");
  const count = new Set(sessions.map((l) => l.date)).size;
  const moves = new Set(
    sessions.flatMap((l) => l.sets?.map((s) => s.move) ?? []),
  ).size;
  function toggle(slug: string) {
    select(slug === focus ? "" : slug);
  }
  return (
    <>
      {!sessionOnly && (
        <View
          style={[
            ui.row,
            {
              backgroundColor: c.surface,
              marginHorizontal: -12,
              marginTop: -11,
              paddingHorizontal: 12,
            },
          ]}
        >
          {["Overview", "Workouts", "Achievements"].map((t) => (
            <Pressable
              key={t}
              accessibilityRole="tab"
              accessibilityState={{ selected: t === tab }}
              onPress={() => choose(t)}
              style={{
                paddingVertical: 13,
                borderBottomWidth: 2,
                borderColor: t === tab ? c.accent : "transparent",
              }}
            >
              <Text
                style={{
                  fontSize: width < 355 ? 13 : 15,
                  color: t === tab ? c.text : c.muted,
                }}
              >
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      {tab === "Overview" ? (
        <View style={[ui.box, { padding: 0, overflow: "hidden", gap: 0 }]}>
          <Text
            style={{
              backgroundColor: c.raised,
              textAlign: "center",
              padding: 19,
              fontSize: 18,
              fontFamily: "Bold",
            }}
          >
            {sessionOnly ? "Muscles trained" : "Body Activity"}
          </Text>
          <View style={{ padding: 16, gap: 16 }}>
            {!sessionOnly && (
              <View
                style={{
                  backgroundColor: c.raised,
                  borderRadius: 30,
                  flexDirection: "row",
                  marginHorizontal: 5,
                }}
              >
                {[30, 7].map((n) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: n === days }}
                    key={n}
                    onPress={() => {
                      setDays(n);
                      select("");
                    }}
                    style={{
                      flex: 1,
                      paddingVertical: 14,
                      borderRadius: 30,
                      backgroundColor: n === days ? c.slate : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        textAlign: "center",
                        fontSize: 11,
                        letterSpacing: 1.2,
                        color: n === days ? c.surface : c.muted,
                      }}
                    >
                      LAST {n} DAYS
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
            <View style={{ flexDirection: "row", justifyContent: "center" }}>
              {(["front", "back"] as const).map((side) => (
                <Body
                  key={side}
                  side={side}
                  data={diagram}
                  colors={colors}
                  scale={Math.min(0.85, (width - 64) / 400)}
                  defaultFill="#E4E7EC"
                  border="none"
                  defaultStroke="#FFFFFF"
                  defaultStrokeWidth={3}
                  onBodyPartPress={({ slug }) => {
                    if (slug && groups.some((g) => g.slug === slug))
                      toggle(slug);
                  }}
                />
              ))}
            </View>
            {total ? (
              <>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}
                >
                  {data.map(({ slug, intensity }, i) => (
                    <Pressable
                      key={slug}
                      accessibilityRole="button"
                      accessibilityState={{ selected: slug === focus }}
                      onPress={() => toggle(slug)}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        backgroundColor: slug === focus ? "#E3F1FF" : c.raised,
                        padding: 9,
                        borderRadius: 6,
                      }}
                    >
                      <Text style={{ fontSize: 13 }}>{label(slug)}</Text>
                      <Text style={ui.small}>
                        {Math.round(groups[i].share * 100) || "<1"}%
                      </Text>
                      <View style={{ flexDirection: "row", gap: 2 }}>
                        {Array.from({ length: intensity }, (_, j) => (
                          <View
                            key={j}
                            style={{
                              width: 4,
                              height: 11,
                              borderRadius: 1,
                              backgroundColor: colors[intensity - 1],
                            }}
                          />
                        ))}
                      </View>
                    </Pressable>
                  ))}
                </View>
                {selected && (
                  <View style={ui.box}>
                    <Text style={ui.label}>{label(focus)}</Text>
                    {selected.moves.map(([move, n]) => (
                      <View style={ui.row} key={move}>
                        <Text>{move}</Text>
                        <Text style={ui.small}>
                          {n} {n === 1 ? "set" : "sets"}
                        </Text>
                      </View>
                    ))}
                    <Action
                      light
                      label="Explore related moves"
                      onPress={() => browse(label(focus))}
                    />
                  </View>
                )}
                <Text style={ui.small}>
                  {total} mapped {total === 1 ? "set" : "sets"} · Each set is
                  split equally across its target muscles. Tap a group to see
                  exercises.
                </Text>
              </>
            ) : (
              <>
                <Text style={[ui.label, { textAlign: "center" }]}>
                  {sessionOnly
                    ? "No mapped sets in this session"
                    : "No mapped sets in the last " + days + " days"}
                </Text>
                <Action label="Find a workout" onPress={() => go("Workout")} />
              </>
            )}
            {unknown > 0 && (
              <Text style={ui.small}>
                {unknown} {unknown === 1 ? "set" : "sets"} without muscle data
                excluded.
              </Text>
            )}
          </View>
        </View>
      ) : tab === "Workouts" ? (
        <View style={ui.box}>
          <Text style={ui.head}>
            {sessions.length} logged{" "}
            {sessions.length === 1 ? "workout" : "workouts"}
          </Text>
          <Text style={ui.body}>
            {moves} {moves === 1 ? "exercise" : "different exercises"} across{" "}
            {count} active {count === 1 ? "day" : "days"}
          </Text>
          <Action label="View all sessions" onPress={() => go("History")} />
        </View>
      ) : (
        <View style={ui.box}>
          <Text style={ui.head}>Personal milestones</Text>
          {(
            [
              ["First active day", count, 1],
              ["Explore exercises", moves, 5],
              ["Ten active days", count, 10],
              ["Thirty active days", count, 30],
            ] as const
          ).map(([title, value, target]) => (
            <View key={title} style={{ gap: 7 }}>
              <View style={ui.row}>
                <Text>{title}</Text>
                <Text style={ui.small}>
                  {value >= target ? "Earned" : value + " / " + target}
                </Text>
              </View>
              <View
                style={{
                  height: 6,
                  borderRadius: 4,
                  backgroundColor: c.raised,
                }}
              >
                <View
                  style={{
                    width: `${Math.min(100, (value * 100) / target)}%`,
                    height: 6,
                    backgroundColor: c.blue,
                    borderRadius: 4,
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      )}
    </>
  );
}
