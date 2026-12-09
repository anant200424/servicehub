import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'sh_access_token';
const REFRESH_TOKEN_KEY = 'sh_refresh_token';
const USER_KEY = 'sh_user_data';

const getWebStorage = (): Storage | null => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    const g = globalThis as unknown as { localStorage?: Storage };
    if (g && g.localStorage) {
      return g.localStorage;
    }
  } catch {}
  return null;
};

export async function saveAuthTokens(accessToken: string, refreshToken: string) {
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  } catch {
    const storage = getWebStorage();
    if (storage) {
      try {
        storage.setItem(ACCESS_TOKEN_KEY, accessToken);
        storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      } catch {}
    }
  }
}

export async function getAccessToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  } catch {
    const storage = getWebStorage();
    if (storage) {
      try {
        return storage.getItem(ACCESS_TOKEN_KEY);
      } catch {}
    }
    return null;
  }
}

export async function getRefreshToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  } catch {
    const storage = getWebStorage();
    if (storage) {
      try {
        return storage.getItem(REFRESH_TOKEN_KEY);
      } catch {}
    }
    return null;
  }
}

export async function saveUser(user: any) {
  try {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  } catch {
    const storage = getWebStorage();
    if (storage) {
      try {
        storage.setItem(USER_KEY, JSON.stringify(user));
      } catch {}
    }
  }
}

export async function getUser(): Promise<any | null> {
  try {
    const data = await SecureStore.getItemAsync(USER_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    const storage = getWebStorage();
    if (storage) {
      try {
        const data = storage.getItem(USER_KEY);
        return data ? JSON.parse(data) : null;
      } catch {}
    }
    return null;
  }
}

export async function clearAuth() {
  try {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
  } catch {
    const storage = getWebStorage();
    if (storage) {
      try {
        storage.removeItem(ACCESS_TOKEN_KEY);
        storage.removeItem(REFRESH_TOKEN_KEY);
        storage.removeItem(USER_KEY);
      } catch {}
    }
  }
}
