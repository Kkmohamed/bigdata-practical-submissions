const express = require("express");

const {
    createProduct,
    getNextProductId,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require("../Controllers/productController");

const upload = require("../Middleware/upload");

const router = express.Router();

// Create Product with Image
router.post("/", upload.single("Product_Image"), createProduct);

// Next Product ID
router.get("/next-id", getNextProductId);

// Get All Products
router.get("/", getAllProducts);

// Get Product By ID
router.get("/:id", getProductById);

// Update Product with Image
router.put("/:id", upload.single("Product_Image"), updateProduct);

// Delete Product
router.delete("/:id", deleteProduct);

module.exports = router;