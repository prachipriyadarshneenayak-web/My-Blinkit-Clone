import { useEffect, useState } from "react";
import API from "../api/axios";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "./AdminProductsList.css";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const CATEGORIES = ["All", "Dairy", "Fruits", "Vegetables", "Snacks", "Beverages", "Bakery", "Grocery"];

const AdminProductsList = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [discountFilter, setDiscountFilter] = useState("all");
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 8;
  const [bulkCategory, setBulkCategory] = useState("");
  const [stockIncrease, setStockIncrease] = useState(50);

  const fetchProducts = async () => {
    try {
      const { data } = await API.get("/products");
      setProducts(data);
    } catch (error) {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const deleteProduct = async (id) => {
    setDeletingId(id);
    try {
      const token = localStorage.getItem("token");
      await API.delete(`/products/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Product deleted successfully 🗑️");
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    } finally {
      setDeletingId(null);
      setConfirmDelete(null);
    }
  };

  const duplicateProduct = async (product) => {
    try {
      const token = localStorage.getItem("token");

      await API.post(
        "/products",
        {
          name: `${product.name} Copy`,
          description: product.description,
          price: product.price,
          category: product.category,
          stock: product.stock,
          discount: product.discount,
          image: product.image,
          sku: `${product.sku || "SKU"}-COPY`,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Product Duplicated");
      fetchProducts();
    } catch (error) {
      toast.error("Duplicate Failed");
    }
  };

  const deleteSelectedProducts = async () => {
    const token = localStorage.getItem("token");

    try {
      await Promise.all(
        selectedProducts.map((id) =>
          API.delete(`/products/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
        )
      );

      toast.success("Products Deleted");
      fetchProducts();
      setSelectedProducts([]);
    } catch (error) {
      toast.error("Delete Failed");
    }
  };

  const increaseStock = async () => {
    if(selectedProducts.length === 0){
      toast.error("Select products first");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await API.put(
        "/products/update-stock",
        {
          products:selectedProducts,
          increase: Number(stockIncrease)
        },
        {
          headers:{
            Authorization:`Bearer ${token}`
          }
        }
      );

      toast.success("Stock Updated ✅");

      fetchProducts()
      setSelectedProducts([]);
    } catch(error){
      console.log(error);
      toast.error("Stock Update Failed");
    }
  };

  const changeCategory = async () => {
    if (selectedProducts.length === 0) {
      toast.error("Select Products First");
      return;
    }

    if (!bulkCategory) {
      toast.error("Select Category");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await API.put(
        "/products/bulk-category",
        {
          ids: selectedProducts,
          category: bulkCategory,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Category Updated");

      fetchProducts();
      setSelectedProducts([]);
      setBulkCategory("");
    } catch (error) {
      toast.error("Update Failed");
    }
  };

  // Filtered + sorted list
  const filtered = products
    .filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = filterCategory === "All" || p.category === filterCategory;
      let matchDiscount = true;
        if (discountFilter === "discount") {
          matchDiscount = p.discount > 0;
        }
        if (discountFilter === "no-discount") {
          matchDiscount = p.discount === 0;
        }
        return matchSearch && matchCat && matchDiscount;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "stock") return b.stock - a.stock;
      if (sortBy === "sold") return b.sold - a.sold;
      if (sortBy === "recent") return new Date(b.createdAt) - new Date(a.createdAt);
      return 0; // newest (default — keep original order)
    });

  const stockLabel = (stock) => {
    if (stock === 0) return { label: "Out of Stock", cls: "apl-stock-out" };
    if (stock <= 10) return { label: "Low Stock", cls: "apl-stock-low" };
    return { label: "In Stock", cls: "apl-stock-in" };
  };

  const totalPages = Math.ceil(
    filtered.length / productsPerPage
  );

  const indexOfLastProduct =
    currentPage * productsPerPage;

  const indexOfFirstProduct =
    indexOfLastProduct - productsPerPage;

  const currentProducts = filtered.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );

  const exportToExcel = () => {
    const excelData = filtered.map((product) => ({
      Name: product.name,
      Category: product.category,
      Price: product.price,
      Stock: product.stock,
      Description: product.description,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Products"
    );

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(file, "Products.xlsx");
  };

  const exportToPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Products Report", 14, 20);

    const tableData = filtered.map((product) => [
      product.name,
      product.category,
      `₹${product.price}`,
      product.stock,
    ]);

    autoTable(doc, {
      head: [["Name", "Category", "Price", "Stock"]],
      body: tableData,
      startY: 30,
    });

    doc.save("Products.pdf");
  };

  const exportSelectedProducts = () => {
    const selected = products.filter((product) =>
      selectedProducts.includes(product._id)
    );

    const excelData = selected.map((product) => ({
      Name: product.name,
      Category: product.category,
      Price: product.price,
      Stock: product.stock,
      Description: product.description,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Selected Products"
    );

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(file, "SelectedProducts.xlsx");
  };

  const printProducts = () => {
    window.print();
  };

  if (loading) return <div className="admin-page"><AdminSidebar /><div className="admin-content"><AdminHeader /><Loader /></div></div>;

  return (
    <div className="admin-page">
      <AdminSidebar />
      <div className="admin-content">
        <AdminHeader />

        <div className="apl-page-content">
          {/* Page Header */}
          <div className="apl-page-header">
            <div className="apl-page-header-left">
              <div className="apl-page-icon">📋</div>
              <div>
                <h1 className="apl-page-title">All Products</h1>
                <p className="apl-page-subtitle">{products.length} products in the store</p>
              </div>
            </div>
            <button className="apl-add-btn" onClick={() => navigate("/admin/products")}>
              + Add Product
            </button>
          </div>

          {/* Inventory Statistics */}
          <div className="apl-stats-bar">

            <div className="apl-stat-card">
              <h2>{products.length}</h2>
              <p>Total Products</p>
            </div>

            <div className="apl-stat-card">
              <h2>
                {products.reduce((sum, p) => sum + p.stock, 0)}
              </h2>
              <p>Total Stock</p>
            </div>

            <div className="apl-stat-card">
              <h2>
                ₹
                {products.length
                  ? Math.round(
                      products.reduce((sum, p) => sum + p.price, 0) /
                        products.length
                    )
                  : 0}
              </h2>
              <p>Average Price</p>
            </div>

            <div className="apl-stat-card">
              <h2>
                ₹
                {products.reduce(
                  (sum, p) => sum + p.price * p.stock,
                  0
                )}
              </h2>
              <p>Inventory Value</p>
            </div>
          </div>

          <div className="apl-stats-bar">

            <div className="apl-stat-card">
              <h2>₹{Math.max(...products.map((p) => p.price), 0)}</h2>
              <p>Highest Price</p>
            </div>

            <div className="apl-stat-card">
              <h2>
                ₹
                {products.length
                  ? Math.min(...products.map((p) => p.price))
                  : 0}
              </h2>
              <p>Lowest Price</p>
            </div>

            <div className="apl-stat-card">
              <h2>
                {
                  products.length
                    ? products.reduce((max, p) =>
                        p.price > max.price ? p : max
                      ).name
                    : "-"
                }
              </h2>

              <p>Most Expensive Product</p>
            </div>

            <div className="apl-stat-card">
              <h2>
                {
                  products.length
                    ? products.reduce((min, p) =>
                        p.price < min.price ? p : min
                      ).name
                    : "-"
                }
              </h2>

              <p>Cheapest Product</p>
            </div>

            <div className="apl-stat-card">
              <h2>
                {
                  products.length
                    ? Math.round(
                        products.reduce(
                          (sum, p) => sum + p.stock,
                          0
                        ) / products.length
                      )
                    : 0
                }
              </h2>

              <p>Average Stock</p>
            </div>
          </div>

          {/* Low Stock Alert */}
          <div
            style={{
              marginTop: "25px",
              background: "#fff7ed",
              padding: "20px",
              borderRadius: "10px",
              border: "1px solid #fed7aa",
            }}
          >
            <h2 style={{ color: "#ea580c" }}>
              ⚠ Low Stock Products
            </h2>

            {
              products.filter(
                (product) => product.stock > 0 && product.stock <= 5
              ).length === 0 ? (
                <p>All products have enough stock ✅</p>
              ) : (

                products
                  .filter(
                    (product) => product.stock > 0 && product.stock <= 5
                  )
                  .map((product) => (
                    <div
                      key={product._id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "10px",
                        marginTop: "10px",
                        background: "#fff",
                        borderRadius: "8px",
                      }}
                    >

                      <span>
                        📦 {product.name}
                      </span>

                      <span
                        style={{
                          color: "red",
                          fontWeight: "bold",
                        }}
                      >
                        {product.stock} Left
                      </span>

                    </div>
                  ))
              )
            }
          </div>

          <div className="out-stock-section">
            <h2>❌ Out Of Stock Products</h2>

            {products.filter((p) => p.stock === 0).length === 0 ? (
              <p>✅ No Out Of Stock Products</p>
            ) : (
              products
                .filter((p) => p.stock === 0)
                .map((product) => (
                  <div
                    key={product._id}
                    className="out-stock-row"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      width="60"
                      height="60"
                    />

                    <div>
                      <h4>{product.name}</h4>
                      <p>Stock: 0</p>
                    </div>
                  </div>
                ))
            )}
          </div>

          {/* Stats Bar */}
          <div className="apl-stats-bar">
            <div className="apl-stat-card">
              <span className="apl-stat-icon">📦</span>
              <div>
                <div className="apl-stat-value">{products.length}</div>
                <div className="apl-stat-label">Total Products</div>
              </div>
            </div>
            <div className="apl-stat-card">
              <span className="apl-stat-icon">✅</span>
              <div>
                <div className="apl-stat-value">{products.filter((p) => p.stock > 0).length}</div>
                <div className="apl-stat-label">In Stock</div>
              </div>
            </div>
            <div className="apl-stat-card">
              <span className="apl-stat-icon">⚠️</span>
              <div>
                <div className="apl-stat-value">{products.filter((p) => p.stock > 0 && p.stock <= 10).length}</div>
                <div className="apl-stat-label">Low Stock</div>
              </div>
            </div>
            <div className="apl-stat-card">
              <span className="apl-stat-icon">❌</span>
              <div>
                <div className="apl-stat-value">{products.filter((p) => p.stock === 0).length}</div>
                <div className="apl-stat-label">Out of Stock</div>
              </div>
            </div>
          </div>

          {/* Toolbar */}
          <div className="apl-toolbar">
            <div className="apl-search-wrap">
              <span className="apl-search-icon">🔍</span>
              <input
                className="apl-search-input"
                type="text"
                placeholder="Search by name or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && <button className="apl-search-clear" onClick={() => setSearch("")}>✕</button>}
            </div>

            <div className="apl-toolbar-right">

              <button
                className="apl-add-btn"
                onClick={exportToExcel}
              >
                📥 Export Excel
              </button>

              <button
                className="apl-add-btn"
                onClick={exportToPDF}
              >
                📄 Export PDF
              </button>

              <button
                className="apl-add-btn"
                onClick={exportSelectedProducts}
                disabled={selectedProducts.length === 0}
              >
                📥 Export Selected
              </button>

              <button
                className="apl-add-btn"
                onClick={printProducts}
              >
                🖨 Print
              </button>

              <button
                className="apl-add-btn"
                onClick={deleteSelectedProducts}
                disabled={selectedProducts.length === 0}
              >
                🗑 Delete Selected
              </button>
              
              <input
                type="number"
                className="stock-input"
                value={stockIncrease}
                onChange={(e)=>setStockIncrease(e.target.value)}
              />

              <button
                className="apl-add-btn"
                onClick={increaseStock}
                disabled={selectedProducts.length===0}
              >
              📦 Increase Stock +{stockIncrease}
              </button>

              <select
                className="apl-select"
                value={bulkCategory}
                onChange={(e) => setBulkCategory(e.target.value)}
              >
                <option value="">Change Category</option>

                {CATEGORIES.slice(1).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <button
                className="apl-add-btn"
                onClick={changeCategory}
              >
                Apply
              </button>

              <select className="apl-select" value={discountFilter} onChange={(e) => setDiscountFilter(e.target.value)}>
                <option value="all">All Products</option>
                <option value="discount">Discount Products</option>
                <option value="no-discount">No Discount</option>
              </select>

              <select className="apl-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="newest">Sort: Newest</option>
                <option value="name">Sort: Name A–Z</option>
                <option value="price-asc">Sort: Price Low–High</option>
                <option value="price-desc">Sort: Price High–Low</option>
                <option value="stock">Sort: Highest Stock</option>
                <option value="sold">Sort: Most Sold</option>
                <option value="recent">Sort: Recently Added</option>
              </select>

              <div className="apl-view-toggle">
                <button className={`apl-view-btn ${viewMode === "grid" ? "apl-view-btn--active" : ""}`} onClick={() => setViewMode("grid")} title="Grid View">⊞</button>
                <button className={`apl-view-btn ${viewMode === "table" ? "apl-view-btn--active" : ""}`} onClick={() => setViewMode("table")} title="Table View">☰</button>
              </div>
            </div>
          </div>

          {/* Inventory Analytics */}

          <div className="inventory-analytics">

            <div className="inventory-card">
              <h3>💰 Inventory Value</h3>
              <h2>
                ₹
                {products.reduce(
                  (sum, p) => sum + p.price * p.stock,
                  0
                )}
              </h2>

              <div className="progress">
                <div
                  className="progress-fill"
                  style={{
                    width: "80%"
                  }}
                ></div>
              </div>
            </div>


            <div className="inventory-card">
              <h3>📊 Category Wise Products</h3>

              {CATEGORIES.slice(1).map((cat) => {
                const count = products.filter(
                  (p) => p.category === cat
                ).length;

                return (
                  <div
                    key={cat}
                    style={{ marginBottom: "12px" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "4px",
                      }}
                    >
                      <span>{cat}</span>
                      <span>{count}</span>
                    </div>

                    <div
                      style={{
                        width: "100%",
                        height: "10px",
                        background: "#ddd",
                        borderRadius: "10px",
                      }}
                    >
                      <div
                        style={{
                          width: `${count * 10}%`,
                          height: "10px",
                          background: "#0c831f",
                          borderRadius: "10px",
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="inventory-card">
              <h3>📦 Stock Analysis</h3>

              <p>
                ✅ In Stock :
                {
                  products.filter(
                    p=>p.stock>10
                  ).length
                }
              </p>

              <p>
                ⚠ Low Stock :
                {
                  products.filter(
                    p=>p.stock>0 && p.stock<=10
                  ).length
                }
              </p>

              <p>
                ❌ Out Of Stock :
                {
                  products.filter(
                    p=>p.stock===0
                  ).length
                }
              </p>

            </div>

          </div>

          {/* Category Filter Chips */}
          <div className="apl-cat-filter">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`apl-cat-chip ${filterCategory === cat ? "apl-cat-chip--active" : ""}`}
                onClick={() => setFilterCategory(cat)}
              >
                {cat} {cat !== "All" && <span className="apl-cat-count">{products.filter((p) => p.category === cat).length}</span>}
              </button>
            ))}
          </div>

          {/* Results count */}
          <div className="apl-results-info">
            Showing <strong>{filtered.length}</strong> of <strong>{products.length}</strong> products
            {search && <> matching "<em>{search}</em>"</>}
          </div>

          <div
            style={{
              marginBottom: "15px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontWeight: "bold",
            }}
          >
            <input
              type="checkbox"
              checked={
                filtered.length > 0 &&
                selectedProducts.length === filtered.length
              }
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedProducts(
                    filtered.map((product) => product._id)
                  );
                } else {
                  setSelectedProducts([]);
                }
              }}
            />

            <span>Select All</span>
          </div>

          {/* Products — Grid View */}
          {filtered.length === 0 ? (
            <EmptyState icon="📦" title="No Products Found" description="Try adjusting your search or filter." buttonText="Add Product" buttonLink="/admin/products" />
          ) : viewMode === "grid" ? (
            <div className="apl-product-grid">
              {currentProducts.map((product) => {
                const stock = stockLabel(product.stock);
                return (
                  <div key={product._id} className="apl-product-card">
                    <input
                      type="checkbox"
                      checked={selectedProducts.includes(product._id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedProducts([
                            ...selectedProducts,
                            product._id,
                          ]);
                        } else {
                          setSelectedProducts(
                            selectedProducts.filter(
                              (id) => id !== product._id
                            )
                          );
                        }
                      }}
                    />

                    <div className="apl-card-img-wrap">
                      <img
                        src={product.image || "https://via.placeholder.com/200"}
                        alt={product.name}
                        className="apl-card-img"
                        style={{ cursor: "pointer" }}
                        onClick={() => window.open(product.image, "_blank")}
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/200";
                        }}
                      />

                      {product.discount > 0 && (
                        <div className="discount-badge">
                          {product.discount}% OFF
                        </div>
                      )}

                      {new Date(product.createdAt) >
                        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) && (
                        <div className="new-badge">
                          NEW
                        </div>
                      )}

                      <span className={`apl-card-stock-badge ${stock.cls}`}>{stock.label}</span>
                    </div>
                    <div className="apl-card-body">
                      <span className="apl-card-cat">{product.category}</span>
                      <h3 className="apl-card-name">{product.name}</h3>
                      <span
                        style={{
                          color: "#f59e0b",
                          fontWeight: "bold",
                          fontSize: "15px",
                          display: "block",
                          margin: "6px 0",
                        }}
                      >
                        ⭐⭐⭐⭐☆ 4.3
                      </span>

                      <p className="apl-card-desc">{product.description}</p>

                      <p
                        style={{
                        fontSize:"13px",
                        color:"#777"
                        }}
                        >
                        Added on
                        {new Date(product.createdAt).toLocaleDateString()}
                        </p>

                      <div className="apl-card-footer">

                        <div className="apl-card-info">
                          <div className="apl-card-price">
                            ₹{Math.round(product.price - (product.price * (product.discount || 0)) / 100)}
                          </div>

                          <div className="apl-card-stock-text">
                            Stock: {product.stock}

                            {product.stock <= 5 && product.stock > 0 && (
                              <span className="low-stock-warning">
                                ⚠ Low Stock
                              </span>
                            )}

                            {product.stock === 0 && (
                              <span className="low-stock-warning">
                                ❌ Out of Stock
                              </span>
                            )}
                          </div>

                          <div className="stock-bar">
                            <div
                              className="stock-fill"
                              style={{
                                width: `${Math.min((product.stock / 500) * 100, 100)}%`,
                              }}
                            ></div>
                          </div>

                          <p
                            style={{
                              fontSize: "12px",
                              color: "#666",
                              marginTop: "5px",
                            }}
                          >
                            {Math.min(product.stock, 100)}% Stock Available
                          </p>
                        </div>

                        <div className="apl-card-actions">
                          <button
                            className="apl-edit-btn"
                            onClick={() =>
                              navigate(`/admin/products/edit/${product._id}`)
                            }
                          >
                            ✏ Edit
                          </button>

                          <button
                            className="apl-product-view-btn"
                            onClick={() => setSelectedProduct(product)}
                          >
                            👁 View
                          </button>

                          <button
                            className="apl-copy-btn"
                            onClick={() => {
                              navigator.clipboard.writeText(product._id);
                              toast.success("Product ID Copied");
                            }}
                          >
                            📋 Copy
                          </button>

                          <button
                            className="apl-duplicate-btn"
                            onClick={() => duplicateProduct(product)}
                          >
                            📄 Duplicate
                          </button>

                          <button
                            className="apl-copy-btn"
                            onClick={() => {
                              navigator.clipboard.writeText(
                                `${window.location.origin}/product/${product._id}`
                              );
                              toast.success("Product Link Copied");
                            }}
                          >
                            🔗 Copy Link
                          </button>

                          <button
                            className={`apl-delete-btn ${
                              deletingId === product._id
                                ? "apl-delete-btn--loading"
                                : ""
                            }`}
                            onClick={() => setConfirmDelete(product)}
                          >
                            🗑️
                          </button>

                        </div>

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            // Table View
            <div className="apl-table-wrap">
              <table className="apl-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Action</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {currentProducts.map((product, idx) => {
                    const stock = stockLabel(product.stock);
                    return (
                      <tr key={product._id} className="apl-table-row">
                        <td className="apl-td apl-td-num">{idx + 1}</td>
                        <td className="apl-td">
                          <img
                            src={product.image || "https://via.placeholder.com/60"}
                            alt={product.name}
                            className="apl-table-img"
                            style={{ cursor: "pointer" }}
                            onClick={() => window.open(product.image, "_blank")}
                            onError={(e) => {
                              e.target.src = "https://via.placeholder.com/60";
                            }}
                          />
                        </td>
                        <td className="apl-td apl-td-name">
                          <div>{product.name}</div>

                          <small
                            style={{
                              color: "#777",
                            }}
                          >
                            ID: {product._id.slice(-6)}
                          </small>
                        </td>
                        <td className="apl-td apl-td-price">₹{product.price}</td>
                        <td className="apl-td">
                          ⭐⭐⭐⭐☆
                          <br />
                          <small>4.3</small>
                        </td>
                        <td className="apl-td">
                          <span className="apl-table-cat">{product.category}</span>
                        </td>
                        <td className="apl-td apl-td-stock">
                          {product.stock}

                          {product.stock <= 5 && (
                            <div
                              style={{
                                color: "red",
                                fontWeight: "bold",
                                fontSize: "12px",
                              }}
                            >
                              ⚠ Low Stock
                            </div>
                          )}
                        </td>
                        <td className="apl-td">
                          <span className={`apl-stock-badge ${stock.cls}`}>{stock.label}</span>
                        </td>
                        <td className="apl-td">
                          <button
                            className={`apl-table-delete-btn ${deletingId === product._id ? "apl-delete-btn--loading" : ""}`}
                            onClick={() => setConfirmDelete(product)}
                            disabled={deletingId === product._id}
                          >
                            {deletingId === product._id ? "Deleting..." : "Delete"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="pagination">

            <button
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage(currentPage - 1)
              }
            >
              Previous
            </button>

            {Array.from(
              { length: totalPages },
              (_, index) => (
                <button
                  key={index}
                  onClick={() =>
                    setCurrentPage(index + 1)
                  }
                  style={{
                    background:
                      currentPage === index + 1
                        ? "#0c831f"
                        : "#fff",
                    color:
                      currentPage === index + 1
                        ? "#fff"
                        : "#000",
                  }}
                >
                  {index + 1}
                </button>
              )
            )}

            <button
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage(currentPage + 1)
              }
            >
              Next
            </button>

          </div>
        </div>
      </div>

      {/* Product Details Modal */}

      {selectedProduct && (
        <div
          className="apl-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >

          <div
            className="apl-modal"
            onClick={(e)=>e.stopPropagation()}
          >
            <img
              src={
                selectedProduct.image ||
                "https://via.placeholder.com/200"
              }
              alt={selectedProduct.name}
              style={{
                width:"200px",
                height:"200px",
                objectFit:"cover",
                borderRadius:"10px"
              }}
            />

            <h2>
              {selectedProduct.name}
            </h2>

            <h3>
              ₹{selectedProduct.price}
            </h3>

            <p>
              Category:
              <b>
                {" "}{selectedProduct.category}
              </b>
            </p>

            <p>
              Stock:
              <b>
                {" "}{selectedProduct.stock}
              </b>
            </p>

            <p>
              Description:
            </p>

            <p>
              {selectedProduct.description}
            </p>

            <button
              className="apl-modal-cancel"
              onClick={() =>
                setSelectedProduct(null)
              }
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="apl-modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="apl-modal" onClick={(e) => e.stopPropagation()}>
            <div className="apl-modal-icon">🗑️</div>
            <h2 className="apl-modal-title">Delete Product?</h2>
            <p className="apl-modal-body">
              Are you sure you want to delete <strong>"{confirmDelete.name}"</strong>? This action cannot be undone.
            </p>
            <div className="apl-modal-actions">
              <button className="apl-modal-cancel" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="apl-modal-confirm" onClick={() => deleteProduct(confirmDelete._id)}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsList;
