// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
// Xoá đoạn return bên dưới khi bắt đầu làm bài.
import { Routes, Route, Navigate } from 'react-router-dom';
import ProductList from './pages/ProductList';
import ProductCreate from './pages/ProductCreate';
import ProductEdit from './pages/ProductEdit';
import './App.css';

function App() {
    return (
        <div className="app">
            <header className="header">
                <div className="header-content">
                    HomeChef Admin
                </div>
            </header>

            <Routes>
                <Route
                    path="/"
                    element={<Navigate to="/products" replace />}
                />
                <Route
                    path="/products"
                    element={<ProductList />}
                />

                <Route
                    path="/products/new"
                    element={<ProductCreate />}
                />

                <Route
                    path="/products/:id/edit"
                    element={<ProductEdit />}
                />
                <Route
                    path="*"
                    element={<Navigate to="/products" replace />}
                />
            </Routes>
        </div>
    );
}

export default App;
