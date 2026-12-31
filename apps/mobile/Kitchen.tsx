import { Intro, Group } from "./ui";
import { Scanner } from "./Scanner";
import React, { useState, useEffect } from "react";
import { Text, TextInput } from "./Type";
import { View, Image, Pressable, ScrollView } from "react-native";
import {
  Utensils,
  Star,
  Bookmark,
  Search,
  Salad,
  Leaf,
  Apple,
  Coffee,
  EggFried,
  Plus,
  Minus,
  ChevronLeft,
} from "lucide-react-native";
import { ui, Action, Tile, art } from "./ui";
import { palette as c } from "./theme";
import Local from "./local";
import { kitchenKey, type Cloud, api } from "./cloud";
import type { Item } from "./Habits";
import {
  ingredients,
  nutrients,
  recipes,
  type Recipe,
  type Portion,
} from "../../packages/contracts/recipes";
import dishes from "./art/dishes.jpg";
type Preferences = {
  saved: string[];
  diet: string;
  exclude: string[];
  goal?: number;
};
const defaults: Preferences = { saved: [], diet: "All", exclude: [] };
export const meals = ["Breakfast", "Lunch", "Dinner", "Snacks"];
export function Options({
  options,
  selected,
  select,
}: {
  options: string[];
  selected: string;
  select: (s: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6 }}
    >
      {options.map((s) => (
        <Pressable
          key={s}
          accessibilityRole="button"
          accessibilityState={{ selected: s === selected }}
          onPress={() => select(s)}
          style={{
            padding: 12,
            borderRadius: 9,
            backgroundColor: selected === s ? c.accent : c.raised,
          }}
        >
          <Text
            style={[
              ui.label,
              { fontSize: 14, color: selected === s ? c.onAccent : c.text },
            ]}
          >
            {s}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
function Dish({ item }: { item: Recipe }) {
  const index = recipes.findIndex((x) => x.id === item.id);
  const i =
    index >= 1 && index <= 6
      ? index - 1
      : item.title.includes("wrap") || item.title.includes("roll")
        ? 6
        : item.title.includes("rice")
          ? 7
          : item.title.includes("berry") || item.title.includes("yogurt")
            ? 8
            : item.category === "Snacks"
              ? 2
              : item.category === "Breakfast"
                ? 3
                : 0;
  return (
    <View
      style={{
        width: "100%",
        aspectRatio: 1,
        overflow: "hidden",
        borderRadius: 250,
      }}
    >
      {index === 0 ? (
        <Image source={art.bowl} style={{ width: "100%", height: "100%" }} />
      ) : (
        <Image
          source={dishes}
          style={{
            position: "absolute",
            width: "300%",
            height: "300%",
            left: (-100 * (i % 3) + "%") as `${number}%`,
            top: (-100 * Math.floor(i / 3) + "%") as `${number}%`,
          }}
        />
      )}
    </View>
  );
}
type Props = {
  cloud?: Cloud;
  day: string;
  log: (entry: Item) => Promise<boolean>;
  journal: () => void;
  scan?: boolean;
};
export function Kitchen({ cloud, day, log, journal, scan }: Props) {
  const [data, load] = useState(recipes),
    [pref, update] = useState(defaults),
    [query, search] = useState(""),
    [category, filter] = useState("All"),
    [page, open] = useState(scan ? "Confirm meal" : "Discover"),
    [limit, more] = useState(8),
    [goal, target] = useState(""),
    [diet, selectDiet] = useState("All"),
    [excluded, exclude] = useState(""),
    [dish, choose] = useState<Recipe>(),
    [parts, change] = useState<Portion[]>([]),
    [meal, slot] = useState("Lunch"),
    [scale, size] = useState(1),
    [pending, wait] = useState(true),
    [notice, say] = useState(""),
    [ingredient, find] = useState("");
  const store = cloud ?? Local;
  useEffect(() => {
    store
      .getItem(kitchenKey)
      .then((s) => {
        const v: Preferences = JSON.parse(s ?? "null") ?? defaults;
        update(v);
        target(String(v.goal ?? ""));
        exclude(v.exclude.join(", "));
        wait(false);
      })
      .catch(() => say("Preferences unavailable. Reopen to retry."));
    if (cloud)
      api<Recipe[]>("recipes", cloud.session)
        .then(load)
        .catch(() => say("Using the offline recipe collection."));
  }, [cloud]);
  async function save(next: Preferences) {
    if (pending) return;
    wait(true);
    try {
      await store.setItem(kitchenKey, JSON.stringify(next));
      update(next);
      say("");
      return true;
    } catch {
      say("Could not save. Retry.");
    } finally {
      wait(false);
    }
  }
  const visible = data.filter(
    (r) =>
      (page !== "Saved" || pref.saved.includes(r.id)) &&
      (pref.diet === "All" ||
        (pref.diet === "Vegan" ? r.vegan : r.vegetarian)) &&
      !r.parts.some((p) =>
        pref.exclude.some((x) =>
          p.name.toLowerCase().includes(x.toLowerCase()),
        ),
      ) &&
      (category === "All" ||
        r.category === category ||
        (category === "Vegan" && r.vegan) ||
        (category === "Protein" && nutrients(r.parts).proteinG >= 20)) &&
      [r.title, ...r.parts.map((x) => x.name)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function star(r: Recipe) {
    const active = pref.saved.includes(r.id);
    return (
      <Pressable
        accessibilityLabel={active ? "Unsave " + r.title : "Save " + r.title}
        accessibilityRole="button"
        disabled={pending}
        onPress={() =>
          save({
            ...pref,
            saved: active
              ? pref.saved.filter((x) => x !== r.id)
              : [...pref.saved, r.id],
          })
        }
        style={ui.icon}
      >
        <Star fill={active ? c.accent : "transparent"} color={c.text} />
      </Pressable>
    );
  }
  const summary = nutrients(
    parts.filter((p) => p.grams > 0),
    scale,
  );
  const details = (
    <>
      <View style={ui.box}>
        <Text style={ui.title}>{Math.round(summary.kcal)} kcal</Text>
        <View style={ui.row}>
          {[
            ["Protein", summary.proteinG],
            ["Carbs", summary.carbsG],
            ["Fat", summary.fatG],
          ].map(([title, n]) => (
            <View
              key={title}
              style={{
                backgroundColor: c.raised,
                borderRadius: 7,
                padding: 8,
                flex: 1,
              }}
            >
              <Text style={ui.small}>{title}</Text>
              <Text style={ui.label}>{n} g</Text>
            </View>
          ))}
        </View>
        <Text style={ui.small}>
          Estimate for all selected portions. Generic foods vary by brand and
          preparation. Check ingredients for allergens.
        </Text>
      </View>
      <Text style={ui.head}>Servings</Text>
      <Options
        options={["0.5", "1", "1.5", "2", "3", "4"]}
        selected={String(scale)}
        select={(x) => size(+x)}
      />
      <Options options={meals} selected={meal} select={slot} />
      <Text style={ui.head}>Ingredients per serving</Text>
      <Text style={ui.body}>
        Use cooked weights for meat, fish, eggs, beans, rice, quinoa and pasta.
        Use ready-to-eat ingredients and cook raw foods thoroughly before
        assembling.
      </Text>
      {parts.map((p, i) => (
        <View key={p.name} style={[ui.row, ui.box, { padding: 10 }]}>
          <Text style={[ui.label, { flex: 1 }]}>{p.name}</Text>
          <Pressable
            accessibilityLabel={"Remove " + p.name}
            style={ui.icon}
            onPress={() => change(parts.filter((x) => x !== p))}
          >
            <Minus color={c.text} />
          </Pressable>
          <TextInput
            accessibilityLabel={p.name + " grams"}
            keyboardType="numeric"
            maxLength={4}
            style={[
              ui.input,
              { backgroundColor: c.canvas, padding: 10, width: 66 },
            ]}
            value={p.grams ? String(p.grams) : ""}
            onChangeText={(v) => {
              if (/^\d{0,4}$/.test(v) && +v <= 2000)
                change(
                  parts.map((x, j) => (j === i ? { ...x, grams: +v } : x)),
                );
            }}
          />
          <Text>g</Text>
        </View>
      ))}
      <TextInput
        style={ui.input}
        accessibilityLabel="Add ingredient"
        placeholder="Add ingredient by name"
        value={ingredient}
        onChangeText={find}
      />
      {ingredient.length > 0 &&
        Object.keys(ingredients)
          .filter(
            (k) =>
              k.toLowerCase().includes(ingredient.toLowerCase()) &&
              !parts.some((p) => p.name === k),
          )
          .slice(0, 5)
          .map((k) => (
            <Tile
              key={k}
              label={k}
              icon={Plus}
              onPress={() => {
                change([...parts, { name: k, grams: 100 }]);
                find("");
              }}
            />
          ))}
      <Action
        label={"Log " + Math.round(summary.kcal) + " kcal"}
        disabled={
          pending ||
          !parts.length ||
          parts.some((x) => !x.grams) ||
          summary.kcal > 10000 ||
          parts.length > 30
        }
        onPress={async () => {
          wait(true);
          const ok = await log({
            day,
            meal,
            name: dish?.title ?? "Custom bowl",
            portion: scale + " serving" + (scale === 1 ? "" : "s"),
            parts,
            servings: scale,
            label: {
              productId: dish?.id ?? "custom",
              source: "Gym Buddy · estimated",
              nutrients: summary,
            },
          });
          if (ok) journal();
          else say("Unable to save meal. Please retry.");
          wait(false);
        }}
      />
    </>
  );
  return (
    <>
      {!!notice && <Text accessibilityRole="alert">{notice}</Text>}
      {dish ? (
        <>
          <View style={ui.row}>
            <Pressable
              accessibilityLabel="Back to recipes"
              onPress={() => choose(undefined)}
              style={ui.icon}
            >
              <ChevronLeft color={c.text} />
            </Pressable>
            <Text style={[ui.head, { flex: 1 }]}>{dish.title}</Text>
            {star(dish)}
          </View>
          <Dish item={dish} />
          <Text style={ui.small}>
            Serving illustration · {dish.minutes} min
          </Text>
          <Group title="Ingredients">
            <Text style={ui.body}>
              {dish.parts
                .map((p) => p.name + " · " + p.grams + " g")
                .join(", ")}
            </Text>
          </Group>
          <Group title="Method">
            <Text style={ui.body}>{dish.method}</Text>
          </Group>
          {details}
        </>
      ) : page === "Confirm meal" ? (
        <>
          <Scanner
            cloud={cloud}
            onParts={(p) => {
              change(p);
              size(1);
            }}
          />
          <Text style={ui.head}>Confirm meal</Text>
          {details}
        </>
      ) : page === "Filters" ? (
        <>
          <Intro section="Discover" title="Your preferences" />
          <Text style={ui.label}>Diet</Text>
          {["All", "Vegan", "Vegetarian"].map((s) => (
            <Tile
              key={s}
              label={s}
              selected={diet === s}
              onPress={() => selectDiet(s)}
            />
          ))}
          <Text style={ui.label}>Exclude ingredients</Text>
          <TextInput
            style={ui.input}
            maxLength={100}
            placeholder="Milk, almonds"
            value={excluded}
            onChangeText={exclude}
          />
          <Text style={ui.small}>
            Filters match names only. They can miss allergens in prepared foods.
            Check every ingredient.
          </Text>
          <Text style={ui.label}>Optional personal goal · kcal</Text>
          <TextInput
            accessibilityLabel="Personal calorie goal"
            keyboardType="numeric"
            style={ui.input}
            placeholder="Leave blank to hide"
            maxLength={5}
            value={goal}
            onChangeText={target}
          />
          <Action
            label="Apply preferences"
            disabled={
              pending || (!!goal && (!/^[1-9]\d*$/.test(goal) || +goal > 20000))
            }
            onPress={async () => {
              if (
                await save({
                  ...pref,
                  diet,
                  goal: goal ? +goal : undefined,
                  exclude: excluded
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean),
                })
              ) {
                filter("All");
                search("");
                open("Discover");
              }
            }}
          />
          <Action
            label="Cancel filters"
            light
            onPress={() => open("Discover")}
          />
        </>
      ) : (
        <>
          <View style={ui.row}>
            <View
              style={[
                ui.row,
                {
                  flex: 1,
                  paddingLeft: 14,
                  borderColor: c.line,
                  borderWidth: 1,
                  backgroundColor: c.surface,
                  borderRadius: 9,
                },
              ]}
            >
              <Search color={c.muted} size={20} />
              <TextInput
                style={[
                  ui.input,
                  { flex: 1, paddingHorizontal: 2, borderWidth: 0 },
                ]}
                value={query}
                accessibilityLabel="Search recipes"
                placeholder="Search recipes"
                onChangeText={search}
              />
            </View>
            <Pressable
              style={ui.icon}
              accessibilityLabel="Saved recipes"
              onPress={() => {
                open(page === "Saved" ? "Discover" : "Saved");
                search("");
                filter("All");
              }}
            >
              <Bookmark
                color={c.text}
                fill={page === "Saved" ? c.accent : "transparent"}
              />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {[
              "All",
              "Vegan",
              "Protein",
              "Snacks",
              "Breakfast",
              "Lunch",
              "Dinner",
            ].map((n, i) => {
              const I = [Salad, Leaf, EggFried, Apple, Coffee, Salad, Utensils][
                i
              ];
              return (
                <Pressable
                  key={n}
                  onPress={() => filter(n)}
                  style={{ gap: 6, alignItems: "center" }}
                >
                  <View
                    style={[
                      ui.icon,
                      {
                        height: 57,
                        width: 57,
                        backgroundColor: category === n ? c.accent : c.surface,
                      },
                    ]}
                  >
                    <I color={category === n ? c.onAccent : c.text} />
                  </View>
                  <Text style={ui.small}>{n}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={ui.row}>
            <Text style={ui.head}>
              {page === "Saved" ? "Saved" : "Recipes"} · {visible.length}
            </Text>
            <Pressable
              onPress={() => {
                selectDiet(pref.diet);
                target(String(pref.goal ?? ""));
                exclude(pref.exclude.join(", "));
                open("Filters");
              }}
            >
              <Text style={[ui.label, { color: c.accent, padding: 10 }]}>
                Filters
              </Text>
            </Pressable>
          </View>
          {!visible.length && (
            <Text style={ui.body}>
              No matches. Try another category or adjust filters.
            </Text>
          )}
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
              rowGap: 13,
            }}
          >
            {visible.slice(0, limit).map((r) => (
              <View
                key={r.id}
                style={[ui.box, { width: "48.5%", padding: 9, gap: 7 }]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={"Open " + r.title}
                  onPress={() => {
                    choose(r);
                    slot(r.category);
                    size(1);
                    change(r.parts);
                    find("");
                  }}
                  style={({ pressed }) => ({
                    gap: 9,
                    opacity: pressed ? 0.78 : 1,
                    flex: 1,
                  })}
                >
                  <Dish item={r} />
                  <Text style={[ui.label, { fontSize: 16, lineHeight: 20 }]}>
                    {r.title}
                  </Text>
                  <Text style={ui.small}>
                    {r.minutes} min · {r.category}
                  </Text>
                </Pressable>
                <View style={[ui.row, { gap: 1 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[ui.label, { color: c.accent, fontSize: 18 }]}>
                      {Math.round(nutrients(r.parts).kcal)}
                    </Text>
                    <Text style={ui.small}>kcal</Text>
                  </View>
                  {star(r)}
                </View>
              </View>
            ))}
          </View>
          <Text style={ui.small}>
            Serving illustrations · Nutrient values are estimates.
          </Text>
          {visible.length > limit && (
            <Action label="More recipes" onPress={() => more(limit + 8)} />
          )}
          <Action label="Open journal" light onPress={journal} />
        </>
      )}
    </>
  );
}
