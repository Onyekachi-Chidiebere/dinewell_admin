import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { showError, showSuccess } from '@/utils/toast';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface PlatformSettings {
  customerEarnRate: number;
  customerRedeemRate: number;
  merchantBillingRate: number;
  debtLimitUsd: number;
  updatedAt?: string;
}

interface UsePlatformSettingsReturn {
  settings: PlatformSettings | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  save: (updates: Partial<PlatformSettings>) => Promise<boolean>;
}

export const usePlatformSettings = (): UsePlatformSettingsReturn => {
  const { getAccessToken } = useAuth();
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authHeaders = useCallback(async () => {
    const token = await getAccessToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, [getAccessToken]);

  const refresh = useCallback(async () => {
    if (!API_BASE_URL) {
      setError('API URL not configured');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/settings/platform`, {
        headers: await authHeaders(),
      });
      setSettings(response.data.data);
    } catch (err: any) {
      const message = err.response?.data?.error || err.message || 'Failed to load settings';
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  const save = async (updates: Partial<PlatformSettings>): Promise<boolean> => {
    if (!API_BASE_URL) {
      showError('API URL not configured');
      return false;
    }

    setSaving(true);
    try {
      const response = await axios.put(
        `${API_BASE_URL}/admin/settings/platform`,
        updates,
        { headers: await authHeaders() }
      );
      setSettings(response.data.data);
      showSuccess(response.data.message || 'Settings saved');
      return true;
    } catch (err: any) {
      const message = err.response?.data?.error || err.message || 'Failed to save settings';
      showError(message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { settings, loading, saving, error, refresh, save };
};
