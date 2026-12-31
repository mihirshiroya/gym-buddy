import { trends } from "../../packages/engine/recovery";
import React from "react";
import { Text } from "./Type";
import { View } from "react-native";
import { palette as c } from "./theme";
import type { SetLog } from "./Sets";
export function Review({
  logs,
  dates,
  goal,
  end,
}: {
  logs: { date: string; outcome?: string; minutes: number; sets?: SetLog[] }[];
  dates: string[];
  goal: number;
  end?: string;
}) {
  const weeks = end ? trends(logs, end) : [];
  logs = logs.filter((l) => l.outcome !== "skipped");
  const totals = dates.map((day) =>
    logs.filter((l) => l.date === day).reduce((n, l) => n + l.minutes, 0),
  );
  const active = totals.filter(Boolean).length;
  const records = new Map<string, number>();
  for (const s of logs.flatMap((l) => l.sets ?? []))
    records.set(s.move, Math.max(records.get(s.move) ?? 0, s.reps));
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: c.line,
        backgroundColor: c.surface,
        borderRadius: 15,
        padding: 20,
        gap: 14,
      }}
    >
      <Text style={{ color: c.text, fontWeight: "800", fontSize: 20 }}>
        This week
      </Text>
      <Text style={{ color: c.accent }}>
        {active} active {active === 1 ? "day" : "days"} · goal {goal}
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
            <Text style={{ color: c.text }}>{n}</Text>
            <View
              style={{
                height: 6 + (64 * n) / Math.max(1, ...totals),
                width: 20,
                borderRadius: 12,
                backgroundColor: n ? c.accent : "c.line",
              }}
            />
            <Text style={{ color: c.text }}>{"MTWTFSS"[i]}</Text>
          </View>
        ))}
      </View>
      <Text style={{ color: c.text }}>Minutes per day</Text>
      {!!weeks.length && (
        <>
          <Text style={{ color: c.accent, fontWeight: "800", fontSize: 20 }}>
            Four-week review
          </Text>
          <Text style={{ color: c.text }}>
            Last 7 days vs previous 7 ·{" "}
            {weeks[0].minutes - weeks[1].minutes > 0 ? "+" : ""}
            {weeks[0].minutes - weeks[1].minutes} min ·{" "}
            {weeks[0].sets - weeks[1].sets > 0 ? "+" : ""}
            {weeks[0].sets - weeks[1].sets} sets
          </Text>
          {weeks.map((w, i) => (
            <View key={i} accessible style={{ gap: 6 }}>
              <Text style={{ color: c.text, fontWeight: "700" }}>
                {i === 0
                  ? "Last 7 days"
                  : i === 1
                    ? "Previous 7 days"
                    : i * 7 + "–" + (i * 7 + 6) + " days ago"}{" "}
                · {w.minutes} min
              </Text>
              <View
                style={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: "c.line",
                }}
              >
                <View
                  style={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: i ? "c.blue" : c.accent,
                    width: `${(100 * w.minutes) / Math.max(1, ...weeks.map((v) => v.minutes))}%`,
                  }}
                />
              </View>
              <Text style={{ color: c.text }}>
                {w.days} active {w.days === 1 ? "day" : "days"} · {w.sets}{" "}
                {w.sets === 1 ? "set" : "sets"} · {w.reps}{" "}
                {w.reps === 1 ? "rep" : "reps"} · {w.volume} kg
              </Text>
            </View>
          ))}
          <Text style={{ color: c.accent }}>
            Last 7 days · {weeks[0].complete} complete · {weeks[0].partial}{" "}
            partial · {weeks[0].skipped} skipped · {weeks[0].hard} hard
          </Text>
          <Text style={{ color: c.text }}>
            Volume counts reps × external kg. Partial sessions count toward
            work. Skipped sessions don’t.
          </Text>
        </>
      )}
      {records.size > 0 && (
        <Text style={{ color: c.accent, fontWeight: "800" }}>
          Best reps in one set
        </Text>
      )}
      {Array.from(records, ([name, n]) => (
        <Text key={name} style={{ color: c.text }}>
          {name} · {n} reps
        </Text>
      ))}
    </View>
  );
}
