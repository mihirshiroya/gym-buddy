import { palette as c } from "./theme";
import React, { useEffect, useId, useState } from "react";
import { Text } from "./Type";
import { AccessibilityInfo, View, Pressable } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { Play, Pause, Rotate3D } from "lucide-react-native";
import { pose, patterns, type Point } from "../../packages/engine/rig";
import { ui } from "./ui";

const skins = [
  ["#ffcdd6", "#ed405b", "#97203a"],
  ["#68667b", "#2e2d41", "#12111b"],
  ["#fff", "#fff2da", "#e4cdb6"],
  ["#fff3bd", "#ffbc39", "#cb650f"],
  ["#99faec", "#42b8b7", "#17516b"],
];
type Part = { depth: number; shape: React.ReactNode };
function Model({
  phase,
  level,
  kind,
  angle,
  seated,
  gear,
}: {
  phase: number;
  level: number;
  kind: string;
  angle: number;
  seated: boolean;
  gear: string;
}) {
  const id = useId().replace(/\W/g, "");
  const { root, limbs, head, chest, chair } = pose(kind, phase, level, seated);
  const things: Part[] = [];
  const project = ([x, y, z]: Point) => {
    const depth = z * Math.cos(angle) - x * Math.sin(angle),
      k = 470 / (510 - depth);
    return {
      x: 150 + (x * Math.cos(angle) + z * Math.sin(angle)) * k,
      y: 106 - (y - 94) * k + depth * 0.09,
      k,
      depth,
    };
  };
  const offset = (p: Point, x: number, y: number, z: number): Point => [
    p[0] + x,
    p[1] + y,
    p[2] + z,
  ];
  function ball(p: Point, r: number, color: number, stretch = 1, layer = 0) {
    const a = project(p);
    things.push({
      depth: a.depth + layer,
      shape: (
        <Ellipse
          key={things.length}
          cx={a.x}
          cy={a.y}
          rx={a.k * r}
          ry={a.k * r * stretch}
          fill={"url(#" + id + color + ")"}
        />
      ),
    });
  }
  function bone(p: Point, q: Point, r: number, color: number, end = r) {
    // Overlapping shaded cross sections form a tapered 3D capsule.
    const steps = Math.max(
      3,
      Math.ceil(
        Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) /
          Math.max(2.8, r * 0.57),
      ),
    );
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      ball(
        offset(p, (q[0] - p[0]) * t, (q[1] - p[1]) * t, (q[2] - p[2]) * t),
        r + t * (end - r),
        color,
      );
    }
  }
  const trim = level >= 4 ? 3 : level >= 2 ? 4 : 0;
  if (chair) {
    bone([-22, 39, -32], [22, 39, -32], 5, 1);
    for (const x of [-17, 17]) bone([x, 39, -32], [x, 4, -32], 3, 1);
  }
  if (kind === "wall") bone([0, 0, 66], [0, 169, 66], 2, 4);
  for (const [i, l] of limbs.entries()) {
    const side = i ? 1 : -1;
    bone(l.hip, l.knee, 9 + level * 0.68, 1, 7);
    bone(l.knee, l.ankle, 7.4 + level * 0.4, 0, 5);
    bone(l.ankle, l.toe, 7, 2, 8);
    bone(offset(l.ankle, 0, -4, 0), offset(l.toe, 0, -4, 0), 4.8, 1);
    bone(l.shoulder, l.elbow, 6.1 + level * 0.85, 0, 5.2 + level * 0.55);
    ball(l.shoulder, 7 + level, 1);
    bone(l.elbow, l.hand, 6 + level * 0.55, 0, 4.7);
    ball(l.hand, 7, 1);
    if (gear === "weights") {
      const tip = offset(l.hand, side * 12, 0, 0);
      bone(l.hand, tip, 2, 2);
      ball(tip, 8, 1, 1.25);
      ball(offset(tip, side * 2, 0, 3), 4, 3);
    }
  }
  if (kind === "pull") bone(limbs[0].hand, limbs[1].hand, 1.8, 4);
  if (gear === "band" && kind === "curl")
    for (const l of limbs) bone(l.ankle, l.hand, 1.7, 4);
  bone(root, chest, 13, 1, 16 + level * 1.1);
  ball(root, 17, 1, 0.83);
  ball(offset(chest, 0, -5, 13), 7, trim, 1, 6);
  bone(chest, head, 8, 0);
  for (const side of [-1, 1]) {
    bone(
      offset(head, side * 12, 12, 0),
      offset(head, side * 18, 25, 0),
      8,
      0,
      3,
    );
    ball(offset(head, side * 15, 18, 5), 4, 1, 1.25, 1);
  }
  ball(head, 22, 0, 0.93);
  ball(offset(head, 0, 0, 12), 19, 1, 0.69, 6);
  for (const side of [-1, 1]) {
    ball(offset(head, side * 8, 1, 23), 3.7, 2, 1.6, 7);
    ball(offset(head, side * 8, 0, 25), 2.2, 4, 1.5, 8);
  }
  ball(offset(head, 0, -7, 24), 2.4, 2, 0.65, 9);
  const az = project(root),
    shadow = project([0, 0, root[2]]);
  return (
    <Svg width="100%" height="100%" viewBox="0 0 300 208">
      <Defs>
        {skins.map(([a, b, c], i) => (
          <RadialGradient key={i} id={id + i} cx="32%" cy="23%" r="82%">
            <Stop offset="0" stopColor={a} />
            <Stop offset=".54" stopColor={b} />
            <Stop offset="1" stopColor={c} />
          </RadialGradient>
        ))}
      </Defs>
      <Circle cx="150" cy="102" r="91" fill="#eaf3ff" />
      <Line x1="30" y1="194" x2="270" y2="194" stroke="#abb8cb" />
      <Ellipse
        cx={az.x}
        cy={shadow.y}
        rx={52}
        ry={7}
        fill="#070808"
        opacity=".15"
      />
      {things.sort((a, b) => a.depth - b.depth).map((t) => t.shape)}
    </Svg>
  );
}
export function Buddy({
  name = "Buddy",
  equipment = "none",
  seated = false,
  level = 0,
}: {
  name?: string;
  equipment?: string;
  seated?: boolean;
  level?: number;
}) {
  const [phase, frame] = useState(0),
    [playing, play] = useState(false),
    [angle, turn] = useState(0.35);
  const kind = patterns[name] ?? "breathe";
  useEffect(() => {
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (on) => {
        if (on) play(false);
      },
    );
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (!playing) return;
    const start = Date.now(),
      base = phase;
    const interval = setInterval(
      () => frame((base + (Date.now() - start) / 3800) % 1),
      80,
    );
    return () => clearInterval(interval);
  }, [playing]);
  if (name !== "Buddy" && !patterns[name])
    return <Text style={ui.small}>No motion guide for this move.</Text>;
  return (
    <View style={[ui.box, { backgroundColor: c.surface, padding: 10 }]}>
      <View style={{ height: 210 }}>
        <Model
          phase={phase}
          level={level}
          angle={angle}
          kind={kind}
          seated={seated}
          gear={equipment}
        />
      </View>
      <View style={ui.row}>
        <Pressable
          style={[ui.row, { padding: 10 }]}
          accessibilityRole="button"
          onPress={() => play(!playing)}
        >
          {playing ? <Pause color={c.accent} /> : <Play color={c.accent} />}
          <Text style={ui.label}>{playing ? "Pause guide" : "Play guide"}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={[ui.row, { padding: 10 }]}
          onPress={() =>
            turn(angle === 0.35 ? 1.12 : angle === 1.12 ? -0.86 : 0.35)
          }
        >
          <Rotate3D color={c.accent} />
          <Text style={ui.label}>Rotate</Text>
        </Pressable>
      </View>
      <Text style={ui.small}>
        {name === "Buddy"
          ? "Buddy · Level " + (level + 1)
          : "Illustration only · Follow the written cues."}
      </Text>
    </View>
  );
}
