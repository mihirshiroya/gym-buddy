import { Intro } from "./ui";
import React from "react";
import { Text } from "./Type";
import { View, Pressable } from "react-native";
import type { Profile } from "../../packages/engine";
import { palette as c } from "./theme";
export const defaults: Profile = {
  days: 3,
  goal: "cardio",
  equipment: ["none"],
  seated: false,
  avoid: [],
};
export function Plan({
  profile: p,
  set,
  week,
  weeks,
}: {
  profile: Profile;
  set: (p: Profile) => void;
  week: number[];
  weeks: { title: string }[][];
}) {
  const choice = (label: string, on: boolean, change: Partial<Profile>) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      key={label}
      style={{
        borderWidth: 1,
        borderColor: on ? c.accent : c.line,
        backgroundColor: on ? c.shade : c.surface,
        borderRadius: 9,
        padding: 16,
      }}
      onPress={() => set({ ...p, ...change })}
    >
      <Text style={{ fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
  return (
    <>
      <Intro section="Training plan" title="Your week" />
      <View
        style={{
          padding: 22,
          borderRadius: 9,
          gap: 10,
          backgroundColor: c.surface,
        }}
      >
        <Text style={{ fontSize: 21, fontWeight: "800" }}>
          {week
            .map((i) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i])
            .join(" · ") || "No matching session"}
        </Text>
        <Text>
          Your session prioritises {p.goal} when available and uses{" "}
          {p.seated ? "seated" : "seated or standing"} moves.
        </Text>
      </View>
      <Text style={{ fontWeight: "800", fontSize: 20 }}>Four-week block</Text>
      <Text>
        Choose a week when ready. Variety rotates available moves. Regular
        training also rotates the main exercise. Week 4 prioritises mobility for
        the second move.
      </Text>
      {weeks.map((moves, i) =>
        choice(
          "Week " +
            (i + 1) +
            " · " +
            (moves
              .slice(0, 2)
              .map((e) => e.title)
              .join(" + ") || "No match"),
          (p.cycle ?? 1) === i + 1,
          { cycle: i + 1 },
        ),
      )}
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {choice("New to training", p.experience !== "regular", {
          experience: "new",
          level: "new",
        })}
        {choice("Regular training", p.experience === "regular", {
          experience: "regular",
          level: "regular",
        })}
        {choice("Consistency", p.priority !== "variety", {
          priority: "consistent",
        })}
        {choice("Variety", p.priority === "variety", { priority: "variety" })}
      </View>
      {choice("Travel · no equipment", !!p.travel, { travel: !p.travel })}
      <Text>Focus</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {(["cardio", "mobility", "strength"] as const).map((goal) =>
          choice(goal, p.goal === goal, { goal, focus: goal }),
        )}
      </View>
      <Text>Session length</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {[10, 20, 30, 45].map((minutes) =>
          choice(minutes + " min", p.minutes === minutes, { minutes }),
        )}
      </View>
      <Text>Days per week</Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {[2, 3, 4, 5].map((days) =>
          choice(String(days), days === p.days, { days }),
        )}
      </View>
      {choice("Seated only", p.seated, { seated: !p.seated })}
      {choice("Gym machines available", p.equipment.includes("machine"), {
        equipment: p.equipment.includes("machine")
          ? p.equipment.filter((x) => x !== "machine")
          : [...p.equipment, "machine"],
      })}
      {choice("Gym weights available", p.equipment.includes("weights"), {
        equipment: p.equipment.includes("weights")
          ? p.equipment.filter((x) => x !== "weights")
          : [...p.equipment, "weights"],
      })}
      {choice("Resistance band available", p.equipment.includes("band"), {
        equipment: p.equipment.includes("band")
          ? p.equipment.filter((x) => x !== "band")
          : [...p.equipment, "band"],
      })}
    </>
  );
}
