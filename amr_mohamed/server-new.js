// ============================================================
// مشروع البيج داتا: تاسك 1 و 2 و 3 و 4 في ملف واحد
// التشغيل: npm start  ثم افتح  http://localhost:3000
// ============================================================

require('dotenv').config(); // بيقرا ملف .env لو موجود
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

// 1) الإعدادات: بنقراها من .env، ولو مش موجود بنستخدم القيم اللي تحت
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'bigdata_lab';

const app = express();
app.use(express.json()); // عشان req.body يشتغل مع POST و PATCH

let db; // هنا بنحفظ الداتابيز بعد ما نتصل

// 2) البيدج كلها في نص واحد: HTML + CSS + JavaScript
//    السيرفر بيبعتها لما حد يفتح localhost:3000
const page = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>لوحة طلاب Big Data</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" rel="stylesheet">
<style>
  /* ===== المتغيرات: كل الألوان في مكان واحد ===== */
  :root{
    --bg:#070A12;
    --card:rgba(255,255,255,.045);
    --line:rgba(255,255,255,.10);
    --text:#EAF0FF;
    --muted:#8B93AC;
    --violet:#7C5CFF;
    --cyan:#22D3EE;
    --pink:#F472B6;
    --green:#34D399;
    --red:#FB7185;
  }

  *{box-sizing:border-box;margin:0;padding:0}
  [hidden]{display:none !important}
  html,body{height:100%}
  body{
    font-family:'Cairo',system-ui,'Segoe UI',Tahoma,sans-serif;
    background:var(--bg);
    color:var(--text);
    min-height:100vh;
    overflow-x:hidden;
    position:relative;
  }

  /* ===== خلفية متحركة: تلات دوائر ملوّنة ورا كل حاجة ===== */
  .aurora{
    position:fixed;border-radius:50%;filter:blur(90px);opacity:.55;
    z-index:0;pointer-events:none;
    animation:float 18s ease-in-out infinite;
  }
  .a1{width:520px;height:520px;background:#7C5CFF;top:-180px;right:-120px}
  .a2{width:460px;height:460px;background:#22D3EE;bottom:-160px;left:-120px;animation-delay:-6s;opacity:.35}
  .a3{width:380px;height:380px;background:#F472B6;top:40%;left:45%;animation-delay:-12s;opacity:.25}
  @keyframes float{
    0%,100%{transform:translate(0,0) scale(1)}
    50%{transform:translate(30px,-40px) scale(1.12)}
  }

  .app{position:relative;z-index:1;max-width:1080px;margin:0 auto;padding:38px 20px 70px}

  /* ===== الهيدر ===== */
  .top{display:flex;flex-wrap:wrap;gap:22px;align-items:center;justify-content:space-between;margin-bottom:30px}
  .brand{display:flex;align-items:center;gap:14px}
  .logo{
    width:54px;height:54px;border-radius:16px;display:grid;place-items:center;
    font-weight:900;font-size:18px;letter-spacing:.5px;color:#0A0714;
    background:linear-gradient(135deg,var(--cyan),var(--violet) 55%,var(--pink));
    box-shadow:0 10px 30px rgba(124,92,255,.45);
  }
  h1{font-size:26px;font-weight:900;line-height:1.2}
  .grad{
    background:linear-gradient(90deg,var(--cyan),var(--violet),var(--pink));
    -webkit-background-clip:text;background-clip:text;color:transparent;
  }
  .sub{color:var(--muted);font-size:13px;margin-top:3px;font-weight:600}

  .stats{display:flex;gap:10px;flex-wrap:wrap}
  .stat{
    min-width:96px;padding:12px 16px;border-radius:16px;
    background:var(--card);border:1px solid var(--line);
    backdrop-filter:blur(12px);text-align:center;
  }
  .stat b{display:block;font-size:22px;font-weight:900;
    background:linear-gradient(90deg,#fff,#B9C4FF);-webkit-background-clip:text;background-clip:text;color:transparent}
  .stat span{font-size:11px;color:var(--muted);font-weight:700}

  /* ===== شريط البحث والزرار ===== */
  .toolbar{display:flex;gap:12px;align-items:center;margin-bottom:24px;flex-wrap:wrap}
  .search{
    flex:1;min-width:220px;display:flex;align-items:center;gap:10px;
    padding:0 16px;height:52px;border-radius:16px;
    background:var(--card);border:1px solid var(--line);
    backdrop-filter:blur(12px);transition:border-color .2s,box-shadow .2s;
  }
  .search:focus-within{border-color:rgba(124,92,255,.75);box-shadow:0 0 0 4px rgba(124,92,255,.16)}
  .search svg{opacity:.6;flex:none}
  .search input{
    flex:1;height:100%;background:none;border:0;outline:0;color:var(--text);
    font-family:inherit;font-size:15px;font-weight:600;
  }
  .search input::placeholder{color:#5F6883}

  .btn{
    font-family:inherit;font-size:14px;font-weight:800;cursor:pointer;
    border:1px solid transparent;border-radius:14px;padding:0 20px;height:52px;
    transition:transform .15s,box-shadow .2s,background .2s,opacity .2s;
  }
  .btn:active{transform:scale(.97)}
  .btn.primary{
    color:#0A0714;
    background:linear-gradient(135deg,var(--cyan),var(--violet) 60%,var(--pink));
    box-shadow:0 12px 30px rgba(124,92,255,.38);
  }
  .btn.primary:hover{box-shadow:0 16px 40px rgba(124,92,255,.55)}
  .btn.ghost{background:transparent;border-color:var(--line);color:var(--text)}
  .btn.ghost:hover{background:rgba(255,255,255,.06)}
  .btn.danger{background:linear-gradient(135deg,#FB7185,#F43F5E);color:#2A0710}
  .btn:disabled{opacity:.6;cursor:not-allowed}

  /* ===== شبكة الكروت ===== */
  .grid{display:flex;flex-direction:column;gap:12px}

  .card{
    position:relative;padding:14px 18px;border-radius:18px;
    display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center;
    background:var(--card);border:1px solid var(--line);
    backdrop-filter:blur(14px);
    animation:pop .35s ease both;
    transition:transform .2s,border-color .2s,box-shadow .2s;
    overflow:hidden;
  }
  .card:hover{transform:translateY(-4px);border-color:rgba(124,92,255,.55);box-shadow:0 18px 40px rgba(0,0,0,.45)}
  .card::after{
    content:'';position:absolute;inset:0;border-radius:20px;pointer-events:none;
    background:linear-gradient(135deg,rgba(124,92,255,.16),transparent 55%);
    opacity:0;transition:opacity .2s;
  }
  .card:hover::after{opacity:1}
  @keyframes pop{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}

  .card-top{display:flex;align-items:center;gap:12px;min-width:0}
  .avatar{
    width:46px;height:46px;border-radius:14px;flex:none;display:grid;place-items:center;
    font-weight:900;font-size:15px;color:#0A0714;
  }
  .card-name{font-size:16px;font-weight:800;line-height:1.3}
  .card-mail{font-size:12px;color:var(--muted);font-weight:600;direction:ltr;text-align:right;word-break:break-all}

  .chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-start}
  .chip{
    font-size:11px;font-weight:800;padding:5px 11px;border-radius:999px;
    border:1px solid var(--line);color:#C9D3F5;background:rgba(255,255,255,.04);
  }
  .chip.age{color:#9BE7FF;border-color:rgba(34,211,238,.35);background:rgba(34,211,238,.10)}
  .chip.course{color:#D9CCFF;border-color:rgba(124,92,255,.38);background:rgba(124,92,255,.12)}

  .card-actions{display:flex;gap:8px;position:relative;z-index:2;min-width:170px}
  .mini{
    flex:1;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;
    padding:9px 0;border-radius:11px;border:1px solid var(--line);
    background:rgba(255,255,255,.04);color:var(--text);
    transition:background .18s,border-color .18s,color .18s;
  }
  .mini:hover{background:rgba(124,92,255,.20);border-color:rgba(124,92,255,.55)}
  .mini.del:hover{background:rgba(251,113,133,.18);border-color:rgba(251,113,133,.55);color:#FFC7D0}

  /* ===== سكلتون التحميل ===== */
  .sk{padding:18px;border-radius:20px;background:var(--card);border:1px solid var(--line)}
  .sk-line{height:12px;border-radius:8px;margin-bottom:10px;
    background:linear-gradient(90deg,rgba(255,255,255,.05),rgba(255,255,255,.13),rgba(255,255,255,.05));
    background-size:200% 100%;animation:shimmer 1.2s linear infinite}
  @keyframes shimmer{from{background-position:200% 0}to{background-position:-200% 0}}

  /* ===== فاضي ===== */
  .empty{
    text-align:center;padding:70px 20px;border-radius:24px;
    border:1px dashed rgba(255,255,255,.16);background:rgba(255,255,255,.02);
  }
  .empty h3{font-size:18px;margin-bottom:8px}
  .empty p{color:var(--muted);font-size:13px;font-weight:600}

  /* ===== المودال ===== */
  .overlay{
    position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;
    background:rgba(4,6,12,.72);backdrop-filter:blur(8px);
    animation:fade .2s ease both;
  }
  @keyframes fade{from{opacity:0}to{opacity:1}}
  .modal{
    width:100%;max-width:440px;border-radius:24px;padding:24px;
    background:linear-gradient(180deg,#121729,#0B0F1B);
    border:1px solid rgba(255,255,255,.13);
    box-shadow:0 30px 80px rgba(0,0,0,.65);
    animation:rise .25s cubic-bezier(.2,.8,.3,1) both;
  }
  .modal.small{max-width:360px;text-align:center}
  @keyframes rise{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
  .modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
  .modal h2{font-size:19px;font-weight:900}
  .icon-btn{
    width:34px;height:34px;border-radius:10px;cursor:pointer;font-size:14px;
    background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--muted);
    font-family:inherit;
  }
  .icon-btn:hover{color:#fff;background:rgba(255,255,255,.12)}

  .field{display:block;margin-bottom:14px}
  .field span{display:block;font-size:12px;font-weight:800;color:#A9B3D0;margin-bottom:7px}
  .field input{
    width:100%;height:48px;border-radius:13px;padding:0 14px;
    background:rgba(255,255,255,.045);border:1px solid var(--line);
    color:var(--text);font-family:inherit;font-size:14px;font-weight:600;outline:0;
    transition:border-color .18s,box-shadow .18s;
  }
  .field input:focus{border-color:rgba(124,92,255,.8);box-shadow:0 0 0 4px rgba(124,92,255,.16)}
  .modal-actions{display:flex;gap:10px;margin-top:20px}
  .modal-actions .btn{flex:1;height:48px}
  .modal p{color:var(--muted);font-size:13.5px;font-weight:600;line-height:1.7}

  /* ===== التوست ===== */
  .toasts{position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:80;
    display:flex;flex-direction:column;gap:8px;align-items:center}
  .toast{
    padding:12px 18px;border-radius:14px;font-size:13px;font-weight:800;
    background:#11162A;border:1px solid var(--line);color:var(--text);
    box-shadow:0 16px 40px rgba(0,0,0,.5);animation:rise .25s ease both;
    display:flex;align-items:center;gap:9px;
  }
  .toast.ok{border-color:rgba(52,211,153,.5)}
  .toast.err{border-color:rgba(251,113,133,.5)}
  .toast .dot{width:8px;height:8px;border-radius:50%;background:var(--green)}
  .toast.err .dot{background:var(--red)}

  .foot{margin-top:34px;text-align:center;color:#4E5670;font-size:11.5px;font-weight:700}

  @media (max-width:640px){
    .aurora{filter:blur(80px)}
    .a1{opacity:.38}
    .a2{opacity:.22}
    .a3{opacity:.14}
  }

  @media (max-width:620px){
    .card{grid-template-columns:1fr auto;gap:10px;padding:14px}
    .card-top{grid-column:1 / -1}
    .chips{grid-column:1;justify-content:flex-start}
    .card-actions{grid-column:2;min-width:0}
    .card-actions .mini{flex:0;padding:8px 14px}
    .mini{padding:8px 12px}
  }

  @media (max-width:520px){
    h1{font-size:21px}
    .app{padding:24px 14px 60px}
    .stats{width:100%}
    .stat{flex:1;min-width:0;padding:10px}
    .btn.primary{width:100%}
    .toolbar{gap:10px}
  }
</style>
</head>
<body>
  <div class="aurora a1"></div>
  <div class="aurora a2"></div>
  <div class="aurora a3"></div>

  <main class="app">
    <header class="top">
      <div class="brand">
        <div class="logo">BD</div>
        <div>
          <h1>لوحة طلاب <span class="grad">Big Data</span></h1>
          <p class="sub">Node.js · Express · MongoDB — إضافة وقراءة وتعديل ومسح</p>
        </div>
      </div>
      <div class="stats">
        <div class="stat"><b id="stat-count">0</b><span>طالب</span></div>
        <div class="stat"><b id="stat-avg">0</b><span>متوسط السن</span></div>
        <div class="stat"><b id="stat-courses">0</b><span>كورسات</span></div>
      </div>
    </header>

    <section class="toolbar">
      <div class="search">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path>
        </svg>
        <input id="search" type="text" placeholder="دوّر بالاسم أو الإيميل أو الكورس...">
      </div>
      <button class="btn primary" id="add-btn" type="button">+ ضيف طالب</button>
    </section>

    <section id="grid" class="grid"></section>
    <div id="empty" class="empty" hidden>
      <h3>مفيش طلاب هنا</h3>
      <p>ضيف طالب جديد أو غيّر كلمة البحث.</p>
    </div>

    <p class="foot">مشروع البيج داتا — Express + MongoDB</p>
  </main>

  <div class="overlay" id="overlay" hidden>
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head">
        <h2 id="modal-title">ضيف طالب جديد</h2>
        <button class="icon-btn" id="close-btn" type="button">✕</button>
      </div>
      <form id="form">
        <label class="field"><span>الاسم</span><input id="f-name" required autocomplete="off"></label>
        <label class="field"><span>الإيميل</span><input id="f-email" type="email" required autocomplete="off"></label>
        <label class="field"><span>السن</span><input id="f-age" type="number" min="1" max="120" required autocomplete="off"></label>
        <label class="field"><span>الكورس</span><input id="f-course" value="Big Data" autocomplete="off"></label>
        <div class="modal-actions">
          <button type="button" class="btn ghost" id="cancel-btn">إلغاء</button>
          <button type="submit" class="btn primary" id="save-btn">حفظ</button>
        </div>
      </form>
    </div>
  </div>

  <div class="overlay" id="confirm-overlay" hidden>
    <div class="modal small">
      <h2>متأكد؟</h2>
      <p id="confirm-text">الطالب ده هيتمسح من الداتابيز.</p>
      <div class="modal-actions">
        <button type="button" class="btn ghost" id="confirm-no">لأ</button>
        <button type="button" class="btn danger" id="confirm-yes">امسح</button>
      </div>
    </div>
  </div>

  <div class="toasts" id="toasts"></div>

<script>
  // ============================================================
  // 1) الإعدادات الأساسية
  // ============================================================
  var API = '/students';                          // نفس الراوت اللي في server.js
  var PREVIEW = location.protocol === 'file:';    // معاينة بس: لو فتحت الملف بالدبل كليك

  // بيانات وهمية للمعاينة فقط (جوه السيرفر بيقرا من مونجو الحقيقي)
  var DEMO = [
    { _id:'1', name:'Ahmed Ali',    email:'ahmed@example.com',    age:20, course:'Big Data' },
    { _id:'2', name:'Sara Hassan',  email:'sara@example.com',     age:21, course:'Big Data' },
    { _id:'3', name:'Omar Khaled',  email:'omar@example.com',     age:19, course:'Big Data' },
    { _id:'4', name:'Mona Samir',   email:'mona@example.com',     age:22, course:'Big Data' },
    { _id:'5', name:'Youssef Adel', email:'youssef@example.com',  age:20, course:'Big Data' }
  ];

  var state = { students: [], query: '', editingId: null, pendingDelete: null };

  // ============================================================
  // 2) أدوات صغيرة بنستخدمها في كل حتة
  // ============================================================
  function byId(id){ return document.getElementById(id); }

  function el(tag, cls, text){
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  // أول حرفين من الاسم
  function initials(name){
    var parts = String(name || '?').trim().split(' ');
    var out = '';
    for (var i = 0; i < parts.length && out.length < 2; i++){
      if (parts[i]) out += parts[i].charAt(0);
    }
    return out.toUpperCase();
  }

  // لون ثابت لكل اسم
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

  // رسالة فوق (نجاح أو خطأ) بتختفي لوحدها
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

  // الأرقام اللي فوق بتعد لحد الرقم النهائي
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

  // ============================================================
  // 3) الاتصال بالسيرفر (GET / POST / PATCH / DELETE)
  // ============================================================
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

  // ============================================================
  // 4) تحميل الداتا وعرضها
  // ============================================================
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

  // ============================================================
  // 5) المودال: إضافة أو تعديل
  // ============================================================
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

  // ============================================================
  // 6) تأكيد المسح
  // ============================================================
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

  // ============================================================
  // 7) البحث + أول تشغيل
  // ============================================================
  byId('search').addEventListener('input', function(e){
    state.query = e.target.value;
    render();
  });

  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){ closeModal(); closeConfirm(); }
  });

  loadStudents();
</script>
</body>
</html>`;

// 3) لما تفتح localhost:3000 بنرجع البيدج
app.get('/', function (req, res) {
  res.send(page);
});

// 4) أدوات صغيرة بنستخدمها تحت
function students() {
  return db.collection('students');
}

// بنحول الـ id من نص لـ ObjectId، ولو الـ id غلط بنرجع null
function toObjectId(id) {
  try {
    return new ObjectId(id);
  } catch (e) {
    return null;
  }
}

// ===== تاسك 2: GET /students (كل الطلاب) =====
app.get('/students', async function (req, res) {
  try {
    const list = await students().find().toArray();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// ===== تاسك 3: POST /students (إضافة طالب) =====
app.post('/students', async function (req, res) {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim();
    const age = Number(req.body.age);
    const course = (req.body.course || 'Big Data').trim();

    if (!name || !email || !age) {
      return res.status(400).json({ error: 'الاسم والإيميل والسن مطلوبين' });
    }

    const newStudent = { name: name, email: email, age: age, course: course };
    const result = await students().insertOne(newStudent);

    res.status(201).json({ _id: result.insertedId, name: name, email: email, age: age, course: course });
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// ===== تاسك 4: PATCH /students/:id (تعديل طالب) =====
app.patch('/students/:id', async function (req, res) {
  try {
    const _id = toObjectId(req.params.id);
    if (!_id) {
      return res.status(400).json({ error: 'الـ ID غلط' });
    }

    // بناخد الحقول اللي اتبعتت بس
    const changes = {};
    if (req.body.name !== undefined) changes.name = String(req.body.name).trim();
    if (req.body.email !== undefined) changes.email = String(req.body.email).trim();
    if (req.body.age !== undefined) changes.age = Number(req.body.age);
    if (req.body.course !== undefined) changes.course = String(req.body.course).trim();

    if (Object.keys(changes).length === 0) {
      return res.status(400).json({ error: 'مفيش حاجة تتعدل' });
    }

    const result = await students().updateOne({ _id: _id }, { $set: changes });
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'الطالب مش موجود' });
    }

    res.json({ ok: true, changes: changes });
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// ===== تاسك 4: DELETE /students/:id (مسح طالب) =====
app.delete('/students/:id', async function (req, res) {
  try {
    const _id = toObjectId(req.params.id);
    if (!_id) {
      return res.status(400).json({ error: 'الـ ID غلط' });
    }

    const result = await students().deleteOne({ _id: _id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'الطالب مش موجود' });
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'مشكلة في السيرفر: ' + err.message });
  }
});

// 5) لو الكوليكشن فاضي بندخل 5 طلاب، عشان الصفحة يبان فيها داتا من أول مرة
async function seedIfEmpty() {
  const count = await students().countDocuments();
  if (count > 0) return;

  await students().insertMany([
    { name: 'Ahmed Ali',    email: 'ahmed@example.com',   age: 20, course: 'Big Data' },
    { name: 'Sara Hassan',  email: 'sara@example.com',    age: 21, course: 'Big Data' },
    { name: 'Omar Khaled',  email: 'omar@example.com',    age: 19, course: 'Big Data' },
    { name: 'Mona Samir',   email: 'mona@example.com',    age: 22, course: 'Big Data' },
    { name: 'Youssef Adel', email: 'youssef@example.com', age: 20, course: 'Big Data' }
  ]);
  console.log('Seeded 5 students');
}

// 6) التشغيل: نتصل بمونجو، وبعدين نشغل السيرفر
async function start() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  db = client.db(DB_NAME);
  console.log('Connected to MongoDB:', DB_NAME);

  await seedIfEmpty();

  app.listen(PORT, function () {
    console.log('Server running on http://localhost:' + PORT);
  });
}

start().catch(function (err) {
  console.error('MongoDB connection failed:', err.message);
  process.exit(1);
});
