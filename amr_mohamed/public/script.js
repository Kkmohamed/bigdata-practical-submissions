var API = '/students';
  var PREVIEW = location.protocol === 'file:';

  var DEMO = [
    { _id:'1', name:'Ahmed Ali',    email:'ahmed@example.com',    age:20, course:'Big Data' },
    { _id:'2', name:'Sara Hassan',  email:'sara@example.com',     age:21, course:'Big Data' },
    { _id:'3', name:'Omar Khaled',  email:'omar@example.com',     age:19, course:'Big Data' },
    { _id:'4', name:'Mona Samir',   email:'mona@example.com',     age:22, course:'Big Data' },
    { _id:'5', name:'Youssef Adel', email:'youssef@example.com',  age:20, course:'Big Data' }
  ];

  var state = { students: [], query: '', editingId: null, pendingDelete: null };

  function byId(id){ return document.getElementById(id); }

  function el(tag, cls, text){
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function initials(name){
    var parts = String(name || '?').trim().split(' ');
    var out = '';
    for (var i = 0; i < parts.length && out.length < 2; i++){
      if (parts[i]) out += parts[i].charAt(0);
    }
    return out.toUpperCase();
  }

  function avatarStyle(name){
    var colors = [
      'linear-gradient(135deg,#22D3EE,#7C5CFF)',
      'linear-gradient(135deg,#F472B6,#7C5CFF)',
      'linear-gradient(135deg,#34D399,#22D3EE)',
      'linear-gradient(135deg,#FBBF24,#F472B6)',
      'linear-gradient(135deg,#7C5CFF,#34D399)'
    ];
    var sum = 0;
    var s = String(name || 'x');
    for (var i = 0; i < s.length; i++) sum += s.charCodeAt(i);
    return colors[sum % colors.length];
  }

  function toast(text, isError){
    var box = byId('toasts');
    var t = el('div', 'toast ' + (isError ? 'err' : 'ok'));
    t.appendChild(el('span', 'dot'));
    t.appendChild(el('span', '', text));
    box.appendChild(t);
    setTimeout(function(){
      t.style.opacity = '0';
      t.style.transition = 'opacity .3s';
      setTimeout(function(){ if (t.parentNode) t.parentNode.removeChild(t); }, 320);
    }, 2600);
  }

  function countUp(node, to){
    var from = Number(node.textContent) || 0;
    if (from === to){ node.textContent = String(to); return; }
    var start = null;
    function step(ts){
      if (!start) start = ts;
      var p = Math.min((ts - start) / 450, 1);
      node.textContent = String(Math.round(from + (to - from) * p));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  async function apiList(){
    if (PREVIEW) return DEMO.slice();
    var res = await fetch(API);
    var data = await res.json();
    if (!res.ok) throw new Error(data.error || 'مش قادر أجيب الداتا');
    return data;
  }

  async function apiCreate(body){
    if (PREVIEW){
      var copy = Object.assign({ _id: String(Date.now()) }, body);
      DEMO.push(copy);
      return copy;
    }
    var res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    var data = await res.json();
    if (!res.ok) throw new Error(data.error || 'مش قادر أضيف');
    return data;
  }

  async function apiUpdate(id, body){
    if (PREVIEW){
      for (var i = 0; i < DEMO.length; i++){
        if (DEMO[i]._id === id) DEMO[i] = Object.assign({}, DEMO[i], body);
      }
      return { ok: true };
    }
    var res = await fetch(API + '/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    var data = await res.json();
    if (!res.ok) throw new Error(data.error || 'مش قادر أعدل');
    return data;
  }

  async function apiDelete(id){
    if (PREVIEW){
      for (var i = DEMO.length - 1; i >= 0; i--){
        if (DEMO[i]._id === id) DEMO.splice(i, 1);
      }
      return { ok: true };
    }
    var res = await fetch(API + '/' + id, { method: 'DELETE' });
    var data = await res.json();
    if (!res.ok) throw new Error(data.error || 'مش قادر أمسح');
    return data;
  }

  function showSkeleton(){
    var grid = byId('grid');
    grid.innerHTML = '';
    byId('empty').hidden = true;
    for (var i = 0; i < 4; i++){
      var sk = el('div', 'sk');
      sk.appendChild(el('div', 'sk-line'));
      sk.appendChild(el('div', 'sk-line'));
      var short = el('div', 'sk-line');
      short.style.width = '55%';
      sk.appendChild(short);
      grid.appendChild(sk);
    }
  }

  async function loadStudents(){
    showSkeleton();
    try {
      state.students = await apiList();
      render();
    } catch (err){
      byId('grid').innerHTML = '';
      byId('empty').hidden = false;
      toast(err.message || 'السيرفر مش شغال', true);
    }
  }

  function updateStats(){
    var list = state.students;
    countUp(byId('stat-count'), list.length);

    var total = 0, n = 0, courses = {};
    for (var i = 0; i < list.length; i++){
      var age = Number(list[i].age);
      if (!isNaN(age) && age > 0){ total += age; n++; }
      var c = String(list[i].course || '').trim();
      if (c) courses[c] = true;
    }
    countUp(byId('stat-avg'), n ? Math.round(total / n) : 0);
    countUp(byId('stat-courses'), Object.keys(courses).length);
  }

  function makeCard(s, index){
    var card = el('div', 'card');
    card.style.animationDelay = (index * 45) + 'ms';

    var top = el('div', 'card-top');
    var av = el('div', 'avatar', initials(s.name));
    av.style.background = avatarStyle(s.name);
    top.appendChild(av);

    var info = el('div');
    info.style.minWidth = '0';
    info.appendChild(el('div', 'card-name', s.name || 'بدون اسم'));
    info.appendChild(el('div', 'card-mail', s.email || ''));
    top.appendChild(info);
    card.appendChild(top);

    var chips = el('div', 'chips');
    chips.appendChild(el('span', 'chip age', 'السن: ' + (s.age === undefined || s.age === null ? '-' : s.age)));
    chips.appendChild(el('span', 'chip course', s.course || 'بدون كورس'));
    card.appendChild(chips);

    var actions = el('div', 'card-actions');
    var editBtn = el('button', 'mini', 'تعديل');
    editBtn.type = 'button';
    editBtn.onclick = function(){ openModal(s); };
    var delBtn = el('button', 'mini del', 'مسح');
    delBtn.type = 'button';
    delBtn.onclick = function(){ askDelete(s); };
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    card.appendChild(actions);

    return card;
  }

  function render(){
    var grid = byId('grid');
    grid.innerHTML = '';

    var q = state.query.trim().toLowerCase();
    var list = state.students.filter(function(s){
      if (!q) return true;
      var hay = String(s.name || '') + ' ' + String(s.email || '') + ' ' + String(s.course || '');
      return hay.toLowerCase().indexOf(q) > -1;
    });

    if (list.length === 0){
      byId('empty').hidden = false;
    } else {
      byId('empty').hidden = true;
      for (var i = 0; i < list.length; i++) grid.appendChild(makeCard(list[i], i));
    }

    updateStats();
  }

  function openModal(student){
    state.editingId = student ? student._id : null;
    byId('modal-title').textContent = student ? 'تعديل بيانات الطالب' : 'ضيف طالب جديد';
    byId('save-btn').textContent = student ? 'حفظ التعديل' : 'حفظ';
    byId('f-name').value = student ? (student.name || '') : '';
    byId('f-email').value = student ? (student.email || '') : '';
    byId('f-age').value = student ? (student.age === undefined ? '' : student.age) : '';
    byId('f-course').value = student ? (student.course || '') : 'Big Data';
    byId('overlay').hidden = false;
    setTimeout(function(){ byId('f-name').focus(); }, 60);
  }

  function closeModal(){
    byId('overlay').hidden = true;
    byId('form').reset();
    state.editingId = null;
  }

  byId('add-btn').onclick = function(){ openModal(null); };
  byId('close-btn').onclick = closeModal;
  byId('cancel-btn').onclick = closeModal;
  byId('overlay').onclick = function(e){ if (e.target === byId('overlay')) closeModal(); };

  byId('form').addEventListener('submit', async function(e){
    e.preventDefault();

    var body = {
      name: byId('f-name').value.trim(),
      email: byId('f-email').value.trim(),
      age: Number(byId('f-age').value),
      course: byId('f-course').value.trim()
    };

    if (!body.name || !body.email || !body.age){
      toast('الاسم والإيميل والسن مطلوبين', true);
      return;
    }

    var saveBtn = byId('save-btn');
    saveBtn.disabled = true;

    try {
      if (state.editingId){
        await apiUpdate(state.editingId, body);
        toast('اتعدل الطالب');
      } else {
        await apiCreate(body);
        toast('اتضاف الطالب');
      }
      closeModal();
      await loadStudents();
    } catch (err){
      toast(err.message || 'حصل خطأ', true);
    } finally {
      saveBtn.disabled = false;
    }
  });

  function askDelete(student){
    state.pendingDelete = student;
    byId('confirm-text').textContent = 'هتمسح ' + (student.name || 'الطالب') + ' من الداتابيز؟';
    byId('confirm-overlay').hidden = false;
  }

  function closeConfirm(){
    byId('confirm-overlay').hidden = true;
    state.pendingDelete = null;
  }

  byId('confirm-no').onclick = closeConfirm;
  byId('confirm-overlay').onclick = function(e){ if (e.target === byId('confirm-overlay')) closeConfirm(); };

  byId('confirm-yes').onclick = async function(){
    var target = state.pendingDelete;
    if (!target) return;
    try {
      await apiDelete(target._id);
      toast('اتمسح الطالب');
      closeConfirm();
      await loadStudents();
    } catch (err){
      toast(err.message || 'مش قادر أمسح', true);
    }
  };

  byId('search').addEventListener('input', function(e){
    state.query = e.target.value;
    render();
  });

  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){ closeModal(); closeConfirm(); }
  });

  loadStudents();
