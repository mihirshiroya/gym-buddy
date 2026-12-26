import React, { useState, useEffect } from "react";
import { Text, Pressable, TextInput, View } from "react-native";
import { palette as c } from "./theme";
export type Extra = {
  rir?: number;
  rpe?: number;
  seconds?: number;
  metres?: number;
  group?: string;
  note?: string;
};
const fields = ["rir", "rpe", "seconds", "metres", "group", "note"] as const;
const labels = [
  "Reps in reserve · 0–10",
  "Effort · 1–10",
  "Duration in seconds",
  "Distance in metres",
  "Superset group",
  "Set notes",
];
export function Extras({
  values,
  change,
  pause,
}: {
  values: Extra;
  change: (v: Extra) => void;
  pause: () => void;
}) {
  const [expanded, toggle] = useState(false),
    [end, stop] = useState(0),
    [left, update] = useState(0);
  useEffect(() => {
    if (!end) return;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      update(seconds);
      if (!seconds) stop(0);
    }, 250);
    return () => clearInterval(timer);
  }, [end]);
  return (
    <View style={{ gap: 10 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => toggle(!expanded)}
        style={{ padding: 12 }}
      >
        <Text style={{ fontWeight: "800" }}>
          {expanded ? "Hide set details" : "More set details"}
        </Text>
      </Pressable>
      {expanded &&
        fields.map((k, i) => (
          <TextInput
            key={k}
            style={{ padding: 14, backgroundColor: c.paper, borderRadius: 12 }}
            value={String(values[k] ?? "")}
            maxLength={i < 2 ? 2 : i < 4 ? 6 : i === 4 ? 20 : 140}
            accessibilityLabel={labels[i]}
            placeholder={labels[i]}
            keyboardType={i < 4 ? "number-pad" : "default"}
            onChangeText={(s) => {
              if (i < 4 && s && !/^\d+$/.test(s)) return;
              const n = Number(s);
              if (i < 2 && (n > 10 || (k === "rpe" && s && n < 1))) return;
              change({ ...values, [k]: s ? (i < 4 ? n : s) : undefined });
            }}
          />
        ))}
      <Pressable
        style={{ backgroundColor: c.lime, padding: 14, borderRadius: 16 }}
        accessibilityRole="button"
        onPress={() => {
          pause();
          if (end) {
            stop(0);
            update(0);
          } else {
            stop(Date.now() + 60000);
            update(60);
          }
        }}
      >
        <Text>
          {left ? "End rest · " + left + " s" : "Rest for 60 seconds"}
        </Text>
      </Pressable>
    </View>
  );
}
