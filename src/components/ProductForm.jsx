import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient';

function ProductForm({ productId }) {
    const navigate = useNavigate();

    const isEdit = Boolean(productId);
    const requestRef = useRef(false);

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(isEdit);
    const [submitting, setSubmitting] = useState(false);
    const [pageError, setPageError] = useState('');

    const [form, setForm] = useState({
        name: '',
        sku: '',
        category: '',
        price: '',
        stock: '',
        status: 'active',
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                const categoryRequest = api.get('/categories');

                if (isEdit) {
                    const [categoryResponse, productResponse] =
                        await Promise.all([
                            categoryRequest,
                            api.get(`/products/${productId}`),
                        ]);

                    if (!active) return;

                    setCategories(categoryResponse.data);

                    const product = productResponse.data;

                    setForm({
                        name: product.name ?? '',
                        sku: product.sku ?? '',
                        category: product.category ?? '',
                        price: String(product.price ?? ''),
                        stock: String(product.stock ?? ''),
                        status: product.status ?? 'active',
                    });
                } else {
                    const categoryResponse = await categoryRequest;

                    if (!active) return;

                    setCategories(categoryResponse.data);
                }
            } catch (err) {
                if (!active) return;

                if (err.response?.status === 404) {
                    setPageError('Không tìm thấy sản phẩm');
                } else {
                    setPageError(
                        err.response?.data?.message ||
                        'Không thể tải dữ liệu. Vui lòng thử lại.'
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadData();

        return () => {
            active = false;
        };
    }, [productId, isEdit]);

    // Cập nhật dữ liệu form
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));

        setErrors((current) => ({
            ...current,
            [name]: '',
        }));

        setPageError('');
    };

    // Kiểm tra dữ liệu
    const validate = () => {
        const newErrors = {};

        const name = form.name.trim();

        if (!name) {
            newErrors.name = 'Vui lòng nhập tên sản phẩm';
        } else if (name.length < 3 || name.length > 100) {
            newErrors.name =
                'Tên sản phẩm phải có từ 3 đến 100 ký tự';
        }

        if (!form.sku.trim()) {
            newErrors.sku = 'Vui lòng nhập SKU';
        } else if (!/^[A-Z]{3}-\d{4}$/.test(form.sku)) {
            newErrors.sku =
                'SKU phải có dạng ABC-1234 (3 chữ in hoa và 4 chữ số)';
        }

        if (!form.category) {
            newErrors.category = 'Vui lòng chọn danh mục';
        }

        if (
            form.price.trim() === '' ||
            !Number.isFinite(Number(form.price)) ||
            Number(form.price) <= 0
        ) {
            newErrors.price = 'Giá sản phẩm phải là số lớn hơn 0';
        }

        if (
            form.stock.trim() === '' ||
            !Number.isInteger(Number(form.stock)) ||
            Number(form.stock) < 0
        ) {
            newErrors.stock =
                'Tồn kho phải là số nguyên không âm';
        }

        return newErrors;
    };

    // Gửi form
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (requestRef.current) return;

        const newErrors = validate();

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) return;

        requestRef.current = true;
        setSubmitting(true);
        setPageError('');

        const payload = {
            name: form.name.trim(),
            sku: form.sku.trim(),
            category: form.category,
            price: Number(form.price),
            stock: Number(form.stock),
            status: form.status,
        };

        try {
            if (isEdit) {
                await api.put(
                    `/products/${productId}`,
                    payload
                );

                navigate('/products', {
                    state: {
                        toast: 'Đã cập nhật sản phẩm',
                    },
                });
            } else {
                await api.post('/products', payload);

                navigate('/products', {
                    state: {
                        toast: 'Đã thêm sản phẩm',
                    },
                });
            }
        } catch (err) {
            const status = err.response?.status;
            const serverData = err.response?.data;

            if (status === 409) {
                const field = serverData?.field || 'sku';

                setErrors((current) => ({
                    ...current,
                    [field]: serverData?.message || 'Dữ liệu bị trùng',
                }));
            } else if (status === 404) {
                setPageError('Không tìm thấy sản phẩm');
            } else {
                setPageError(
                    serverData?.message ||
                    'Có lỗi xảy ra. Vui lòng thử lại.'
                );
            }
        } finally {
            requestRef.current = false;
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <main className="main">
                <div className="loading">
                    Đang tải dữ liệu sản phẩm...
                </div>
            </main>
        );
    }

    if (pageError === 'Không tìm thấy sản phẩm') {
        return (
            <main className="main">
                <div className="error-message">
                    {pageError}
                </div>

                <button
                    className="back-button"
                    onClick={() => navigate('/products')}
                >
                    Quay lại danh sách
                </button>
            </main>
        );
    }

    return (
        <main className="main">
            <h1 className="form-title">
                {isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
            </h1>

            <form
                className="product-form"
                onSubmit={handleSubmit}
                noValidate
            >
                {/* Tên sản phẩm */}
                <div className="form-group">
                    <label htmlFor="name">
                        Tên sản phẩm
                    </label>

                    <input
                        id="name"
                        name="name"
                        type="text"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Nhập tên sản phẩm"
                    />

                    {errors.name && (
                        <span className="field-error-name">
                            {errors.name}
                        </span>
                    )}
                </div>

                {/* SKU */}
                <div className="form-group">
                    <label htmlFor="sku">SKU</label>

                    <input
                        id="sku"
                        name="sku"
                        type="text"
                        value={form.sku}
                        onChange={handleChange}
                        placeholder="VD: KEY-0001"
                    />

                    {errors.sku && (
                        <span className="field-error-sku">
                            {errors.sku}
                        </span>
                    )}
                </div>

                {/* Danh mục */}
                <div className="form-group">
                    <label htmlFor="category">
                        Danh mục
                    </label>

                    <select
                        id="category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                    >
                        <option value="">
                            -- Chọn danh mục --
                        </option>

                        {categories.map((category) => (
                            <option
                                key={category.id}
                                value={category.id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>

                    {errors.category && (
                        <span className="field-error-category">
                            {errors.category}
                        </span>
                    )}
                </div>

                {/* Giá */}
                <div className="form-group">
                    <label htmlFor="price">Giá (₫)</label>

                    <input
                        id="price"
                        name="price"
                        type="number"
                        min="0"
                        step="any"
                        value={form.price}
                        onChange={handleChange}
                        placeholder="Nhập giá sản phẩm"
                    />

                    {errors.price && (
                        <span className="field-error-price">
                            {errors.price}
                        </span>
                    )}
                </div>

                {/* Tồn kho */}
                <div className="form-group">
                    <label htmlFor="stock">Tồn kho</label>

                    <input
                        id="stock"
                        name="stock"
                        type="number"
                        min="0"
                        step="1"
                        value={form.stock}
                        onChange={handleChange}
                        placeholder="Nhập số lượng tồn kho"
                    />

                    {errors.stock && (
                        <span className="field-error-stock">
                            {errors.stock}
                        </span>
                    )}
                </div>

                {/* Trạng thái */}
                <div className="form-group">
                    <label htmlFor="status">
                        Trạng thái
                    </label>

                    <select
                        id="status"
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                    >
                        <option value="active">Đang bán</option>
                        <option value="inactive">Ngừng bán</option>
                    </select>
                </div>

                {pageError && (
                    <div className="error-message">
                        {pageError}
                    </div>
                )}

                <div className="form-actions">
                    <button
                        type="button"
                        className="back-button"
                        onClick={() => navigate('/products')}
                        disabled={submitting}
                    >
                        Huỷ
                    </button>

                    <button
                        type="submit"
                        className="submit-button"
                        disabled={submitting}
                    >
                        {submitting
                            ? 'Đang lưu...'
                            : 'Lưu sản phẩm'}
                    </button>
                </div>
            </form>
        </main>
    );
}

export default ProductForm;