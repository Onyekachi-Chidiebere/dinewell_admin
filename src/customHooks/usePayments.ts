import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { showError } from '@/utils/toast';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface AdminPayment {
  id: number;
  restaurantId: number;
  restaurantName: string;
  amount: number;
  pointsIssued: number;
  status: 'completed' | 'failed' | 'pending' | 'reversal';
  paymentDate: string;
  cardLast4: string | null;
  cardBrand: string | null;
  stripePaymentIntentId: string | null;
  description: string | null;
  errorMessage: string | null;
}

export interface PaymentStatistics {
  all: number;
  completed: number;
  failed: number;
  pending: number;
  totalCollected: number;
}

export interface PaymentResponse {
  statistics: PaymentStatistics;
  payments: AdminPayment[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

interface UsePaymentsReturn {
  data: PaymentResponse | null;
  loading: boolean;
  error: string | null;
  fetchPayments: (page?: number, limit?: number, status?: string) => Promise<void>;
}

export const usePayments = (): UsePaymentsReturn => {
  const { getAccessToken } = useAuth();
  const [data, setData] = useState<PaymentResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authHeaders = useCallback(async () => {
    const token = await getAccessToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, [getAccessToken]);

  const fetchPayments = async (
    page: number = 1,
    limit: number = 10,
    status: string = 'all'
  ): Promise<void> => {
    if (!API_BASE_URL) {
      setError('API URL not configured');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/payments`, {
        params: { page, limit, status },
        headers: await authHeaders(),
      });
      setData(response.data);
    } catch (err: any) {
      const message = err.response?.data?.error || err.message || 'Failed to fetch payments';
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  return { data, loading, error, fetchPayments };
};
