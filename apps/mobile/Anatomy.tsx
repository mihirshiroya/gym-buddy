import React from "react";
import Svg, {
  G,
  Path,
  Ellipse,
  Line,
  Circle,
  Rect,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";
import { onMat, pose, patterns, type Point } from "../../packages/engine/rig";
import { muscleTargets } from "../../packages/engine/activity";

type XY = [number, number];
const steel = "#8596AC",
  pad = "#34475F",
  light = "#C3CEDB",
  blue = "#378DE4",
  bone = "#D5DEE8";
const muscleShape =
  "M0 0 C-8 1 -10 24 -9 43 C-8 72 -5 100 0 100 C5 100 8 74 9 43 C10 21 7 2 0 0Z";
export function Anatomy({
  name,
  phase,
  seated,
  equipment,
  angle,
}: {
  name: string;
  phase: number;
  seated: boolean;
  equipment: string;
  angle: number;
}) {
  const kind = patterns[name],
    { limbs, head, chest, root, chair } = pose(kind, phase, 2, seated);
  const machine = equipment === "machine";
  const targets = muscleTargets(name);
  const active = (...areas: string[]) => areas.some((x) => targets.includes(x));
  const yaw = Math.cos(angle),
    depth = Math.sin(angle);
  const mat = onMat(kind);
  const zoom = mat ? 1.06 : chair ? 1.14 : 1;
  const floor = mat ? 170 : 218;
  const p = ([x, y, z]: Point): XY => [
    150 + (x * yaw + z * depth) * zoom,
    floor - (y - 0.075 * (z * yaw - x * depth)) * zoom,
  ];
  const back = yaw < 0;
  const [left, right] = limbs;
  const project = (a: Point, b: Point) => {
    const [x, y] = p(a),
      [u, v] = p(b),
      length = Math.hypot(u - x, v - y);
    return (
      "translate(" +
      x +
      " " +
      y +
      ") rotate(" +
      ((Math.atan2(y - v, x - u) * 180) / Math.PI + 90) +
      ") scale(" +
      zoom +
      " " +
      Math.max(0.02, length / 100) +
      ")"
    );
  };
  function rail(a: Point, b: Point, w = 4, color = steel) {
    const [x, y] = p(a),
      [u, v] = p(b);
    return (
      <Line
        x1={x}
        y1={y}
        x2={u}
        y2={v}
        stroke={color}
        strokeWidth={w * zoom}
        strokeLinecap="round"
      />
    );
  }
  function dot(a: Point, r: number, color: string) {
    const [x, y] = p(a);
    return <Circle cx={x} cy={y} r={r * zoom} fill={color} />;
  }
  function segment(a: Point, b: Point, w: number, ...areas: string[]) {
    const hot = active(...areas);
    return (
      <G transform={project(a, b)}>
        <G transform={"scale(" + w / 9 + " 1)"}>
          <Path
            d={muscleShape}
            fill={hot ? "url(#working)" : "url(#resting)"}
            stroke="white"
            strokeWidth={1.15}
          />
          <Path
            d="M-2 7 Q-7 28 -2 79 Q-10 37 -2 7"
            fill="#FFFFFF"
            opacity={0.55}
          />
          <Path
            d="M1 92 Q7 59 5 23 Q10 51 1 92"
            fill={hot ? "#1866C3" : "#AAB8C9"}
            opacity={0.65}
          />
        </G>
      </G>
    );
  }
  type Limb = typeof left;
  function leg(l: Limb) {
    return (
      <G>
        {rail(l.hip, l.knee, 10, bone)}
        {rail(l.knee, l.ankle, 7, bone)}
        {segment(l.hip, l.knee, 10, "quadriceps", "hamstring", "adductors")}
        {dot(l.knee, 5.4, bone)}
        {segment(l.knee, l.ankle, 7.3, "calves", "tibialis")}
        {rail(l.ankle, l.toe, 8, "#A6B5C7")}
        {dot(l.hip, 9, active("gluteal") ? blue : bone)}
      </G>
    );
  }
  function arm(l: Limb) {
    const [x, y] = p(l.hand);
    return (
      <G>
        {rail(l.shoulder, l.elbow, 9, bone)}
        {rail(l.elbow, l.hand, 6.2, bone)}
        {segment(l.shoulder, l.elbow, 6.8, "biceps", "triceps")}
        {segment(l.elbow, l.hand, 5.4, "forearm")}
        {dot(l.shoulder, 7.6, active("deltoids") ? blue : bone)}
        {dot(l.hand, 4.8, "#B9C6D5")}
        {equipment === "weights" && (
          <G
            transform={
              "translate(" +
              x +
              " " +
              y +
              ") rotate(" +
              (name.toLowerCase().includes("hammer curl") ? 90 : 0) +
              ")"
            }
          >
            <Rect x={-13} y={-2} width={26} height={4} rx={2} fill={pad} />
            {[-1, 1].map((s) => (
              <Rect
                key={s}
                x={s * 8 - 3}
                y={-7}
                width={6}
                height={14}
                rx={2}
                fill={pad}
                stroke="white"
                strokeWidth={0.75}
              />
            ))}
          </G>
        )}
      </G>
    );
  }
  const [hx, hy] = p(head);
  const trunk = (
    <G>
      {rail(head, chest, 12, bone)}
      <G transform={project(chest, root)}>
        <G transform={"scale(" + (0.6 + 0.4 * Math.abs(yaw)) + " 1)"}>
          <Path
            d="M-19 0 Q0 -24 19 0 L12 70 L16 91 Q0 118 -16 91 L-12 70Z"
            fill="url(#resting)"
          />
          {[-1, 1].map((s) => (
            <G key={s} transform={"scale(" + s + " 1)"}>
              <Path
                d="M1 1 Q14 -7 19 12 Q21 42 3 33 Q0 31 1 1"
                fill={
                  active(back ? "upper-back" : "chest", "trapezius")
                    ? blue
                    : "#E7EDF3"
                }
                stroke="white"
                strokeWidth={1.2}
              />
              <Path
                d="M7 40 L16 32 Q11 64 13 74 L7 80Z"
                fill={active("upper-back", "obliques") ? blue : "#B4C2D3"}
              />
              {[38, 52, 66].map((y) => (
                <Rect
                  key={y}
                  x={1}
                  y={y}
                  width={5.4}
                  height={12}
                  rx={2}
                  fill={active("abs") ? blue : "#EDF2F7"}
                />
              ))}
              <Path
                d="M0 87 Q8 84 14 76 L17 100 Q10 111 1 107Z"
                fill={active("gluteal") ? blue : "#ACBDCF"}
              />
            </G>
          ))}
        </G>
      </G>
      <Ellipse
        cx={hx}
        cy={hy}
        rx={11 * zoom}
        ry={14 * zoom}
        fill="url(#resting)"
        stroke="white"
        strokeWidth={1.3}
      />
      <Path
        d={"M" + (hx - 8) + " " + hy + "q1 -11 9 -11"}
        fill="none"
        stroke="#F8FAFC"
        strokeWidth={1.8}
      />
    </G>
  );
  const a = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
  const frontTower = [
    "curl",
    "front",
    "pushdown",
    "cablerow",
    "shrug",
    "hinge",
    "straightpull",
  ].includes(kind);
  const tower = frontTower ? 65 : chair ? -65 : -42;
  const tall = chair ? 168 : 210;
  const high =
    kind === "straightpull" || kind === "pushdown" || kind === "pulldown";
  const bar: Point = [0, left.hand[1], left.hand[2]];
  const pivot: Point = [
    0,
    high ? tall - 4 : kind === "cablerow" ? 78 : 11,
    tower,
  ];
  const fly = kind === "pec" || kind === "reversepec";
  const foot = kind === "singleExt" ? right.ankle : left.ankle;
  const gear = (
    <G>
      {chair && (
        <>
          {rail([0, 4, -31], [0, 44, -31], 7)}
          {rail([0, 4, -50], [0, 4, -7], 6)}
          {rail([0, 41, -46], [0, 41, -10], 10, pad)}
          {rail([0, 48, -44], [0, 102, -44], 10, pad)}
        </>
      )}
      {kind === "wall" && rail([0, 0, 64], [0, 181, 64], 6, light)}
      {equipment === "band" &&
        (kind === "bridgeBand" || kind === "abduction" ? (
          rail(left.knee, right.knee, 4, blue)
        ) : kind !== "pull" ? (
          <>
            {rail(left.hand, left.ankle, 2, blue)}
            {rail(right.hand, right.ankle, 2, blue)}
          </>
        ) : (
          rail(left.hand, right.hand, 2.5, blue)
        ))}
      {machine && (
        <>
          {rail([0, 2, -68], [0, 2, 66], 6)}
          {rail([-28, 2, tower], [28, 2, tower], 5, pad)}
          {rail([0, 3, tower], [0, tall, tower], 8)}
          {rail([0, 3, tower], [0, tall, tower], 2, light)}
          {Array.from({ length: 8 }, (_, i) => (
            <G key={i}>
              {rail(
                [
                  -12,
                  9 +
                    i * 5 +
                    (i >= 4 ? 18 * (kind === "smith" ? 1 - a : a) : 0),
                  tower,
                ],
                [
                  12,
                  9 +
                    i * 5 +
                    (i >= 4 ? 18 * (kind === "smith" ? 1 - a : a) : 0),
                  tower,
                ],
                4,
                i === 4 ? blue : pad,
              )}
            </G>
          ))}
          {(frontTower || kind === "pulldown") && (
            <>
              {rail(
                pivot,
                kind === "pulldown" ? [0, pivot[1], bar[2]] : bar,
                1.6,
                pad,
              )}
              {kind === "pulldown" && (
                <>
                  {rail([0, pivot[1], bar[2]], bar, 1.6, pad)}
                  {dot([0, pivot[1], bar[2]], 4, steel)}
                </>
              )}
              {dot(pivot, 5, pad)}
              {dot(pivot, 2, light)}
              {rail(left.hand, right.hand, 4, pad)}
            </>
          )}
          {kind === "legpress" && (
            <>
              {rail([0, 4, foot[2] + 4], [0, 70, foot[2] + 4], 6)}
              {rail([-22, 51, foot[2] + 4], [22, 51, foot[2] + 4], 16, pad)}
            </>
          )}
          {limbs.map((l, i) => {
            const s = i ? 1 : -1;
            const anchor: Point = [
              s * 24,
              fly ? 143 : kind === "press" ? 65 : 122,
              -45,
            ];
            return (
              <G key={s}>
                {(kind === "press" || kind === "chestpress" || fly) && (
                  <>
                    {rail([0, anchor[1], tower], anchor)}
                    {rail(anchor, l.hand, 3.5)}
                    {dot(anchor, 5, pad)}
                    {dot(anchor, 2, blue)}
                    {rail(
                      l.hand,
                      [l.hand[0], l.hand[1] + 8, l.hand[2]],
                      4,
                      pad,
                    )}
                  </>
                )}
                {(kind === "singleExt" ||
                  kind === "machinecurl" ||
                  kind === "legextension") && (
                  <>
                    {rail([s * 19, 4, 8], [s * 19, 48, 8])}
                    {dot([s * 19, 48, 8], 5, pad)}
                    {rail([s * 19, 48, 8], [s * 19, foot[1] + 5, foot[2]])}
                    {rail(
                      [s * 19, foot[1] + 5, foot[2]],
                      [s * 5, foot[1] + 5, foot[2]],
                      10,
                      pad,
                    )}
                  </>
                )}
                {(kind === "adduct" || kind === "abduct") && (
                  <>
                    {rail(root, l.knee, 7, steel)}
                    {rail(
                      [
                        l.knee[0] + s * (kind === "adduct" ? -7 : 7),
                        37,
                        l.knee[2],
                      ],
                      [
                        l.knee[0] + s * (kind === "adduct" ? -7 : 7),
                        57,
                        l.knee[2],
                      ],
                      8,
                      pad,
                    )}
                  </>
                )}
                {(kind === "smith" || kind === "calf") && (
                  <>
                    {rail([s * 45, 3, 0], [s * 45, 185, 0], 5)}
                    {rail([s * 45, 3, 0], [0, 3, tower], 5)}
                    {rail(
                      [0, chest[1] + 4, 0],
                      [s * 55, chest[1] + 4, 0],
                      4,
                      pad,
                    )}
                    {dot([s * 45, chest[1] + 4, 0], 8, pad)}
                    {dot([s * 45, chest[1] + 4, 0], 3, blue)}
                  </>
                )}
              </G>
            );
          })}
        </>
      )}
    </G>
  );
  const [far, near] = depth > 0 ? [right, left] : [left, right];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 300 240">
      <Defs>
        {[
          ["working", "#80C5FF", "#2477CF"],
          ["resting", "#E7EDF4", "#AEBED1"],
        ].map(([id, start, end]) => (
          <LinearGradient key={id} id={id} x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0" stopColor={start} />
            <Stop offset="1" stopColor={end} />
          </LinearGradient>
        ))}
      </Defs>
      <Ellipse
        cx={150}
        cy={floor + 2}
        rx={mat ? 125 : 95}
        ry={11}
        fill="#EAF0F6"
      />
      <Ellipse cx={150} cy={floor + 2} rx={52} ry={6} fill="#DDE6F0" />
      {gear}
      {arm(far)}
      {leg(far)}
      {leg(near)}
      {trunk}
      {arm(near)}
    </Svg>
  );
}
