import React from "react";
import { View, Text } from "react-native";
import { palette as c } from "./theme";
import type { SetLog } from "./Sets";
export function Review({
  logs,
  dates,
  goal,
}: {
  logs: { date: string; minutes: number; sets?: SetLog[] }[];
  dates: string[];
  goal: number;
}) {
  const totals = dates.map((day) =>
    logs.filter((l) => l.date === day).reduce((n, l) => n + l.minutes, 0),
  );
  const records = new Map<string, number>();
  for (const s of logs.flatMap((l) => l.sets ?? []))
    records.set(s.move, Math.max(records.get(s.move) ?? 0, s.reps));
  return (
    <View
      style={{ backgroundColor: c.ink, borderRadius: 24, padding: 20, gap: 14 }}
    >
      <Text style={{ color: c.paper, fontWeight: "800", fontSize: 20 }}>
        This week
      </Text>
      <Text style={{ color: c.lime }}>
        {totals.filter(Boolean).length} active days · goal {goal}
      </Text>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        {totals.map((n, i) => (
          <View key={i} style={{ alignItems: "center", gap: 6 }}>
            <Text style={{ color: c.paper }}>{n}</Text>
            <View
              style={{
                height: 6 + (64 * n) / Math.max(1, ...totals),
                width: 20,
                borderRadius: 12,
                backgroundColor: n ? c.iris : "#575762",
              }}
            />
            <Text style={{ color: c.paper }}>{"MTWTFSS"[i]}</Text>
          </View>
        ))}
      </View>
      <Text style={{ color: c.paper }}>Minutes per day</Text>
      {records.size > 0 && (
        <Text style={{ color: c.lime, fontWeight: "800" }}>
          Best reps in one set
        </Text>
      )}
      {Array.from(records, ([name, n]) => (
        <Text key={name} style={{ color: c.paper }}>
          {name} · {n} reps
        </Text>
      ))}
    </View>
  );
}
