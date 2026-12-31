import run from "./art/run.jpg";
import gym from "./art/gym.jpg";
import bowl from "./art/bowl.jpg";
import React from "react";
import { Text } from "./Type";
import { View, Pressable, StyleSheet } from "react-native";
import { ChevronRight, Check, type LucideIcon } from "lucide-react-native";
import { palette as c, radius, spacing } from "./theme";
export const art = { run, gym, bowl };
export const ui = StyleSheet.create({
  title: {
    fontFamily: "Bold",
    color: c.text,
    fontSize: 31,
    lineHeight: 35,
    letterSpacing: -0.8,
  },
  head: {
    fontFamily: "Bold",
    fontSize: 20,
    letterSpacing: -0.65,
    color: c.text,
  },
  body: {
    fontFamily: "Regular",
    fontSize: 15,
    lineHeight: 21,
    color: c.muted,
  },
  small: { fontFamily: "Regular", fontSize: 13, color: c.muted },
  label: {
    fontFamily: "Bold",
    fontSize: 15,
    letterSpacing: -0.3,
    color: c.text,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 9,
  },
  box: {
    borderRadius: radius.panel,
    padding: spacing.inset,
    gap: spacing.gap,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.line,
  },
  icon: {
    borderWidth: 1,
    borderColor: c.line,
    height: 44,
    width: 44,
    borderRadius: radius.field,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.surface,
  },
  input: {
    backgroundColor: c.surface,
    padding: 15,
    borderRadius: radius.field,
    fontSize: 15,
    fontFamily: "Regular",
    minWidth: 0,
  },
  page: { padding: 18, gap: 14, flexGrow: 1 },
});
export function Action({
  label,
  onPress,
  light,
  inverse,
  disabled,
}: {
  label: string;
  onPress: () => void;
  light?: boolean;
  inverse?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: inverse ? c.onAccent : light ? c.raised : c.accent,
        padding: 16,
        minHeight: 50,
        justifyContent: "center",
        borderWidth: 1,
        borderColor: inverse ? c.onAccent : light ? c.line : c.accent,
        borderRadius: radius.field,
        opacity: disabled ? 0.4 : pressed ? 0.76 : 1,
      })}
    >
      <Text
        style={[
          ui.label,
          {
            textAlign: "center",
            color: inverse ? c.accent : light ? c.text : c.onAccent,
          },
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
          borderWidth: 1,
          borderColor: selected ? c.accent : c.line,
          backgroundColor: selected ? c.shade : c.surface,
        },
      ]}
    >
      <View
        style={[
          ui.icon,
          { backgroundColor: selected ? c.accent : c.raised, borderWidth: 0 },
        ]}
      >
        <Icon color={selected ? c.onAccent : c.text} size={22} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={ui.label}>{label}</Text>
        {sub && <Text style={ui.small}>{sub}</Text>}
      </View>
      {selected ? (
        <Check size={19} color={c.accent} />
      ) : (
        <ChevronRight size={18} color={c.muted} />
      )}
    </Pressable>
  );
}
