import React from "react";
import Svg, { Circle, Path, G } from "react-native-svg";
import { palette as c } from "./theme";
export default function Runner() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 240 256">
      <Circle cx="137" cy="128" r="98" fill="#daeafa" />
      <Path
        fill="#191a1d"
        d="M47 17l4 15 14 4-14 4-4 15-4-15-14-4 14-4zM213 90l3 11 11 3-11 3-3 11-3-11-11-3 11-3z"
      />
      <G
        stroke={c.text}
        strokeWidth={3}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <Path d="M5 122h39 M18 112h34 M58 216h37" />
        <Path
          fill={c.text}
          d="M128 50Q111 12 84 35T41 37Q63 87 95 54Q107 44 128 58"
        />
        <Path
          fill="#ed405b"
          d="M121 51l-11 21 23 13 8-18q14 6 16-12l6-2-7-12-4-12-29 3z"
        />
        <Path
          fill={c.text}
          d="M157 33q-19 1-22 15-11-9-8 5l-9 3q-20-24 7-36 22-8 32 13z"
        />
        <Path d="M148 44v2" />
        <Path
          fill="#ed405b"
          d="M124 89l27 28q7 5 16-3l32-39q11-9 5-17l-7-5-7 6-1 11-30 23-19-25z"
        />
        <Path
          fill={c.text}
          d="M69 125Q47 143 63 163l67 27 23 37 19-10-17-48-42-30z"
        />
        <Path fill={c.accent} d="M153 222l19-9q7 13 29 16l1 10-43-1z" />
        <Path
          fill={c.text}
          d="M75 124q-4 50 47 32l46-17-36 50 16 11q72-64 52-84-12-16-91 3z"
        />
        <Path stroke="#889466" fill="none" d="M95 160q22 3 73-21l-24 33" />
        <Path fill={c.accent} d="M134 185l16 14-12 14 6 19-7 6-25-32z" />
        <Path
          fill="#ed405b"
          d="M100 65L55 74 24 114l-2 16 10 2 8-14 28-27 32 2z"
        />
        <Path
          fill={c.accent}
          d="M113 60l-34 4 1 33 12-2-31 35q20 13 54 8l23-38q11-8 1-26z"
        />
        <Path fill={c.text} d="M107 80l10 8-16 6 4-7-6-3z" />
        <Path fill="none" d="M75 128l25-6M134 222l-9-10M166 233h31" />
      </G>
    </Svg>
  );
}
