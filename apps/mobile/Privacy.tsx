import { Intro } from "./ui";
import { ui, Action } from "./ui";
import { kitchenKey } from "./cloud";
import { Imports } from "./Imports";
import { Subscription } from "./Subscription";
import { api, type Cloud } from "./cloud";
import React, { useState } from "react";
import { Text, TextInput } from "./Type";
import { View, Pressable, Platform, Share, Linking } from "react-native";
import Storage from "./local";
import { habitKey } from "./Habits";
import { reminder } from "./reminder";
import { palette as c } from "./theme";
export function Privacy({
  cloud,
  exit,
  prefix,
  done,
}: {
  cloud?: Cloud;
  exit?: () => void;
  prefix: string;
  done: () => void;
}) {
  const [exporting, review] = useState(false);
  const [status, notify] = useState(""),
    [confirm, ask] = useState(false),
    [busy, disable] = useState(false);
  const [password, secret] = useState(""),
    [code, showCode] = useState("");
  const support = process.env.EXPO_PUBLIC_SUPPORT_URL;
  const keys = [
    kitchenKey,
    prefix,
    prefix + ".draft",
    prefix + ".profile",
    habitKey,
  ];
  const action = (label: string, fn: () => Promise<void>) => (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      style={{ backgroundColor: c.raised, padding: 16, borderRadius: 9 }}
      onPress={async () => {
        disable(true);
        try {
          await fn();
        } catch {
          notify("Action failed. Please try again.");
        } finally {
          disable(false);
        }
      }}
    >
      <Text style={{ color: c.text, fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
  async function toggle(purpose: "training" | "nutrition" | "analytics") {
    if (!cloud) return;
    const updated = { ...cloud.consent, [purpose]: !cloud.consent[purpose] };
    await cloud.changeConsent(updated);
    notify("Updated");
  }
  async function exportData() {
    if (cloud) await cloud.flush();
    const message = JSON.stringify(
      cloud
        ? await api("privacy/export", cloud.session)
        : Object.fromEntries(
            (await Storage.multiGet(keys)).map(([k, v]) => [
              k,
              JSON.parse(v ?? "null"),
            ]),
          ),
      null,
      2,
    );
    if (Platform.OS === "web") {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([message], { type: "application/json" }),
      );
      a.download = "gym-buddy.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } else await Share.share({ message });
  }
  if (exporting)
    return (
      <View style={ui.box}>
        <Text style={ui.small}>PRIVATE COPY</Text>
        <Text style={ui.title}>Export your data</Text>
        <Text style={ui.body}>
          The file can include workouts, meal history, health imports and safety
          reports. Keep your copy private. Unsynced drafts stay on this device.
        </Text>
        {action("Download or share JSON", exportData)}
        <Action light label="Back to privacy" onPress={() => review(false)} />
        <Text accessibilityRole="alert">{status}</Text>
      </View>
    );
  if (confirm)
    return (
      <View style={[ui.box, { borderColor: c.warning }]}>
        <Text style={[ui.label, { color: c.warning }]}>Permanent removal</Text>
        <Text style={ui.title}>
          {cloud ? "Delete account?" : "Clear local data?"}
        </Text>
        <Text style={ui.body}>
          {cloud
            ? "This permanently deletes your Gym Buddy records and ends active sessions. Manage your store subscription separately. This cannot be undone."
            : "This clears your local workouts, journal, plan and saved recipes. This cannot be undone."}
        </Text>
        {action(
          confirm
            ? "Confirm permanent removal"
            : cloud
              ? "Delete account"
              : "Erase all local data",
          async () => {
            await reminder(null).catch(() => {});
            if (cloud) {
              await cloud.close(true);
              exit?.();
              return;
            }
            await Storage.multiRemove(keys);
            done();
          },
        )}
        <Action
          disabled={busy}
          light
          label={cloud ? "Keep account" : "Keep data"}
          onPress={() => ask(false)}
        />
        <Text accessibilityRole="alert">{status}</Text>
      </View>
    );
  return (
    <>
      <Intro section="Privacy controls" title="Your data" />
      <Text>
        {cloud
          ? "Server exports contain account entries. Drafts stay on this device. Native storage uses SQLCipher. Web changes must sync before closing this tab."
          : "Local entries stay on this device. Guest entries clear on exit or reload."}{" "}
        Keep your copy private.
      </Text>
      {action(cloud ? "Export account" : "Export local data", async () =>
        review(true),
      )}
      {cloud && (
        <>
          <Text>
            {cloud.plus ? "Plus" : "Free"} · {cloud.pending} pending changes
          </Text>
          <Subscription cloud={cloud} />
          <Imports cloud={cloud} />
          {action(
            cloud.consent.training
              ? "Withdraw training consent"
              : "Allow training",
            () => toggle("training"),
          )}
          {action(
            cloud.consent.nutrition
              ? "Withdraw journal consent"
              : "Allow journal",
            () => toggle("nutrition"),
          )}
          <Text>
            Optional usage analytics record when you open your plan, library or
            settings. Events are linked to your account and contain no health
            values or typed text. Withdrawal deletes these events.
          </Text>
          {action(
            cloud.consent.analytics
              ? "Withdraw analytics and delete events"
              : "Allow usage analytics",
            () => toggle("analytics"),
          )}
          {support?.startsWith("https://") &&
            action("Contact support", () => Linking.openURL(support))}
          {action("Sync now", async () => {
            await cloud.flush();
            notify("Synced");
          })}
          <Text style={{ fontWeight: "800" }}>Account recovery</Text>
          <Text>
            Enter your current password to replace any previous code. Save the
            new code privately. It works once.
          </Text>
          <TextInput
            secureTextEntry
            accessibilityLabel="Current password"
            placeholder="Current password"
            value={password}
            onChangeText={secret}
            style={{ padding: 16, backgroundColor: c.canvas, borderRadius: 14 }}
          />
          {action("Create recovery code", async () => {
            showCode("");
            secret("");
            const data = await api<{ code: string }>(
              "auth/backup",
              cloud.session,
              { password },
            );
            showCode(data.code);
          })}
          {!!code && (
            <>
              <Text selectable accessibilityLabel="One-time code">
                {code}
              </Text>
              {action("Hide code", async () => showCode(""))}
            </>
          )}
          {action("Sign out", async () => {
            await reminder(null).catch(() => {});
            await cloud.close();
            exit?.();
          })}
        </>
      )}
      <View
        style={{
          padding: 18,
          gap: 12,
          borderRadius: 9,
          backgroundColor: c.surface,
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "800" }}>
          One daily reminder
        </Text>
        <Text>Off by default · device time · native app only</Text>
        {[9, 18, null].map((hour) => (
          <View key={String(hour)}>
            {action(hour ? hour + ":00 daily" : "Turn off", async () =>
              notify(await reminder(hour)),
            )}
          </View>
        ))}
      </View>
      <Text accessibilityLiveRegion="polite">{status}</Text>
      {action(cloud ? "Delete account" : "Erase all local data", async () =>
        ask(true),
      )}
    </>
  );
}
