import React, { useEffect, useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  ScrollView,
  SafeAreaView,
  Switch,
  View,
} from "react-native";
import {
  api,
  ApiError,
  base,
  demo,
  Cloud,
  recall,
  remember,
  type Session,
} from "./cloud";
import App from "./App";
import { palette as c } from "./theme";
import Runner from "./Runner";
export function Connect() {
  const [cloud, set] = useState<Cloud>(),
    [status, notify] = useState(""),
    [busy, wait] = useState(true),
    [error, warn] = useState("");
  const [joining, join] = useState(false),
    [handle, name] = useState(""),
    [password, secret] = useState(""),
    [dob, birth] = useState(""),
    [training, train] = useState(false),
    [nutrition, food] = useState(false);
  async function enter(session: Session) {
    const client = new Cloud(session, notify);
    await client.init();
    await remember(session);
    set(client);
    secret("");
    birth("");
    warn("");
  }
  useEffect(() => {
    if (!base) return;
    recall()
      .then((s) => s && enter(s))
      .catch(() => warn("Please sign in again."))
      .finally(() => wait(false));
  }, []);
  useEffect(() => {
    if (!cloud) return;
    const timer = setInterval(() => {
      if (cloud.pending) cloud.retry();
    }, 20000);
    return () => clearInterval(timer);
  }, [cloud]);
  useEffect(() => {
    if (!cloud) return;
    function expire() {
      void remember().catch(() => {});
      set(undefined);
      join(false);
      warn(
        "Please sign in again. Unsynced entries are reserved for this account.",
      );
    }
    if (status === "Sign in again") {
      expire();
      return;
    }
    const timer = setTimeout(
      expire,
      Math.max(0, cloud.session.expiresAt - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [cloud, status]);
  async function submit() {
    wait(true);
    warn("");
    try {
      const body = {
        handle,
        password,
        ...(joining
          ? {
              dob,
              consent: {
                version: 1,
                training,
                nutrition,
                analytics: false,
                health: false,
              },
            }
          : {}),
      };
      await enter(
        await api<Session>(
          joining ? "auth/register" : "auth/login",
          undefined,
          body,
        ),
      );
    } catch (e) {
      const code = e instanceof ApiError ? e.status : 0;
      warn(
        code === 403
          ? "Registration is for adults aged 18 or older."
          : code === 409
            ? "Choose another username."
            : code === 401
              ? "Check your username and password."
              : code === 400
                ? "Check the required format for each field."
                : "Connection failed. Try again.",
      );
    } finally {
      wait(false);
    }
  }
  if (demo) return <App />;
  if (!base)
    return (
      <SafeAreaView>
        <Text>
          Configure EXPO_PUBLIC_API_URL with the HTTPS API origin and rebuild.
        </Text>
      </SafeAreaView>
    );
  if (cloud)
    return (
      <App
        cloud={cloud}
        status={status}
        exit={() => {
          set(undefined);
          name("");
          train(false);
          food(false);
          join(false);
        }}
      />
    );
  const field = {
    padding: 16,
    borderRadius: 18,
    backgroundColor: "white",
    fontSize: 16,
    color: c.ink,
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          width: "100%",
          maxWidth: 480,
          alignSelf: "center",
          padding: 24,
          gap: 14,
        }}
      >
        <View
          style={{
            backgroundColor: c.iris,
            borderRadius: 32,
            flexDirection: "row",
            alignItems: "center",
            padding: 18,
          }}
        >
          <Text
            style={{ fontSize: 36, fontWeight: "900", flex: 1, color: c.ink }}
          >
            Gym{"\n"}Buddy
          </Text>
          <View style={{ width: "46%", height: 138 }}>
            <Runner />
          </View>
        </View>
        <Text style={{ fontSize: 26, fontWeight: "800" }}>
          {joining ? "Create account" : "Welcome back"}
        </Text>
        <TextInput
          accessibilityLabel="Username"
          placeholder="Username"
          autoCapitalize="none"
          autoCorrect={false}
          style={field}
          value={handle}
          onChangeText={name}
        />
        <TextInput
          accessibilityLabel="Password"
          placeholder="Password"
          autoCapitalize="none"
          secureTextEntry
          style={field}
          value={password}
          onChangeText={secret}
        />
        {joining && (
          <>
            <Text>
              Use 4–32 letters, numbers or underscores for your username and
              15–128 characters for your password.
            </Text>
            <TextInput
              accessibilityLabel="Date of birth"
              placeholder="Date of birth · YYYY-MM-DD"
              style={field}
              value={dob}
              onChangeText={birth}
            />
            <Text>
              Adults only. Your birth date is checked and discarded. Choose what
              to store on the server and in this device’s local cache.
            </Text>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <Switch
                accessibilityLabel="Training consent"
                value={training}
                onValueChange={train}
              />
              <Text>Workouts and preferences</Text>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <Switch
                accessibilityLabel="Journal consent"
                value={nutrition}
                onValueChange={food}
              />
              <Text>Food and water journal</Text>
            </View>
          </>
        )}
        {!!error && <Text accessibilityRole="alert">{error}</Text>}
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={submit}
          style={{ padding: 18, borderRadius: 28, backgroundColor: c.ink }}
        >
          <Text
            style={{
              color: c.lime,
              textAlign: "center",
              fontWeight: "800",
              fontSize: 17,
            }}
          >
            {busy ? "Connecting…" : joining ? "Register" : "Sign in"}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => {
            join(!joining);
            warn("");
          }}
          style={{ padding: 14 }}
        >
          <Text style={{ textAlign: "center", fontWeight: "700" }}>
            {joining ? "Back to sign in" : "Create account"}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
