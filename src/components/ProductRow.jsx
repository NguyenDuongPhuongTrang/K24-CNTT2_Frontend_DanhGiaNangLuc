function ProductRow({ product, categoryNames }) {
    const formatPrice = (price) => {
        return new Intl.NumberFormat("vi-VN").format(price) + " ₫";
    };

    const categoryName =
        categoryNames[product.category] || "Chưa phân loại";

    return (
        <tr>
            <td data-label="Tên">{product.name}</td>

            <td data-label="SKU">{product.sku}</td>

            <td data-label="Danh mục">{categoryName}</td>

            <td data-label="Giá">
                {formatPrice(product.price)}
            </td>

            <td data-label="Tồn kho">
                {product.stock === 0 ? (
                    <span className="out-of-stock">
                        Hết hàng
                    </span>
                ) : (
                    product.stock
                )}
            </td>

            <td data-label="Trạng thái">
                <span
                    className={`status ${
                        product.status === "active"
                            ? "status-active"
                            : "status-inactive"
                    }`}
                >
                    {product.status === "active"
                        ? "Đang bán"
                        : "Ngừng bán"}
                </span>
            </td>

            <td data-label="Thao tác">
                <div className="action-buttons">
                    <button className="edit-button">
                        Sửa
                    </button>

                    <button className="delete-button">
                        Xoá
                    </button>
                </div>
            </td>
        </tr>
    );
}

export default ProductRow;