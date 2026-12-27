import run from "./art/run.jpg";
import gym from "./art/gym.jpg";
import bowl from "./art/bowl.jpg";
import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ChevronRight, Check, type LucideIcon } from "lucide-react-native";
import { palette as c } from "./theme";
export const art = { run, gym, bowl };
export const ui = StyleSheet.create({
  title: {
    fontFamily: "Bold",
    color: c.ink,
    fontSize: 35,
    lineHeight: 39,
    letterSpacing: -1.45,
  },
  head: {
    fontFamily: "Bold",
    fontSize: 20,
    letterSpacing: -0.65,
    color: c.ink,
  },
  body: {
    fontFamily: "Regular",
    fontSize: 16,
    lineHeight: 23,
    color: "#64615c",
  },
  small: { fontFamily: "Regular", fontSize: 13, color: "#655e58" },
  label: {
    fontFamily: "Bold",
    fontSize: 16,
    letterSpacing: -0.3,
    color: c.ink,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 9,
  },
  box: { borderRadius: 22, padding: 16, gap: 10, backgroundColor: "white" },
  icon: {
    height: 46,
    width: 46,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
  },
  input: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 16,
    fontSize: 16,
    fontFamily: "Regular",
    minWidth: 0,
  },
  page: { padding: 18, gap: 14, flexGrow: 1 },
});
export function Action({
  label,
  onPress,
  light,
  disabled,
}: {
  label: string;
  onPress: () => void;
  light?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: light ? "#e9e5dc" : c.ink,
        padding: 16,
        minHeight: 54,
        borderRadius: 18,
        opacity: disabled ? 0.4 : pressed ? 0.76 : 1,
      })}
    >
      <Text
        style={[
          ui.label,
          { textAlign: "center", color: light ? c.ink : "white" },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Tile({
  label,
  icon: Icon = ChevronRight,
  sub,
  selected,
  onPress,
}: {
  label: string;
  icon?: LucideIcon;
  sub?: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        ui.box,
        ui.row,
        {
          padding: 11,
          borderWidth: 2,
          borderColor: selected ? c.lime : "white",
          backgroundColor: selected ? "#fff7ef" : "white",
        },
      ]}
    >
      <View style={[ui.icon, { backgroundColor: selected ? c.lime : c.paper }]}>
        <Icon color={c.ink} size={22} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={ui.label}>{label}</Text>
        {sub && <Text style={ui.small}>{sub}</Text>}
      </View>
      {selected ? (
        <Check size={19} color={c.ink} />
      ) : (
        <ChevronRight size={18} color={c.ink} />
      )}
    </Pressable>
  );
}
