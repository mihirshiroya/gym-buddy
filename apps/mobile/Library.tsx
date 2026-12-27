import { Buddy } from "./Buddy";
import { Action, ui } from "./ui";
import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { type Exercise, valid } from "../../packages/contracts/catalogue";
import { palette as c } from "./theme";
export function Library({
  catalogue,
  select,
  eligible,
}: {
  catalogue: Exercise[];
  eligible?: Exercise[];
  select?: (move: Exercise) => void;
}) {
  const [selected, preview] = useState<Exercise>();
  const [query, search] = useState(""),
    [seated, toggle] = useState(false);
  const results = catalogue.filter(
    (e) =>
      valid(e) &&
      e.published &&
      (!seated || e.seated) &&
      [e.title, e.region, e.equipment, e.pattern]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (selected)
    return (
      <>
        <Text style={ui.title}>{selected.title}</Text>
        <Buddy
          name={selected.title}
          equipment={selected.equipment}
          seated={selected.seated}
        />
        <Text style={ui.body}>{selected.cue}</Text>
        <Text style={ui.small}>{selected.regression}</Text>
        {select && eligible?.some((e) => e.id === selected.id) && (
          <Action label="Use this move" onPress={() => select(selected)} />
        )}
        <Action label="Back to exercises" onPress={() => preview(undefined)} />
      </>
    );
  return (
    <>
      <Text style={ui.title}>Move library</Text>
      <TextInput
        style={{
          backgroundColor: "white",
          padding: 16,
          borderRadius: 16,
          fontSize: 16,
        }}
        accessibilityLabel="Search moves"
        placeholder="Move, muscle or equipment"
        value={query}
        onChangeText={search}
      />
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: seated }}
        onPress={() => toggle(!seated)}
        style={{
          backgroundColor: seated ? c.lime : c.iris,
          borderRadius: 20,
          padding: 14,
        }}
      >
        <Text>{seated ? "Seated only" : "All positions"}</Text>
      </Pressable>
      {results.length === 0 && <Text>No matching moves.</Text>}
      {results.map((e) => (
        <View
          key={e.id}
          style={{
            padding: 18,
            gap: 8,
            borderRadius: 24,
            backgroundColor: "white",
          }}
        >
          <Text style={{ fontWeight: "800", fontSize: 18 }}>{e.title}</Text>
          <Text>
            {e.region} · {e.pattern} · {e.equipment}
          </Text>
          <Text>{e.cue}</Text>
          <Action
            light
            label={"View · " + e.title}
            onPress={() => preview(e)}
          />
        </View>
      ))}
    </>
  );
}
