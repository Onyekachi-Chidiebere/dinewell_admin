import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { showError } from '@/utils/toast';
import { getCurrentMonth, getMonthDateRange, MonthSelection } from '@/utils/date';

export interface DashboardStats {
  totalRegistered: number;
  monthlyRegistered: number;
  month: string;
  totalActive: number;
  totalInactive?: number;
  totalPending?: number;
  totalDisabled?: number;
  customersWithPoints?: number;
}

export interface UserActivityData {
  name: string;
  value: number;
}

export interface LeaderboardItem {
  rank: number;
  id: number;
  name: string;
  logo?: string;
  profileImage?: string;
  totalPoints: number;
  transactionCount: number;
}

export interface PointsGraphData {
  name: string;
  pointsIssued: number;
  pointsRedeemed: number;
}

export interface DashboardData {
  restaurants: DashboardStats;
  customers: DashboardStats;
  userActivity: UserActivityData[];
  restaurantLeaderboard: LeaderboardItem[];
  customerLeaderboard: LeaderboardItem[];
  pointsData: PointsGraphData[];
}

interface UseDashboardReturn {
  data: DashboardData | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  selectedMonth: MonthSelection;
  setSelectedMonth: (month: MonthSelection) => void;
  refreshData: () => Promise<void>;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

function buildOverviewQuery(month: MonthSelection): string {
  const { startDate, endDate } = getMonthDateRange(month);
  const params = new URLSearchParams({ startDate, endDate });
  return `?${params.toString()}`;
}

export const useDashboard = (): UseDashboardReturn => {
  const { getAccessToken } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<MonthSelection>(getCurrentMonth);
  const hasLoadedRef = useRef(false);

  const makeApiCall = useCallback(async (endpoint: string) => {
    if (!API_BASE_URL) {
      throw new Error('API URL not configured');
    }

    const token = await getAccessToken();
    if (!token) {
      throw new Error('No access token available');
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API call failed: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'API call failed');
    }

    return result.data;
  }, [getAccessToken]);

  const refreshData = useCallback(async () => {
    if (hasLoadedRef.current) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const overview = await makeApiCall(
        `/admin/statistics/dashboard-overview${buildOverviewQuery(selectedMonth)}`
      );
      setData(overview);
      hasLoadedRef.current = true;
    } catch (err: any) {
      console.error('Dashboard data fetch error:', err);
      setError(err.message || 'Failed to fetch dashboard data');
      showError(err.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [makeApiCall, selectedMonth]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return {
    data,
    loading,
    refreshing,
    error,
    selectedMonth,
    setSelectedMonth,
    refreshData,
  };
};
