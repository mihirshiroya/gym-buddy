import React, { useState } from "react";
import { View, Text, Platform, Linking, Pressable } from "react-native";
import type { PurchasesPackage } from "react-native-purchases";
import { api, type Cloud } from "./cloud";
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
  if (!storeKey)
    return (
      <View
        style={{
          padding: 16,
          gap: 10,
          borderRadius: 20,
          backgroundColor: c.iris,
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: "700" }}>Gym Buddy Plus</Text>
        <Text>
          Training trends, recovery insights and health imports.{" "}
          {mode === "Offer"
            ? "No store offers available."
            : "Purchases and restores require a configured native store."}
        </Text>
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
      const { plus } = await api<{ plus: boolean }>(
        "entitlements",
        cloud.session,
      );
      notify(
        plus
          ? "Plus verified. Reopen the app to refresh."
          : "No verified subscription yet. Check again after store processing.",
      );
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
      style={{ backgroundColor: c.ink, padding: 16, borderRadius: 20 }}
    >
      <Text style={{ color: c.paper, fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
  return (
    <View
      style={{
        backgroundColor: c.lime,
        borderRadius: 24,
        padding: 18,
        gap: 10,
      }}
    >
      <Text style={{ fontSize: 22, fontWeight: "800" }}>Gym Buddy Plus</Text>
      <Text>
        Recovery adjustments. Your subscription renews automatically at the
        displayed rate until cancelled in your store account.
      </Text>
      {!cloud.plus && button("See store prices", () => run("offers"))}
      {packages.map((p) =>
        button(
          p.product.priceString +
            (p.packageType === "MONTHLY" ? " per month" : " per year"),
          () => run("buy", p),
        ),
      )}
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
