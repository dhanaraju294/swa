// Storage adapters for the games engine. The React Native import is isolated
// here so every other engine module stays pure (and jest-safe).

import type { KeyValueStore } from './types';

class AsyncStorageStore implements KeyValueStore {
  async get(key: string): Promise<string | null> {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    return AsyncStorage.getItem(key);
  }

  async set(key: string, value: string): Promise<void> {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.setItem(key, value);
  }

  async delete(key: string): Promise<void> {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.removeItem(key);
  }
}

export function makeDeviceStore(): KeyValueStore {
  return new AsyncStorageStore();
}

export function makeMemoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    async get(key) {
      return map.get(key) ?? null;
    },
    async set(key, value) {
      map.set(key, value);
    },
    async delete(key) {
      map.delete(key);
    },
  };
}
