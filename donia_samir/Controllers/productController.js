const Product = require("../Models/Product");
const asyncHandler = require("../Middleware/asyncHandler");

// Next Product ID
const getNextProductId = asyncHandler(async (req, res) => {
    const last = await Product.findOne().sort({ Product_Card_Id: -1 }).select("Product_Card_Id");
    res.status(200).json({ nextId: last ? last.Product_Card_Id + 1 : 1 });
});
 
// Create Product
const createProduct = asyncHandler(async (req, res) => {
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

const last = await Product.findOne().sort({ Product_Card_Id: -1 }).select("Product_Card_Id");
const nextId = last ? last.Product_Card_Id + 1 : 1;

const productData = {
    ...req.body,
    Product_Card_Id: nextId
};
    if (req.file) {
        productData.Product_Image = `/Images/${req.file.filename}`;
    }

    const product = await Product.create(productData);

    res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: product
    });

});

// Get All Products
const getAllProducts = asyncHandler(async (req, res) => {

    const products = await Product.find().populate({
        path: "categoryRef",
        populate: {
            path: "departmentRef"
        }
    });

    res.status(200).json({
        success: true,
        count: products.length,
        data: products
    });

});

// Get Product By Id
const getProductById = asyncHandler(async (req, res) => {

    const product = await Product.findById(req.params.id).populate({
        path: "categoryRef",
        populate: {
            path: "departmentRef"
        }
    });

    if (!product) {
        res.status(404);
        throw new Error("Product not found");
    }

    res.status(200).json({
        success: true,
        data: product
    });

});

// Update Product
const updateProduct = asyncHandler(async (req, res) => {

    const productData = {
        ...req.body
    };

    if (req.file) {
        productData.Product_Image = `/Images/${req.file.filename}`;
    }

    const product = await Product.findByIdAndUpdate(
        req.params.id,
        productData,
        {
            new: true,
            runValidators: true
        }
    );

    if (!product) {
        res.status(404);
        throw new Error("Product not found");
    }

    res.status(200).json({
        success: true,
        message: "Product updated successfully",
        data: product
    });

});

// Delete Product
const deleteProduct = asyncHandler(async (req, res) => {

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
        res.status(404);
        throw new Error("Product not found");
    }

    res.status(200).json({
        success: true,
        message: "Product deleted successfully"
    });

});

module.exports = {
    createProduct,
    getNextProductId,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
};
