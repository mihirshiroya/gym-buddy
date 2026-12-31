import { screening } from "../../packages/safety";
import type { Exercise } from "../../packages/contracts/catalogue";
import type { Profile } from "../../packages/engine";
import type { Screen } from "../../packages/safety";
import Storage from "./cache";
import * as Secure from "expo-secure-store";
import { randomUUID } from "expo-crypto";
import { Platform } from "react-native";

export const demo = process.env.EXPO_PUBLIC_DEMO === "1";
export const base = demo
  ? undefined
  : process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") ||
    (Platform.OS === "web" ? window.location.origin : undefined);
export type Session = { member: string; token: string; expiresAt: number };
export type Consent = {
  version: 1;
  training: boolean;
  nutrition: boolean;
  health: boolean;
  analytics: boolean;
};
type Event = { key: string; kind: string; data: unknown };
type Snapshot = {
  holds: string[];
  member: string;
  consent: Consent;
  plus: boolean;
  plusUntil: number;
  catalogue: Exercise[];
  workouts: unknown[];
  foods: unknown[];
  kitchen: unknown;
  profile: unknown;
};
type Cache = {
  holds?: string[];
  values: Record<string, string>;
  queue: Event[];
  consent: Consent;
  plus: boolean;
  plusUntil: number;
  catalogue: Exercise[];
};
const authKey = "gym-buddy.session";
export const kitchenKey = "gym-buddy.kitchen";
const logs = "gym-buddy.demo.v1",
  food = "gym-buddy.habits";
export const uid = randomUUID;
export async function remember(session?: Session) {
  if (Platform.OS === "web") {
    if (session) sessionStorage.setItem(authKey, JSON.stringify(session));
    else sessionStorage.removeItem(authKey);
  } else if (session)
    await Secure.setItemAsync(authKey, JSON.stringify(session));
  else await Secure.deleteItemAsync(authKey);
}
export async function recall(): Promise<Session | null> {
  const value =
    Platform.OS === "web"
      ? sessionStorage.getItem(authKey)
      : await Secure.getItemAsync(authKey);
  const saved = JSON.parse(value ?? "null");
  if (saved && !(saved.expiresAt > Date.now())) {
    await remember();
    return null;
  }
  return saved;
}
export class ApiError extends Error {
  constructor(public status: number) {
    super("Request failed");
  }
}
export async function api<T>(
  path: string,
  session?: Session,
  body?: unknown,
  method = body ? "POST" : "GET",
  key = uid(),
): Promise<T> {
  if (
    !base ||
    (!/^https:\/\//.test(base) &&
      !/^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?$/.test(base))
  )
    throw new Error("Use HTTPS");
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(base + "/v1/" + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": key,
        ...(session ? { Authorization: "Bearer " + session.token } : {}),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) throw new ApiError(response.status);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
export class Cloud {
  private cache!: Cache;
  private serial = Promise.resolve();
  private flushing?: Promise<void>;
  private closed = false;
  constructor(
    readonly session: Session,
    readonly status: (message: string) => void,
  ) {}
  get prefix() {
    return "gym-buddy.cache." + this.session.member;
  }
  get consent() {
    return this.cache.consent;
  }
  get holds() {
    return this.cache.holds ?? ["Refresh online to check training status"];
  }
  get catalogue() {
    return this.cache.catalogue ?? [];
  }
  async screen(answers: Screen, profile: Profile) {
    const key = uid();
    await this.write((next) => {
      if (screening(answers) !== "clear") next.holds = [...this.holds, key];
      next.queue.push({
        kind: "screen",
        key,
        data: { answers, profile },
      });
    });
    this.retry();
  }
  get plus() {
    return this.cache.plus && this.cache.plusUntil > Date.now();
  }
  async verifySync() {
    await this.flush();
    const snapshot = await api<Snapshot>("sync", this.session);
    if (this.closed || snapshot.member !== this.session.member || this.pending)
      throw Error();
    this.status("Synced");
    return {
      workouts: snapshot.workouts.length,
      entries: snapshot.foods.length,
    };
  }
  async refreshAccess() {
    const access = await api<{ plus: boolean; plusUntil: number }>(
      "entitlements",
      this.session,
    );
    if (typeof access.plus !== "boolean" || !Number.isFinite(access.plusUntil))
      throw Error();
    await this.write((next) => {
      next.plus = access.plus;
      next.plusUntil = access.plusUntil;
    });
    return this.plus;
  }
  get pending() {
    return this.cache.queue.length;
  }
  private write(change: (next: Cache) => void) {
    const task = this.serial.then(async () => {
      if (this.closed) throw Error();
      const next = {
        ...this.cache,
        values: { ...this.cache.values },
        queue: [...this.cache.queue],
      };
      change(next);
      await Storage.setItem(this.prefix, JSON.stringify(next));
      this.cache = next;
    });
    this.serial = task.catch(() => {});
    return task;
  }
  async init() {
    const raw = await Storage.getItem(this.prefix);
    if (raw) this.cache = JSON.parse(raw);
    try {
      let data = await api<Snapshot>("sync", this.session);
      if (data.member !== this.session.member) throw new ApiError(401);
      if (this.cache?.queue.length) {
        await this.write((c) => {
          c.consent = data.consent;
          c.queue = c.queue.filter(
            (e) =>
              e.kind === "remove" ||
              (["food", "kitchen"].includes(e.kind)
                ? data.consent.nutrition
                : data.consent.training),
          );
        });
        if (this.pending) {
          await this.flush();
          data = await api<Snapshot>("sync", this.session);
        }
      }
      if (data.member !== this.session.member) throw new ApiError(401);
      const draft =
        data.consent.training && this.cache?.values[logs + ".draft"];
      this.cache = {
        values: {
          [logs]: JSON.stringify(data.workouts),
          [food]: JSON.stringify(data.foods),
          [kitchenKey]: JSON.stringify(data.kitchen),
          [logs + ".profile"]: JSON.stringify(data.profile),
          ...(draft ? { [logs + ".draft"]: draft } : {}),
        },
        queue: [],
        consent: data.consent,
        holds: data.holds,
        plus: data.plus,
        plusUntil: data.plusUntil,
        catalogue: data.catalogue,
      };
      await this.write(() => {});
      this.status("Synced");
    } catch (e) {
      if (!raw || e instanceof ApiError) throw e;
      this.status("Offline");
    }
  }
  async getItem(k: string) {
    await this.serial;
    return this.cache.values[k] ?? null;
  }
  async removeItem(k: string) {
    await this.write((next) => {
      delete next.values[k];
    });
  }
  async setItem(k: string, value: string) {
    await this.write((next) => {
      if (k === logs || k === food) {
        const kind = k === logs ? "workout" : "food";
        const before: { id: string }[] = JSON.parse(next.values[k] ?? "[]"),
          after: { id: string }[] = JSON.parse(value);
        const oldIds = new Set(before.map((i) => i.id)),
          now = new Set(after.map((i) => i.id));
        for (const { id, ...data } of after)
          if (!oldIds.has(id)) next.queue.push({ key: id, kind, data });
        const ids = before.filter((i) => !now.has(i.id)).map((i) => i.id);
        while (ids.length)
          next.queue.push({
            kind: "remove",
            key: uid(),
            data: { kind, ids: ids.splice(0, 500) },
          });
      } else if (k === kitchenKey)
        next.queue.push({
          kind: "kitchen",
          key: uid(),
          data: JSON.parse(value),
        });
      else if (k === logs + ".profile")
        next.queue.push({
          kind: "profile",
          key: uid(),
          data: JSON.parse(value),
        });
      next.values[k] = value;
      if (k === logs) delete next.values[logs + ".draft"];
    });
    if (this.pending) this.retry();
  }
  private adjustments = new Map<string, { reduce: boolean; reason: string }>();
  async report(kind: "pain" | "readiness", data: unknown) {
    const key = uid();
    await this.write((c) => {
      if (kind === "pain") {
        const p = data as Pick<Screen, "severity" | "sudden" | "limited">;
        if (p.severity >= 4 || p.sudden || p.limited)
          c.holds = [...this.holds, key];
      }
      c.queue.push({ key, kind, data });
    });
    await this.flush().catch(() => {});
    const result = this.adjustments.get(key);
    this.adjustments.delete(key);
    return result;
  }
  retry() {
    void this.flush().catch(() => {});
  }
  async flush() {
    if (this.flushing) return this.flushing;
    this.flushing = this.drain().finally(() => {
      this.flushing = undefined;
    });
    return this.flushing;
  }
  private async drain() {
    await this.serial;
    if (!this.pending || this.closed) return;
    this.status("Syncing");
    try {
      while (this.pending && !this.closed) {
        const { kind, key, data } = this.cache.queue[0];
        const response = await api<{
          adjustment?: { reduce: boolean; reason: string };
        }>("sync", this.session, { kind, data }, "POST", key);
        if (response.adjustment) {
          this.adjustments.clear();
          this.adjustments.set(key, response.adjustment);
        }
        await this.write((next) => {
          next.queue = next.queue.filter((e) => e.key !== key);
        });
      }
      this.status("Synced");
    } catch (e) {
      this.status(
        e instanceof ApiError
          ? e.status === 401
            ? "Sign in again"
            : "Sync blocked"
          : "Offline",
      );
      throw e;
    }
  }
  async markRevoked() {
    await this.write((c) => {
      c.consent = { ...c.consent, health: false };
    });
  }
  async changeConsent(next: Consent) {
    await api("consent", this.session, next);
    await this.write((cache) => {
      cache.consent = next;
      if (!next.training) delete cache.values[logs + ".draft"];
      cache.queue = cache.queue.filter(
        (e) =>
          e.kind === "remove" ||
          (["food", "kitchen"].includes(e.kind)
            ? next.nutrition
            : next.training),
      );
    });
  }
  async close(remove = false) {
    if (!remove) {
      try {
        await this.flush();
        await api("auth/logout", this.session, undefined, "POST");
      } catch (e) {
        if (!(e instanceof ApiError && e.status === 401)) throw e;
      }
    } else await api("account", this.session, undefined, "DELETE");
    this.closed = true;
    await this.serial;
    await remember();
    if (remove || !this.pending) await Storage.removeItem(this.prefix);
  }
}
