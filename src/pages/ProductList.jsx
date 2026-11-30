import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';

function ProductList() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [toast, setToast] = useState('');

    const navigate = useNavigate();
    const location = useLocation();

    // Tải danh sách sản phẩm và danh mục
    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const [productResponse, categoryResponse] =
                await Promise.all([
                    api.get('/products', {
                        params: {
                            page: 1,
                            limit: 10,
                        },
                    }),
                    api.get('/categories'),
                ]);

            setProducts(productResponse.data.data);
            setCategories(categoryResponse.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể tải danh sách sản phẩm. Vui lòng thử lại.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    // Nhận thông báo từ trang thêm hoặc sửa
    useEffect(() => {
        if (location.state?.toast) {
            setToast(location.state.toast);

            navigate(location.pathname, {
                replace: true,
                state: {},
            });
        }
    }, [location.state, location.pathname, navigate]);

    // Điều hướng sửa sản phẩm
    const handleEdit = (id) => {
        navigate(`/products/${id}/edit`);
    };

    // Mở hộp thoại xác nhận xoá
    const handleDeleteClick = (product) => {
        setSelectedProduct(product);
    };

    // Huỷ xoá
    const handleCancelDelete = () => {
        if (deleting) return;
        setSelectedProduct(null);
    };

    // Gọi API xoá
    const handleConfirmDelete = async () => {
        if (!selectedProduct || deleting) return;

        setDeleting(true);

        try {
            await api.delete(`/products/${selectedProduct.id}`);

            setProducts((current) =>
                current.filter(
                    (item) => item.id !== selectedProduct.id
                )
            );

            setSelectedProduct(null);
            setToast('Đã xoá sản phẩm');
        } catch (err) {
            setToast(
                err.response?.data?.message ||
                'Không thể xoá sản phẩm'
            );
        } finally {
            setDeleting(false);
        }
    };

    return (
        <main className="main">
            <div className="page-heading">
                <h1>Sản phẩm</h1>

                <button
                    className="add-button"
                    onClick={() => navigate('/products/new')}
                >
                    Thêm sản phẩm
                </button>
            </div>

            {loading && (
                <div className="loading" role="status">
                    Đang tải danh sách sản phẩm...
                </div>
            )}

            {!loading && error && (
                <div className="error-message">
                    <p>{error}</p>

                    <button
                        className="retry-button"
                        onClick={fetchProducts}
                    >
                        Thử lại
                    </button>
                </div>
            )}

            {!loading && !error && products.length === 0 && (
                <div className="empty-state">
                    Không có sản phẩm nào.
                </div>
            )}

            {!loading && !error && products.length > 0 && (
                <ProductTable
                    products={products}
                    categories={categories}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                />
            )}

            <ConfirmDialog
                product={selectedProduct}
                onCancel={handleCancelDelete}
                onConfirm={handleConfirmDelete}
                deleting={deleting}
            />

            <Toast
                message={toast}
                onClose={() => setToast('')}
            />
        </main>
    );
}

export default ProductList;