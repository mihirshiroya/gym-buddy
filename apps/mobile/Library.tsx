import { matchesQuery } from "../../packages/engine/discovery";
import { Intro } from "./ui";
import { muscleNames, muscleKeywords } from "../../packages/engine/activity";
import { MotionGuide } from "./MotionGuide";
import { Dumbbell, Check, SlidersHorizontal } from "lucide-react-native";
import { Action, ui, Tile } from "./ui";
import React, { useState } from "react";
import { Text, TextInput } from "./Type";
import { Pressable, ScrollView, View } from "react-native";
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
  const [muscle, pick] = useState(""),
    [show, expand] = useState(false),
    [usable, restrict] = useState(false);
  const available = catalogue.filter((e) => valid(e) && e.published);
  const options = Array.from(
    new Set(available.flatMap((e) => muscleNames(e.title))),
  ).sort();
  const ids = new Set(eligible?.map((e) => e.id));
  const results = available.filter(
    (e) =>
      (!usable || ids.has(e.id)) &&
      (!muscle || muscleNames(e.title).includes(muscle)) &&
      (!filter || filter === e.equipment) &&
      (!seated || e.seated) &&
      matchesQuery(e, muscleKeywords(e.title), query),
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
      <Intro
        section={
          results.length + (results.length === 1 ? " exercise" : " exercises")
        }
        title="Move library"
      />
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
      <View style={[ui.box, { padding: 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: show }}
          style={[ui.row, { minHeight: 44 }]}
          onPress={() => expand(!show)}
        >
          <SlidersHorizontal size={18} color={c.text} />
          <Text style={[ui.label, { flex: 1 }]}>{muscle || "All muscles"}</Text>
          <Text style={[ui.small, { color: c.accent }]}>
            {show ? "Close" : "Choose"}
          </Text>
        </Pressable>
        {show && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {["", ...options].map((m) => (
              <Pressable
                key={m}
                accessibilityRole="button"
                accessibilityState={{ selected: muscle === m }}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  backgroundColor: m === muscle ? c.shade : c.raised,
                }}
                onPress={() => {
                  pick(m);
                  expand(false);
                }}
              >
                <Text style={ui.small}>{m || "Any muscle"}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <View style={ui.row}>
          {(
            [
              ["Seated only", seated, toggle],
              ["Fits my plan", usable, restrict],
            ] as const
          ).map(([title, on, set]) => (
            <Pressable
              key={title}
              accessibilityRole="switch"
              accessibilityState={{ checked: on }}
              onPress={() => set(!on)}
              style={{
                flex: 1,
                minHeight: 44,
                paddingHorizontal: 6,
                backgroundColor: on ? c.shade : c.raised,
                borderRadius: 8,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
              }}
            >
              {on && <Check size={14} color={c.accent} />}
              <Text style={ui.small}>{title}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {results.length === 0 && (
        <>
          <Text>No matching moves.</Text>
          <Action
            label="Reset filters"
            onPress={() => {
              setFilter("");
              pick("");
              search("");
              restrict(false);
              toggle(false);
              expand(false);
            }}
          />
        </>
      )}
      {results.map((e) => (
        <Tile
          key={e.id}
          icon={Dumbbell}
          label={e.title}
          sub={
            (muscleNames(e.title).join(" · ") || e.region) +
            " · " +
            (e.equipment === "none" ? "Bodyweight" : e.equipment)
          }
          onPress={() => preview(e)}
        />
      ))}
    </>
  );
}
