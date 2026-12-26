import React, { useState } from "react";
import { View, Text, Pressable, Platform, Share } from "react-native";
import Storage from "@react-native-async-storage/async-storage";
import { habitKey } from "./Habits";
import { reminder } from "./reminder";
import { palette as c } from "./theme";
export function Privacy({
  prefix,
  done,
}: {
  prefix: string;
  done: () => void;
}) {
  const [status, notify] = useState(""),
    [confirm, ask] = useState(false),
    [busy, disable] = useState(false);
  const keys = [prefix, prefix + ".draft", prefix + ".profile", habitKey];
  const action = (label: string, fn: () => Promise<void>) => (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      style={{ backgroundColor: c.ink, padding: 16, borderRadius: 24 }}
      onPress={async () => {
        disable(true);
        try {
          await fn();
        } catch {
          notify("Action failed. Please try again.");
        } finally {
          disable(false);
        }
      }}
    >
      <Text style={{ color: c.paper, fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
  async function exportData() {
    const message = JSON.stringify(
      Object.fromEntries(
        (await Storage.multiGet(keys)).map(([k, v]) => [
          k,
          JSON.parse(v ?? "null"),
        ]),
      ),
      null,
      2,
    );
    if (Platform.OS === "web") {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([message], { type: "application/json" }),
      );
      a.download = "gym-buddy.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } else await Share.share({ message });
  }
  return (
    <>
      <Text style={{ fontSize: 32, fontWeight: "900" }}>Your data</Text>
      <Text>
        Demo history, preferences, draft and journal are stored unencrypted on
        this device. Exports include all four. Keep your copy private.
      </Text>
      {action("Export local data", exportData)}
      <View
        style={{
          padding: 18,
          gap: 12,
          borderRadius: 24,
          backgroundColor: c.iris,
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "800" }}>
          One daily reminder
        </Text>
        <Text>Off by default · device time · native app only</Text>
        {[9, 18, null].map((hour) => (
          <View key={String(hour)}>
            {action(hour ? hour + ":00 daily" : "Turn off", async () =>
              notify(await reminder(hour)),
            )}
          </View>
        ))}
      </View>
      <Text accessibilityLiveRegion="polite">{status}</Text>
      {action(
        confirm ? "Confirm permanent removal" : "Erase all local data",
        async () => {
          if (!confirm) {
            ask(true);
            return;
          }
          await reminder(null);
          await Storage.multiRemove(keys);
          done();
        },
      )}
    </>
  );
}
