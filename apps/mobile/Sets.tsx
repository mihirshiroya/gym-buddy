import { Extras, type Extra } from "./Extras";
import React, { useState } from "react";
import { Text, TextInput } from "./Type";
import { View, Pressable } from "react-native";
import { palette as c } from "./theme";
export type SetLog = Extra & { move: string; reps: number; kg: number };
export function Sets({
  name,
  sets,
  add,
  previous,
  target,
  pause,
}: {
  name: string;
  sets: SetLog[];
  add: (s: SetLog) => void;
  pause: () => void;
  target?: { reason: string; kg: number; reps: number };
  previous?: SetLog;
}) {
  const [reps, count] = useState(""),
    [kg, load] = useState("");
  const [extra, details] = useState<Extra>({});
  const valid =
    sets.length < 250 &&
    /^[1-9]\d{0,2}$/.test(reps) &&
    /^\d{1,3}(\.\d{1,2})?$/.test(kg || "0");
  return (
    <View
      style={{
        padding: 16,
        gap: 10,
        borderRadius: 15,
        backgroundColor: c.surface,
      }}
    >
      <Text style={{ fontWeight: "800" }}>Optional set log</Text>
      {target && (
        <View
          style={{
            backgroundColor: c.shade,
            borderRadius: 14,
            padding: 14,
            gap: 8,
          }}
        >
          <Text style={{ fontWeight: "800" }}>Plus · {target.reason}</Text>
          <Text>
            Optional target · {target.reps} reps
            {target.kg ? " × " + target.kg + " kg" : ""}. Only use a comfortable
            available load. Stop for pain.
          </Text>
          <Pressable
            accessibilityRole="button"
            style={{ paddingVertical: 12 }}
            onPress={() => {
              pause();
              count(String(target.reps));
              load(String(target.kg));
            }}
          >
            <Text>Fill target</Text>
          </Pressable>
        </View>
      )}
      {previous && (
        <Text>
          Last session · {previous.reps} reps × {previous.kg} kg
        </Text>
      )}
      {sets
        .filter((s) => s.move === name)
        .map((s, i) => (
          <Text key={i}>
            Set {i + 1} · {s.reps} reps × {s.kg} kg
          </Text>
        ))}
      <View style={{ flexDirection: "row", gap: 8 }}>
        {[reps, kg].map((v, i) => (
          <TextInput
            key={i}
            style={{
              flex: 1,
              minWidth: 0,
              width: 0,
              backgroundColor: c.canvas,
              borderRadius: 12,
              padding: 12,
            }}
            accessibilityLabel={i ? "Kilograms" : "Reps"}
            placeholder={i ? "kg" : "Reps"}
            keyboardType="decimal-pad"
            value={v}
            onChangeText={i ? load : count}
          />
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={!valid}
        style={{
          padding: 14,
          backgroundColor: valid ? c.accent : c.raised,
          borderRadius: 16,
        }}
        onPress={() => {
          add({ ...extra, move: name, reps: Number(reps), kg: Number(kg) });
          count("");
          details({});
        }}
      >
        <Text
          style={{
            textAlign: "center",
            color: valid ? c.onAccent : c.muted,
            fontWeight: "700",
          }}
        >
          Log set
        </Text>
      </Pressable>
      <Extras pause={pause} values={extra} change={details} />
    </View>
  );
}
