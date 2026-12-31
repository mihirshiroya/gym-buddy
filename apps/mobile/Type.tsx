import React from "react";
import {
  Text as NativeText,
  TextInput as NativeInput,
  StyleSheet,
  type TextProps,
  type TextInputProps,
} from "react-native";
import { palette as c } from "./theme";

export function Text({ style, ...props }: TextProps) {
  const font = StyleSheet.flatten(style);
  const bold = font?.fontWeight === "bold" || Number(font?.fontWeight) >= 600;
  return (
    <NativeText
      {...props}
      style={[
        { color: c.text, fontSize: 15, fontFamily: bold ? "Bold" : "Regular" },
        style,
      ]}
    />
  );
}
export function TextInput({ style, ...props }: TextInputProps) {
  return (
    <NativeInput
      selectionColor={c.accent}
      placeholderTextColor={c.muted}
      keyboardAppearance="light"
      {...props}
      style={[
        {
          color: c.text,
          fontFamily: "Regular",
          fontSize: 16,
          borderColor: c.line,
          borderWidth: 1,
        },
        style,
      ]}
    />
  );
}
