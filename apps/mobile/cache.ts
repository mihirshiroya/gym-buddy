import * as SQLite from "expo-sqlite";
import * as Secure from "expo-secure-store";
import { getRandomBytesAsync } from "expo-crypto";

async function open() {
  const keyName = "gym-buddy.db-key";
  let key = await Secure.getItemAsync(keyName);
  if (!key) {
    key = Array.from(await getRandomBytesAsync(32), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    await Secure.setItemAsync(keyName, key, {
      keychainAccessible: Secure.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  if (!/^[0-9a-f]{64}$/.test(key)) throw Error("Invalid device key");
  const db = await SQLite.openDatabaseAsync("gym-buddy.db");
  try {
    await db.execAsync(`PRAGMA key = "x'${key}'"`);
    const version = await db.getFirstAsync<{ cipher_version: string }>(
      "PRAGMA cipher_version",
    );
    if (!version?.cipher_version) throw Error("SQLCipher build required");
    await db.execAsync(
      "PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS cache (id TEXT PRIMARY KEY, value TEXT NOT NULL)",
    );
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}
let instance: ReturnType<typeof open> | undefined;
function database() {
  return (instance ??= open().catch((error) => {
    instance = undefined;
    throw error;
  }));
}
export default {
  async getItem(key: string) {
    return (
      (
        await (
          await database()
        ).getFirstAsync<{ value: string }>(
          "SELECT value FROM cache WHERE id=?",
          key,
        )
      )?.value ?? null
    );
  },
  async setItem(key: string, value: string) {
    await (
      await database()
    ).runAsync("INSERT OR REPLACE INTO cache VALUES(?,?)", key, value);
  },
  async removeItem(key: string) {
    await (await database()).runAsync("DELETE FROM cache WHERE id=?", key);
  },
};
