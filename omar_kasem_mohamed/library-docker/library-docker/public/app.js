const addForm = document.getElementById("addForm");
const editBox = document.getElementById("editBox");
const editForm = document.getElementById("editForm");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const messageBox = document.getElementById("messageBox");
const tableBody = document.getElementById("tableBody");

function showMessage(text, type = "success") {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
}

function hideMessage() {
  messageBox.textContent = "";
  messageBox.className = "message hidden";
}

function openEditForm(book) {
  hideMessage();
  document.getElementById("editId").value = book._id;
  document.getElementById("editTitle").value = book.title;
  document.getElementById("editAuthor").value = book.author;
  document.getElementById("editYear").value = book.year;
  editBox.classList.remove("hidden");
}

function closeEditForm() {
  editForm.reset();
  editBox.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", closeEditForm);

async function loadBooks() {
  try {
    const res = await fetch("/api/books");
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.error || "Failed to load books", "error");
      return;
    }

    tableBody.innerHTML = "";
    data.forEach((book) => {
      const row = document.createElement("tr");

      const titleTd = document.createElement("td");
      titleTd.textContent = book.title;

      const authorTd = document.createElement("td");
      authorTd.textContent = book.author;

      const yearTd = document.createElement("td");
      yearTd.textContent = book.year;

      const actionsTd = document.createElement("td");

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.className = "edit-btn";
      editBtn.addEventListener("click", () => openEditForm(book));

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "delete-btn";
      deleteBtn.addEventListener("click", () => deleteBook(book._id));

      actionsTd.appendChild(editBtn);
      actionsTd.appendChild(deleteBtn);

      row.appendChild(titleTd);
      row.appendChild(authorTd);
      row.appendChild(yearTd);
      row.appendChild(actionsTd);

      tableBody.appendChild(row);
    });
  } catch (err) {
    showMessage("Network error while loading books", "error");
  }
}

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();

  const title = document.getElementById("title").value.trim();
  const author = document.getElementById("author").value.trim();
  const year = document.getElementById("year").value.trim();

  try {
    const res = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, author, year })
    });
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.error || "Failed to add book", "error");
      return;
    }

    addForm.reset();
    showMessage("Book added successfully");
    loadBooks();
  } catch (err) {
    showMessage("Network error while adding book", "error");
  }
});

editForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideMessage();

  const id = document.getElementById("editId").value.trim();
  const title = document.getElementById("editTitle").value.trim();
  const author = document.getElementById("editAuthor").value.trim();
  const year = document.getElementById("editYear").value.trim();

  try {
    const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, author, year })
    });
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.error || "Failed to update book", "error");
      return;
    }

    closeEditForm();
    showMessage("Book updated successfully");
    loadBooks();
  } catch (err) {
    showMessage("Network error while updating book", "error");
  }
});

async function deleteBook(id) {
  hideMessage();

  try {
    const res = await fetch(`/api/books/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.error || "Failed to delete book", "error");
      return;
    }

    if (document.getElementById("editId").value === id) {
      closeEditForm();
    }

    showMessage("Book deleted successfully");
    loadBooks();
  } catch (err) {
    showMessage("Network error while deleting book", "error");
  }
}

loadBooks();
