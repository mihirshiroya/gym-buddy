import type { Nutrition } from "../../packages/contracts/foods";
import { totals } from "../../packages/engine/food";
import { FoodSearch } from "./FoodSearch";
import React, { useState, useEffect } from "react";
import { Text, View, Pressable, TextInput } from "react-native";
import { uid, type Cloud } from "./cloud";
import Local from "@react-native-async-storage/async-storage";
import { palette as c } from "./theme";
export type Item = {
  label?: { source: string; productId: string; nutrients: Nutrition };
  id?: string;
  day: string;
  name: string;
  portion: string;
};
export const habitKey = "gym-buddy.habits";
export function Habits({ day, cloud }: { day: string; cloud?: Cloud }) {
  const [label, select] = useState<Item["label"]>();
  const [visible, reveal] = useState(false);
  const Storage = cloud ?? Local;
  const [items, show] = useState<Item[]>([]),
    [ready, enable] = useState(false),
    [error, warn] = useState(false),
    [name, edit] = useState(""),
    [portion, size] = useState("");
  useEffect(() => {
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
    } catch {
      warn(true);
    } finally {
      enable(true);
    }
  }
  const today = items.filter((i) => i.day === day);
  const summary = totals(today);
  const button = (label: string, action: () => void, disabled = false) => (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || !ready}
      onPress={action}
      style={{
        padding: 16,
        backgroundColor: c.ink,
        opacity: disabled ? 0.5 : 1,
        borderRadius: 26,
      }}
    >
      <Text
        style={{
          color: c.paper,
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
    borderRadius: 18,
    padding: 16,
    backgroundColor: c.paper,
    fontSize: 16,
  };
  return (
    <>
      <Text style={{ fontSize: 36, fontWeight: "900" }}>Daily habits</Text>
      <Text>
        {cloud
          ? "Private journal · Account sync"
          : "Sample entries only · Saved on this device"}
      </Text>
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
      {summary.count > 0 && (
        <View
          style={{
            gap: 10,
            backgroundColor: "white",
            borderRadius: 20,
            padding: 16,
          }}
        >
          {button(
            visible ? "Hide nutrients" : "Show nutrients for logged portions",
            () => reveal(!visible),
          )}
          {visible && (
            <>
              <Text style={{ fontWeight: "800" }}>
                Today · {summary.count} labelled{" "}
                {summary.count === 1 ? "portion" : "portions"} only
              </Text>
              <Text>
                {Math.round(summary.kcal)} kcal · {summary.proteinG.toFixed(1)}{" "}
                g protein · {summary.carbsG.toFixed(1)} g carbs ·{" "}
                {summary.fatG.toFixed(1)} g fat
              </Text>
              <Text>
                Unlabelled and edited portions are excluded. These totals
                describe logged portions.
              </Text>
            </>
          )}
        </View>
      )}
      {error && <Text accessibilityRole="alert">Storage unavailable</Text>}
      <View
        style={{
          backgroundColor: c.iris,
          borderRadius: 28,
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
        {button("Add a glass · 250 ml", () =>
          save([{ name: "Water", portion: "250 ml", day }, ...items]),
        )}
      </View>
      <View
        style={{
          backgroundColor: c.lime,
          padding: 20,
          borderRadius: 28,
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
        {label && (
          <Text>
            Label from {label.source} · Editing the food or portion removes its
            nutrients.
          </Text>
        )}
        {button(
          "Log food",
          () => {
            save([
              { day, name: name.trim(), portion: portion.trim(), label },
              ...items,
            ]);
            select(undefined);
            edit("");
            size("");
          },
          !name.trim() || !portion.trim(),
        )}
      </View>
      <Text style={{ fontWeight: "800" }}>Your entries</Text>
      {items.map((item, i) => (
        <Pressable
          key={i}
          accessibilityRole="button"
          accessibilityLabel={"Remove " + item.name}
          onPress={() => {
            if (ready) save(items.filter((_, j) => j !== i));
          }}
          style={{ padding: 14, borderRadius: 18, backgroundColor: "white" }}
        >
          <Text>
            {item.day} · {item.name} · {item.portion}
          </Text>
          <Text style={{ marginTop: 6 }}>Remove</Text>
        </Pressable>
      ))}
    </>
  );
}
