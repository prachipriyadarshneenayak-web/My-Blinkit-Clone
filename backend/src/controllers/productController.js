const cloudinary = require("../config/cloudinary");
const Product = require("../models/Product");
const ActivityLog = require("../models/ActivityLog");
const { getSocket } = require("../socket");

// Create Product
const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);

    await ActivityLog.create({
      admin: req.user.id,
      action: "ADD_PRODUCT",
      description: `Added product "${product.name}"`,
    });

    const io = getSocket();

    if (io) {
      io.emit("productUpdated", {
        message: "➕ Product Added",
      });
    }

    res.status(201).json({
      message: "Product Created Successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get Products + Search + Filters
const getProducts = async (req, res) => {
  try {
    const { keyword, category, minPrice, maxPrice } = req.query;

    let filter = {};

    if (keyword) {
      filter.name = {
        $regex: keyword,
        $options: "i",
      };
    }

    if (category) {
      filter.category = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    const products = await Product.find(filter).sort({
      price: 1,
    });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get Single Product
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("reviews.user", "name");
      
    if (!product) {
      return res.status(404).json({
        message: "Product Not Found",
      });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update Product
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        message: "Product Not Found",
      });
    }

    const io = getSocket();

    if (io) {

      io.emit("productUpdated", {
        message: "✏ Product Updated",
      });

      if (product.stock <= 5) {
        io.emit("lowStockAlert", {
          message: "⚠ Low Stock Alert",
          product: product.name,
          stock: product.stock,
        });
      }

    }

    res.status(200).json({
      message: "Product Updated Successfully",
      product,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product Not Found",
      });
    }

    await ActivityLog.create({
      admin: req.user.id,
      action: "DELETE_PRODUCT",
      description: `Deleted product "${product.name}"`,
    });

    const io = getSocket();

    if (io) {
      io.emit("productUpdated", {
        message: "🗑 Product Deleted",
      });
    }

    res.status(200).json({
      message: "Product Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Add Review
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const product = await Product.findById(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product Not Found",
      });
    }

    // Check if already reviewed
    const alreadyReviewed = product.reviews.find(
      (review) =>
        review.user.toString() === req.user.id
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        message:
          "You have already reviewed this product",
      });
    }

    // Add review
    product.reviews.push({
      user: req.user.id,
      rating: Number(rating),
      comment,
    });

    // Calculate average rating
    const totalRating = product.reviews.reduce(
      (sum, review) => sum + review.rating,
      0
    );

    product.averageRating =
      product.reviews.length > 0
        ? Number(
            (
              totalRating /
              product.reviews.length
            ).toFixed(1)
          )
        : 0;

    await product.save();

    res.status(200).json({
      message: "Review Added Successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Review
const deleteReview = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product Not Found",
      });
    }

    product.reviews = product.reviews.filter(
      (review) =>
        review._id.toString() !== req.params.reviewId
    );

    if (product.reviews.length > 0) {
      product.averageRating =
        product.reviews.reduce(
          (sum, review) => sum + review.rating,
          0
        ) / product.reviews.length;
    } else {
      product.averageRating = 0;
    }

    await product.save();

    res.status(200).json({
      message: "Review Deleted Successfully",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Upload Product Image
const uploadProductImage = async (req, res) => {
  try {
    const result =
      await cloudinary.uploader.upload(
        req.file.path,
        {
          folder: "blinkit-products",
        }
      );

    res.status(200).json({
      imageUrl: result.secure_url,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

const updateStock = async (req, res) => {
  try {

    const { products, increase } = req.body;

    await Product.updateMany(
      {
        _id: {
          $in: products,
        },
      },
      {
        $inc: {
          stock: increase,
        },
      }
    );

    const updatedProducts = await Product.find({
      _id: {
        $in: products,
      },
    });

    const io = getSocket();

    if (io) {

      io.emit("productUpdated", {
        message: "📦 Stock Updated",
      });

      updatedProducts.forEach((product) => {

        if (product.stock <= 5) {

          io.emit("lowStockAlert", {
            message: "⚠ Low Stock Alert",
            product: product.name,
            stock: product.stock,
          });

        }

      });

    }

    res.json({
      message: "Stock Updated",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  addReview,
  deleteReview,
  uploadProductImage,
  updateStock,
};