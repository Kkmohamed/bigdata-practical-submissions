const API_BASE = "http://localhost:7000/api";

const PRODUCTS_URL = `${API_BASE}/products`;
const CATEGORIES_URL = `${API_BASE}/categories`;

const productsContainer = document.getElementById("productsContainer");
const productCount = document.getElementById("productCount");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");

const productModal = document.getElementById("productModal");
const productForm = document.getElementById("productForm");

const openAddModal = document.getElementById("openAddModal");
const closeModal = document.getElementById("closeModal");
const cancelModal = document.getElementById("cancelModal");

const modalTitle = document.getElementById("modalTitle");
const saveProductBtn = document.getElementById("saveProductBtn");

const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const productCardId = document.getElementById("productCardId");
const productPrice = document.getElementById("productPrice");
const productCategory = document.getElementById("productCategory");
const productStatus = document.getElementById("productStatus");

const productImage = document.getElementById("productImage");
const imageUploadArea = document.getElementById("imageUploadArea");
const imagePreview = document.getElementById("imagePreview");
const uploadPlaceholder = document.getElementById("uploadPlaceholder");
const removeImage = document.getElementById("removeImage");

let products = [];
let categories = [];
let selectedImage = null;

async function fetchData(url) {
    const response = await fetch(url);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Request failed");
    }

    return result;
}

async function loadCategories() {
    try {
        const result = await fetchData(CATEGORIES_URL);

        categories = result.data || [];

        productCategory.innerHTML =
            '<option value="">Select Category</option>';

        categoryFilter.innerHTML =
            '<option value="">All Categories</option>';

        categories.forEach(category => {
            const id = category._id;

            const name =
                category.Category_Name ||
                category.categoryName ||
                category.name ||
                category.Name ||
                `Category ${id}`;

            const option1 = document.createElement("option");
            option1.value = id;
            option1.textContent = name;

            const option2 = document.createElement("option");
            option2.value = id;
            option2.textContent = name;

            productCategory.appendChild(option1);
            categoryFilter.appendChild(option2);
        });

    } catch (error) {
        console.error("Categories Error:", error);
        alert("Failed to load categories");
    }
}

async function loadProducts() {
    try {
        const result = await fetchData(PRODUCTS_URL);

        products = result.data || [];

        renderProducts();

    } catch (error) {
        console.error("Products Error:", error);

        productsContainer.innerHTML = "";
        emptyState.hidden = false;
        productCount.textContent = "0 Products";

        alert("Failed to load products. Check your server.");
    }
}

function getCategoryNumericId(category) {
    const possibleFields = [
        "Category_Card_Id",
        "Category_Id",
        "Category_ID",
        "CategoryId",
        "categoryId"
    ];

    for (const field of possibleFields) {
        const value = Number(category[field]);

        if (Number.isFinite(value) && value > 0) {
            return value;
        }
    }

    return null;
}

function getCategoryReference(product) {
    if (product.categoryRef && typeof product.categoryRef === "object") {
        return product.categoryRef._id;
    }

    return product.categoryRef || "";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getImageURL(image) {
    if (!image) return "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
        return image;
    }

    return `http://localhost:7000/${image.replace(/^\/+/, "")}`;
}

function renderProducts() {
    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;

    const filteredProducts = products.filter(product => {
        const name = String(product.Product_Name || "").toLowerCase();
        const id = String(product.Product_Card_Id || "");

        const categoryId = getCategoryReference(product);

        const matchesSearch =
            name.includes(searchValue) || id.includes(searchValue);

        const matchesCategory =
            !selectedCategory || categoryId === selectedCategory;

        const matchesStatus =
            !selectedStatus || product.Product_Status === selectedStatus;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    productsContainer.innerHTML = "";

    productCount.textContent = `${filteredProducts.length} Products`;

    emptyState.hidden = filteredProducts.length !== 0;

    filteredProducts.forEach(product => {
        const card = document.createElement("div");

        card.className = "product-card";

        const imageURL = getImageURL(product.Product_Image);

        const categoryName =
            product.categoryRef?.Category_Name ||
            product.categoryRef?.categoryName ||
            product.categoryRef?.name ||
            "Uncategorized";

        card.innerHTML = `
            <div class="product-image-wrapper">
                ${
                    imageURL
                    ? `<img src="${escapeHTML(imageURL)}"
                        class="product-image"
                        alt="${escapeHTML(product.Product_Name)}"
                        onerror="this.style.display='none'">`
                    : `<div class="empty-state">No Image</div>`
                }
            </div>

            <div class="product-info">
                <h3>${escapeHTML(product.Product_Name)}</h3>

                <p class="product-meta">
                    ID: ${escapeHTML(product.Product_Card_Id)}
                    <br>
                    ${escapeHTML(categoryName)}
                </p>

                <span class="status-badge ${
                    product.Product_Status === "Active"
                       ? "active-status"
                       : "inactive-status"
                    }">
                       ${escapeHTML(product.Product_Status)}
                </span>

                <p class="product-price">
                    ${escapeHTML(product.Product_Price)}
                </p>

                <div class="product-actions">
                    <button type="button" class="edit-btn">Edit</button>
                    <button type="button" class="delete-btn">Delete</button>
                </div>
            </div>
        `;

        card.querySelector(".edit-btn").addEventListener("click", () => {
            editProduct(product._id);
        });

        card.querySelector(".delete-btn").addEventListener("click", () => {
            deleteProduct(product._id);
        });

        productsContainer.appendChild(card);
    });
}

function openModal() {
    productModal.classList.add("active");
}

function closeProductModal() {
    productModal.classList.remove("active");
    productForm.reset();

    productId.value = "";
    selectedImage = null;

    imagePreview.src = "";
    imagePreview.hidden = true;

    uploadPlaceholder.hidden = false;
    removeImage.hidden = true;

    modalTitle.textContent = "Add New Product";
    saveProductBtn.textContent = "Save Product";
}

openAddModal.addEventListener("click", () => {
    closeProductModal();
    openModal();
});

closeModal.addEventListener("click", closeProductModal);
cancelModal.addEventListener("click", closeProductModal);

productModal.addEventListener("click", event => {
    if (event.target === productModal) {
        closeProductModal();
    }
});

// Add / Update Product Using FormData
productForm.addEventListener("submit", async event => {
    event.preventDefault();

    const selectedCategory = categories.find(
        category => category._id === productCategory.value
    );

    if (!selectedCategory) {
        alert("Please select a valid category");
        return;
    }

    const categoryNumericId = getCategoryNumericId(selectedCategory);

    if (categoryNumericId === null) {
        alert("Cannot find numeric ID field for this category.");
        return;
    }

    const formData = new FormData();

    formData.append("Product_Card_Id", Number(productCardId.value));
    formData.append("Product_Name", productName.value.trim());
    formData.append("Product_Price", Number(productPrice.value));
    formData.append("Product_Status", productStatus.value);
    formData.append("Product_Category_Id", categoryNumericId);
    formData.append("categoryRef", selectedCategory._id);

    if (selectedImage) {
        formData.append("Product_Image", selectedImage);
    }

    const id = productId.value;

    const url = id ? `${PRODUCTS_URL}/${id}` : PRODUCTS_URL;
    const method = id ? "PUT" : "POST";

    saveProductBtn.disabled = true;
    saveProductBtn.textContent = "Saving...";

    for (const [k, v] of formData.entries()) console.log("SEND:", k, v);
    try {
        const response = await fetch(url, {
            method,
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to save product");
        }

        alert(result.message || "Product saved successfully");

        closeProductModal();
        await loadProducts();

    } catch (error) {
        console.error("Save Error:", error);
        alert(error.message);

    } finally {
        saveProductBtn.disabled = false;
        saveProductBtn.textContent = id ? "Update Product" : "Save Product";
    }
});

function editProduct(id) {
    const product = products.find(item => item._id === id);

    if (!product) return;

    closeProductModal();

    productId.value = product._id;
    productName.value = product.Product_Name;
    productCardId.value = product.Product_Card_Id;
    productPrice.value = product.Product_Price;
    productStatus.value = product.Product_Status;
    productCategory.value = getCategoryReference(product);

    if (product.Product_Image) {
        imagePreview.src = getImageURL(product.Product_Image);
        imagePreview.hidden = false;
        uploadPlaceholder.hidden = true;
        removeImage.hidden = false;
    }

    modalTitle.textContent = "Edit Product";
    saveProductBtn.textContent = "Update Product";

    openModal();
}

async function deleteProduct(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${PRODUCTS_URL}/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to delete product");
        }

        alert(result.message || "Product deleted successfully");

        await loadProducts();

    } catch (error) {
        console.error("Delete Error:", error);
        alert(error.message);
    }
}

searchInput.addEventListener("input", renderProducts);

categoryFilter.addEventListener("change", renderProducts);
statusFilter.addEventListener("change", renderProducts);

imageUploadArea.addEventListener("click", event => {
    if (
        event.target.closest("#removeImage") ||
        event.target.id === "productImage"
    ) {
        return;
    }

    productImage.click();
});

productImage.addEventListener("change", () => {
    const file = productImage.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        productImage.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size must not exceed 5MB");
        productImage.value = "";
        return;
    }

    selectedImage = file;

    const reader = new FileReader();

    reader.onload = event => {
        imagePreview.src = event.target.result;
        imagePreview.hidden = false;
        uploadPlaceholder.hidden = true;
        removeImage.hidden = false;
    };

    reader.readAsDataURL(file);
});

removeImage.addEventListener("click", event => {
    event.stopPropagation();

    selectedImage = null;
    productImage.value = "";

    imagePreview.src = "";
    imagePreview.hidden = true;

    uploadPlaceholder.hidden = false;
    removeImage.hidden = true;
});

imageUploadArea.addEventListener("dragover", event => {
    event.preventDefault();
    imageUploadArea.classList.add("drag-over");
});

imageUploadArea.addEventListener("dragleave", () => {
    imageUploadArea.classList.remove("drag-over");
});

imageUploadArea.addEventListener("drop", event => {
    event.preventDefault();
    imageUploadArea.classList.remove("drag-over");

    const file = event.dataTransfer.files[0];

    if (!file || !file.type.startsWith("image/")) {
        alert("Please drop an image file");
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size must not exceed 5MB");
        return;
    }

    productImage.files = event.dataTransfer.files;
    productImage.dispatchEvent(new Event("change"));
});

document.getElementById("openAddModal").addEventListener("click", async () => {
    try {
        const r = await fetch(`${PRODUCTS_URL}/next-id`);
        const data = await r.json();
        productCardId.value = data.nextId;
        productCardId.readOnly = true;
    } catch (e) {
        console.error("Next ID Error:", e);
    }
});

// Navigation
const navLinks = document.querySelectorAll(".nav-link");

const pages = {
    dashboard: document.getElementById("dashboardPage"),
    products: document.getElementById("productsPage"),
    categories: document.getElementById("categoriesPage"),
    departments: document.getElementById("departmentsPage")
};

const pageTitle = document.getElementById("pageTitle");
const breadcrumb = document.getElementById("breadcrumb");

async function showPage(pageName) {

    Object.values(pages).forEach(page => {
        page.hidden = true;
        page.classList.remove("active");
    });

    pages[pageName].hidden = false;
    pages[pageName].classList.add("active");

    navLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === pageName
        );
    });

    const titles = {
        dashboard: "Dashboard",
        products: "Product Management",
        categories: "Categories Management",
        departments: "Departments Management"
    };

    pageTitle.textContent = titles[pageName];
    breadcrumb.textContent = `Management / ${titles[pageName]}`;

    if (pageName === "products") {
        await loadCategories();
        await loadProducts();
    }
}

navLinks.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showPage(link.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.go);
    });
});

// Start with Dashboard
showPage("dashboard");

