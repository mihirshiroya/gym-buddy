import persistent from "@react-native-async-storage/async-storage";
import { demo } from "./cloud";

// Unauthenticated previews never open a member cache or the persistent demo store.
const memory = new Map<string, string>();
export function clearGuest() {
  memory.clear();
}
const guest = {
  async getItem(k: string) {
    return memory.get(k) ?? null;
  },
  async setItem(k: string, v: string) {
    memory.set(k, v);
  },
  async removeItem(k: string) {
    memory.delete(k);
  },
  async multiGet(keys: string[]) {
    return keys.map((k) => [k, memory.get(k) ?? null] as const);
  },
  async multiRemove(keys: string[]) {
    keys.forEach((k) => memory.delete(k));
  },
};
export default demo ? persistent : guest;
