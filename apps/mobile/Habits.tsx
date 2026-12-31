import { Intro, Group } from "./ui";
import type { Nutrition } from "../../packages/contracts/foods";
import { Kitchen, Options, meals } from "./Kitchen";
import type { Portion } from "../../packages/contracts/recipes";
import { ui, Action } from "./ui";
import { Energy } from "./Energy";
import { kitchenKey } from "./cloud";
import { FoodSearch } from "./FoodSearch";
import React, { useState, useEffect } from "react";
import { Text, TextInput } from "./Type";
import { View, Pressable } from "react-native";
import { demo, uid, type Cloud } from "./cloud";
import Local from "./local";
import { palette as c } from "./theme";
export type Item = {
  meal?: string;
  servings?: number;
  parts?: Portion[];
  label?: { source: string; productId: string; nutrients: Nutrition };
  id?: string;
  day: string;
  name: string;
  portion: string;
};
export const habitKey = "gym-buddy.habits";
export function Habits({
  day,
  cloud,
  screen,
  go,
}: {
  day: string;
  cloud?: Cloud;
  screen: string;
  go: (s: string) => void;
}) {
  const [meal, slot] = useState("Lunch"),
    [macros, values] = useState(["", "", "", ""]);
  const [label, select] = useState<Item["label"]>();
  const [goal, setGoal] = useState<number>();
  const [removing, confirm] = useState<Item>();
  const Storage = cloud ?? Local;
  const [items, show] = useState<Item[]>([]),
    [ready, enable] = useState(false),
    [error, warn] = useState(false),
    [name, edit] = useState(""),
    [portion, size] = useState("");
  useEffect(() => {
    Storage.getItem(kitchenKey)
      .then((v) => setGoal(JSON.parse(v ?? "null")?.goal))
      .catch(() => setGoal(undefined));
    Storage.getItem(habitKey)
      .then((v) => {
        show(JSON.parse(v ?? "[]"));
        enable(true);
      })
      .catch(() => warn(true));
  }, []);
  async function save(next: Item[]) {
    enable(false);
    try {
      next = next.map((i) => (i.id ? i : { ...i, id: uid() }));
      await Storage.setItem(habitKey, JSON.stringify(next));
      show(next);
      warn(false);
      return true;
    } catch {
      warn(true);
      return false;
    } finally {
      enable(true);
    }
  }
  const removal = (item: Item) =>
    removing === item ? (
      <>
        <Action
          disabled={!ready}
          label="Confirm removal"
          onPress={async () => {
            if (await save(items.filter((entry) => entry !== item)))
              confirm(undefined);
          }}
        />
        <Action light label="Keep meal" onPress={() => confirm(undefined)} />
      </>
    ) : (
      <Pressable
        style={{ paddingVertical: 10 }}
        accessibilityRole="button"
        accessibilityLabel={"Remove " + item.name}
        onPress={() => confirm(item)}
      >
        <Text style={ui.small}>Remove</Text>
      </Pressable>
    );
  const today = items.filter((i) => i.day === day);

  const button = (label: string, action: () => void, disabled = false) => (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || !ready}
      onPress={action}
      style={{
        padding: 16,
        backgroundColor: c.raised,
        opacity: disabled ? 0.5 : 1,
        borderRadius: 9,
      }}
    >
      <Text
        style={{
          color: c.text,
          textAlign: "center",
          fontWeight: "700",
          fontSize: 16,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
  const field = {
    borderRadius: 9,
    padding: 16,
    backgroundColor: c.surface,
    borderColor: c.line,
    borderWidth: 1,
    fontSize: 16,
  };
  const water = today.filter(
    (i) => i.name === "Water" && i.portion === "250 ml",
  );
  if (screen === "Water")
    return (
      <>
        <Group title="Water today">
          <Text style={[ui.title, { color: c.blue, textAlign: "center" }]}>
            {water.length * 250} ml
          </Text>
          <View style={ui.row}>
            {Array.from({ length: 8 }, (_, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  height: 96,
                  borderRadius: 9,
                  backgroundColor: i < water.length ? c.blue : c.raised,
                }}
              />
            ))}
          </View>
          <Text style={ui.body}>
            {water.length} {water.length === 1 ? "glass" : "glasses"} today ·
            250 ml each
          </Text>
        </Group>
        <Action
          disabled={!ready}
          label="Add a glass · 250 ml"
          onPress={() =>
            save([{ name: "Water", portion: "250 ml", day }, ...items])
          }
        />
        <Action
          disabled={!ready || !water.length}
          light
          label="Undo a glass"
          onPress={() => save(items.filter((i) => i !== water[0]))}
        />
        <Action label="Done" light onPress={() => go("Today")} />
        {error && <Text>Unable to save.</Text>}
      </>
    );
  if (screen === "Discover" || screen === "Meal scan")
    return (
      <Kitchen
        cloud={cloud}
        day={day}
        scan={screen === "Meal scan"}
        journal={() => go("Habits")}
        log={async (item) => ready && (await save([item, ...items]))}
      />
    );
  const adding = screen === "Add food";
  const recent = Array.from(
    new Map(
      items
        .filter((i) => i.name !== "Water")
        .slice(0, 50)
        .reverse()
        .map((i) => [JSON.stringify([i.name, i.portion, i.parts, i.label]), i]),
    ).values(),
  )
    .reverse()
    .slice(0, 4);
  const invalid =
    macros.some((v) => v !== "") &&
    macros.some((v) => !/^\d{1,5}(\.\d{1,2})?$/.test(v) || +v > 10000);
  const [kcal, proteinG, carbsG, fatG] = macros.map(Number);
  return (
    <>
      <Intro
        section={adding ? "Food journal" : "Today"}
        title={adding ? "Log a portion" : "Daily habits"}
      />
      <Text>
        {cloud
          ? "Private journal · Account sync"
          : demo
            ? "Sample entries only · Saved on this device"
            : "Guest · Entries clear on exit or reload"}
      </Text>
      {!adding && (
        <>
          <Energy journal day={day} goal={goal} items={today} go={go} />
          <View style={ui.row}>
            <Text style={ui.head}>Today’s meals</Text>
            <Action label="Add food" light onPress={() => go("Add food")} />
          </View>
          {!today.some((i) => i.name !== "Water") && (
            <Text style={ui.small}>Your first meal will appear here.</Text>
          )}
          {items.map((item, i) =>
            item.day !== day || item.name === "Water" ? null : (
              <View key={item.id ?? i} style={ui.box}>
                <View style={ui.row}>
                  <Text style={[ui.label, { flex: 1 }]}>{item.name}</Text>
                  {item.label && (
                    <Text style={ui.head}>
                      {Math.round(item.label.nutrients.kcal)} kcal
                    </Text>
                  )}
                </View>
                <Text style={ui.small}>
                  {item.meal} · {item.portion}
                </Text>
                {item.parts && (
                  <Text style={ui.small}>
                    {item.parts
                      .map(
                        (p) =>
                          p.name +
                          " " +
                          +(p.grams * (item.servings ?? 1)).toFixed(1) +
                          "g",
                      )
                      .join(" · ")}
                  </Text>
                )}
                {removal(item)}
              </View>
            ),
          )}
          <Action label="Scan a meal" onPress={() => go("Meal scan")} />
        </>
      )}
      <Action label="Browse recipes" onPress={() => go("Discover")} />
      {cloud && (
        <FoodSearch
          cloud={cloud}
          choose={(p) => {
            select(
              p.nutrients
                ? { source: p.source, productId: p.id, nutrients: p.nutrients }
                : undefined,
            );
            edit(p.name);
            size(p.portion);
          }}
        />
      )}
      {error && <Text accessibilityRole="alert">Storage unavailable</Text>}
      {!adding && (
        <View
          style={{
            backgroundColor: "#EDF6FF",
            borderRadius: 9,
            padding: 20,
            gap: 16,
          }}
        >
          <Text style={{ fontSize: 22, fontWeight: "800" }}>Water today</Text>
          <Text style={{ fontSize: 36, fontWeight: "900" }}>
            {today.filter((i) => i.name === "Water" && i.portion === "250 ml")
              .length * 250}{" "}
            ml
          </Text>
          <Action label="Manage water" light onPress={() => go("Water")} />
          {button("Add a glass · 250 ml", () =>
            save([{ name: "Water", portion: "250 ml", day }, ...items]),
          )}
        </View>
      )}
      <View
        style={{
          backgroundColor: "#EDF6FF",
          padding: 20,
          borderRadius: 9,
          gap: 12,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: "800" }}>Food journal</Text>
        <TextInput
          style={field}
          placeholder="Food · e.g. dal"
          accessibilityLabel="Food"
          maxLength={60}
          value={name}
          onChangeText={(v) => {
            select(undefined);
            edit(v);
          }}
        />
        <TextInput
          style={field}
          placeholder="Portion · e.g. 1 katori"
          accessibilityLabel="Portion"
          maxLength={40}
          value={portion}
          onChangeText={(v) => {
            select(undefined);
            size(v);
          }}
        />
        <Options options={meals} selected={meal} select={slot} />
        {!label && (
          <>
            <Text style={ui.label}>Optional label · enter all four values</Text>
            {["Energy · kcal", "Protein · g", "Carbs · g", "Fat · g"].map(
              (k, i) => (
                <TextInput
                  key={k}
                  style={field}
                  accessibilityLabel={k}
                  placeholder={k}
                  keyboardType="decimal-pad"
                  value={macros[i]}
                  onChangeText={(t) =>
                    values(macros.map((v, j) => (j === i ? t : v)))
                  }
                />
              ),
            )}
          </>
        )}
        {label && (
          <Text>
            Label from {label.source} · Editing the food or portion removes its
            nutrients.
          </Text>
        )}
        {button(
          "Log food",
          async () => {
            if (
              !(await save([
                {
                  day,
                  meal,
                  name: name.trim(),
                  portion: portion.trim(),
                  label:
                    label ??
                    (macros[0]
                      ? {
                          source: "User label",
                          productId: "manual",
                          nutrients: { kcal, proteinG, carbsG, fatG },
                        }
                      : undefined),
                },
                ...items,
              ]))
            )
              return;
            if (adding) return go("Habits");
            values(["", "", "", ""]);
            select(undefined);
            edit("");
            size("");
          },
          !name.trim() || !portion.trim() || (!label && invalid),
        )}
      </View>
      {adding ? (
        recent.length > 0 && (
          <View style={ui.box}>
            <Text style={ui.head}>Recent portions</Text>
            <Text style={ui.small}>
              Repeat a serving for {meal.toLowerCase()} today.
            </Text>
            {recent.map((item, i) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={"Repeat " + item.name}
                disabled={!ready}
                key={i}
                style={{ paddingVertical: 10 }}
                onPress={async () => {
                  if (await save([{ ...item, id: uid(), day, meal }, ...items]))
                    go("Habits");
                }}
              >
                <Text style={ui.label}>＋ {item.name}</Text>
                <Text style={ui.small}>
                  {item.portion}
                  {item.label
                    ? " · " + item.label.nutrients.kcal + " kcal"
                    : ""}
                </Text>
              </Pressable>
            ))}
          </View>
        )
      ) : (
        <>
          {items.map((item, i) =>
            item.day === day ? null : (
              <View style={ui.box} key={item.id ?? i}>
                <Text style={ui.label}>
                  {item.day} · {item.name}
                </Text>
                <Text style={ui.body}>
                  {item.portion}{" "}
                  {item.label ? item.label.nutrients.kcal + " kcal" : ""}
                </Text>
                {removal(item)}
              </View>
            ),
          )}
        </>
      )}
    </>
  );
}
