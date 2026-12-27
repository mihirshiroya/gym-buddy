import React, { useState, useEffect } from "react";
import { Text } from "./Type";
import { View, Pressable, Platform } from "react-native";
import { type Cloud, api } from "./cloud";
import { readHealth, revokeHealth, type Metric } from "./health";
import { palette as c } from "./theme";
type Summary = { provider: string; last: string; count: number };
const labels: Record<Metric, string> = {
  steps: "Steps",
  sleepMinutes: "Sleep",
  weightKg: "Weight",
  workoutMinutes: "Workouts",
};
export function Imports({ cloud }: { cloud: Cloud }) {
  const [week, select] = useState(0);
  const [summary, show] = useState<Summary[]>([]),
    [busy, wait] = useState(false),
    [status, notify] = useState("");
  async function update() {
    show(await api<Summary[]>("integrations", cloud.session));
  }
  useEffect(() => {
    if (cloud.consent.health)
      update().catch(() => notify("Unable to load imports."));
  }, [cloud]);
  if (!cloud.consent.health && (!cloud.plus || Platform.OS === "web"))
    return null;
  async function run(metric?: Metric) {
    wait(true);
    try {
      if (!metric) {
        await api("integrations", cloud.session, undefined, "DELETE");
        await cloud.markRevoked();
        show([]);
        await revokeHealth();
        notify(
          Platform.OS === "ios"
            ? "Imports deleted. Remove access in Apple Health settings."
            : "Imports deleted. Check device permissions in settings.",
        );
        return;
      }
      const samples = await readHealth(metric, week);
      if (!samples.length) {
        notify(
          "No readable records. Check device permissions or try another metric.",
        );
        return;
      }
      if (!cloud.consent.health)
        await cloud.changeConsent({ ...cloud.consent, health: true });
      for (let i = 0; i < samples.length; i += 100)
        await api(
          "integrations/sync",
          cloud.session,
          samples.slice(i, i + 100),
        );
      await update();
      notify("Import complete. Repeated records are counted once.");
    } catch {
      notify(
        "Request incomplete. Check permissions and connection. It is safe to retry.",
      );
    } finally {
      wait(false);
    }
  }
  const button = (label: string, fn: () => void) => (
    <Pressable
      accessibilityRole="button"
      key={label}
      disabled={busy}
      onPress={fn}
      style={{ padding: 14, borderRadius: 15, backgroundColor: c.raised }}
    >
      <Text style={{ color: c.text, fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
  return (
    <View
      style={{
        padding: 18,
        borderRadius: 15,
        backgroundColor: c.surface,
        gap: 12,
      }}
    >
      <Text style={{ fontSize: 22, fontWeight: "800" }}>Health imports</Text>
      <Text>
        Choose a metric to allow reading and uploading up to 1,000 records from
        your selected seven-day window. Imported data is stored with your
        account. No background sync.
      </Text>
      {cloud.plus &&
        Platform.OS !== "web" &&
        button(
          "Window · " +
            [
              "Last 7 days",
              "7–14 days ago",
              "14–21 days ago",
              "21–28 days ago",
            ][week] +
            " · Change",
          () => select((week + 1) % 4),
        )}
      {summary.map((s) => (
        <Text key={s.provider}>
          {s.provider} · {s.count} records · Last sync{" "}
          {new Date(s.last).toLocaleString()}
        </Text>
      ))}
      {cloud.plus &&
        Platform.OS !== "web" &&
        (Object.keys(labels) as Metric[]).map((k) =>
          button("Allow and import " + labels[k], () => run(k)),
        )}
      {cloud.consent.health &&
        button("Disconnect and delete imports", () => run())}
      <Text accessibilityLiveRegion="polite">{busy ? "Working…" : status}</Text>
    </View>
  );
}
