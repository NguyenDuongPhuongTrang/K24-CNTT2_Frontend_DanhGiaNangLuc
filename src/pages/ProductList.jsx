import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axiosClient';
import useProductSearch from '../hooks/useProductSearch';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';

const PAGE_SIZE = 15;

/** Đọc tham số tìm kiếm từ URL */
function parseSearch(search) {
    const p = new URLSearchParams(search);
    return {
        q: p.get('q') || '',
        category: p.get('category') || '',
        status: p.get('status') || '',
        page: Math.max(1, parseInt(p.get('page') || '1', 10)),
    };
}

function ProductList() {
    const navigate = useNavigate();
    const location = useLocation();

    // ── Trạng thái đọc từ URL ────────────────────────────────────────────────
    const [urlParams, setUrlParams] = useState(() => parseSearch(location.search));

    // Input tạm thời (chưa debounce)
    const [searchInput, setSearchInput] = useState(urlParams.q);

    // Danh mục lấy từ API
    const [categories, setCategories] = useState([]);

    // Trạng thái xoá & toast (giữ từ 4.2)
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [toast, setToast] = useState('');

    // ── Đồng bộ URL → state khi người dùng bấm Back/Forward ─────────────────
    useEffect(() => {
        const p = parseSearch(location.search);
        setUrlParams(p);
        setSearchInput(p.q);
    }, [location.search]);

    // ── Nhận toast từ trang thêm/sửa ────────────────────────────────────────
    useEffect(() => {
        if (location.state?.toast) {
            setToast(location.state.toast);
            navigate(location.pathname + location.search, {
                replace: true,
                state: {},
            });
        }
    }, [location.state, location.pathname, location.search, navigate]);

    // ── Tải danh mục ─────────────────────────────────────────────────────────
    useEffect(() => {
        api.get('/categories').then((res) => setCategories(res.data)).catch(() => {});
    }, []);

    // ── Debounce 450 ms cho ô tìm kiếm ──────────────────────────────────────
    const debounceTimer = useRef(null);

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchInput(value);

        clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            pushUrl({ q: value, page: 1 });
        }, 450);
    };

    // ── Thay đổi bộ lọc → quay về trang 1 ───────────────────────────────────
    const handleCategoryChange = (e) => {
        pushUrl({ category: e.target.value, page: 1 });
    };

    const handleStatusChange = (e) => {
        pushUrl({ status: e.target.value, page: 1 });
    };

    // ── Phân trang ───────────────────────────────────────────────────────────
    const handlePageChange = (newPage) => {
        pushUrl({ page: newPage });
    };

    /** Cập nhật URL (merge với tham số hiện tại, không thêm bản ghi mới vào history nếu chỉ đổi page) */
    function pushUrl(overrides) {
        const current = parseSearch(location.search);
        const next = { ...current, ...overrides };
        const p = new URLSearchParams();
        if (next.q) p.set('q', next.q);
        if (next.category) p.set('category', next.category);
        if (next.status) p.set('status', next.status);
        if (next.page > 1) p.set('page', String(next.page));
        const qs = p.toString();
        navigate(`/products${qs ? `?${qs}` : ''}`, { replace: false });
    }

    // ── Gọi hook tìm kiếm (dùng hook đã sửa) ────────────────────────────────
    const { data: products, total, loading, error } = useProductSearch({
        q: urlParams.q,
        category: urlParams.category,
        status: urlParams.status,
        page: urlParams.page,
        limit: PAGE_SIZE,
    });

    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    // ── Điều hướng sửa sản phẩm ──────────────────────────────────────────────
    const handleEdit = (id) => {
        navigate(`/products/${id}/edit`);
    };

    // ── Xoá sản phẩm ─────────────────────────────────────────────────────────
    const handleDeleteClick = (product) => {
        setSelectedProduct(product);
    };

    const handleCancelDelete = () => {
        if (deleting) return;
        setSelectedProduct(null);
    };

    const handleConfirmDelete = async () => {
        if (!selectedProduct || deleting) return;
        setDeleting(true);
        try {
            await api.delete(`/products/${selectedProduct.id}`);
            setSelectedProduct(null);
            setToast('Đã xoá sản phẩm');
            // Reload trang hiện tại (tham số không đổi → hook tự gọi lại)
            navigate(location.pathname + location.search, { replace: true });
        } catch (err) {
            setToast(err.response?.data?.message || 'Không thể xoá sản phẩm');
        } finally {
            setDeleting(false);
        }
    };

    // ── Thử lại khi lỗi ──────────────────────────────────────────────────────
    const handleRetry = () => {
        // Thêm/xoá timestamp ẩn để ép hook chạy lại
        const p = new URLSearchParams(location.search);
        p.set('_t', Date.now());
        navigate(`/products?${p.toString()}`, { replace: true });
        // Sau 50 ms xoá tham số tạm
        setTimeout(() => {
            p.delete('_t');
            const qs = p.toString();
            navigate(`/products${qs ? `?${qs}` : ''}`, { replace: true });
        }, 50);
    };

    return (
        <main className="main">
            {/* Tiêu đề trang */}
            <div className="page-heading">
                <h1>Sản phẩm</h1>
                <button
                    className="add-button"
                    onClick={() => navigate('/products/new')}
                >
                    Thêm sản phẩm
                </button>
            </div>

            {/* Thanh tìm kiếm & lọc */}
            <div className="search-bar">
                <input
                    id="search-input"
                    className="search-input"
                    type="search"
                    placeholder="Tìm theo tên hoặc SKU..."
                    value={searchInput}
                    onChange={handleSearchChange}
                    aria-label="Tìm kiếm sản phẩm"
                />

                <select
                    id="category-filter"
                    className="filter-select"
                    value={urlParams.category}
                    onChange={handleCategoryChange}
                    aria-label="Lọc theo danh mục"
                >
                    <option value="">Tất cả danh mục</option>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>

                <select
                    id="status-filter"
                    className="filter-select"
                    value={urlParams.status}
                    onChange={handleStatusChange}
                    aria-label="Lọc theo trạng thái"
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="active">Đang bày bán</option>
                    <option value="inactive">Tạm ngưng bán</option>
                </select>
            </div>

            {/* Trạng thái: đang tải */}
            {loading && (
                <div className="loading" role="status">
                    Đang tải danh sách sản phẩm...
                </div>
            )}

            {/* Trạng thái: lỗi */}
            {!loading && error && (
                <div className="error-message">
                    <p>{error}</p>
                    <button className="retry-button" onClick={handleRetry}>
                        Thử lại
                    </button>
                </div>
            )}

            {/* Trạng thái: rỗng */}
            {!loading && !error && products.length === 0 && (
                <div className="empty-state">
                    Không có sản phẩm nào.
                </div>
            )}

            {/* Danh sách sản phẩm */}
            {!loading && !error && products.length > 0 && (
                <ProductTable
                    products={products}
                    categories={categories}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                />
            )}

            {/* Phân trang */}
            {!loading && !error && total > 0 && (
                <div className="pagination">
                    <button
                        id="page-prev"
                        className="page-btn"
                        onClick={() => handlePageChange(urlParams.page - 1)}
                        disabled={urlParams.page <= 1}
                        aria-label="Trang trước"
                    >
                        &#8249;
                    </button>

                    <span id="page-current" className="page-info">
                        {urlParams.page} / {totalPages}
                    </span>

                    <button
                        id="page-next"
                        className="page-btn"
                        onClick={() => handlePageChange(urlParams.page + 1)}
                        disabled={urlParams.page >= totalPages}
                        aria-label="Trang sau"
                    >
                        &#8250;
                    </button>
                </div>
            )}

            {/* Hộp thoại xác nhận xoá */}
            <ConfirmDialog
                product={selectedProduct}
                onCancel={handleCancelDelete}
                onConfirm={handleConfirmDelete}
                deleting={deleting}
            />

            {/* Toast thông báo */}
            <Toast
                message={toast}
                onClose={() => setToast('')}
            />
        </main>
    );
}

export default ProductList;
