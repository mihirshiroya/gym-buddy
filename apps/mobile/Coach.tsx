import { Intro } from "./ui";
import { api, type Cloud } from "./cloud";
import React, { useState, useEffect } from "react";
import { Text, TextInput } from "./Type";
import { Pressable, View } from "react-native";
import { palette as c } from "./theme";
import { answer } from "../../packages/safety/coach";
export function Coach({
  help,
  cloud,
  shorten,
}: {
  help: () => void;
  cloud?: Cloud;
  shorten: () => void;
}) {
  const [question, ask] = useState("Why this plan?");
  const [enabled, enable] = useState(false),
    [input, edit] = useState(""),
    [reply, setReply] = useState<
      ReturnType<typeof answer> & { source?: string }
    >(),
    [busy, wait] = useState(false);
  useEffect(() => {
    if (cloud?.consent.training)
      api<{ enabled: boolean }>("coach/status", cloud.session)
        .then((s) => enable(s.enabled))
        .catch(() => {});
  }, [cloud]);
  async function submit() {
    const text = input.trim();
    if (!text) return;
    ask(text);
    edit("");
    const fixed = answer(text);
    if (fixed.kind === "urgent") {
      help();
      return;
    }
    setReply(fixed);
    if (enabled && cloud && fixed.kind === "unavailable") {
      wait(true);
      try {
        setReply(
          await api<ReturnType<typeof answer>>(
            "coach/messages",
            cloud.session,
            { message: text, allowAI: true },
          ),
        );
      } catch {
        setReply(fixed);
      } finally {
        wait(false);
      }
    }
  }
  const response = reply ?? answer(question);
  return (
    <>
      <Intro section="Coach" title="Session guide" />
      <Text>
        {enabled
          ? "Optional AI topic matching. Your question goes to the server. Only selected fitness keywords go to the provider. Do not enter personal details."
          : "Offline answers · AI is disabled"}
      </Text>
      <TextInput
        placeholder="Ask about your session"
        accessibilityLabel="Question"
        style={{ backgroundColor: c.surface, padding: 16, borderRadius: 18 }}
        value={input}
        onChangeText={edit}
        maxLength={500}
      />
      <Pressable
        accessibilityRole="button"
        disabled={busy || !input.trim()}
        onPress={submit}
        style={{ backgroundColor: c.raised, padding: 16, borderRadius: 19 }}
      >
        <Text style={{ color: c.accent }}>
          {busy
            ? "Checking…"
            : enabled
              ? "Ask with AI topic matching"
              : "Ask offline"}
        </Text>
      </Pressable>
      <View
        style={{
          backgroundColor: c.shade,
          borderRadius: 9,
          padding: 24,
          gap: 14,
        }}
        accessibilityLiveRegion="polite"
      >
        <Text style={{ fontSize: 20, fontWeight: "800" }}>{question}</Text>
        <Text style={{ fontSize: 17, lineHeight: 25 }}>{response.message}</Text>
      </View>
      {reply?.source === "ai-routed" && (
        <Text>AI selected this guide topic.</Text>
      )}
      {response.kind === "short" && (
        <Pressable
          accessibilityRole="button"
          style={{ backgroundColor: c.shade, borderRadius: 9, padding: 16 }}
          onPress={shorten}
        >
          <Text>Confirm 3-minute session</Text>
        </Pressable>
      )}
      {["Why this plan?", "Short session", "How to rest", "Urgent help"].map(
        (q) => (
          <Pressable
            key={q}
            accessibilityRole="button"
            style={{
              padding: 16,
              borderRadius: 9,
              backgroundColor: q === question ? c.shade : c.surface,
            }}
            onPress={() => {
              setReply(undefined);
              if (q === "Urgent help") help();
              else ask(q);
            }}
          >
            <Text style={{ fontWeight: "700" }}>{q}</Text>
          </Pressable>
        ),
      )}
    </>
  );
}
