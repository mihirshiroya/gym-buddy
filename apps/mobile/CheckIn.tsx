import { Intro } from "./ui";
import React, { useState } from "react";
import { Text, TextInput } from "./Type";
import { View, Pressable, Switch } from "react-native";
import type { Cloud } from "./cloud";
import { palette as c } from "./theme";
import { screening } from "../../packages/safety";
export function CheckIn({
  cloud,
  pain,
  shorten,
  onReadiness,
}: {
  cloud: Cloud;
  pain: boolean;
  onReadiness: (ok: boolean) => void;
  shorten: () => void;
}) {
  const [region, locate] = useState(""),
    [severity, rate] = useState(0),
    [sudden, onset] = useState(false),
    [limited, limit] = useState(false),
    [fatigue, tired] = useState(false),
    [gap, returning] = useState(false),
    [recent, worked] = useState(false);
  const [saved, done] = useState(false),
    [busy, wait] = useState(false),
    [error, warn] = useState(false),
    [suggestion, suggest] = useState("");
  const blocked =
    screening({
      positive: false,
      pregnancy: false,
      emergency: false,
      sudden,
      limited,
      severity,
      region,
    }) === "stop";
  const toggle = (label: string, value: boolean, set: (v: boolean) => void) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Switch
        trackColor={{ false: c.line, true: c.accent }}
        thumbColor={c.text}
        ios_backgroundColor={c.line}
        disabled={saved || busy}
        accessibilityLabel={label}
        value={value}
        onValueChange={set}
      />
      <Text style={{ flex: 1, fontSize: 16 }}>{label}</Text>
    </View>
  );
  async function save() {
    onReadiness(false);
    wait(true);
    warn(false);
    try {
      if (pain)
        await cloud.report("pain", {
          severity,
          region: region.trim(),
          sudden,
          limited,
        });
      else {
        const result = await cloud.report("readiness", {
          fatigue,
          gap,
          recent,
        });
        onReadiness(!fatigue && !gap && !recent);
        if (result?.reduce) suggest(result.reason);
      }
      done(true);
    } catch {
      warn(true);
    } finally {
      wait(false);
    }
  }
  const disabled = busy || (pain && (!region.trim() || severity === 0));
  return (
    <>
      <Intro
        section={pain ? "Safety report" : "Readiness"}
        title={pain ? "Session ended" : "Recovery check-in"}
      />
      {pain ? (
        <>
          <Text accessibilityRole="alert">
            {blocked
              ? "Seek professional assessment. Do not resume your session."
              : "Stop exercising. Sudden or severe pain or inability to bear weight needs professional assessment."}
          </Text>
          <TextInput
            accessibilityLabel="Pain location"
            placeholder="Where do you feel pain?"
            maxLength={60}
            editable={!saved && !busy}
            style={{
              padding: 16,
              borderRadius: 9,
              backgroundColor: c.surface,
            }}
            value={region}
            onChangeText={locate}
          />
          <Text>Intensity · 1 mild to 10 severe</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityState={{ selected: i === severity }}
                disabled={saved || busy}
                onPress={() => rate(i)}
                style={{
                  padding: 16,
                  minWidth: 46,
                  borderRadius: 9,
                  backgroundColor: i === severity ? c.shade : c.surface,
                }}
              >
                <Text>{i}</Text>
              </Pressable>
            ))}
          </View>
          {toggle("Sudden onset", sudden, onset)}
          {toggle("Cannot bear weight or move normally", limited, limit)}
        </>
      ) : (
        <>
          {toggle("High fatigue", fatigue, tired)}
          {toggle("Returning after 10 or more days", gap, returning)}
          {toggle(
            "Hard session for the same muscles in the past 48 hours",
            recent,
            worked,
          )}
          <Text>
            For pain or warning signs, stop and seek professional advice.
          </Text>
        </>
      )}
      {saved ? (
        <Text accessibilityLiveRegion="polite">
          {cloud.pending
            ? "Saved on device · Waiting to sync"
            : "Check-in saved"}
        </Text>
      ) : (
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={save}
          style={{
            padding: 18,
            borderRadius: 9,
            backgroundColor: c.raised,
            opacity: disabled ? 0.5 : 1,
          }}
        >
          <Text style={{ color: c.accent, fontWeight: "800" }}>
            Save check-in
          </Text>
        </Pressable>
      )}
      {!!suggestion && (
        <View
          style={{
            backgroundColor: c.shade,
            padding: 18,
            borderRadius: 9,
            gap: 14,
          }}
        >
          <Text>
            Because of {suggestion}, you can shorten your session to 3 minutes
            or rest. Cancel to keep your current plan.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={shorten}
            style={{
              padding: 16,
              borderRadius: 9,
              backgroundColor: c.surface,
            }}
          >
            <Text>Use 3 minutes</Text>
          </Pressable>
        </View>
      )}
      {error && <Text>Could not save. Try again.</Text>}
    </>
  );
}
