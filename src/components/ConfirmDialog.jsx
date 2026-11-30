function ConfirmDialog({ product, onCancel, onConfirm, deleting }) {
    if (!product) return null;

    return (
        <div className="dialog-overlay">
            <div className="confirm-dialog">
                <h2>Xác nhận xoá sản phẩm</h2>

                <p>
                    Bạn có chắc chắn muốn xoá sản phẩm
                    <strong> {product.name}</strong> không?
                </p>

                <div className="dialog-actions">
                    <button
                        className="confirm-no"
                        onClick={onCancel}
                        disabled={deleting}
                    >
                        Huỷ
                    </button>

                    <button
                        className="confirm-yes"
                        onClick={onConfirm}
                        disabled={deleting}
                    >
                        {deleting ? 'Đang xoá...' : 'Đồng ý'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;