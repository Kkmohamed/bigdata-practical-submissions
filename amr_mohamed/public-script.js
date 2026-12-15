// الصفحة بتكلم السيرفر بـ fetch: GET للعرض، POST للإضافة، PATCH للتعديل، DELETE للمسح

const API = '/students';

const tbody = document.getElementById('students-body');
const form = document.getElementById('student-form');
const message = document.getElementById('message');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const ageInput = document.getElementById('age');
const courseInput = document.getElementById('course');

let editId = null; // لو فيه قيمة، يبقى إحنا في وضع تعديل

// ---------- الرسائل ----------
function showMessage(text, isError) {
  message.textContent = text;
  message.className = text ? (isError ? 'error' : 'ok') : '';
}

// ---------- تاسك 2: نجيب الداتا من السيرفر ونعرضها ----------
async function loadStudents() {
  try {
    const res = await fetch(API); // GET /students
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.error || 'مش قادر أجيب الداتا', true);
      return;
    }

    renderTable(data);
  } catch (err) {
    showMessage('السيرفر مش شغال', true);
  }
}

function makeCell(text) {
  const td = document.createElement('td');
  td.textContent = text;
  return td;
}

function renderTable(students) {
  tbody.innerHTML = '';

  if (students.length === 0) {
    const tr = document.createElement('tr');
    const td = makeCell('مفيش طلاب');
    td.colSpan = 5;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  students.forEach(function (s) {
    const tr = document.createElement('tr');
    tr.appendChild(makeCell(s.name));
    tr.appendChild(makeCell(s.email));
    tr.appendChild(makeCell(s.age === undefined || s.age === null ? '' : String(s.age)));
    tr.appendChild(makeCell(s.course || ''));

    const actions = document.createElement('td');

    const editBtn = document.createElement('button');
    editBtn.textContent = 'تعديل';
    editBtn.onclick = function () { startEdit(s); };

    const delBtn = document.createElement('button');
    delBtn.textContent = 'مسح';
    delBtn.onclick = function () { deleteStudent(s); };

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    tr.appendChild(actions);
    tbody.appendChild(tr);
  });
}

// ---------- تاسك 3 و 4: الفورم (إضافة جديدة أو تعديل موجود) ----------
form.addEventListener('submit', async function (e) {
  e.preventDefault(); // ممنوع الصفحة تعمل refresh لوحدها

  const body = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    age: Number(ageInput.value),
    course: courseInput.value.trim(),
  };

  const url = editId ? API + '/' + editId : API;
  const method = editId ? 'PATCH' : 'POST';

  try {
    const res = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.error || 'حصل خطأ', true);
      return;
    }

    showMessage(editId ? 'اتعدل الطالب' : 'اتضاف الطالب', false);
    resetForm();
    loadStudents();
  } catch (err) {
    showMessage('السيرفر مش شغال', true);
  }
});

function startEdit(s) {
  editId = s._id;
  nameInput.value = s.name;
  emailInput.value = s.email;
  ageInput.value = s.age;
  courseInput.value = s.course || '';
  submitBtn.textContent = 'حفظ التعديل';
  cancelBtn.hidden = false;
  showMessage('بتعدل: ' + s.name, false);
  form.scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
  editId = null;
  form.reset();
  submitBtn.textContent = 'ضيف طالب';
  cancelBtn.hidden = true;
}

cancelBtn.addEventListener('click', function () {
  resetForm();
  showMessage('', false);
});

// ---------- تاسك 4: المسح ----------
async function deleteStudent(s) {
  const sure = confirm('متأكد إنك عايز تمسح ' + s.name + '؟');
  if (!sure) return;

  try {
    const res = await fetch(API + '/' + s._id, { method: 'DELETE' });
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.error || 'مش قادر أمسح', true);
      return;
    }

    showMessage('اتمسح الطالب', false);
    loadStudents();
  } catch (err) {
    showMessage('السيرفر مش شغال', true);
  }
}

// أول ما الصفحة تفتح: هات الطلاب
loadStudents();
