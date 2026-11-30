// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
// Xoá đoạn return bên dưới khi bắt đầu làm bài.
import ProductTable from "./components/ProductTable";
import sampleProducts, { categoryNames } from "./data/sample";
import "./App.css";

function App() {
    return (
        <div className="app">
            <header className="header">
                <div className="header-content">
                    HomeChef Admin
                </div>
            </header>

            <main className="main">
                <div className="page-heading">
                    <h1>Sản phẩm</h1>

                    <button className="add-button">
                        Thêm sản phẩm
                    </button>
                </div>

                <ProductTable
                    products={sampleProducts}
                    categoryNames={categoryNames}
                />
            </main>
        </div>
    );
}

export default App;
