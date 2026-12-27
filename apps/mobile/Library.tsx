import { Buddy } from "./Buddy";
import { Dumbbell } from "lucide-react-native";
import { Action, ui, Tile } from "./ui";
import React, { useState } from "react";
import { Text, TextInput } from "./Type";
import { Pressable } from "react-native";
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
          backgroundColor: c.surface,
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
          backgroundColor: seated ? c.shade : c.shade,
          borderRadius: 15,
          padding: 14,
        }}
      >
        <Text>{seated ? "Seated only" : "All positions"}</Text>
      </Pressable>
      {results.length === 0 && <Text>No matching moves.</Text>}
      {results.map((e) => (
        <Tile
          key={e.id}
          icon={Dumbbell}
          label={e.title}
          sub={e.region + " · " + e.equipment}
          onPress={() => preview(e)}
        />
      ))}
    </>
  );
}
