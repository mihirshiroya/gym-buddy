import React, { useState } from "react";
import { Text, Pressable, View } from "react-native";
import { palette as c } from "./theme";
import { answer } from "../../packages/safety/coach";
export function Coach({ help }: { help: () => void }) {
  const [question, ask] = useState("Why this plan?");
  return (
    <>
      <Text style={{ fontSize: 34, fontWeight: "900" }}>Session guide</Text>
      <Text>Offline answers · AI is disabled</Text>
      <View
        style={{
          backgroundColor: c.iris,
          borderRadius: 24,
          padding: 24,
          gap: 14,
        }}
        accessibilityLiveRegion="polite"
      >
        <Text style={{ fontSize: 20, fontWeight: "800" }}>{question}</Text>
        <Text style={{ fontSize: 17, lineHeight: 25 }}>
          {answer(question).message}
        </Text>
      </View>
      {["Why this plan?", "Short session", "How to rest", "Urgent help"].map(
        (q) => (
          <Pressable
            key={q}
            accessibilityRole="button"
            style={{
              padding: 16,
              borderRadius: 24,
              backgroundColor: q === question ? c.lime : "white",
            }}
            onPress={() => (q === "Urgent help" ? help() : ask(q))}
          >
            <Text style={{ fontWeight: "700" }}>{q}</Text>
          </Pressable>
        ),
      )}
    </>
  );
}
