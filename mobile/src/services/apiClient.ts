import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { getAccessToken, getRefreshToken, saveAuthTokens, clearAuth } from './secureStore';

// Active Public HTTP/2 Cloudflare Tunnel URL for Cellular 5G / Remote Phone Access
export const ACTIVE_TUNNEL_URL = 'https://suite-companies-talked-easter.trycloudflare.com/api/v1';

// Session-level cache of the confirmed working base URL
let cachedWorkingBaseUrl: string | null = null;

/**
 * Return all potential base URLs in prioritized order:
 * 1. Confirmed working URL in this session (if already validated)
 * 2. Active Cloudflare Public HTTPS Tunnel (accessible on both 5G Cellular & Wi-Fi)
 * 3. EXPO_PUBLIC_API_URL environment variable
 * 4. Dynamically extracted Expo Metro Host IP (for physical devices on same Wi-Fi)
 * 5. Workstation LAN IP (172.16.1.7:5000)
 * 6. Android Emulator loopback (10.0.2.2:5000) / Localhost
 */
export function getCandidateBaseUrls(): string[] {
  const candidates: string[] = [];

  // 1. Session-cached working URL
  if (cachedWorkingBaseUrl) {
    candidates.push(cachedWorkingBaseUrl);
  }

  // 2. Active Cloudflare Tunnel
  if (ACTIVE_TUNNEL_URL) {
    const tunnel = ACTIVE_TUNNEL_URL.trim().replace(/\/+$/, '');
    if (!candidates.includes(tunnel)) {
      candidates.push(tunnel);
    }
  }

  // 3. Explicit env variable
  if (process.env.EXPO_PUBLIC_API_URL) {
    const envUrl = process.env.EXPO_PUBLIC_API_URL.trim().replace(/\/+$/, '');
    if (envUrl && !candidates.includes(envUrl)) {
      candidates.push(envUrl);
    }
  }

  // 4. Dynamic Expo Host IP from Metro bundler
  try {
    const hostUri =
      Constants.expoConfig?.hostUri ||
      (Constants.manifest2 as any)?.extra?.expoGo?.debuggerHost ||
      (Constants.manifest as any)?.debuggerHost;
    if (hostUri) {
      const host = hostUri.split(':')[0];
      if (host && host !== 'localhost' && !host.endsWith('.exp.direct')) {
        const lanUrl = `http://${host}:5000/api/v1`;
        if (!candidates.includes(lanUrl)) {
          candidates.push(lanUrl);
        }
      }
    }
  } catch (_) {}

  // 5. Workstation LAN IP fallback
  const workstationLan = 'http://172.16.1.7:5000/api/v1';
  if (!candidates.includes(workstationLan)) {
    candidates.push(workstationLan);
  }

  // 6. Emulator / Localhost fallback
  const localUrl = Platform.OS === 'android' ? 'http://10.0.2.2:5000/api/v1' : 'http://localhost:5000/api/v1';
  if (!candidates.includes(localUrl)) {
    candidates.push(localUrl);
  }

  return candidates;
}

// Auto-resolve base API URL
export function getApiBaseUrl(): string {
  if (cachedWorkingBaseUrl) return cachedWorkingBaseUrl;
  const candidates = getCandidateBaseUrls();
  return candidates[0] || ACTIVE_TUNNEL_URL;
}

export async function mobileApiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: { code: string; message: string } }> {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const candidates = getCandidateBaseUrls();

  const token = await getAccessToken();
  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Bypass-Tunnel-Reminder': 'true',
    'x-client-type': 'mobile',
  };
  if (token) {
    baseHeaders['Authorization'] = `Bearer ${token}`;
  }

  // Merge custom headers
  if (options.headers) {
    if (options.headers instanceof Headers) {
      options.headers.forEach((val, key) => {
        baseHeaders[key] = val;
      });
    } else if (Array.isArray(options.headers)) {
      options.headers.forEach(([key, val]) => {
        baseHeaders[key] = val;
      });
    } else {
      Object.assign(baseHeaders, options.headers);
    }
  }

  let lastError: any = null;

  // Try candidate URLs until one connects successfully
  for (let i = 0; i < candidates.length; i++) {
    const baseUrl = candidates[i];
    const url = `${baseUrl}${cleanEndpoint}`;

    const controller = new AbortController();
    // 15s timeout for primary/cached URL, 6s for quick fallback probes
    const timeoutDuration = (baseUrl === cachedWorkingBaseUrl || i === 0) ? 15000 : 6000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutDuration);

    try {
      const response = await fetch(url, {
        ...options,
        headers: baseHeaders,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      // Server was reached successfully - remember this working URL for subsequent calls
      cachedWorkingBaseUrl = baseUrl;

      const result = await response.json().catch(() => ({
        success: false,
        error: { code: 'PARSE_ERROR', message: 'Failed to parse server response' },
      }));

      // Auto-refresh token if expired
      if (response.status === 401 && result.error?.code === 'TOKEN_EXPIRED') {
        const refreshToken = await getRefreshToken();
        if (refreshToken) {
          const refreshRes = await fetch(`${baseUrl}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Bypass-Tunnel-Reminder': 'true' },
            body: JSON.stringify({ refreshToken }),
          });
          const refreshData = await refreshRes.json();

          if (refreshData.success && refreshData.data?.accessToken) {
            await saveAuthTokens(refreshData.data.accessToken, refreshData.data.refreshToken);
            baseHeaders['Authorization'] = `Bearer ${refreshData.data.accessToken}`;
            const retryRes = await fetch(url, { ...options, headers: baseHeaders });
            return await retryRes.json();
          } else {
            await clearAuth();
          }
        }
      }

      return result;
    } catch (err: any) {
      clearTimeout(timeoutId);
      lastError = err;
      // If currently cached URL failed, clear cache so alternatives are probed
      if (cachedWorkingBaseUrl === baseUrl) {
        cachedWorkingBaseUrl = null;
      }
      // If there are more candidates, seamlessly try the next one
      continue;
    }
  }

  const isTimeout = lastError?.name === 'AbortError' || String(lastError?.message).includes('canceled');
  return {
    success: false,
    error: {
      code: isTimeout ? 'TIMEOUT_ERROR' : 'NETWORK_ERROR',
      message: isTimeout
        ? `Server connection timed out (${getApiBaseUrl()}). Please check internet or retry.`
        : lastError?.message || 'Could not connect to ServiceHub backend server.',
    },
  };
}

