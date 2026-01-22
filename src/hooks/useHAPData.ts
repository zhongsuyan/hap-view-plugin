/**
 * HAP 数据获取 Hook
 */

import { useState, useEffect, useCallback } from 'react';
import { HAPClient } from '../services/hapClient';
import { generateMockDormitories } from '../utils/mockData';
import type { HAPConfig, DormitoryData, Resident } from '../types';

export interface UseHAPDataOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  filters?: Record<string, any>;
}

export function useHAPData(
  config: HAPConfig,
  options: UseHAPDataOptions = {}
) {
  const { autoRefresh = false, refreshInterval = 30000, filters } = options;
  
  const [data, setData] = useState<DormitoryData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [client, setClient] = useState<HAPClient | null>(null);

  // 初始化客户端
  useEffect(() => {
    const hapClient = new HAPClient(config);
    hapClient.initialize().then(() => {
      setClient(hapClient);
    }).catch((err) => {
      setError(err);
    });
  }, [config]);

  // 获取数据
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // 如果客户端已初始化，尝试从 API 获取数据
      if (client) {
        try {
          const dormitories = await client.getDormitories(filters);
          setData(dormitories);
          return;
        } catch (apiError) {
          // API 调用失败时使用模拟数据
          console.warn('API call failed, using mock data:', apiError);
        }
      }
      
      // 使用模拟数据（用于开发和测试）
      const mockData = generateMockDormitories();
      // 应用筛选
      let filteredData = mockData;
      if (filters) {
        filteredData = mockData.filter((dorm) => {
          if (filters.building && dorm.building !== filters.building) return false;
          if (filters.floor !== undefined && dorm.floor !== filters.floor) return false;
          if (filters.status && dorm.status !== filters.status) return false;
          return true;
        });
      }
      setData(filteredData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [client, filters]);

  // 初始加载和自动刷新
  useEffect(() => {
    // 即使客户端未初始化也尝试加载数据（使用模拟数据）
    fetchData();

    if (autoRefresh) {
      const interval = setInterval(fetchData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [fetchData, autoRefresh, refreshInterval]);

  return {
    data,
    loading,
    error,
    refresh: fetchData,
    client,
  };
}

/**
 * 获取住户数据 Hook
 */
export function useResidents(
  config: HAPConfig,
  dormitoryId?: string
) {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [client, setClient] = useState<HAPClient | null>(null);

  useEffect(() => {
    const hapClient = new HAPClient(config);
    hapClient.initialize().then(() => {
      setClient(hapClient);
    }).catch((err) => {
      setError(err);
    });
  }, [config]);

  useEffect(() => {
    if (!client) return;

    setLoading(true);
    setError(null);

    client
      .getResidents(dormitoryId)
      .then(setResidents)
      .catch((err) => {
        setError(err instanceof Error ? err : new Error('Unknown error'));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [client, dormitoryId]);

  return { residents, loading, error };
}
