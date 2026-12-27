import React, { useEffect, useState } from "react";
import { View, Text, Pressable, Image, Share, Platform } from "react-native";
import {
  RefreshCw,
  House,
  Dumbbell,
  ScanLine,
  Salad,
  ChartNoAxesColumn,
  Bell,
  CalendarDays,
  Plus,
  Zap,
  Droplets,
  UserRound,
  Play,
  ChevronRight,
  ArrowLeft,
  BookOpen,
  Utensils,
  HeartPulse,
  ShieldCheck,
  CloudOff,
  MessageCircle,
  Settings,
  Share2,
  History,
  Activity,
} from "lucide-react-native";
import Svg, { Rect } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { ui, art, Action, Tile } from "./ui";
import { palette as c } from "./theme";
import { totals } from "../../packages/engine/food";
import { habitKey, type Item } from "./Habits";
import { kitchenKey, type Cloud } from "./cloud";
import Local from "./local";
export type Go = (screen: string) => void;
export const tabs = ["Today", "Workout", "Quick add", "Discover", "Progress"];
export function Dock({ screen, go }: { screen: string; go: Go }) {
  return (
    <View
      style={[
        ui.row,
        {
          backgroundColor: c.ink,
          paddingVertical: 10,
          paddingHorizontal: 12,
          gap: 0,
        },
      ]}
    >
      {tabs.map((n, i) => {
        const I = [House, Dumbbell, ScanLine, Salad, ChartNoAxesColumn][i];
        return (
          <Pressable
            key={n}
            accessibilityRole="tab"
            accessibilityLabel={n}
            accessibilityState={{ selected: screen === n }}
            onPress={() => go(n)}
            style={[
              ui.icon,
              {
                width: 54,
                height: 52,
                backgroundColor: i === 2 ? c.lime : "transparent",
              },
            ]}
          >
            <I
              color={i === 2 ? c.ink : screen === n ? c.lime : "white"}
              size={24}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
export function Head({
  screen,
  go,
  back,
}: {
  screen: string;
  go: Go;
  back: () => void;
}) {
  const main = tabs.includes(screen) && screen !== "Quick add",
    L = main ? CalendarDays : ArrowLeft,
    R = screen === "Today" ? Bell : UserRound;
  return (
    <View style={ui.row}>
      <Pressable
        accessibilityRole="button"
        style={ui.icon}
        accessibilityLabel={main ? "Calendar" : "Back"}
        onPress={() => (main ? go("Calendar") : back())}
      >
        <L color={c.ink} size={21} />
      </Pressable>
      <Text style={[ui.label, { flex: 1, textAlign: "center" }]}>
        {(
          {
            Today: "Dashboard",
            Workout: "Training",
            Habits: "Journal",
            Plan: "Edit plan",
            Recovery: "Readiness",
            Privacy: "Data and reminders",
            Library: "Exercises",
            Move: "Session",
            Feedback: "Session review",
          } as Record<string, string>
        )[screen] ?? screen}
      </Text>
      <Pressable
        accessibilityRole="button"
        style={ui.icon}
        accessibilityLabel={screen === "Today" ? "Notifications" : "Profile"}
        onPress={() => go(screen === "Today" ? "Notifications" : "Profile")}
      >
        <R color={c.ink} size={21} />
      </Pressable>
    </View>
  );
}
export function Energy({
  items,
  day,
  go,
  goal,
}: {
  items: Item[];
  day: string;
  go: Go;
  goal?: number;
}) {
  const sum = totals(items);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open journal"
        onPress={() => go("Habits")}
        style={{ aspectRatio: 340 / 193, width: "100%" }}
      >
        <Svg viewBox="0 0 340 193" width="100%" height="100%">
          {Array.from({ length: 14 }, (_, i) => (
            <Rect
              key={i}
              x={155}
              y={5}
              width={30}
              height={58}
              rx={10}
              transform={"rotate(" + (-91 + i * 14) + " 170 172)"}
              fill={
                goal && i < Math.round((sum.kcal * 14) / goal)
                  ? c.lime
                  : "#e8e3d8"
              }
            />
          ))}
        </Svg>
        <View
          style={{
            position: "absolute",
            bottom: 3,
            alignSelf: "center",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Zap color={c.lime} fill={c.lime} size={17} />
          <Text style={ui.small}>{day}</Text>
          <Text style={[ui.head, { fontSize: 26 }]}>
            {Math.round(sum.kcal)} kcal
          </Text>
          <Text style={[ui.small, { color: "#a6461c" }]}>
            {goal ? "Goal " + goal + " kcal" : "Labelled meals"}
          </Text>
        </View>
      </Pressable>
      <View style={[ui.box, ui.row]}>
        {[
          ["Protein", sum.proteinG],
          ["Carbs", sum.carbsG],
          ["Fat", sum.fatG],
        ].map(([key, v]) => (
          <View key={key} style={{ flex: 1, gap: 4 }}>
            <Text style={ui.small}>{key}</Text>
            <Text style={ui.label}>{Math.round(+v)} g</Text>
            <View
              style={{ height: 5, backgroundColor: "#ebe8e1", borderRadius: 5 }}
            >
              <View
                style={{
                  backgroundColor: c.lime,
                  borderRadius: 5,
                  height: 5,
                  width: ((100 * +v) /
                    Math.max(1, sum.proteinG + sum.carbsG + sum.fatG) +
                    "%") as `${number}%`,
                }}
              />
            </View>
          </View>
        ))}
      </View>
    </>
  );
}
export function WorkoutCard({
  minutes,
  goal,
  start,
  title,
}: {
  minutes: number;
  goal: string;
  start: () => void;
  title: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={start}
      style={{
        borderRadius: 24,
        overflow: "hidden",
        backgroundColor: c.ink,
        minHeight: 155,
      }}
    >
      <Image
        source={goal === "strength" ? art.gym : art.run}
        style={{ position: "absolute", width: "76%", height: "100%", right: 0 }}
      />
      <LinearGradient
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        colors={["#191713", "#191713dd", "#19171318"]}
        style={{ padding: 17, gap: 7, flex: 1, justifyContent: "center" }}
      >
        <Text
          style={[ui.small, { color: c.iris, letterSpacing: 1, fontSize: 11 }]}
        >
          TODAY’S WORKOUT
        </Text>
        <Text
          style={[
            ui.head,
            { fontSize: 25, lineHeight: 27, width: "60%", color: "white" },
          ]}
        >
          {goal === "strength"
            ? "Upper body strength"
            : goal === "mobility"
              ? "Gentle mobility"
              : "Steady cardio"}
        </Text>
        <Text style={{ color: "white" }}>{minutes} min</Text>
        <Text style={[ui.label, { color: c.lime }]}>{title}</Text>
        <View
          style={[
            ui.icon,
            {
              position: "absolute",
              bottom: 15,
              right: 15,
              borderRadius: 30,
              backgroundColor: c.lime,
            },
          ]}
        >
          <Play fill={c.ink} color={c.ink} size={19} />
        </View>
      </LinearGradient>
    </Pressable>
  );
}
export function Daily({
  day,
  go,
  cloud,
  children,
  goal,
}: {
  day: string;
  go: Go;
  cloud?: Cloud;
  children: React.ReactNode;
  goal?: number;
}) {
  const [entries, show] = useState<Item[]>([]),
    [error, warn] = useState(false);
  const [target, update] = useState(goal);
  useEffect(() => {
    if (!cloud || cloud.consent.nutrition)
      (cloud ?? Local)
        .getItem(kitchenKey)
        .then((v) => update(JSON.parse(v ?? "null")?.goal))
        .catch(() => warn(true));
  }, [cloud]);
  const enabled = !cloud || cloud.consent.nutrition;
  useEffect(() => {
    if (enabled)
      (cloud ?? Local)
        .getItem(habitKey)
        .then((raw) =>
          show(
            (JSON.parse(raw ?? "[]") as Item[]).filter((x) => x.day === day),
          ),
        )
        .catch(() => warn(true));
  }, [day, enabled, cloud]);
  const glasses = entries.filter(
    (i) => i.name === "Water" && i.portion === "250 ml",
  ).length;
  return (
    <>
      {enabled && !error ? (
        <Energy items={entries} day={day} go={go} goal={target} />
      ) : (
        <Tile
          label={error ? "Journal unavailable" : "Enable journal in settings"}
          icon={Utensils}
          onPress={() => go("Privacy")}
        />
      )}
      <Pressable
        accessibilityLabel="Add entry"
        accessibilityRole="button"
        onPress={() => go("Quick add")}
        style={{
          backgroundColor: "#e9e5db",
          borderRadius: 16,
          alignItems: "center",
          padding: 11,
        }}
      >
        <Plus color={c.ink} />
      </Pressable>
      {children}
      {enabled && (
        <Tile
          label="Hydration"
          icon={Droplets}
          sub={glasses * 250 + " ml today"}
          onPress={() => go("Water")}
        />
      )}
    </>
  );
}
export function Shortcuts({
  name,
  go,
  cloud,
  days,
  mins,
}: {
  name: string;
  go: Go;
  cloud?: Cloud;
  days: number;
  mins: number;
}) {
  const [feedback, say] = useState("");
  const link = (
    label: string,
    to: string,
    icon = ChevronRight,
    sub?: string,
  ) => <Tile label={label} onPress={() => go(to)} icon={icon} sub={sub} />;
  switch (name) {
    case "Quick add":
      return (
        <>
          {link("Scan a meal", "Meal scan", ScanLine)}
          {link("Log food", "Add food", Utensils)}
          {link("Add water", "Water", Droplets)}
          {link("Start a workout", "Workout", Dumbbell)}
          {cloud?.consent.training &&
            link("Recovery check-in", "Recovery", HeartPulse)}
          {link("Habits", "Habits", BookOpen)}
        </>
      );
    case "Notifications":
      return (
        <>
          {link("Workout reminders", "Reminders", Bell)}
          {link("Your weekly review", "Weekly review", ChartNoAxesColumn)}
          {link("Next workout", "Workout", Dumbbell)}
          {link(
            "Sync status",
            "Offline",
            CloudOff,
            cloud ? cloud.pending + " pending changes" : "Local session",
          )}
        </>
      );
    case "Profile":
      return (
        <>
          {link("Edit plan", "Plan", Dumbbell)}
          {link("Reminders", "Reminders", Bell)}
          {link("Health connections", "Health data", HeartPulse)}
          {link("Data and reminders", "Privacy", ShieldCheck)}
          {link(
            cloud?.plus ? "Manage Plus" : "Explore Plus",
            cloud?.plus ? "Subscription" : "Plus",
            Zap,
          )}
          {link("Help & support", "Support", MessageCircle)}
          {link("Account access", "Privacy", Settings)}
        </>
      );
    case "Support":
      return (
        <>
          {link("Emergency guidance", "Emergency", HeartPulse)}
          {link("Sync troubleshooting", "Offline", CloudOff)}
          {link("Restore purchases", "Restore", RefreshCw)}
          {link("Contact options", "Privacy", MessageCircle)}
        </>
      );
    case "Offline":
      return (
        <>
          <Text style={ui.title}>{cloud?.pending ?? 0} pending</Text>
          <Text style={ui.body}>
            {cloud
              ? "Keep this device connected until all changes have synced."
              : "Sign in to sync across devices."}
          </Text>
          {cloud && (
            <Action
              label="Retry sync"
              onPress={() =>
                cloud
                  .flush()
                  .then(() => say("Synced"))
                  .catch(() => say("Check your connection and try again."))
              }
            />
          )}
          <Text>{feedback}</Text>
        </>
      );
    case "Share": {
      const message =
        "Gym Buddy · " +
        days +
        " active days and " +
        mins +
        " minutes this week";
      return (
        <>
          <View style={[ui.box, { backgroundColor: c.lime }]}>
            <Dumbbell />
            <Text style={ui.title}>{message}</Text>
          </View>
          <Text style={ui.body}>Only this summary will be shared.</Text>
          <Action
            label={Platform.OS === "web" ? "Copy summary" : "Share milestone"}
            onPress={async () => {
              try {
                if (Platform.OS === "web") {
                  await navigator.clipboard.writeText(message);
                  say("Copied");
                } else await Share.share({ message });
              } catch {
                say("Could not share. Select the text to copy it.");
              }
            }}
          />
          <Text selectable>{feedback ? message + " · " + feedback : ""}</Text>
        </>
      );
    }
    default:
      return (
        <>
          {link("Session history", "History", History)}
          {link("Weekly review", "Weekly review", CalendarDays)}
          {link("Training trends", cloud?.plus ? "Trends" : "Plus", Activity)}
          {link("Share a milestone", "Share", Share2)}
          {link("Account & settings", "Profile", Settings)}
        </>
      );
  }
}
