import { useParams } from 'react-router-dom';
import ProductForm from '../components/ProductForm';

function ProductEdit() {
    const { id } = useParams();

    return <ProductForm productId={id} />;
}

export default ProductEdit;