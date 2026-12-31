import {
  ChartNoAxesColumn,
  HeartPulse,
  CalendarDays,
  RefreshCw,
  ShieldCheck,
  Zap,
} from "lucide-react-native";
import React, { useState } from "react";
import { Text } from "./Type";
import { View, Platform, Linking, Pressable } from "react-native";
import type { PurchasesPackage } from "react-native-purchases";
import { type Cloud } from "./cloud";
import { ui, Action } from "./ui";
import { palette as c } from "./theme";
const storeKey =
  Platform.OS === "ios"
    ? process.env.EXPO_PUBLIC_RC_APPLE
    : Platform.OS === "android"
      ? process.env.EXPO_PUBLIC_RC_GOOGLE
      : undefined;
export function Subscription({ cloud, mode }: { cloud: Cloud; mode?: string }) {
  const [packages, list] = useState<PurchasesPackage[]>([]),
    [busy, wait] = useState(false),
    [status, notify] = useState("");
  const title =
    mode === "Restore"
      ? "Restore access"
      : mode === "Subscription"
        ? "Your subscription"
        : mode === "Offer"
          ? "Member offers"
          : "Gym Buddy Plus";
  async function refresh() {
    wait(true);
    try {
      notify(
        (await cloud.refreshAccess())
          ? "Plus verified. Your benefits are active."
          : "No verified subscription yet. Check again after store processing.",
      );
    } catch {
      notify("Unable to check access. Retry when online.");
    } finally {
      wait(false);
    }
  }
  const Mark =
    mode === "Restore"
      ? RefreshCw
      : mode === "Subscription"
        ? ShieldCheck
        : Zap;
  const header = (
    <>
      <View
        style={{
          padding: 15,
          backgroundColor: c.raised,
          borderRadius: 8,
          gap: 5,
        }}
      >
        <View style={[ui.row, { justifyContent: "flex-start" }]}>
          <Mark size={18} color={c.accent} />
          <Text style={[ui.small, { color: c.accent }]}>MEMBERSHIP</Text>
        </View>
        <Text style={ui.head}>{title}</Text>
      </View>
      <Text style={ui.label}>{cloud.plus ? "Plus active" : "Free plan"}</Text>
      <Text style={ui.body}>
        {mode === "Restore"
          ? "Use the store account that made the purchase. Restoring does not charge you."
          : mode === "Offer"
            ? "Only eligible offers returned by your store are shown."
            : mode === "Subscription"
              ? "Manage renewal or cancellation from the store account used to subscribe."
              : "See four weeks of training trends, review recovery and import selected health data."}
      </Text>
      {mode && mode !== "Restore" && (
        <View style={{ gap: 10, paddingVertical: 6 }}>
          {(
            [
              [ChartNoAxesColumn, "Four-week training trends"],
              [CalendarDays, "Personal set targets"],
              [HeartPulse, "Health imports on mobile"],
            ] as const
          ).map(([Icon, name]) => (
            <View key={name} style={[ui.row, { justifyContent: "flex-start" }]}>
              <Icon size={20} color={c.blue} />
              <Text style={{ flex: 1 }}>{name}</Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
  if (!storeKey)
    return (
      <View style={ui.box}>
        {header}
        <Text style={ui.small}>
          {mode === "Offer"
            ? "No store offers available."
            : "Purchases and restores require the configured iOS or Android app."}
        </Text>
        <Action
          light
          label="Check account access"
          disabled={busy}
          onPress={refresh}
        />
        {!!status && (
          <Text accessibilityLiveRegion="polite" style={ui.label}>
            {status}
          </Text>
        )}
      </View>
    );
  async function run(
    action: "offers" | "restore" | "buy",
    offer?: PurchasesPackage,
  ) {
    if (!storeKey || busy) return;
    wait(true);
    notify("");
    try {
      const { default: store } = await import("react-native-purchases");
      const appUserID = cloud.session.member;
      if (!(await store.isConfigured()))
        store.configure({ apiKey: storeKey, appUserID });
      else if ((await store.getAppUserID()) !== appUserID)
        await store.logIn(appUserID);
      if ((await store.getAppUserID()) !== appUserID) throw Error();
      if (action === "offers") {
        const offerings = await store.getOfferings();
        const current =
          mode === "Offer" ? offerings.all["exit_offer"] : offerings.current;
        const available = [current?.monthly, current?.annual].filter(
          (p): p is PurchasesPackage => !!p,
        );
        list(available);
        if (!available.length)
          notify("No subscriptions available in this store.");
        return;
      }
      if (action === "restore") await store.restorePurchases();
      else if (offer) await store.purchasePackage(offer);
      await refresh();
    } catch {
      notify(
        "Store request cancelled or unavailable. No access changes were made here.",
      );
    } finally {
      wait(false);
    }
  }
  const button = (label: string, fn: () => void) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      disabled={busy}
      onPress={fn}
      style={{ backgroundColor: c.raised, padding: 16, borderRadius: 20 }}
    >
      <Text style={{ color: c.text, fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: 9,
        padding: 18,
        gap: 10,
      }}
    >
      {header}
      <Text>
        Recovery adjustments. Your subscription renews automatically at the
        displayed rate until cancelled in your store account.
      </Text>
      {mode !== "Restore" &&
        !cloud.plus &&
        button("See store prices", () => run("offers"))}
      {mode !== "Restore" &&
        !cloud.plus &&
        packages.map((p) =>
          button(
            p.product.priceString +
              (p.packageType === "MONTHLY" ? " per month" : " per year"),
            () => run("buy", p),
          ),
        )}
      {button("Check account access", refresh)}
      {button("Restore from store", () => run("restore"))}
      {button("Manage subscriptions", () =>
        Linking.openURL(
          Platform.OS === "ios"
            ? "https://apps.apple.com/account/subscriptions"
            : "https://play.google.com/store/account/subscriptions",
        ).catch(() => notify("Open subscriptions in your store account.")),
      )}
      <Text accessibilityLiveRegion="polite">
        {busy ? "Contacting store…" : status}
      </Text>
    </View>
  );
}
