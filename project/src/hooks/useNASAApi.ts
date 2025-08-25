import { useState, useEffect, useCallback } from 'react';
import type { NeoApiResponse } from '../types/nasa';

const NASA_API_KEY = 'YrRF8Dwr9rCgyHMVQIlXyEGBRACfdvnu9Hn9GaLo'; // In production, this would come from environment variables
const NASA_BASE_URL = 'https://api.nasa.gov/neo/rest/v1';

export function useNASAApi(startDate: string, endDate: string) {
  const [data, setData] = useState<NeoApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!startDate || !endDate) return;

    setLoading(true);
    setError(null);

    try {
      const url = `${NASA_BASE_URL}/feed?start_date=${startDate}&end_date=${endDate}&api_key=${NASA_API_KEY}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('API key required. Please obtain a NASA API key to fetch real data.');
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result: NeoApiResponse = await response.json();
      setData(result);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch cosmic data';
      setError(errorMessage);
      console.error('NASA API Error:', err);
      
      // Set sample data for demo purposes when API fails
      setData({
        links: {
          self: `${NASA_BASE_URL}/feed?start_date=${startDate}&end_date=${endDate}`
        },
        element_count: 0,
        near_earth_objects: {}
      });
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
}