const form = document.getElementById("addForm");
const tableBody = document.getElementById("tableBody");

async function loadItems() {
  const res = await fetch("/api/items");
  const items = await res.json();
  tableBody.innerHTML = "";
  items.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.department}</td>
      <td>${item.grade}</td>
    `;
    tableBody.appendChild(row);
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const department = document.getElementById("department").value.trim();
  const grade = document.getElementById("grade").value.trim();

  const res = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, department, grade })
  });

  if (res.ok) {
    form.reset();
    loadItems();
  }
});

loadItems();
