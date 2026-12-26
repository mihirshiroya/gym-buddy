import { trends } from "../../packages/engine/recovery";
import React from "react";
import { View, Text } from "react-native";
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
      style={{ backgroundColor: c.ink, borderRadius: 24, padding: 20, gap: 14 }}
    >
      <Text style={{ color: c.paper, fontWeight: "800", fontSize: 20 }}>
        This week
      </Text>
      <Text style={{ color: c.lime }}>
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
      {!!weeks.length && (
        <>
          <Text style={{ color: c.lime, fontWeight: "800", fontSize: 20 }}>
            Four-week review
          </Text>
          <Text style={{ color: c.paper }}>
            Last 7 days vs previous 7 ·{" "}
            {weeks[0].minutes - weeks[1].minutes > 0 ? "+" : ""}
            {weeks[0].minutes - weeks[1].minutes} min ·{" "}
            {weeks[0].sets - weeks[1].sets > 0 ? "+" : ""}
            {weeks[0].sets - weeks[1].sets} sets
          </Text>
          {weeks.map((w, i) => (
            <View key={i} accessible style={{ gap: 6 }}>
              <Text style={{ color: c.paper, fontWeight: "700" }}>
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
                  backgroundColor: "#575762",
                }}
              >
                <View
                  style={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: i ? c.iris : c.lime,
                    width: `${(100 * w.minutes) / Math.max(1, ...weeks.map((v) => v.minutes))}%`,
                  }}
                />
              </View>
              <Text style={{ color: c.paper }}>
                {w.days} active {w.days === 1 ? "day" : "days"} · {w.sets}{" "}
                {w.sets === 1 ? "set" : "sets"} · {w.reps}{" "}
                {w.reps === 1 ? "rep" : "reps"} · {w.volume} kg
              </Text>
            </View>
          ))}
          <Text style={{ color: c.lime }}>
            Last 7 days · {weeks[0].complete} complete · {weeks[0].partial}{" "}
            partial · {weeks[0].skipped} skipped · {weeks[0].hard} hard
          </Text>
          <Text style={{ color: c.paper }}>
            Volume counts reps × external kg. Partial sessions count toward
            work. Skipped sessions don’t.
          </Text>
        </>
      )}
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
