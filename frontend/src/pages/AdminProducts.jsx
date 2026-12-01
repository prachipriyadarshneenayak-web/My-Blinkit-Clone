import { useState, useRef, useEffect } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";
import { toast } from "react-toastify";
import "./AdminProducts.css";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// import Barcode from "react-barcode";

const CATEGORIES = ["Dairy", "Fruits", "Vegetables", "Snacks", "Beverages", "Bakery", "Grocery", "Other"];

const AdminProducts = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const nameRef = useRef(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");
  const [discount, setDiscount] = useState("");
  const [image, setImage] = useState("");
  const [images, setImages] = useState([]);
  const [showImage, setShowImage] = useState(false);

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [sku, setSku] = useState("");
  const [selectedProducts, setSelectedProducts] = useState([]);

  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errors, setErrors] = useState({});

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
 
  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await API.get("/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts(data);

    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchProducts();

    const random = Math.floor(
      100000 + Math.random() * 900000
    );

    setSku(`SKU-${random}`);
  }, []);

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Product name is required";
    if (!description.trim()) e.description = "Description is required";
    if (!price || Number(price) <= 0) e.price = "Enter a valid price";
    if (!category) e.category = "Select a category";
    if (!stock || Number(stock) < 0) e.stock = "Enter valid stock quantity";
    if (discount && Number(discount) < 0) e.discount = "Invalid Discount";
    if (images.length === 0)
      e.image = "Please upload or paste an image";
    return e;
  };

  const uploadFile = async (file) => {
    if (!file) return;

    // Allowed image types
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error(
        "Only JPG, JPEG, PNG and WEBP images are allowed."
      );
      return;
    }

    // Max file size 2MB
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size should be less than 2MB.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploading(true);
      setUploadProgress(0);

      const token = localStorage.getItem("token");

      const { data } = await API.post(
        "/products/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (e) =>
            setUploadProgress(
              Math.round((e.loaded * 100) / e.total)
            ),
        }
      );

      setImage(data.imageUrl);
      setImageUrlInput(data.imageUrl);

      setErrors((prev) => ({
        ...prev,
        image: undefined,
      }));

      toast.success("Image uploaded successfully! 🖼️");
    } catch {
      toast.error("Image upload failed.");
    } finally {
      setUploading(false);
    }
  };
  const uploadImageHandler = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setImageSrc(URL.createObjectURL(file));
    setShowCropper(true);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) uploadFile(file);
    else toast.error("Please drop an image file");
  };

  const handleImageUrlPaste = (e) => {
    const url = e.target.value;
    setImageUrlInput(url);
    setImage(url);
    if (url) setErrors((prev) => ({ ...prev, image: undefined }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    const alreadyExists = products.some(
      (p) =>
        p.name.toLowerCase().trim() ===
        name.toLowerCase().trim()
    );

    if (alreadyExists) {
      toast.error("Product already exists");
      return;
    }

    const skuExists = products.some(
      (p) => p.sku === sku
    );

    if (skuExists) {
      toast.error("SKU already exists");
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");
      await API.post("/products", { name, description, price: Number(price), category, stock: Number(stock), discount:Number(discount), image, sku, }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Product added successfully! 🎉");
      setTimeout(() => navigate("/admin/products-list"), 800);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add product");
    } finally {
      setSubmitting(false);
    }
  };

  const clearForm = () => {
    setName(""); setDescription(""); setPrice(""); setCategory("");
    setStock(""); setDiscount(""); setImage(""); setImageUrlInput(""); setErrors({}); nameRef.current?.focus();
  };

  const exportProducts = () => {
    const excelData = products.map((product) => ({
      Name: product.name,
      Category: product.category,
      Price: product.price,
      Stock: product.stock,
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

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      filterCategory === "All" ||
      product.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="admin-page">
      <AdminSidebar />
      <div className="admin-content">
        <AdminHeader />

        <div className="ap-page-content">
          {/* Page Header */}
          <div className="ap-page-header">
            <div className="ap-page-header-left">
              <div className="ap-page-icon">📦</div>
              <div>
                <h1 className="ap-page-title">Add New Product</h1>
                <p className="ap-page-subtitle">Fill in the details to list a product on the store</p>
              </div>
            </div>
            <div className="ap-page-header-actions">

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="ap-input"
                style={{ width: "180px" }}
              >
                <option value="All">All Categories</option>

                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <button className="ap-btn-secondary"
                onClick={exportProducts}
              >
                📥 Export Products
              </button>
              <button className="ap-btn-secondary" onClick={clearForm}>Reset Form</button>
              <button className="ap-btn-view" onClick={() => navigate("/admin/products-list")}>
                📋 View Products
              </button>
            </div>
          </div>

          {/* Form Grid */}
          <form onSubmit={submitHandler} noValidate>
            <div className="ap-form-grid">

              {/* Left Column */}
              <div className="ap-form-col">
                <div className="ap-form-card">
                  <h2 className="ap-card-title">📝 Basic Information</h2>

                  <div className="ap-field">
                    <label className="ap-label">Product Name <span className="ap-required">*</span></label>
                    <input
                      ref={nameRef}
                      className={`ap-input ${errors.name ? "ap-input--error" : ""}`}
                      type="text"
                      placeholder="e.g. Fresh Farm Milk 500ml"
                      value={name}
                      onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }}
                    />
                    {errors.name && <span className="ap-error-msg">{errors.name}</span>}
                  </div>

                  <div className="ap-field">
                    <label className="ap-label">
                      Product SKU
                    </label>

                    <div
                      style={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "center",
                      }}
                    >
                      <input
                        className="ap-input"
                        value={sku}
                        readOnly
                        style={{ flex: 1 }}
                      />

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(sku);
                          toast.success("SKU Copied!");
                        }}
                        style={{
                          padding: "10px 15px",
                          background: "#0c831f",
                          color: "#fff",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                        }}
                      >
                        📋 Copy
                      </button>
                    </div>

                    {/* <div
                        style={{
                          marginTop: "20px",
                          textAlign: "center",
                        }}
                      >
                        <Barcode
                          value={sku}
                          width={2}
                          height={60}
                          fontSize={14}
                        />
                    </div> */}
                  </div>

                  <div className="ap-field">
                    <label className="ap-label">
                      Description <span className="ap-required">*</span>
                    </label>

                    <textarea
                      className={`ap-textarea ${
                        errors.description ? "ap-input--error" : ""
                      }`}
                      placeholder="Describe the product — freshness, origin, weight, usage..."
                      value={description}
                      rows={4}
                      maxLength={300}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        setErrors((p) => ({
                          ...p,
                          description: undefined,
                        }));
                      }}
                    />

                    {/* Character Counter */}
                    <div
                      style={{
                        textAlign: "right",
                        color: "#888",
                        fontSize: "13px",
                        marginTop: "5px",
                      }}
                    >
                      {description.length}/300 Characters
                    </div>

                    {errors.description && (
                      <span className="ap-error-msg">
                        {errors.description}
                      </span>
                    )}
                  </div>

                  <div className="ap-field-row">
                    <div className="ap-field">
                      <label className="ap-label">Price (₹) <span className="ap-required">*</span></label>
                      <div className="ap-input-prefix-wrap">
                        <span className="ap-input-prefix">₹</span>
                        <input
                          className={`ap-input ap-input--prefix ${errors.price ? "ap-input--error" : ""}`}
                          type="number"
                          placeholder="0.00"
                          value={price}
                          min="0"
                          onChange={(e) => { setPrice(e.target.value); setErrors((p) => ({ ...p, price: undefined })); }}
                        />
                      </div>
                      {errors.price && <span className="ap-error-msg">{errors.price}</span>}
                    </div>

                    <div className="ap-field">
                      <label className="ap-label">Stock Quantity <span className="ap-required">*</span></label>
                      <input
                        className={`ap-input ${errors.stock ? "ap-input--error" : ""}`}
                        type="number"
                        placeholder="e.g. 100"
                        value={stock}
                        min="0"
                        onChange={(e) => { setStock(e.target.value); setErrors((p) => ({ ...p, stock: undefined })); }}
                      />
                      {errors.stock && <span className="ap-error-msg">{errors.stock}</span>}
                    </div>
                  </div>

                  <div className="ap-field">
                    <label className="ap-label">
                      Discount (%)
                    </label>

                    <input
                      className="ap-input"
                      type="number"
                      placeholder="10"
                      value={discount}
                      min="0"
                      max="90"
                      onChange={(e) =>
                        setDiscount(e.target.value)
                      }
                    />
                  </div>

                  <div className="ap-field">
                    <label className="ap-label">Category <span className="ap-required">*</span></label>
                    <div className="ap-category-grid">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`ap-cat-chip ${category === cat ? "ap-cat-chip--active" : ""}`}
                          onClick={() => { setCategory(cat); setErrors((p) => ({ ...p, category: undefined })); }}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    {errors.category && <span className="ap-error-msg">{errors.category}</span>}
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="ap-form-col">
                <div className="ap-form-card">
                  <h2 className="ap-card-title">🖼️ Product Image</h2>

                  {/* Drag & Drop Zone */}
                  <div
                    className={`ap-drop-zone ${dragOver ? "ap-drop-zone--active" : ""} ${image ? "ap-drop-zone--has-image" : ""}`}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {image ? (
                      <div className="ap-preview-wrap">
                        <img
                          src={image}
                          alt="Preview"
                          className="ap-preview-img"
                          style={{
                            cursor: "zoom-in",
                          }}
                          onError={(e) => {
                            e.target.src = "https://via.placeholder.com/300";
                          }}
                        />

                        <div className="ap-preview-overlay">
                          <span>🔄 Click to change</span>
                        </div>

                        <button
                          type="button"
                          className="remove-image-btn"
                          onClick={(e) => {
                            e.stopPropagation(); // Click se upload dialog nahi khulega
                            setImage("");
                            setImageUrlInput("");
                          }}
                        >
                          ❌ Remove
                        </button>

                      </div>
                    ) : (
                      <div className="ap-drop-placeholder">
                        <span className="ap-drop-icon">{uploading ? "⏳" : "☁️"}</span>
                        <p className="ap-drop-title">{uploading ? `Uploading... ${uploadProgress}%` : "Drag & drop image here"}</p>
                        <p className="ap-drop-sub">or click to browse files</p>
                        <p className="ap-drop-formats">PNG, JPG, WEBP up to 10MB</p>
                      </div>
                    )}
                  </div>
                  {uploading && (
                    <div className="ap-progress-bar-wrap">
                      <div className="ap-progress-bar" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  )}
                  <input type="file" multiple accept="image/*" ref={fileInputRef} className="ap-hidden-input" onChange={uploadImageHandler} />

                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      marginTop: "15px",
                      flexWrap: "wrap",
                    }}
                  >
                    {images.map((img, index) => (
                      <img
                        key={index}
                        src={img}
                        alt={`Preview ${index + 1}`}
                        style={{
                          width: "90px",
                          height: "90px",
                          objectFit: "cover",
                          borderRadius: "8px",
                          border: "1px solid #ddd",
                        }}
                      />
                    ))}
                  </div>
                  <div className="ap-divider"><span>or paste image URL</span></div>

                  <div className="ap-field">
                    <input
                      className={`ap-input ${errors.image ? "ap-input--error" : ""}`}
                      type="url"
                      placeholder="https://example.com/image.jpg"
                      value={imageUrlInput}
                      onChange={handleImageUrlPaste}
                    />
                    {errors.image && <span className="ap-error-msg">{errors.image}</span>}
                  </div>
                </div>

                {/* Preview Card */}
                <div className="ap-form-card ap-preview-card">
                  <h2 className="ap-card-title">👁️ Product Preview</h2>
                  <div className="ap-live-preview">
                    <div className="ap-preview-card-inner">
                      <div className="ap-preview-img-box">
                        {image ? (
                          <img src={image} alt="product" className="ap-preview-thumb" 
                          onClick={() => setShowImage(true)}
                          style={{
                            cursor: "zoom-in",
                          }}
                          onError={(e) => { e.target.src = "https://via.placeholder.com/160"; }} />
                        ) : (
                          <div className="ap-preview-img-placeholder">📦</div>
                        )}
                      </div>
                      <div className="ap-preview-details">
                        <span className="ap-preview-cat">{category || "Category"}</span>
                        <div className="ap-preview-name">{name || "Product Name"}</div>
                        <div className="ap-preview-desc">{description || "Product description will appear here..."}</div>
                        <div className="ap-preview-footer">
                          <div className="ap-preview-price">
                 
                            ₹
                            {price
                              ? Math.round(
                                  Number(price) -
                                    (Number(price) * Number(discount || 0)) / 100
                                )
                              : 0}

                            {Number(discount) > 0 && (
                              <>
                                <span
                                  style={{
                                    textDecoration: "line-through",
                                    color: "#888",
                                    marginLeft: "10px",
                                    fontSize: "14px",
                                  }}
                                >
                                  ₹{price}
                                </span>

                                <span
                                  style={{
                                    color: "red",
                                    marginLeft: "10px",
                                    fontSize: "14px",
                                    fontWeight: "bold",
                                  }}
                                >
                                  {discount}% OFF
                                </span>
                              </>
                            )}
                          </div>
                          <span
                            className="ap-preview-stock"
                            style={{
                              color:
                                Number(stock) === 0
                                  ? "red"
                                  : Number(stock) <= 5
                                  ? "orange"
                                  : "green",
                              fontWeight: "bold",
                            }}
                          >
                            {Number(stock) === 0
                              ? "Out Of Stock"
                              : Number(stock) <= 5
                              ? `Low Stock (${stock})`
                              : `${stock} In Stock`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Bar */}
            <div className="ap-submit-bar">
              <div className="ap-submit-info">
                <span className="ap-submit-info-icon">💡</span>
                Product will be visible in the store immediately after adding.
              </div>
              <div className="ap-submit-actions">
                <button type="button" className="ap-btn-secondary" onClick={() => navigate("/admin/products-list")}>
                  Cancel
                </button>
                <button type="submit" className={`ap-btn-submit ${submitting ? "ap-btn-submit--loading" : ""}`} disabled={submitting}>
                  {submitting ? "Adding Product..." : "🚀 Add Product"}
                </button>
              </div>
            </div>
          </form>

          {showCropper && (
            <div className="crop-modal">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(croppedArea, croppedAreaPixels) =>
                  setCroppedAreaPixels(croppedAreaPixels)
                }
              />

              <button>
                Crop & Upload
              </button>
            </div>
          )}

          {showImage && (
            <div
              className="image-modal"
              onClick={() => setShowImage(false)}
            >
              <img
                src={image}
                alt="Large Preview"
                className="large-image"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminProducts;