import React from "react";
import { Text } from "./Type";
import { View, Pressable } from "react-native";
import { Zap } from "lucide-react-native";
import Svg, { Rect } from "react-native-svg";
import { totals } from "../../packages/engine/food";
import type { Item } from "./Habits";
import type { Go } from "./Dash";
import { ui } from "./ui";
import { palette as c } from "./theme";
export function Energy({
  items,
  day,
  go,
  goal,
  journal,
}: {
  items: Item[];
  day: string;
  go: Go;
  goal?: number;
  journal?: boolean;
}) {
  const sum = totals(items);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={journal ? "Add a meal" : "Open journal"}
        onPress={() => go(journal ? "Add food" : "Habits")}
        style={{ aspectRatio: 340 / 193, width: "100%" }}
      >
        <Svg viewBox="0 0 340 193" width="100%" height="100%">
          {Array.from({ length: 14 }, (_, i) => (
            <Rect
              key={i}
              x={155}
              y={5}
              width={30}
              height={58}
              rx={10}
              transform={"rotate(" + (-91 + i * 14) + " 170 172)"}
              fill={
                goal && i < Math.round((sum.kcal * 14) / goal)
                  ? c.accent
                  : c.raised
              }
            />
          ))}
        </Svg>
        <View
          style={{
            position: "absolute",
            bottom: 3,
            alignSelf: "center",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Zap color={c.accent} fill={c.accent} size={17} />
          <Text style={ui.small}>{day}</Text>
          <Text style={[ui.head, { fontSize: 26 }]}>
            {Math.round(sum.kcal)} kcal
          </Text>
          <Text style={[ui.small, { color: c.accent }]}>
            {goal ? "Goal " + goal + " kcal" : "Labelled meals"}
          </Text>
        </View>
      </Pressable>
      <View style={[ui.box, ui.row]}>
        {[
          ["Protein", sum.proteinG],
          ["Carbs", sum.carbsG],
          ["Fat", sum.fatG],
        ].map(([key, v]) => (
          <View key={key} style={{ flex: 1, gap: 4 }}>
            <Text style={ui.small}>{key}</Text>
            <Text style={ui.label}>{Math.round(+v)} g</Text>
            <View
              style={{ height: 5, backgroundColor: c.raised, borderRadius: 5 }}
            >
              <View
                style={{
                  backgroundColor: c.accent,
                  borderRadius: 5,
                  height: 5,
                  width: ((100 * +v) /
                    Math.max(1, sum.proteinG + sum.carbsG + sum.fatG) +
                    "%") as `${number}%`,
                }}
              />
            </View>
          </View>
        ))}
      </View>
    </>
  );
}
