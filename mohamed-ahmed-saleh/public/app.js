const productForm = document.getElementById("product-form");
const formTitle = document.getElementById("form-title");
const nameInput = document.getElementById("name");
const categoryInput = document.getElementById("category");
const priceInput = document.getElementById("price");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const productsBody = document.getElementById("products-body");
const statusBadge = document.getElementById("status");
const alertBox = document.getElementById("alert-box");

let productsCache = [];
let editingId = null;
let alertTimer = null;

function showAlert(message, type = "success") {
  alertBox.textContent = message;
  alertBox.className = `alert alert-${type}`;
  clearTimeout(alertTimer);
  alertTimer = setTimeout(() => {
    alertBox.className = "alert hidden";
  }, 3500);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function resetForm() {
  editingId = null;
  productForm.reset();
  formTitle.textContent = "Add New Product";
  submitBtn.textContent = "Add Product";
  cancelBtn.classList.add("hidden");
}

// 1. GET
async function fetchProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("Could not load products");

    productsCache = await response.json();

    if (productsCache.length === 0) {
      statusBadge.textContent = "0 items";
      productsBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center; color:#64748b; padding:20px;">
            No products found. Add your first product above!
          </td>
        </tr>
      `;
      return;
    }

    statusBadge.textContent = `${productsCache.length} items`;
    productsBody.innerHTML = productsCache
      .map(
        (product, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(product.name)}</td>
          <td>${escapeHtml(product.category)}</td>
          <td>${Number(product.price).toLocaleString()}</td>
          <td>
            <div class="actions-cell">
              <button class="btn btn-edit" data-action="edit" data-id="${product._id}">Edit</button>
              <button class="btn btn-delete" data-action="delete" data-id="${product._id}">Delete</button>
            </div>
          </td>
        </tr>
      `,
      )
      .join("");
  } catch (err) {
    statusBadge.textContent = "Error";
    showAlert("Failed to load products from the server.", "error");
  }
}

// 2. POST , PATCH
productForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    name: nameInput.value.trim(),
    category: categoryInput.value.trim(),
    price: Number(priceInput.value),
  };

  try {
    const isEditing = editingId !== null;
    const endpoint = isEditing ? `/api/products/${editingId}` : "/api/products";
    const method = isEditing ? "PATCH" : "POST";

    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      showAlert(data.error || "Operation failed.", "error");
      return;
    }

    showAlert(
      isEditing
        ? "Product updated successfully!"
        : "Product added successfully!",
    );
    resetForm();
    await fetchProducts();
  } catch (err) {
    showAlert("Network error. Check if the server is running.", "error");
  }
});

cancelBtn.addEventListener("click", resetForm);

// 3. Edit , DELETE
productsBody.addEventListener("click", async (e) => {
  const button = e.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;

  if (action === "edit") {
    const product = productsCache.find((p) => p._id === id);
    if (!product) return;

    editingId = id;
    nameInput.value = product.name;
    categoryInput.value = product.category;
    priceInput.value = product.price;
    formTitle.textContent = `Edit Product: ${product.name}`;
    submitBtn.textContent = "Save Changes";
    cancelBtn.classList.remove("hidden");
    productForm.scrollIntoView({ behavior: "smooth" });
  }

  if (action === "delete") {
    try {
      const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await response.json();

      if (!response.ok) {
        showAlert(data.error || "Failed to delete product.", "error");
        return;
      }

      if (editingId === id) resetForm();
      showAlert("Product deleted successfully!");
      await fetchProducts();
    } catch (err) {
      showAlert("Network error while deleting product.", "error");
    }
  }
});

fetchProducts();
