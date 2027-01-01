import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { showError, showSuccess } from '@/utils/toast';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface Restaurant {
  id: number;
  name: string;
  location: string;
  status: 'active' | 'pending' | 'disabled';
  email: string;
  phone: string;
  dateCreated: string;
  dateApproved?: string | null;
  pointsBlocked?: boolean;
  paymentFailed?: boolean;
  hasCard?: boolean;
  flags?: string[];
}

export interface RestaurantStatistics {
  all: number;
  active: number;
  pending: number;
  disabled: number;
  over_limit?: number;
  no_card?: number;
  payment_failed?: number;
}

export interface RestaurantPagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export interface RestaurantResponse {
  statistics: RestaurantStatistics;
  restaurants: Restaurant[];
  pagination: RestaurantPagination;
}

export interface RestaurantDetails {
  id: number;
  restaurant_name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
}

export interface RestaurantAnalytics {
  total_visits: number;
  total_points: number;
  points_graph: Array<{
    date: string;
    no_of_points_issued: number;
    no_of_points_redeemed: number;
  }>;
}

export interface RestaurantDetailsResponse {
  details: RestaurantDetails;
  analytics: RestaurantAnalytics;
}

interface UseRestaurantsReturn {
  data: RestaurantResponse | null;
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  fetchRestaurants: (page?: number, limit?: number, status?: string) => Promise<void>;
  getRestaurantDetails: (restaurantId: number) => Promise<RestaurantDetailsResponse | null>;
  approveRestaurant: (restaurantId: number) => Promise<boolean>;
  disableRestaurant: (restaurantId: number) => Promise<boolean>;
  approvingId: number | null;
  disablingId: number | null;
  detailsLoading: boolean;
  detailsError: string | null;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
}

export const useRestaurants = (): UseRestaurantsReturn => {
  const [data, setData] = useState<RestaurantResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [disablingId, setDisablingId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const { getAccessToken } = useAuth();

  const authHeaders = useCallback(async () => {
    const token = await getAccessToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, [getAccessToken]);

  const fetchRestaurants = async (
    page: number = 1,
    limit: number = 10,
    status: string = statusFilter
  ): Promise<void> => {
    if (!API_BASE_URL) {
      setError('API URL not configured');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API_BASE_URL}/admin/restaurants`, {
        params: { page, limit, status },
        headers: await authHeaders(),
      });

      setData(response.data);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch restaurants';
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getRestaurantDetails = async (restaurantId: number): Promise<RestaurantDetailsResponse | null> => {
    if (!API_BASE_URL) {
      setDetailsError('API URL not configured');
      return null;
    }

    setDetailsLoading(true);
    setDetailsError(null);

    try {
      const response = await axios.get(`${API_BASE_URL}/merchant/restaurants/${restaurantId}`, {
        headers: await authHeaders(),
      });

      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch restaurant details';
      setDetailsError(errorMessage);
      showError(errorMessage);
      return null;
    } finally {
      setDetailsLoading(false);
    }
  };

  const approveRestaurant = async (restaurantId: number): Promise<boolean> => {
    if (!API_BASE_URL) {
      showError('API URL not configured');
      return false;
    }

    setApprovingId(restaurantId);
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/admin/restaurants/${restaurantId}/approve`,
        {},
        { headers: await authHeaders() }
      );
      showSuccess(response.data?.message || 'Restaurant approved');
      await fetchRestaurants(
        data?.pagination.currentPage || 1,
        data?.pagination.itemsPerPage || 10,
        statusFilter
      );
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to approve restaurant';
      showError(errorMessage);
      return false;
    } finally {
      setApprovingId(null);
    }
  };

  const disableRestaurant = async (restaurantId: number): Promise<boolean> => {
    if (!API_BASE_URL) {
      showError('API URL not configured');
      return false;
    }

    setDisablingId(restaurantId);
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/admin/restaurants/${restaurantId}/disable`,
        {},
        { headers: await authHeaders() }
      );
      showSuccess(response.data?.message || 'Restaurant disabled');
      await fetchRestaurants(
        data?.pagination.currentPage || 1,
        data?.pagination.itemsPerPage || 10,
        statusFilter
      );
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to disable restaurant';
      showError(errorMessage);
      return false;
    } finally {
      setDisablingId(null);
    }
  };

  const refreshData = async (): Promise<void> => {
    if (data) {
      await fetchRestaurants(data.pagination.currentPage, data.pagination.itemsPerPage, statusFilter);
    } else {
      await fetchRestaurants(1, 10, statusFilter);
    }
  };

  useEffect(() => {
    fetchRestaurants(1, 10, statusFilter);
  }, [statusFilter]);

  return {
    data,
    loading,
    error,
    refreshData,
    fetchRestaurants,
    getRestaurantDetails,
    approveRestaurant,
    disableRestaurant,
    approvingId,
    disablingId,
    detailsLoading,
    detailsError,
    statusFilter,
    setStatusFilter,
  };
};
