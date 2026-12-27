import React, { useState } from "react";
import { Text, TextInput } from "./Type";
import { View, Pressable } from "react-native";
import { api, type Cloud } from "./cloud";
import { allergens, diets, type Product } from "../../packages/contracts/foods";
import { allowedFood } from "../../packages/engine/food";
import { palette as c } from "./theme";
export function FoodSearch({
  cloud,
  choose,
}: {
  cloud: Cloud;
  choose: (item: Product) => void;
}) {
  const [data, show] = useState<Product[]>(),
    [error, warn] = useState(false),
    [diet, select] = useState<string>("vegetarian"),
    [blocked, exclude] = useState<string[]>([]),
    [query, search] = useState("");
  const chip = (label: string, active: boolean, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      key={label}
      style={{
        padding: 14,
        borderRadius: 15,
        backgroundColor: active ? c.shade : c.surface,
      }}
      onPress={onPress}
    >
      <Text>{label}</Text>
    </Pressable>
  );
  const results = data
    ?.filter(
      (p) =>
        p.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        allowedFood(p, diet, blocked, []),
    )
    .slice(0, 12);
  return (
    <View style={{ gap: 12 }}>
      {chip(
        data ? "Close search" : "Search reviewed foods",
        !!data,
        async () => {
          if (data) {
            show(undefined);
            return;
          }
          warn(false);
          try {
            show(await api<Product[]>("foods", cloud.session));
          } catch {
            warn(true);
          }
        },
      )}
      {error && (
        <Text>Search is offline. You can still log your own food.</Text>
      )}
      {data &&
        (data.length === 0 ? (
          <Text>
            No reviewed foods available yet. Add a manual entry below.
          </Text>
        ) : (
          <>
            <TextInput
              accessibilityLabel="Search reviewed catalogue"
              placeholder="Search by name"
              style={{
                backgroundColor: c.surface,
                padding: 14,
                borderRadius: 16,
              }}
              value={query}
              onChangeText={search}
            />
            <Text>Diet</Text>
            <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
              {diets.map((d) => chip(d, diet === d, () => select(d)))}
            </View>
            <Text>
              Exclude allergens. Check ingredients and packaging before eating.
            </Text>
            <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
              {allergens.map((a) =>
                chip(a, blocked.includes(a), () =>
                  exclude(
                    blocked.includes(a)
                      ? blocked.filter((x) => x !== a)
                      : [...blocked, a],
                  ),
                ),
              )}
            </View>
            {!results?.length && <Text>No matching reviewed foods.</Text>}
            {results?.map((p) => (
              <View
                key={p.id}
                style={{
                  padding: 14,
                  borderRadius: 16,
                  backgroundColor: c.shade,
                  gap: 6,
                }}
              >
                <Text>{p.ingredients.join(", ")}</Text>
                <Text>Source · {p.source}</Text>
                {chip(p.name + " · " + p.portion, false, () => {
                  choose(p);
                  show(undefined);
                })}
              </View>
            ))}
          </>
        ))}
    </View>
  );
}
