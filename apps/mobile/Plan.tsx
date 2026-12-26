import React from "react";
import { Text, View, Pressable } from "react-native";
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
}: {
  profile: Profile;
  set: (p: Profile) => void;
  week: number[];
}) {
  const choice = (label: string, on: boolean, change: Partial<Profile>) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      key={label}
      style={{
        backgroundColor: on ? c.lime : "white",
        borderRadius: 24,
        padding: 16,
      }}
      onPress={() => set({ ...p, ...change })}
    >
      <Text style={{ fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
  return (
    <>
      <Text style={{ fontSize: 32, fontWeight: "900" }}>Your week</Text>
      <View
        style={{
          padding: 22,
          borderRadius: 24,
          gap: 10,
          backgroundColor: c.iris,
        }}
      >
        <Text style={{ fontSize: 21, fontWeight: "800" }}>
          {week
            .map((i) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i])
            .join(" · ") || "No matching session"}
        </Text>
        <Text>
          Sample schedule · The session prioritises {p.goal} when available and
          uses {p.seated ? "seated" : "seated or standing"} moves.
        </Text>
      </View>
      <Text>Focus</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {["cardio", "mobility", "strength"].map((goal) =>
          choice(goal, p.goal === goal, { goal }),
        )}
      </View>
      <Text>Days per week</Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {[2, 3, 4, 5].map((days) =>
          choice(String(days), days === p.days, { days }),
        )}
      </View>
      {choice("Seated only", p.seated, { seated: !p.seated })}
      {choice("Resistance band available", p.equipment.includes("band"), {
        equipment: p.equipment.length > 1 ? ["none"] : ["none", "band"],
      })}
    </>
  );
}
