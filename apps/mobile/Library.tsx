import { Intro } from "./ui";
import { muscleNames, muscleKeywords } from "../../packages/engine/activity";
import { MotionGuide } from "./MotionGuide";
import { Dumbbell } from "lucide-react-native";
import { Action, ui, Tile } from "./ui";
import React, { useState } from "react";
import { Text, TextInput } from "./Type";
import { Pressable, ScrollView } from "react-native";
import { type Exercise, valid } from "../../packages/contracts/catalogue";
import { palette as c } from "./theme";
export function Library({
  catalogue,
  initialQuery = "",
  select,
  eligible,
}: {
  catalogue: Exercise[];
  initialQuery?: string;
  eligible?: Exercise[];
  select?: (move: Exercise) => void;
}) {
  const [selected, preview] = useState<Exercise>();
  const [query, search] = useState(initialQuery),
    [seated, toggle] = useState(false);
  const [filter, setFilter] = useState("");
  const results = catalogue.filter(
    (e) =>
      valid(e) &&
      e.published &&
      (!filter || filter === e.equipment) &&
      (!seated || e.seated) &&
      [e.title, e.region, e.equipment, e.pattern, muscleKeywords(e.title)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (selected)
    return (
      <>
        <Intro
          section={
            selected.pattern +
            " · " +
            (selected.equipment === "none" ? "Bodyweight" : selected.equipment)
          }
          title={selected.title}
        />
        <MotionGuide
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
      <Intro section={results.length + " exercises"} title="Move library" />
      <TextInput
        style={{
          backgroundColor: c.surface,
          padding: 16,
          borderRadius: 8,
          fontSize: 16,
        }}
        accessibilityLabel="Search moves"
        placeholder="Move, muscle or equipment"
        value={query}
        onChangeText={search}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 6 }}
      >
        {[
          ["", "All"],
          ["machine", "Machines"],
          ["weights", "Weights"],
          ["band", "Bands"],
          ["none", "Bodyweight"],
        ].map(([id, label]) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === id }}
            style={{
              backgroundColor: id === filter ? c.slate : c.surface,
              borderRadius: 22,
              padding: 13,
            }}
            onPress={() => setFilter(id)}
          >
            <Text
              style={{
                fontSize: 13,
                color: id === filter ? c.surface : c.text,
              }}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: seated }}
        onPress={() => toggle(!seated)}
        style={{
          backgroundColor: seated ? c.shade : c.surface,
          borderRadius: 8,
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
          sub={
            (muscleNames(e.title).join(" · ") || e.region) + " · " + e.equipment
          }
          onPress={() => preview(e)}
        />
      ))}
    </>
  );
}
