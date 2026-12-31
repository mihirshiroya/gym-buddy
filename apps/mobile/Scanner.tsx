import { Intro } from "./ui";
import React, { useEffect, useState } from "react";
import { Text } from "./Type";
import { Image } from "react-native";
import { Action, ui } from "./ui";
import { api, ApiError, type Cloud } from "./cloud";
import type { Portion } from "../../packages/contracts/recipes";
export function Scanner({
  cloud,
  onParts,
}: {
  cloud?: Cloud;
  onParts: (items: Portion[]) => void;
}) {
  const [provider, configure] = useState<string | null>(null),
    [jpeg, preview] = useState(""),
    [busy, wait] = useState(false),
    [message, say] = useState("");
  useEffect(() => {
    if (cloud)
      api<{ provider: string | null }>("meals/vision", cloud.session)
        .then((data) => configure(data.provider))
        .catch(() => configure(null));
  }, [cloud]);
  async function photo(camera: boolean) {
    try {
      wait(true);
      say("");
      const picker = await import("expo-image-picker");
      if (camera && !(await picker.requestCameraPermissionsAsync()).granted) {
        say("Allow camera access or choose an image.");
        return;
      }
      const selected = await (
        camera ? picker.launchCameraAsync : picker.launchImageLibraryAsync
      )({ mediaTypes: ["images"], exif: false });
      if (selected.canceled) return;
      const asset = selected.assets[0];
      const { manipulateAsync, SaveFormat } =
        await import("expo-image-manipulator");
      const result = await manipulateAsync(
        asset.uri,
        [
          {
            resize:
              asset.width > asset.height ? { width: 448 } : { height: 448 },
          },
        ],
        { base64: true, compress: 0.52, format: SaveFormat.JPEG },
      );
      if (!result.base64 || result.base64.length > 90000) throw Error();
      preview(result.base64);
    } catch {
      say(
        "Could not prepare that photo. Try another or enter ingredients below.",
      );
    } finally {
      wait(false);
    }
  }
  async function scan() {
    if (!provider || !cloud || !jpeg) return;
    wait(true);
    try {
      const result = await api<{ parts: Portion[] }>(
        "meals/vision",
        cloud.session,
        { provider, jpeg, consent: true },
      );
      if (!result.parts.length) {
        say("No matching ingredients. Enter them below.");
        return;
      }
      onParts(result.parts);
      preview("");
      say("Review each suggested weight. Nothing has been logged yet.");
    } catch (e) {
      say(
        e instanceof ApiError && e.status === 429
          ? "Daily scan limit reached."
          : "Scan unavailable. Enter ingredients manually.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Intro section="Food journal" title="Scan your plate" />
      {jpeg ? (
        <>
          <Image
            source={{ uri: "data:image/jpeg;base64," + jpeg }}
            style={{ width: "100%", height: 245, borderRadius: 9 }}
          />
          {provider && (
            <>
              <Text style={ui.body}>
                Send this food photo to {provider} for ingredient estimates?
                Avoid faces and private details. Gym Buddy records the request
                time and provider. Provider retention rules apply. Estimates
                replace the list below.
              </Text>
              <Action
                label="Send photo for analysis"
                onPress={scan}
                disabled={busy}
              />
            </>
          )}
          <Action
            label="Discard photo"
            light
            onPress={() => preview("")}
            disabled={busy}
          />
        </>
      ) : (
        <>
          <Text style={ui.body}>
            {provider
              ? "Select a food photo to review before sending."
              : "Automatic recognition is offline. Use a photo as a local reference and add ingredients below."}
          </Text>
          <Action
            label="Take photo"
            disabled={busy}
            onPress={() => photo(true)}
          />
          <Action
            label="Choose photo"
            disabled={busy}
            light
            onPress={() => photo(false)}
          />
        </>
      )}
      {(busy || !!message) && (
        <Text accessibilityLiveRegion="polite">
          {busy ? "Working…" : message}
        </Text>
      )}
    </>
  );
}
