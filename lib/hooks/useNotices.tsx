'use client';

import { useState, useEffect } from 'react';
import { Notice } from '@/types/notice';

export function useNotices(filters?: any) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNotices();
  }, [filters]);

  const fetchNotices = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams(filters);
      const response = await fetch(`/api/notices?${params.toString()}`);
      
      if (!response.ok) throw new Error('Failed to fetch notices');
      
      const data = await response.json();
      setNotices(data.notices || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => fetchNotices();

  return { notices, loading, error, refetch };
}