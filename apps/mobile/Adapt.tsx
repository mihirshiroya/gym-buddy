import { Intro } from "./ui";
import React, { useState } from "react";
import { Text } from "./Type";
import { View } from "react-native";
import { House, Dumbbell, Activity, HeartPulse } from "lucide-react-native";
import { Tile, Action, ui } from "./ui";
import { Options } from "./Kitchen";

const setups = [
  { name: "Home · no equipment", icon: House, equipment: ["none"] },
  { name: "Home · bands", icon: Activity, equipment: ["none", "band"] },
  { name: "Gym · weights", icon: Dumbbell, equipment: ["none", "weights"] },
  { name: "Gym · machines", icon: Dumbbell, equipment: ["none", "machine"] },
];

export function Adapt({
  minutes,
  equipment,
  apply,
  check,
  pain,
}: {
  minutes: number;
  equipment: string[];
  apply: (minutes: number, equipment: string[]) => void;
  check?: () => void;
  pain: () => void;
}) {
  const [duration, time] = useState(minutes);
  const [gear, choose] = useState(equipment);
  return (
    <>
      <Intro section="Adjust workout" title="Make it fit" />
      <Text style={ui.body}>
        Choose the time and equipment for this workout. Your saved plan stays
        the same.
      </Text>
      <Options
        options={[10, 20, 30, 45].map((n) => n + " min")}
        selected={duration + " min"}
        select={(s) => time(parseInt(s, 10))}
      />
      {setups.map(({ name, icon, equipment: items }) => (
        <Tile
          key={name}
          label={name}
          icon={icon}
          selected={
            items.length === gear.length && items.every((v) => gear.includes(v))
          }
          onPress={() => choose(items)}
        />
      ))}
      {check && (
        <Tile label="Low energy or sore?" icon={HeartPulse} onPress={check} />
      )}
      <Action
        label="See adjusted workout"
        onPress={() => apply(duration, gear)}
      />
      <Text style={ui.label}>Short sessions</Text>
      <View style={ui.row}>
        {[3, 6, 9].map((n) => (
          <View key={n} style={{ flex: 1 }}>
            <Action light label={n + " min"} onPress={() => apply(n, gear)} />
          </View>
        ))}
      </View>
      <Action light label="Stop and check pain" onPress={pain} />
    </>
  );
}
