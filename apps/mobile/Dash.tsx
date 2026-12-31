import { Intro } from "./ui";
import React, { useEffect, useState } from "react";
import { Text } from "./Type";
import { View, Pressable, Image, Share, Platform } from "react-native";
import {
  RefreshCw,
  House,
  Dumbbell,
  CirclePlus,
  ScanLine,
  Compass,
  CircleUserRound,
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
import { Energy } from "./Energy";
import { LinearGradient } from "expo-linear-gradient";
import { ui, art, Action, Tile } from "./ui";
import { palette as c } from "./theme";

import { habitKey, type Item } from "./Habits";
import { kitchenKey, type Cloud } from "./cloud";
import Local from "./local";
export type Go = (screen: string) => void;
export const tabs = ["Today", "Workout", "Quick add", "Discover", "Progress"];
export function Dock({ screen, go }: { screen: string; go: Go }) {
  const current =
    (
      {
        Library: "Workout",
        Details: "Workout",
        Plan: "Workout",
        Adapt: "Workout",
        Recovery: "Workout",
        History: "Progress",
        Trends: "Progress",
        "Weekly review": "Progress",
        Complete: "Progress",
        Habits: "Discover",
        "Add food": "Discover",
        "Meal scan": "Discover",
        Water: "Discover",
      } as Record<string, string>
    )[screen] ?? screen;
  return (
    <View
      style={[
        ui.row,
        {
          paddingHorizontal: 6,
          paddingVertical: 9,
          borderTopColor: c.line,
          borderTopWidth: 1,
          backgroundColor: c.surface,
          gap: 0,
        },
      ]}
    >
      {tabs.map((n, i) => {
        const Icon = [House, Dumbbell, CirclePlus, Compass, CircleUserRound][i];
        const active = current === n;
        const tint = active ? c.accent : c.text;
        return (
          <Pressable
            key={n}
            accessibilityRole="tab"
            accessibilityLabel={n}
            accessibilityState={{ selected: active }}
            onPress={() => go(n)}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              minHeight: 52,
              opacity: pressed ? 0.62 : 1,
            })}
          >
            <>
              <Icon size={24} strokeWidth={active ? 1.9 : 1.4} color={tint} />
              <Text
                style={{
                  marginTop: 4,
                  color: tint,
                  fontSize: 11,
                  fontFamily: active ? "Bold" : "Regular",
                }}
              >
                {["Today", "Train", "Log", "Discover", "Profile"][i]}
              </Text>
              <View
                style={{
                  backgroundColor: active ? c.accent : "transparent",
                  height: 2,
                  width: 24,
                  marginTop: 3,
                }}
              />
            </>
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
  status,
}: {
  status: string;
  screen: string;
  go: Go;
  back: () => void;
}) {
  const main = tabs.includes(screen) && screen !== "Quick add",
    L = ArrowLeft,
    R = screen === "Today" ? Bell : UserRound;
  if (main)
    return (
      <View
        style={[
          ui.row,
          {
            paddingVertical: 12,
            paddingHorizontal: 16,
            marginHorizontal: -12,
            marginTop: -12,
            backgroundColor: c.surface,
          },
        ]}
      >
        <View style={{ flex: 1, gap: 3 }}>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => go("Offline")}
            style={{
              flexDirection: "row",
              gap: 6,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <Text
              style={[
                ui.small,
                { color: c.accent, fontSize: 11, letterSpacing: 1.1 },
              ]}
            >
              GYM BUDDY
            </Text>
            <View
              style={{
                width: 4,
                height: 4,
                backgroundColor: status === "Synced" ? c.accent : c.muted,
                borderRadius: 4,
              }}
            />
            <Text style={[ui.small, { fontSize: 11 }]}>{status}</Text>
          </Pressable>
          <Text
            accessibilityRole="header"
            style={[ui.title, { fontSize: 27, lineHeight: 31 }]}
          >
            {screen === "Today"
              ? "Today"
              : screen === "Workout"
                ? "Training profile"
                : screen === "Progress"
                  ? "Profile"
                  : screen}
          </Text>
        </View>
        <Pressable
          style={[ui.icon, { borderRadius: 9 }]}
          accessibilityLabel="Calendar"
          accessibilityRole="button"
          onPress={() => go("Calendar")}
        >
          <CalendarDays color={c.text} size={19} />
        </Pressable>
        <Pressable
          style={[ui.icon, { borderRadius: 9 }]}
          accessibilityRole="button"
          accessibilityLabel={screen === "Today" ? "Notifications" : "Profile"}
          onPress={() => go(screen === "Today" ? "Notifications" : "Profile")}
        >
          <R color={c.text} size={20} />
        </Pressable>
      </View>
    );
  return (
    <View
      style={[
        ui.row,
        {
          backgroundColor: c.surface,
          marginHorizontal: -12,
          marginTop: -12,
          padding: 12,
          borderBottomWidth: 1,
          borderBottomColor: c.line,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        style={ui.icon}
        accessibilityLabel="Back"
        onPress={back}
      >
        <L color={c.text} size={21} />
      </Pressable>
      <Text
        accessibilityRole="header"
        style={[ui.head, { flex: 1, textAlign: "center", fontSize: 18 }]}
      >
        {(
          {
            Profile: "Account & settings",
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
        <R color={c.text} size={21} />
      </Pressable>
    </View>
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
        borderRadius: 9,
        overflow: "hidden",
        backgroundColor: c.surface,
        borderWidth: 1,
        borderColor: c.line,
        minHeight: 192,
      }}
    >
      <Image
        source={goal === "strength" ? art.gym : art.run}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          right: 0,
        }}
      />
      <LinearGradient
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        colors={["#131418", "#131418CB", "#13141825"]}
        style={{ padding: 17, gap: 7, flex: 1, justifyContent: "center" }}
      >
        <Text
          style={[
            ui.small,
            { color: "#FFBACA", letterSpacing: 1, fontSize: 11 },
          ]}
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
            ? "Strength training"
            : goal === "mobility"
              ? "Gentle mobility"
              : "Steady cardio"}
        </Text>
        <Text style={{ color: "white" }}>{minutes} min</Text>
        <View
          style={{
            alignSelf: "flex-start",
            borderRadius: 32,
            paddingHorizontal: 20,
            paddingVertical: 12,
            backgroundColor: c.accent,
            marginTop: 7,
          }}
        >
          <Text style={[ui.label, { color: c.onAccent }]}>{title}</Text>
        </View>
        <View
          style={[
            ui.icon,
            {
              position: "absolute",
              bottom: 15,
              right: 15,
              borderRadius: 30,
              backgroundColor: "#ffffffef",
            },
          ]}
        >
          <Play fill={c.accent} color={c.accent} size={19} />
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
      {children}
      <View style={ui.row}>
        <Text style={ui.head}>Nutrition</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => go("Discover")}
          style={{ paddingVertical: 10 }}
        >
          <Text style={[ui.label, { color: c.accent }]}>Find recipes</Text>
        </Pressable>
      </View>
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
          backgroundColor: c.raised,
          borderRadius: 9,
          alignItems: "center",
          padding: 11,
        }}
      >
        <Plus color={c.text} />
      </Pressable>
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
  useEffect(() => say(""), [name]);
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
          <Intro title="Quick actions" section="Training and nutrition" />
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
          <Intro title="Updates" section="Your week" />
          {link("Workout reminders", "Reminders", Bell)}
          {link("Your weekly review", "Weekly review", CircleUserRound)}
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
          <Intro title="Account settings" section="Gym Buddy" />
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
          <Intro title="How can we help?" section="Support" />
          {link("Emergency guidance", "Emergency", HeartPulse)}
          {link("Sync troubleshooting", "Offline", CloudOff)}
          {link("Restore purchases", "Restore", RefreshCw)}
          {link("Contact options", "Privacy", MessageCircle)}
        </>
      );
    case "Offline":
      return (
        <>
          <Intro
            section="Sync status"
            title={(cloud?.pending ?? 0) + " pending"}
          />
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
                  .verifySync()
                  .then(({ workouts, entries }) =>
                    say(
                      "Server records · " +
                        workouts +
                        " workouts · " +
                        entries +
                        " journal entries",
                    ),
                  )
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
        (days === 1 ? " active day and " : " active days and ") +
        mins +
        (mins === 1 ? " minute this week" : " minutes this week");
      return (
        <>
          <View style={[ui.box, { backgroundColor: c.shade }]}>
            <Dumbbell color={c.accent} />
            <Text style={ui.small}>WEEKLY HIGHLIGHT</Text>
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
