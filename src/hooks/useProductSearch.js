import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

/**
 * Hook tải danh sách sản phẩm theo từ khoá, danh mục, trạng thái và trang.
 * - Mỗi khi tham số thay đổi, request cũ bị huỷ bằng AbortController.
 * - Chỉ cập nhật state khi response thuộc request mới nhất (tránh race condition).
 */
export default function useProductSearch({ q, category, status, page, limit }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params: { q, category, status, page, limit },
          signal: controller.signal,
        });
        // Chỉ cập nhật nếu request chưa bị huỷ
        setData(res.data.data);
        setTotal(res.data.total);
      } catch (err) {
        if (err.name === 'CanceledError' || err.name === 'AbortError') {
          // Request bị huỷ — không cập nhật state
          return;
        }
        setError(err.response?.data?.message || err.message);
      } finally {
        // Chỉ tắt loading nếu request chưa bị huỷ
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    // Cleanup: huỷ request cũ khi tham số thay đổi hoặc component unmount
    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit]);

  return { data, total, loading, error };
}

