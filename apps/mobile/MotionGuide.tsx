import React, { useState, useEffect, useRef } from "react";
import { AccessibilityInfo, AppState, Pressable, View } from "react-native";
import {
  Pause,
  Play,
  Rotate3D,
  StepForward,
  StepBack,
} from "lucide-react-native";
import { Text } from "./Type";
import { ui } from "./ui";
import { palette as c } from "./theme";
import { Anatomy } from "./Anatomy";
import { onMat, patterns } from "../../packages/engine/rig";
import { muscleNames } from "../../packages/engine/activity";

export function MotionGuide({
  name,
  seated,
  equipment,
}: {
  name: string;
  seated: boolean;
  equipment: string;
}) {
  const kind = patterns[name],
    targets = muscleNames(name);
  const frontal = [
    "abduction",
    "jack",
    "circles",
    "bend",
    "scaption",
    "wide",
    "abduct",
    "adduct",
    "lateral",
    "side",
    "press",
    "reach",
    "pull",
    "palm",
    "circle",
  ].includes(kind);
  const views = onMat(kind)
    ? [1.28, 0.58, 2.24]
    : frontal
      ? [0.16, 1.04, Math.PI - 0.22]
      : [0.99, 0.12, Math.PI - 0.67];
  const [camera, rotate] = useState(0),
    [slow, speed] = useState(false),
    [playing, play] = useState(false);
  const position = useRef(0),
    [phase, draw] = useState(0);
  function seek(t: number) {
    position.current = (t + 1) % 1;
    draw(position.current);
  }
  useEffect(() => {
    const motion = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      () => play(false),
    );
    const app = AppState.addEventListener("change", (state) => {
      if (state !== "active") play(false);
    });
    return () => {
      motion.remove();
      app.remove();
    };
  }, []);
  useEffect(() => {
    if (!playing) return;
    const start = Date.now(),
      offset = position.current;
    const id = setInterval(
      () => seek(offset + (Date.now() - start) / (slow ? 7200 : 3600)),
      1000 / 24,
    );
    return () => clearInterval(id);
  }, [playing, slow]);
  if (!Object.hasOwn(patterns, name))
    return (
      <Text style={ui.body}>Follow the written guide for this exercise.</Text>
    );
  const button = {
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    flex: 1,
    backgroundColor: c.raised,
  } as const;
  return (
    <View style={[ui.box, { gap: 9, padding: 12 }]}>
      <View style={ui.row}>
        <Text
          style={[
            ui.small,
            {
              fontFamily: "Bold",
              color: "#2569AF",
              fontSize: 11,
              letterSpacing: 1,
            },
          ]}
        >
          FORM GUIDE
        </Text>
        <Text style={ui.small}>
          {
            (onMat(kind)
              ? ["Side", "Oblique", "Reverse"]
              : ["Three-quarter", "Front", "Back"])[
              camera === 2 ? 2 : frontal ? 1 - camera : camera
            ]
          }
        </Text>
      </View>
      <View
        testID="motion-stage"
        style={{ height: 250, backgroundColor: c.surface }}
      >
        <Anatomy
          name={name}
          phase={phase}
          seated={seated}
          equipment={equipment}
          angle={views[camera]}
        />
      </View>
      {targets.length > 0 && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
          <View
            style={{
              width: 9,
              height: 9,
              borderRadius: 5,
              backgroundColor: c.blue,
            }}
          />
          <Text style={[ui.small, { flex: 1 }]}>{targets.join("   ·   ")}</Text>
        </View>
      )}
      <View
        style={{
          height: 5,
          borderRadius: 4,
          backgroundColor: c.line,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${phase * 100}%`,
            height: 5,
            backgroundColor: c.blue,
          }}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 6 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous frame"
          style={button}
          onPress={() => {
            play(false);
            seek(phase - 1 / 24);
          }}
        >
          <StepBack size={18} color={c.text} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={playing ? "Pause guide" : "Play guide"}
          style={[
            button,
            {
              flex: 2.4,
              backgroundColor: c.accent,
              flexDirection: "row",
              gap: 4,
            },
          ]}
          onPress={() => play(!playing)}
        >
          {playing ? (
            <Pause size={15} color="white" />
          ) : (
            <Play size={15} color="white" />
          )}
          <Text
            style={{
              fontSize: 12,
              color: "white",
              fontFamily: "Bold",
              flexShrink: 1,
            }}
          >
            {playing ? "Pause guide" : "Play guide"}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next frame"
          style={button}
          onPress={() => {
            play(false);
            seek(phase + 1 / 24);
          }}
        >
          <StepForward size={18} color={c.text} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Slow motion"
          accessibilityState={{ selected: slow }}
          style={[button, slow && { backgroundColor: c.shade }]}
          onPress={() => speed(!slow)}
        >
          <Text style={{ fontSize: 13 }}>{slow ? "0.5×" : "1×"}</Text>
        </Pressable>
      </View>
      <View style={ui.row}>
        <Text style={[ui.small, { flex: 1 }]}>
          Illustration only · Follow the written cues.
        </Text>
        <Pressable
          accessibilityRole="button"
          style={[ui.row, { minHeight: 44 }]}
          onPress={() => rotate((camera + 1) % 3)}
        >
          <Rotate3D size={20} color={c.accent} />
          <Text style={ui.label}>Rotate</Text>
        </Pressable>
      </View>
    </View>
  );
}
