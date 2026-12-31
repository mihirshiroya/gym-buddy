import { Intro } from "./ui";
import { ui } from "./ui";
import React from "react";
import { Text } from "./Type";
import { Pressable, View, Linking } from "react-native";
import { screening } from "../../packages/safety";
import { palette as c } from "./theme";
export function Safety({
  state,
  change,
  begin,
}: {
  state: string;
  change: (s: string) => void;
  begin: () => void;
}) {
  const option = (label: string, action: () => void) => (
    <Pressable
      accessibilityRole="button"
      style={{
        padding: 17,
        backgroundColor: label.startsWith("Yes") ? c.surface : c.accent,
        borderRadius: 9,
      }}
      onPress={action}
    >
      <Text
        style={[
          ui.label,
          { color: label.startsWith("Yes") ? c.text : c.onAccent },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
  const title = (t: string) => (
    <Text accessibilityRole="header" style={ui.title}>
      {t}
    </Text>
  );
  if (state === "Emergency")
    return (
      <View
        accessibilityRole="alert"
        style={{
          gap: 16,
          padding: 20,
          borderRadius: 9,
          backgroundColor: c.danger,
        }}
      >
        {title("Stop exercising now")}
        <Text>
          Seek emergency help now. Call 112 in India or your local emergency
          number. Do not resume the session.
        </Text>
        {option("Call 112", () => {
          Linking.openURL("tel:112").catch(() => change("Emergency"));
        })}
      </View>
    );
  if (state === "Blocked")
    return (
      <>
        <Intro section="Training paused" title="Take a break" />
        <Text>
          End this session. Please seek professional assessment before
          exercising. During pregnancy or recent postpartum Gym Buddy cannot
          suggest a workout.
        </Text>
      </>
    );
  if (state === "Pain")
    return (
      <>
        {title("End this session")}
        <Text>
          Stop if pain appears. Sudden pain, severe pain or inability to bear
          weight needs professional assessment.
        </Text>
        {option("Get safety guidance", () => change("Blocked"))}
      </>
    );
  return (
    <>
      <Intro section="Safety check" title="Before you move" />
      <Text>
        Do you have chest pain or pressure, fainting, confusion or severe or
        unusual breathlessness?
      </Text>
      {option("Yes · urgent help", () => change("Emergency"))}
      <Text>Are you pregnant or recently postpartum?</Text>
      {option("Yes · pregnancy or postpartum", () => change("Pregnancy"))}
      <Text>
        Are you in pain, injured, medically restricted or unsure about exercise?
      </Text>
      {option("Yes or unsure", () => change("Blocked"))}
      <Text>
        Adults only. Continue only if all answers above are no. This screening
        cannot replace medical advice.
      </Text>
      {option("18+ and safe to exercise", () => {
        if (
          screening({
            emergency: false,
            positive: false,
            pregnancy: false,
            severity: 0,
            sudden: false,
            limited: false,
            region: "",
          }) === "clear"
        )
          begin();
      })}
    </>
  );
}
