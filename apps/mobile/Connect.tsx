import { Intro } from "./ui";
import Local, { clearGuest } from "./local";
import type { Exercise } from "../../packages/contracts/catalogue";
import React, { useEffect, useState } from "react";
import { Text, TextInput } from "./Type";
import {
  Pressable,
  ScrollView,
  SafeAreaView,
  StatusBar,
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
import { Welcome } from "./Welcome";
import type { Profile } from "../../packages/engine";
import { useFonts } from "expo-font";
import DMSans_400Regular from "./art/DMSans_400Regular.ttf";
import DMSans_700Bold from "./art/DMSans_700Bold.ttf";
import { ui } from "./ui";
export function Connect() {
  const [fonts, fontError] = useFonts({
    Regular: DMSans_400Regular,
    Bold: DMSans_700Bold,
  });
  const [guest, explore] = useState<Exercise[]>();
  const [intro, welcome] = useState(true),
    [plan, preview] = useState<Profile>();
  const [cloud, set] = useState<Cloud>(),
    [status, notify] = useState(""),
    [busy, wait] = useState(true),
    [error, warn] = useState("");
  const [reset, recover] = useState(false),
    [code, setCode] = useState("");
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
    welcome(false);
    preview(undefined);
    set(client);
    setCode("");
    recover(false);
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
              profile: training ? plan : undefined,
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
          reset ? "auth/recover" : joining ? "auth/register" : "auth/login",
          undefined,
          reset ? { handle, password, code: code.trim() } : body,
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
              ? reset
                ? "Check your username and recovery code."
                : "Check your username and password."
              : code === 400
                ? "Check the required format for each field."
                : "Connection failed. Try again.",
      );
    } finally {
      wait(false);
    }
  }
  if (!fonts && !fontError) return null;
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
  if (guest)
    return (
      <App
        guest={guest}
        exit={() => {
          clearGuest();
          explore(undefined);
          preview(undefined);
          welcome(true);
          join(false);
        }}
      />
    );
  if (intro && !busy)
    return (
      <Welcome
        finish={(p) => {
          preview(p);
          join(!!p);
          welcome(false);
        }}
      />
    );
  const field = {
    padding: 16,
    borderRadius: 8,
    borderColor: c.line,
    borderWidth: 1,
    backgroundColor: c.surface,
    fontSize: 16,
    color: c.text,
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.canvas }}>
      <StatusBar barStyle="dark-content" backgroundColor={c.canvas} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          width: "100%",
          maxWidth: 480,
          alignSelf: "center",
          padding: 14,
          gap: 11,
        }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            welcome(true);
            secret("");
            recover(false);
          }}
        >
          <Text style={ui.label}>← Gym Buddy</Text>
        </Pressable>
        <Intro
          section={
            reset
              ? "Account recovery"
              : joining
                ? "Your profile"
                : "Member access"
          }
          title={
            reset
              ? "Reset password"
              : joining
                ? "Create account"
                : "Welcome back"
          }
        />
        <Text style={ui.label}>Username</Text>
        <TextInput
          accessibilityLabel="Username"
          placeholder="Username"
          autoCapitalize="none"
          autoCorrect={false}
          style={field}
          value={handle}
          onChangeText={name}
        />
        <Text style={ui.label}>{reset ? "New password" : "Password"}</Text>
        <TextInput
          accessibilityLabel="Password"
          placeholder={reset ? "New password" : "Password"}
          autoCapitalize="none"
          secureTextEntry
          style={field}
          value={password}
          onChangeText={secret}
        />
        {reset && (
          <>
            <Text>
              Use your saved one-time code and a new password of 15–128
              characters. This signs out all other sessions.
            </Text>
            <TextInput
              style={field}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel="Recovery code"
              placeholder="Recovery code"
              value={code}
              onChangeText={setCode}
            />
          </>
        )}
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
                trackColor={{ false: c.line, true: c.accent }}
                thumbColor={c.text}
                ios_backgroundColor={c.line}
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
                trackColor={{ false: c.line, true: c.accent }}
                thumbColor={c.text}
                ios_backgroundColor={c.line}
                accessibilityLabel="Journal consent"
                value={nutrition}
                onValueChange={food}
              />
              <Text>Food and water journal</Text>
            </View>
          </>
        )}
        {joining && plan && !reset && (
          <View style={ui.box}>
            <Text style={ui.small}>
              Try this plan without an account. Entries stay in memory until
              exit or reload. No account sync.
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              style={{ padding: 12 }}
              onPress={async () => {
                wait(true);
                warn("");
                try {
                  const moves = await api<Exercise[]>("preview/exercises");
                  clearGuest();
                  await Local.setItem(
                    "gym-buddy.demo.v1.profile",
                    JSON.stringify(plan),
                  );
                  name("");
                  secret("");
                  birth("");
                  train(false);
                  food(false);
                  explore(moves);
                } catch {
                  warn("Could not load the exercise library. Try again.");
                } finally {
                  wait(false);
                }
              }}
            >
              <Text style={ui.label}>Continue as guest</Text>
            </Pressable>
          </View>
        )}
        {!!error && <Text accessibilityRole="alert">{error}</Text>}
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={submit}
          style={{ padding: 18, borderRadius: 8, backgroundColor: c.accent }}
        >
          <Text
            style={{
              color: c.onAccent,
              textAlign: "center",
              fontWeight: "800",
              fontSize: 17,
            }}
          >
            {busy
              ? "Connecting…"
              : reset
                ? "Reset and sign in"
                : joining
                  ? "Register"
                  : "Sign in"}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => {
            secret("");
            setCode("");
            if (reset) recover(false);
            else join(!joining);
            warn("");
          }}
          style={{ padding: 14 }}
        >
          <Text style={{ textAlign: "center", fontWeight: "700" }}>
            {joining || reset ? "Back to sign in" : "Create account"}
          </Text>
        </Pressable>
        {!reset && !joining && (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            style={{ padding: 14 }}
            onPress={() => {
              secret("");
              warn("");
              recover(true);
            }}
          >
            <Text style={{ textAlign: "center" }}>Use recovery code</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
