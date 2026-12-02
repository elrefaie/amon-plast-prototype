/* Amon Plast — prototype logic. Plain JS, no libraries, works offline.
   Demo data only. Everything the screens show comes from DB, and the assistant
   answers from the same DB, so numbers stay consistent after any action. */
(function () {
  'use strict';

  /* ---------------- helpers ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const n0 = (n) => Math.round(n).toLocaleString('en-US');
  const n1 = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const icon = (id) => '<svg><use href="#i-' + id + '"/></svg>';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* sandboxed or private mode */ } }
  };

  /* ---------------- data ---------------- */
  const DB = {
    today: { iso: '2026-12-02', label: 'الأربعاء ٢ ديسمبر ٢٠٢٦' },
    treasury: 84300,
    transactions: [
      { id: 't1', date: '2026-12-02', time: '09:15', dir: 'out', title: 'مشتريات للمعدات', cat: 'تشغيل', party: 'محطة التعاون', amount: 3200, bal: 84300 },
      { id: 't2', date: '2026-12-01', time: '17:40', dir: 'in', title: 'دفعة من شركة النور', cat: 'تحصيل', party: 'شركة النور', amount: 25000, bal: 87500 },
      { id: 't3', date: '2026-12-01', time: '11:05', dir: 'out', title: 'صيانة الكسارة', cat: 'صيانة', party: 'ورشة الشريف', amount: 4500, bal: 62500 },
      { id: 't4', date: '2026-11-30', time: '14:20', dir: 'out', title: 'أجور عمال الأسبوع', cat: 'أجور', party: 'عمال المصنع', amount: 12000, bal: 67000 },
      { id: 't5', date: '2026-11-29', time: '10:30', dir: 'in', title: 'مصنعية 4 طن', cat: 'مصنعية', party: 'مصنع الدلتا', amount: 26000, bal: 79000 },
      { id: 't6', date: '2026-11-28', time: '16:10', dir: 'out', title: 'قطع غيار للغسالة', cat: 'صيانة', party: 'ورشة الشريف', amount: 6800, bal: 53000 }
    ],
    production: { raw: 5.0, out: 4.2, target: 25, rate: 6500, fuel: 3200, wages: 2400 },
    electricity: {
      meter: 48320, prevMeter: 46840, decRead: false,
      readings: [
        { m: 'يوليو', kwh: 1380, tons: 20.4 },
        { m: 'أغسطس', kwh: 1520, tons: 22.1 },
        { m: 'سبتمبر', kwh: 1290, tons: 19.2 },
        { m: 'أكتوبر', kwh: 1450, tons: 21.5 },
        { m: 'نوفمبر', kwh: 1480, tons: 21.6 }
      ]
    },
    debts: [
      { party: 'شركة النور', dir: 'in', amount: 45000, age: '61-90', due: '2026-11-20', note: 'أمر شغل WO-1042' },
      { party: 'مصنع الدلتا', dir: 'in', amount: 18500, age: '31-60', due: '2026-12-05', note: 'مصنعية نوفمبر' },
      { party: 'مؤسسة الأمل', dir: 'in', amount: 12300, age: '90+', due: '2026-08-15', note: 'شغل قديم' },
      { party: 'أحمد سعيد', dir: 'in', amount: 7200, age: '0-30', due: '2026-12-20', note: 'غسيل 1.2 طن' },
      { party: 'مورد الخام — الحاج فتحي', dir: 'out', amount: 26000, age: '31-60', due: '2026-12-10', note: 'توريد نوفمبر' },
      { party: 'ورشة الشريف', dir: 'out', amount: 4500, age: '0-30', due: '2026-12-08', note: 'صيانة الكسارة' },
      { party: 'محطة التعاون', dir: 'out', amount: 3200, age: '0-30', due: '2026-12-04', note: 'مشتريات' }
    ],
    customers: [
      { id: 12, name: 'شركة النور', balance: 45000, phone: '+201001234567', roles: ['customer'] },
      { id: 14, name: 'مؤسسة الأمل', balance: 12300, phone: '+201112345678', roles: ['customer'] },
      { id: 15, name: 'مصنع الدلتا', balance: 18500, phone: '+201223456789', roles: ['customer', 'supplier'] },
      { id: 21, name: 'أحمد سعيد', balance: -3500, phone: '+201096396310', roles: ['customer'] },
      { id: 31, name: 'مورد الخام — الحاج فتحي', balance: -26000, phone: '+201005261652', roles: ['supplier'] },
      { id: 32, name: 'محطة التعاون', balance: -3200, phone: '+201287654321', roles: ['supplier', 'customer'] }
    ],
    materials: [
      { id: '01', name: 'بولي إيثيلين عالي الكثافة', type: 'HDPE', color: 'أبيض', notes: 'خام الكسارة الأساسي' },
      { id: '02', name: 'بولي بروبلين', type: 'PP', color: 'شفاف', notes: '' },
      { id: '03', name: 'بولي إيثيلين منخفض', type: 'LDPE', color: 'أزرق', notes: 'أكياس وشنط' }
    ],
    employees: [
      { id: 'E1', name: 'رزق', daily: 300, start: '07:00', end: '16:00', advances: [{ date: '2026-11-30', amount: 300, kind: 'advance' }, { date: '2026-12-01', amount: 200, kind: 'advance' }] },
      { id: 'E2', name: 'محمود عبد الله', daily: 250, start: '07:00', end: '16:00', advances: [{ date: '2026-12-01', amount: 150, kind: 'advance' }, { date: '2026-12-02', amount: 100, kind: 'bonus' }] },
      { id: 'E3', name: 'سيد النجار', daily: 220, start: '07:00', end: '16:00', advances: [] },
      { id: 'E4', name: 'عماد فتحي', daily: 280, start: '07:00', end: '16:00', advances: [{ date: '2026-11-29', amount: 100, kind: 'advance' }] }
    ],
    attendance: [
      { emp: 'E1', date: '2026-11-26', in: '07:00', out: '16:00' },
      { emp: 'E1', date: '2026-11-27', in: '07:00', out: '16:00' },
      { emp: 'E1', date: '2026-11-29', in: '07:30', out: '16:00' },
      { emp: 'E1', date: '2026-11-30', in: '08:00', out: '17:00' },
      { emp: 'E1', date: '2026-12-01', in: '07:00', out: '17:36' },
      { emp: 'E1', date: '2026-12-02', in: '09:00', out: '16:00' },
      { emp: 'E2', date: '2026-11-26', in: '06:55', out: '16:10' },
      { emp: 'E2', date: '2026-11-27', in: '07:10', out: '16:00' },
      { emp: 'E2', date: '2026-11-28', in: '07:00', out: '16:00' },
      { emp: 'E2', date: '2026-11-29', in: '07:00', out: '18:00' },
      { emp: 'E2', date: '2026-11-30', in: '07:00', out: '16:00' },
      { emp: 'E2', date: '2026-12-01', in: '07:20', out: '16:00' },
      { emp: 'E2', date: '2026-12-02', in: '07:00', out: '16:30' },
      { emp: 'E3', date: '2026-11-26', in: '07:00', out: '16:00' },
      { emp: 'E3', date: '2026-11-28', in: '07:00', out: '16:00' },
      { emp: 'E3', date: '2026-11-30', in: '08:30', out: '16:00' },
      { emp: 'E3', date: '2026-12-01', in: '07:00', out: '17:00' },
      { emp: 'E4', date: '2026-11-27', in: '07:00', out: '16:00' },
      { emp: 'E4', date: '2026-11-29', in: '07:00', out: '19:00' },
      { emp: 'E4', date: '2026-12-02', in: '06:50', out: '16:00' }
    ],
    supplies: [
      { customer: 'شركة النور', kg: 1200, rate: 6.5, value: 7800, date: '2026-12-01' }
    ],
    orders: [
      { id: 'WO-1042', customer: 'شركة النور', inKg: 6000, outKg: 4200, type: 'غسيل وبلورة', due: '2026-12-01', progress: 70, status: 'late', stage: 'غسيل', rate: 6.5, discount: 0, notes: 'مطلوب كسر ثم غسيل مرتين. العميل بيستلم بنفسه.' },
      { id: 'WO-1044', customer: 'مؤسسة الأمل', inKg: 3000, outKg: 2100, type: 'غسيل', due: '2026-11-29', progress: 25, status: 'late', stage: 'تكسير', rate: 6.5, discount: 0, notes: 'الخام وصل ناقص 200 كيلو، اتسجل في الملاحظات.' },
      { id: 'WO-1043', customer: 'مصنع الدلتا', inKg: 4000, outKg: 2800, type: 'بلورة', due: '2026-12-04', progress: 40, status: 'active', stage: 'تكسير', rate: 6.5, discount: 0, notes: '' },
      { id: 'WO-1045', customer: 'أحمد سعيد', inKg: 2000, outKg: 1400, type: 'غسيل', due: '2026-12-06', progress: 0, status: 'new', stage: 'انتظار', rate: 6.5, discount: 0, notes: '' },
      { id: 'WO-1041', customer: 'شركة النور', inKg: 5000, outKg: 3500, type: 'غسيل وبلورة', due: '2026-11-28', progress: 100, status: 'done', stage: 'تم التسليم', rate: 6.5, discount: 0, notes: 'اتسلم 3.5 طن بعد الفاقد.' },
      { id: 'WO-1040', customer: 'مصنع الدلتا', inKg: 7000, outKg: 4900, type: 'بلورة', due: '2026-11-26', progress: 100, status: 'done', stage: 'تم التسليم', rate: 6.5, discount: 500, notes: '' },
      { id: 'WO-1039', customer: 'مؤسسة الأمل', inKg: 5000, outKg: 3500, type: 'غسيل', due: '2026-11-22', progress: 100, status: 'done', stage: 'تم التسليم', rate: 6.5, discount: 0, notes: '' },
      { id: 'WO-1038', customer: 'شركة النور', inKg: 6000, outKg: 4200, type: 'غسيل وبلورة', due: '2026-11-18', progress: 100, status: 'done', stage: 'تم التسليم', rate: 6.5, discount: 0, notes: '' },
      { id: 'WO-1037', customer: 'أحمد سعيد', inKg: 7857, outKg: 5500, type: 'غسيل', due: '2026-11-12', progress: 100, status: 'done', stage: 'تم التسليم', rate: 6.5, discount: 0, notes: '' }
    ],
    statements: {
      'شركة النور': [
        { date: '2026-11-05', desc: 'أمر شغل WO-1038 — 5 طن غسيل', debit: 32500, credit: 0 },
        { date: '2026-11-12', desc: 'دفعة نقدية', debit: 0, credit: 15000 },
        { date: '2026-11-20', desc: 'أمر شغل WO-1042 — 6 طن', debit: 39000, credit: 0 },
        { date: '2026-11-28', desc: 'نقل وتحميل', debit: 13500, credit: 0 },
        { date: '2026-12-01', desc: 'دفعة تحويل بنكي', debit: 0, credit: 25000 }
      ]
    },
    notifications: [
      { id: 'n1', kind: 'bad', icon: 'clock', title: 'أمر شغل متأخر', body: 'WO-1042 لشركة النور مستحق من امبارح ولسه على 70%.', time: 'من 3 ساعات', go: 'order', ref: 'WO-1042', read: false },
      { id: 'n2', kind: 'bad', icon: 'alert', title: 'عميل مديون', body: 'مؤسسة الأمل عليها 12,300 جنيه، وأقدم شغل من 90 يوم.', time: 'من 5 ساعات', go: 'debts', read: false },
      { id: 'n3', kind: 'warn', icon: 'clock', title: 'أمر شغل ورا الجدول', body: 'WO-1044 لمؤسسة الأمل متأخر 3 أيام والتقدم 25%.', time: 'امبارح', go: 'order', ref: 'WO-1044', read: false },
      { id: 'n4', kind: 'info', icon: 'bolt', title: 'قراية العداد', body: 'قراية ديسمبر لسه ما اتسجلتش. آخر قراية 48,320 ك.و.', time: 'النهاردة 8:00 ص', go: 'electricity', read: false }
    ],
    ui: { roles: { cus: ['customer'], sup: ['supplier'] }, txFilter: 'all', orderFilter: 'open', statementCustomer: 'شركة النور', expenseCat: 'تشغيل', openOrder: 'WO-1042' }
  };

  DB.orders.forEach(function (o) {
    if (!o.deliveries) o.deliveries = o.outKg ? [{ date: o.due, kg: o.outKg }] : [];
  });

  /* ---------------- users (demo seed only) ---------------- */
  const USERS = [
    { username: 'a.elrefaie', phone: '+201096396310', hash: '5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5' },
    { username: 'm.elrefaie', phone: '+201005261652', hash: '5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5' }
  ];
  function sha256HexSync(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var mp = Math.pow, maxWord = mp(2, 32), result = '', words = [], bitLen = ascii.length * 8;
    var hash = sha256HexSync.h = sha256HexSync.h || [], k = sha256HexSync.k = sha256HexSync.k || [], pc = k.length;
    var comp = {};
    for (var cand = 2; pc < 64; cand++) {
      if (!comp[cand]) {
        for (var i = 0; i < 313; i += cand) comp[i] = cand;
        hash[pc] = (mp(cand, .5) * maxWord) | 0;
        k[pc++] = (mp(cand, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) {
      var j = ascii.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((bitLen / maxWord) | 0);
    words[words.length] = bitLen;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), oldHash = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
        var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i]
          + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash);
        hash[4] = (hash[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) {
      var b = (hash[i] >> (j * 8)) & 255;
      result += ((b < 16) ? 0 : '') + b.toString(16);
    }
    return result;
  }
  async function sha256Hex(str) {
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
        return Array.prototype.map.call(new Uint8Array(buf), (b) => ('00' + b.toString(16)).slice(-2)).join('');
      }
    } catch (e) { /* offline fallback below */ }
    return sha256HexSync(str);
  }
  const normPhone = (s) => { let d = String(s || '').replace(/\D/g, ''); if (d.length > 10 && d.slice(0, 2) === '20') d = d.slice(2); return d.replace(/^0+/, ''); };
  function findUser(id) {
    const raw = String(id || '').trim();
    const asPhone = normPhone(raw);
    const low = raw.toLowerCase();
    return USERS.filter((u) => u.username === low || (asPhone && normPhone(u.phone) === asPhone))[0];
  }
  async function doSignin() {
    const idEl = $('#loginUser'), passEl = $('#loginPass');
    const u = findUser((idEl && idEl.value) || '');
    const pass = (passEl && passEl.value) || '';
    if (!u) { toast('مفيش حساب بالاسم أو الرقم ده.', 'warn'); return; }
    const h = await sha256Hex(pass);
    if (h !== u.hash) { toast('كلمة السر غلط.', 'warn'); return; }
    DB.user = u.username;
    go('dashboard');
    toast('أهلًا ' + u.username + '، دخلت على حساب المصنع.', 'ok');
    bioRegister(u).then(function (ok) { if (ok) toast('اتسجلت البصمة على الجهاز ده — المرة الجاية تدخل من غير باسورد.', 'ok'); });
  }

  /* ---------------- derived values (single source for screens + assistant) ---------------- */
  const bal = () => (DB.transactions.length ? DB.transactions[0].bal : DB.treasury);
  const receivable = () => DB.debts.filter((d) => d.dir === 'in').reduce((s, d) => s + d.amount, 0);
  const payable = () => DB.debts.filter((d) => d.dir === 'out').reduce((s, d) => s + d.amount, 0);
  const lateOrders = () => DB.orders.filter((o) => o.status === 'late');
  const openOrders = () => DB.orders.filter((o) => o.status !== 'done');
  const netPct = () => Math.round((DB.production.out / DB.production.raw) * 100);
  const lossPct = () => 100 - netPct();
  const OUT_RATIO = 0.7;
  const outKgOf = (o) => (o.deliveries && o.deliveries.length ? o.deliveries.reduce((s, d) => s + d.kg, 0) : (o.outKg != null ? o.outKg : 0));
  const billedOf = (o) => Math.max(0, Math.round(outKgOf(o) * (o.rate || 6.5) - (o.discount || 0)));
  const monthOutKg = () => DB.orders.filter((o) => o.status === 'done').reduce((s, o) => s + outKgOf(o), 0);
  const monthOut = () => Math.round(monthOutKg()) / 1000;
  const monthPct = () => Math.round((monthOut() / DB.production.target) * 100);
  const custOf = (name) => DB.customers.filter((c) => c.name === name)[0];
  const parties = (role) => DB.customers.filter((c) => ((c.roles || ['customer']).indexOf(role) >= 0));
  let expPhotoData = '';
  function postToCustomer(name, amount, desc) {
    const c = custOf(name);
    if (!c) return;
    c.balance += amount;
    if (!DB.statements[name]) DB.statements[name] = [];
    DB.statements[name].unshift({ date: DB.today.iso, desc: desc, debit: amount > 0 ? amount : 0, credit: amount < 0 ? -amount : 0 });
  }
  const kwhPerTon = () => {
    const r = DB.electricity.readings[DB.electricity.readings.length - 1];
    return r.kwh / r.tons;
  };
  const avgKwhPerTon = () => {
    const rs = DB.electricity.readings;
    const k = rs.reduce((s, r) => s + r.kwh, 0), t = rs.reduce((s, r) => s + r.tons, 0);
    return k / t;
  };
  const dayMs = 86400000;
  const daysLate = (iso) => Math.max(0, Math.round((new Date(DB.today.iso) - new Date(iso)) / dayMs));
  const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const dLabel = (iso) => { const p = String(iso).split('-'); return p.length === 3 ? Number(p[2]) + ' ' + MONTHS[Number(p[1]) - 1] : String(iso); };
  const ageLabel = (a) => (a === '90+' ? 'أكثر من 90 يوم' : a + ' يوم');
  const daysWord = (n) => (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? n + ' أيام' : n + ' يوم');
  const order = (id) => DB.orders.filter((o) => o.id === id)[0];

  /* ---------------- shell: navigation ---------------- */
  const TITLES = {
    dashboard: ['لوحة المصنع', DB.today.label],
    expense: ['تسجيل مصروف', 'بيتحدث الرصيد على طول'],
    transactions: ['الحركات', 'كل حركة وجنبها الرصيد بعدها'],
    orders: ['أوامر الشغل', openOrders().length + ' شغالين · ' + lateOrders().length + ' متأخرين'],
    order: ['أمر شغل', ''],
    debts: ['المديونيات', 'لينا وعلينا وتوزيع الأعمار'],
    electricity: ['الكهرباء', 'قراءات العداد والاستهلاك'],
    statement: ['كشف حساب طرف', ''],
    production: ['الإنتاج', 'الخام والناتج والتكلفة'],
    supply: ['خروج إنتاج', 'الإنتاج الخارج بالكيلو بيتسجل على حساب العميل'],
    customers: ['العملاء', 'الأطراف اللي بتشترى مننا'],
    suppliers: ['الموردين', 'الأطراف اللي بنشتري منها'],
    employees: ['الموظفين', 'الأجر اليومي والشيفت والسلف والإكراميات'],
    attendance: ['الحضور والانصراف', 'بالساعة والدقيقة — والتأخير والإضافي'],
    payroll: ['كشف الخميس', 'الصافي لكل عامل بعد التأخير والإضافي والسلف'],
    materials: ['تكويد خامات الشغل', 'كود واسم ونوع كل خامة'],
    more: ['المزيد', 'شاشات وروابط سريعة'],
    login: ['', ''],
    print: ['نماذج الطباعة', 'هيدر فيه اللوجو']
  };

  function go(screen, opts) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 's-' + screen));
    document.body.classList.toggle('auth', screen === 'login');
    const t = TITLES[screen] || ['', ''];
    $('#screenTitle').innerHTML = esc(t[0]) + '<small>' + esc(t[1]) + '</small>';
    $$('#bottomNav button').forEach((b) => b.classList.toggle('on', b.dataset.go === screen));
    if (!opts || !opts.keepScroll) window.scrollTo(0, 0);
    DB.ui.screen = screen;
  }

  /* ---------------- toasts + notifications ---------------- */
  function toast(msg, kind) {
    const host = $('#toasts');
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.innerHTML = icon(kind === 'bad' ? 'alert' : kind === 'warn' ? 'alert' : 'check') + '<span>' + esc(msg) + '</span>';
    host.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .25s'; }, 3200);
    setTimeout(() => t.remove(), 3600);
  }

  function unreadCount() { return DB.notifications.filter((n) => !n.read).length; }

  function renderBadge() {
    const n = unreadCount();
    const b = $('#bellBadge');
    b.textContent = n > 9 ? '9+' : String(n);
    b.classList.toggle('hidden', n === 0);
    $('#notifSub').textContent = n === 0 ? 'كل الإشعارات مقروءة' : n + ' جديدة';
  }

  function renderNotifs() {
    const host = $('#notifList');
    if (!DB.notifications.length) {
      host.innerHTML = '<div class="empty">مفيش إشعارات دلوقتي.</div>';
      renderBadge();
      return;
    }
    host.innerHTML = DB.notifications.map((n) =>
      '<button class="notif ' + n.kind + (n.read ? '' : ' unread') + '" data-act="notif" data-id="' + n.id + '">' +
        '<span class="ni">' + icon(n.icon) + '</span>' +
        '<span class="grow"><span class="nt">' + esc(n.title) + '</span>' +
        '<span class="nb">' + esc(n.body) + '</span>' +
        '<span class="nm">' + esc(n.time) + '</span></span>' +
      '</button>').join('');
    renderBadge();
  }

  function pushNotif(n) {
    DB.notifications.unshift(Object.assign({ id: 'n' + Date.now(), read: false, time: 'الآن', kind: 'info', icon: 'check' }, n));
    renderNotifs();
  }

  function openNotifs() {
    $('#notifSheet').classList.add('open');
    renderNotifs();
  }
  function closeNotifs() { $('#notifSheet').classList.remove('open'); }

  /* ---------------- screens ---------------- */
  function txRow(t) {
    const out = t.dir === 'out';
    return '<div class="li">' +
      '<span class="ico' + (out ? ' out' : '') + '">' + icon(out ? 'cash' : 'check') + '</span>' +
      '<span class="grow"><span class="t1">' + esc(t.title) + '</span>' +
      '<span class="t2">' + esc(t.party || t.cat) + ' · ' + esc(dLabel(t.date)) + (t.photo ? ' · <span class="inv-tag">فاتورة</span>' : '') + '</span></span>' +
      '<span style="text-align:left"><span class="amt ' + (out ? 'out' : 'in') + '"><span class="num">' + (out ? '−' : '+') + n0(t.amount) + '</span></span>' +
      '<span class="sub">الرصيد <span class="num">' + n0(t.bal) + '</span></span></span>' +
      '<span class="row" style="gap:4px;margin-inline-start:8px"><button class="mini" data-act="rowEdit" data-kind="tx" data-id="' + esc(t.id) + '">تعديل</button>' +
      '<button class="mini danger" data-act="rowDel" data-kind="tx" data-id="' + esc(t.id) + '">حذف</button></span>' +
    '</div>';
  }

  function renderDashboard() {
    const late = lateOrders();
    const alerts = DB.notifications.slice(0, 2);
    $('#s-dashboard').innerHTML =
      '<div class="dashboard-grid"><div class="col">' +
        '<div class="hero">' +
          '<div class="label">رصيد الخزنة</div>' +
          '<div class="amount"><span class="num">' + n0(bal()) + '</span><span>ج.م</span></div>' +
          '<div class="split">' +
            '<div><b class="num">' + n0(receivable()) + '</b><i>لينا عند العملاء</i></div>' +
            '<div><b class="num">' + n0(payable()) + '</b><i>علينا للموردين</i></div>' +
          '</div>' +
        '</div>' +
        '<div class="quick">' +
          '<button data-go="expense"><span class="qi">' + icon('plus') + '</span>مصروف</button>' +
          '<button data-go="orders"><span class="qi">' + icon('box') + '</span>أمر شغل</button>' +
          '<button data-go="electricity"><span class="qi">' + icon('bolt') + '</span>قراية عداد</button>' +
          '<button data-go="statement"><span class="qi">' + icon('doc') + '</span>كشف حساب</button>' +
        '</div>' +
        '<div class="sec-title"><h2>النهاردة</h2><button data-go="production">التفاصيل</button></div>' +
        '<div class="tiles">' +
          '<div class="tile"><div class="t-label">إنتاج النهاردة</div><div class="t-value"><span class="num">' + n1(DB.production.out) + '</span><span>طن</span></div><div class="muted">من <span class="num">' + n1(DB.production.raw) + '</span> طن خام</div></div>' +
          '<div class="tile"><div class="t-label">نسبة التصافي</div><div class="t-value"><span class="num">' + netPct() + '%</span></div><div class="muted">الفاقد <span class="num">' + lossPct() + '%</span></div></div>' +
          '<div class="tile"><div class="t-label">أوامر متأخرة</div><div class="t-value"><span class="num">' + late.length + '</span></div><div class="muted">من ' + openOrders().length + ' شغالين</div></div>' +
          '<div class="tile"><div class="t-label">الكهرباء</div><div class="t-value"><span class="num">' + n1(kwhPerTon()) + '</span><span>ك.و/طن</span></div><div class="muted">نوفمبر</div></div>' +
        '</div>' +
        '<div class="card" style="margin-top:12px">' +
          '<div class="row between"><b style="font-size:13.5px">إنتاج الشهر</b><span class="muted"><span class="num">' + n1(monthOut()) + '</span> / ' + DB.production.target + ' طن</span></div>' +
          '<div class="bar" style="margin-top:9px"><i style="width:' + monthPct() + '%"></i></div>' +
          '<div class="muted" style="margin-top:7px">فاضل <span class="num">' + n1(DB.production.target - monthOut()) + '</span> طن على المستهدف — يعني <span class="num">' + monthPct() + '</span>% خلصوا.</div>' +
        '</div>' +
      '</div><div class="col">' +
        '<div class="sec-title"><h2>محتاج انتباهك</h2><button data-act="notifs">كل الإشعارات</button></div>' +
        '<div class="list">' + alerts.map((n) =>
          '<button class="li" data-act="notif" data-id="' + n.id + '">' +
            '<span class="ico ' + (n.kind === 'bad' ? 'out' : 'amber') + '">' + icon(n.icon) + '</span>' +
            '<span class="grow"><span class="t1">' + esc(n.title) + '</span><span class="t2">' + esc(n.body) + '</span></span>' +
          '</button>').join('') + '</div>' +
        '<div class="sec-title"><h2>أوامر شغل متأخرة</h2><button data-go="orders">الكل</button></div>' +
        '<div class="list">' + late.map((o) =>
          '<button class="li" data-act="order" data-id="' + o.id + '">' +
            '<span class="ico amber">' + icon('box') + '</span>' +
            '<span class="grow"><span class="t1">' + o.id + ' — ' + esc(o.customer) + '</span>' +
            '<span class="t2">' + n0(outKgOf(o)) + ' كجم ناتج · متأخر ' + daysWord(daysLate(o.due)) + ' · التقدم ' + o.progress + '%</span></span>' +
            '<span class="pill bad">متأخر</span>' +
          '</button>').join('') + '</div>' +
        '<div class="sec-title"><h2>أحدث الحركات</h2><button data-go="transactions">الكل</button></div>' +
        '<div class="list">' + DB.transactions.slice(0, 4).map(txRow).join('') + '</div>' +
      '</div></div>';
  }

  function renderTransactions() {
    const f = DB.ui.txFilter;
    const rows = DB.transactions.filter((t) => f === 'all' || t.dir === f);
    const tin = DB.transactions.filter((t) => t.dir === 'in').reduce((s, t) => s + t.amount, 0);
    const tout = DB.transactions.filter((t) => t.dir === 'out').reduce((s, t) => s + t.amount, 0);
    $('#s-transactions').innerHTML =
      '<div class="tiles" style="margin-bottom:12px">' +
        '<div class="tile"><div class="t-label">داخل</div><div class="t-value" style="color:var(--green)"><span class="num">' + n0(tin) + '</span></div></div>' +
        '<div class="tile"><div class="t-label">خارج</div><div class="t-value" style="color:var(--red)"><span class="num">' + n0(tout) + '</span></div></div>' +
      '</div>' +
      '<div class="chips" style="margin-bottom:12px">' +
        '<button class="chip" data-act="txfilter" data-v="all" aria-pressed="' + (f === 'all') + '">الكل</button>' +
        '<button class="chip" data-act="txfilter" data-v="in" aria-pressed="' + (f === 'in') + '">داخل</button>' +
        '<button class="chip" data-act="txfilter" data-v="out" aria-pressed="' + (f === 'out') + '">خارج</button>' +
      '</div>' +
      '<div class="list">' + (rows.length ? rows.map(txRow).join('') : '<div class="empty">مفيش حركات في الفلتر ده.</div>') + '</div>' +
      '<button class="btn" style="margin-top:14px" data-go="expense">تسجيل مصروف جديد</button>';
  }

  function renderExpense() {
    const cats = ['تشغيل', 'كهرباء', 'صيانة', 'أجور', 'أخرى'];
    const last = DB.transactions.filter((t) => t.dir === 'out').slice(0, 3);
    $('#s-expense').innerHTML =
      '<div class="card">' +
        '<div class="field"><label>المبلغ</label>' +
          '<div class="amount-input"><input id="expAmount" type="number" inputmode="decimal" placeholder="0" min="1"><span>ج.م</span></div>' +
          '<div class="hint">الرصيد الحالي <span class="num">' + n0(bal()) + '</span> ج.م</div>' +
        '</div>' +
        '<div class="field"><label>النوع</label><div class="chips" id="expCats">' +
          cats.map((c) => '<button class="chip" data-act="expcat" data-v="' + c + '" aria-pressed="' + (DB.ui.expenseCat === c) + '">' + c + '</button>').join('') +
        '</div></div>' +
        '<div class="field"><label>الوصف</label><input id="expDesc" type="text" placeholder="مثال: مشتريات للمعدات"></div>' +
        '<div class="field"><label>استلمها مين / الجهة</label><input id="expParty" type="text" placeholder="مثال: محطة التعاون"></div>' +
        '<div class="field" id="expEmpWrap" style="' + (DB.ui.expenseCat === 'أجور' ? '' : 'display:none') + '"><label>الموظف</label>' +
          '<select id="expEmp"><option value="">بدون — مصروف عادي</option>' + DB.employees.map((e) => '<option value="' + e.id + '">' + esc(e.name) + '</option>').join('') + '</select>' +
          '<div class="chips" style="margin-top:8px">' +
            '<button class="chip" data-act="expkind" data-v="advance" aria-pressed="true">سلفة (تتخصم من المرتب)</button>' +
            '<button class="chip" data-act="expkind" data-v="bonus" aria-pressed="false">إكرامية (مش تتخصم)</button>' +
          '</div>' +
          '<div class="hint">المبلغ بيتسجل في المصاريف والخزنة، وبيتخصم من كشف الخميس في نفس الوقت.</div>' +
        '</div>' +
        '<div class="field"><label>صورة الفاتورة (اختياري)</label>' +
          '<label class="file-btn" for="expPhoto">' + icon('doc') + '<span>صوّر الفاتورة أو اختار صورة</span></label>' +
          '<input id="expPhoto" type="file" accept="image/*" class="file-hidden">' +
          '<div id="expPhotoBox" class="photo-box" hidden><img id="expPhotoImg" alt="صورة الفاتورة">' +
            '<div class="row between" style="margin-top:8px"><span class="muted" id="expPhotoName" style="font-size:12px">—</span>' +
            '<button class="btn ghost small" data-act="clearExpPhoto">شيل الصورة</button></div></div>' +
        '</div>' +
        '<button class="btn" data-act="saveExpense">حفظ المصروف</button>' +
      '</div>' +
      '<div class="sec-title"><h2>آخر المصاريف</h2></div>' +
      '<div class="list">' + last.map(txRow).join('') + '</div>';
  }

  function orderRow(o) {
    const cls = o.status === 'late' ? 'bad' : o.status === 'done' ? 'ok' : 'gray';
    const label = o.status === 'late' ? 'متأخر ' + daysWord(daysLate(o.due)) : o.status === 'done' ? 'تم التسليم' : o.status === 'new' ? 'لسه ما ابدأش' : 'شغال';
    return '<div class="li" data-act="order" data-id="' + o.id + '" style="cursor:pointer">' +
      '<span class="ico' + (o.status === 'late' ? ' amber' : '') + '">' + icon('box') + '</span>' +
      '<span class="grow"><span class="t1">' + o.id + ' — ' + esc(o.customer) + '</span>' +
      '<span class="t2">' + n0(outKgOf(o)) + ' كجم ناتج · ' + esc(o.type) + ' · التسليم ' + esc(dLabel(o.due)) + '</span>' +
      '<span class="bar ' + (o.status === 'late' ? 'warn' : '') + '" style="margin-top:7px"><i style="width:' + o.progress + '%"></i></span></span>' +
      '<span class="pill ' + cls + '">' + label + '</span>' +
      '<span class="row" style="gap:4px;margin-inline-start:8px"><button class="mini" data-act="rowEdit" data-kind="order" data-id="' + o.id + '">تعديل</button>' +
      '<button class="mini danger" data-act="rowDel" data-kind="order" data-id="' + o.id + '">حذف</button></span>' +
    '</div>';
  }

  function renderOrders() {
    const f = DB.ui.orderFilter;
    const rows = DB.orders.filter((o) => f === 'all' || (f === 'late' ? o.status === 'late' : o.status !== 'done'));
    $('#s-orders').innerHTML =
      '<div class="chips" style="margin-bottom:12px">' +
        '<button class="chip" data-act="orderfilter" data-v="open" aria-pressed="' + (f === 'open') + '">الشغالين (' + openOrders().length + ')</button>' +
        '<button class="chip" data-act="orderfilter" data-v="late" aria-pressed="' + (f === 'late') + '">المتأخرين (' + lateOrders().length + ')</button>' +
        '<button class="chip" data-act="orderfilter" data-v="all" aria-pressed="' + (f === 'all') + '">الكل (' + DB.orders.length + ')</button>' +
      '</div>' +
      '<div class="list">' + rows.map(orderRow).join('') + '</div>' +
      '<button class="btn" style="margin-top:14px" data-act="newOrder">أمر شغل جديد</button>';
  }

  function renderOrder() {
    const o = order(DB.ui.openOrder) || DB.orders[0];
    const stages = ['استلام', 'تكسير', 'غسيل', 'تجفيف', 'تسليم'];
    const at = Math.min(stages.length - 1, Math.floor((o.progress / 100) * stages.length));
    const total = billedOf(o);
    const late = o.status === 'late';
    $('#s-order').innerHTML =
      '<button class="btn ghost small" data-go="orders" style="margin-bottom:12px">' + icon('back') + ' كل الأوامر</button>' +
      '<div class="card">' +
        '<div class="row between"><div><div class="muted">' + esc(o.type) + '</div><b style="font-size:18px">' + o.id + '</b></div>' +
        '<span class="pill ' + (late ? 'bad' : o.status === 'done' ? 'ok' : 'gray') + '">' + (late ? 'متأخر ' + daysWord(daysLate(o.due)) : o.status === 'done' ? 'تم التسليم' : 'شغال') + '</span></div>' +
        '<div class="kv" style="margin-top:10px"><span>العميل</span><b>' + esc(o.customer) + '</b></div>' +
        '<div class="kv"><span>نوع أمر التشغيل</span><b>' + esc(o.type) + '</b></div>' +
        '<div class="kv"><span>الكمية الداخلة</span><b><span class="num">' + n0(o.inKg || 0) + '</span> كجم</b></div>' +
        '<div class="kv"><span>الناتج (70%)</span><b><span class="num">' + n0(outKgOf(o)) + '</span> كجم</b></div>' +
        '<div class="kv"><span>تاريخ التسليم</span><b>' + esc(dLabel(o.due)) + '</b></div>' +
        '<div class="kv"><span>المصنعية</span><b><span class="num">' + (o.rate || 6.5) + '</span> ج/كجم</b></div>' +
        '<div class="kv"><span>خصم</span><b><span class="num">' + n0(o.discount || 0) + '</span> ج.م</b></div>' +
        '<div class="kv"><span>المطلوب من العميل</span><b><span class="num">' + n0(billedOf(o)) + '</span> ج.م</b></div>' +
        '<div style="margin-top:14px"><div class="row between" style="margin-bottom:6px"><span class="muted">التقدم</span><b class="num">' + o.progress + '%</b></div>' +
        '<div class="bar ' + (late ? 'warn' : '') + '"><i style="width:' + o.progress + '%"></i></div></div>' +
        '<div class="chips" style="margin-top:12px">' + stages.map((s, i) =>
          '<span class="chip" style="' + (i <= at ? 'background:var(--green-soft);border-color:#CBE7DA;color:var(--green-dark)' : 'opacity:.6') + '">' + s + '</span>').join('') + '</div>' +
        (o.notes ? '<div class="muted" style="margin-top:12px;line-height:1.7">ملاحظات: ' + esc(o.notes) + '</div>' : '') +
        '<div class="row" style="margin-top:14px;gap:8px">' +
          '<button class="btn small" data-act="advance" data-id="' + o.id + '">تقدّم +10%</button>' +
          '<button class="btn ghost small" data-act="orderStatement" data-id="' + o.id + '">كشف حساب العميل</button>' +
        '</div>' +
      '</div>' +
      '<div class="sec-title"><h2>الدفعات الصادرة</h2></div>' +
      '<div class="card">' +
        ((o.deliveries && o.deliveries.length) ? '<div class="list" style="margin-bottom:12px">' + o.deliveries.map((d, di) =>
          '<div class="li"><span class="ico">' + icon('box') + '</span><span class="grow"><span class="t1">' + n0(d.kg) + ' كجم</span>' +
          '<span class="t2">' + esc(dLabel(d.date)) + '</span></span>' +
          '<span class="row" style="gap:4px"><button class="mini" data-act="rowEdit" data-kind="dlv" data-id="' + o.id + '" data-idx="' + di + '">تعديل</button>' +
          '<button class="mini danger" data-act="rowDel" data-kind="dlv" data-id="' + o.id + '" data-idx="' + di + '">حذف</button></span></div>').join('') + '</div>' : '<div class="empty">لسه مفيش دفعات متسلمة.</div>') +
        '<div class="row" style="gap:8px;align-items:flex-end">' +
          '<div class="field" style="flex:1;margin:0"><label>وزن الدفعة (كجم)</label><input id="dlvKg" type="number" inputmode="numeric" placeholder="700"></div>' +
          '<div class="field" style="flex:1;margin:0"><label>التاريخ</label><input id="dlvDate" type="text" inputmode="numeric" placeholder="dd/mm/yyyy" value="' + fmtDMY(DB.today.iso) + '"></div>' +
        '</div>' +
        '<button class="btn small" style="margin-top:10px" data-act="addDelivery" data-id="' + o.id + '">إضافة دفعة</button>' +
        '<div class="muted" style="margin-top:8px">إجمالي الناتج من الدفعات: <b class="num">' + n0(outKgOf(o)) + '</b> كجم</div>' +
      '</div>' +
      '<div class="sec-title"><h2>حساب العملية</h2></div>' +
      '<div class="card">' +
        '<div class="kv"><span>الناتج الصادر</span><b><span class="num">' + n0(outKgOf(o)) + '</span> كجم</b></div>' +
        '<div class="kv"><span>المصنعية × الناتج</span><b><span class="num">' + n0(outKgOf(o) * (o.rate || 6.5)) + '</span> ج.م</b></div>' +
        '<div class="kv"><span>الخصم</span><b><span class="num">' + n0(o.discount || 0) + '</span> ج.م</b></div>' +
        '<div class="kv"><span>المطلوب من العميل</span><b style="color:var(--green)"><span class="num">' + n0(billedOf(o)) + '</span> ج.م</b></div>' +
      '</div>';
  }

  function debtRow(d) {
    const out = d.dir === 'out';
    return '<div class="li">' +
      '<span class="ico' + (out ? ' out' : '') + '">' + icon(out ? 'cash' : 'users') + '</span>' +
      '<span class="grow"><span class="t1">' + esc(d.party) + '</span>' +
      '<span class="t2">' + esc(ageLabel(d.age)) + ' · استحقاق ' + esc(dLabel(d.due)) + (d.note ? ' · ' + esc(d.note) : '') + '</span></span>' +
      '<span class="amt ' + (out ? 'out' : 'in') + '"><span class="num">' + n0(d.amount) + '</span></span>' +
    '</div>';
  }

  function renderDebts() {
    const buckets = ['0-30', '31-60', '61-90', '90+'];
    const sum = (dir, age) => DB.debts.filter((d) => d.dir === dir && (!age || d.age === age)).reduce((s, d) => s + d.amount, 0);
    $('#s-debts').innerHTML =
      '<div class="tiles" style="margin-bottom:12px">' +
        '<div class="tile"><div class="t-label">لينا</div><div class="t-value" style="color:var(--green)"><span class="num">' + n0(receivable()) + '</span></div></div>' +
        '<div class="tile"><div class="t-label">علينا</div><div class="t-value" style="color:var(--red)"><span class="num">' + n0(payable()) + '</span></div></div>' +
      '</div>' +
      '<div class="card"><div class="row between"><b style="font-size:13.5px">توزيع أعمار اللي لينا</b><span class="muted">الصافي <span class="num">' + n0(receivable() - payable()) + '</span></span></div>' +
        '<div class="aging">' + buckets.map((b) => '<div><b class="num">' + n0(sum('in', b)) + '</b><i>' + b + ' يوم</i></div>').join('') + '</div>' +
      '</div>' +
      '<div class="sec-title"><h2>لينا عند العملاء</h2></div>' +
      '<div class="list">' + DB.debts.filter((d) => d.dir === 'in').map(debtRow).join('') + '</div>' +
      '<div class="sec-title"><h2>علينا للموردين</h2></div>' +
      '<div class="list">' + DB.debts.filter((d) => d.dir === 'out').map(debtRow).join('') + '</div>' +
      '<div class="sec-title"><h2>أرصدة العملاء</h2><button data-go="supply">خروج إنتاج</button></div>' +
      '<div class="list">' + DB.customers.map((c) => {
        const owes = c.balance > 0;
        return '<div class="li"><span class="ico' + (owes ? ' out' : '') + '">' + icon('users') + '</span>' +
          '<span class="grow"><span class="t1">' + esc(c.name) + '</span>' +
          '<span class="t2">' + (owes ? 'عليه لنا ' : 'ليه عندنا ') + '<span class="num">' + n0(Math.abs(c.balance)) + '</span> ج.م</span></span>' +
          '<span class="pill ' + (owes ? 'bad' : 'ok') + '">' + (owes ? 'عليه' : 'له') + '</span></div>';
      }).join('') + '</div>';
  }

  function renderElectricity() {
    const rs = DB.electricity.readings;
    const max = Math.max.apply(null, rs.map((r) => r.kwh));
    const last = rs[rs.length - 1];
    $('#s-electricity').innerHTML =
      '<div class="tiles" style="margin-bottom:12px">' +
        '<div class="tile"><div class="t-label">آخر قراية</div><div class="t-value"><span class="num">' + n0(DB.electricity.meter) + '</span></div><div class="muted">ك.و</div></div>' +
        '<div class="tile"><div class="t-label">استهلاك ' + last.m + '</div><div class="t-value"><span class="num">' + n0(last.kwh) + '</span></div><div class="muted">ك.و</div></div>' +
        '<div class="tile"><div class="t-label">ك.و / طن</div><div class="t-value"><span class="num">' + n1(kwhPerTon()) + '</span></div><div class="muted">' + last.m + '</div></div>' +
        '<div class="tile"><div class="t-label">متوسط 5 شهور</div><div class="t-value"><span class="num">' + n1(avgKwhPerTon()) + '</span></div><div class="muted">ك.و/طن</div></div>' +
      '</div>' +
      '<div class="card"><div class="row between"><b style="font-size:13.5px">الاستهلاك آخر 5 شهور</b><span class="muted">ك.و</span></div>' +
        '<div class="meter">' + rs.map((r) => '<div class="col"><b class="num">' + n0(r.kwh) + '</b><div class="b' + (r.kwh === max ? ' hi' : '') + '" style="height:' + Math.round((r.kwh / max) * 74) + '%"></div><span>' + r.m + '</span></div>').join('') + '</div>' +
      '</div>' +
      '<div class="card"><div class="row between"><b style="font-size:13.5px">الإنتاج مقابل الاستهلاك</b><span class="muted">' + last.m + '</span></div>' +
        '<div class="kv"><span>الإنتاج</span><b><span class="num">' + n1(last.tons) + '</span> طن</b></div>' +
        '<div class="kv"><span>الاستهلاك</span><b><span class="num">' + n0(last.kwh) + '</span> ك.و</b></div>' +
        '<div class="kv"><span>ك.و للطن</span><b><span class="num">' + n1(last.kwh / last.tons) + '</span></b></div>' +
      '</div>' +
      '<div class="sec-title"><h2>تسجيل قراية ديسمبر</h2></div>' +
      '<div class="card">' +
        '<div class="field"><label>القراية الحالية</label><input id="meterNow" type="number" inputmode="numeric" placeholder="' + (DB.electricity.meter + 1240) + '"><div class="hint">آخر قراية مسجلة <span class="num">' + n0(DB.electricity.meter) + '</span></div></div>' +
        '<div class="field"><label>تاريخ القراية</label><input id="meterDate" type="text" inputmode="numeric" placeholder="dd/mm/yyyy" value="' + fmtDMY(DB.today.iso) + '"><div class="hint">افتراضيًا النهاردة — غيّره لو بتسجل قراية يوم تاني.</div></div>' +
        '<div class="hint">القراية دي استهلاك كهرباء بس — مالهاش علاقة بحساب الإنتاج.</div>' +
        '<button class="btn" data-act="saveMeter">حفظ القراية</button>' +
      '</div>';
  }

  function renderStatement() {
    const name = DB.ui.statementCustomer;
    const rows = DB.statements[name] || [];
    let run = 0;
    const lines = rows.map((r) => {
      run += r.debit - r.credit;
      return '<div class="li"><span class="grow"><span class="t1">' + esc(r.desc) + '</span><span class="t2">' + esc(dLabel(r.date)) + '</span></span>' +
        '<span style="text-align:left"><span class="amt ' + (r.debit ? 'out' : 'in') + '"><span class="num">' + (r.debit ? n0(r.debit) : '−' + n0(r.credit)) + '</span></span>' +
        '<span class="sub">الرصيد <span class="num">' + n0(run) + '</span></span></span></div>';
    });
    const cust = DB.customers.filter((c) => c.name === name)[0];
    $('#s-statement').innerHTML =
      '<div class="field"><label>الطرف</label><select id="stmtCustomer">' +
        DB.customers.map((c) => '<option value="' + esc(c.name) + '"' + (c.name === name ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') +
      '</select></div>' +
      '<div class="hero" style="background:linear-gradient(145deg,#0B6B4E,#12916A 60%,#17A377)">' +
        '<div class="label">الرصيد المستحق على ' + esc(name) + '</div>' +
        '<div class="amount"><span class="num">' + n0(run) + '</span><span>ج.م</span></div>' +
        (cust ? '<div class="split"><div><b class="num">' + n0(Math.abs(cust.balance)) + '</b><i>' + (cust.balance > 0 ? 'عليه' : 'له') + '</i></div><div><b class="num">' + n0(run) + '</b><i>رصيد الكشف</i></div></div>' : '') +
      '</div>' +
      '<div class="sec-title"><h2>الحركة والرصيد بعدها</h2></div>' +
      '<div class="list">' + (lines.length ? lines.join('') : '<div class="empty">مفيش حركات للطرف ده.</div>') + '</div>' +
      '<div class="row" style="margin-top:12px;gap:8px"><button class="btn small" data-act="stmtPdf">تصدير PDF</button><button class="btn ghost small" data-act="stmtRemind">تذكير العميل</button></div>';
  }

  function renderProduction() {
    const p = DB.production;
    const costPerTon = (p.fuel + p.wages) / p.out;
    $('#s-production').innerHTML =
      '<div class="card">' +
        '<div class="field"><label>الخام الداخل (طن)</label><input id="prodRaw" type="number" inputmode="decimal" step="0.1" value="' + p.raw + '"></div>' +
        '<div class="field"><label>الناتج (طن)</label><input id="prodOut" type="number" inputmode="decimal" step="0.1" value="' + p.out + '"><div class="hint" id="prodHint">الناتج بيتحسب لوحده</div></div>' +
        '<div class="tiles" style="margin-top:6px">' +
          '<div class="tile"><div class="t-label">نسبة التصافي</div><div class="t-value"><span class="num" id="prodNet">' + netPct() + '%</span></div></div>' +
          '<div class="tile"><div class="t-label">الفاقد</div><div class="t-value"><span class="num" id="prodLoss">' + lossPct() + '%</span></div></div>' +
        '</div>' +
        '<button class="btn" style="margin-top:12px" data-act="saveProduction">حفظ إنتاج النهاردة</button>' +
      '</div>' +
      '<div class="sec-title"><h2>اقتصاديات الطن</h2></div>' +
      '<div class="card">' +
        '<div class="kv"><span>المصنعية للعميل</span><b><span class="num">' + n0(p.rate) + '</span> ج/طن</b></div>' +
        '<div class="kv"><span>تكلفة التشغيل (طاقة + أجور)</span><b><span class="num">' + n0(costPerTon) + '</span> ج/طن</b></div>' +
        '<div class="kv"><span>هامش الطن</span><b style="color:var(--green)"><span class="num">' + n0(p.rate - costPerTon) + '</span> ج/طن</b></div>' +
        '<div class="kv"><span>إنتاج الشهر (من الناتج الصادر)</span><b><span class="num">' + n1(monthOut()) + '</span> / ' + p.target + ' طن</b></div>' +
      '</div>';
  }

  function renderMore() {
    $('#s-more').innerHTML =
      '<div class="list">' +
        '<button class="li" data-go="materials"><span class="ico">' + icon('box') + '</span><span class="grow"><span class="t1">تكويد الخامات</span><span class="t2">كود الخامة — جزء من كود أمر الشغل</span></span></button>' +
        '<button class="li" data-go="payroll"><span class="ico">' + icon('cash') + '</span><span class="grow"><span class="t1">كشف الخميس</span><span class="t2">مرتبات الأسبوع والصافي لكل عامل</span></span></button>' +
        '<button class="li" data-go="attendance"><span class="ico">' + icon('clock') + '</span><span class="grow"><span class="t1">الحضور والانصراف</span><span class="t2">دخول وخروج بالساعة والدقيقة</span></span></button>' +
        '<button class="li" data-go="employees"><span class="ico">' + icon('users') + '</span><span class="grow"><span class="t1">الموظفين</span><span class="t2">يومية وشيفت وسلف وإكراميات</span></span></button>' +
        '<button class="li" data-go="customers"><span class="ico">' + icon('users') + '</span><span class="grow"><span class="t1">العملاء</span><span class="t2">إضافة عميل وأرصدة الأطراف</span></span></button>' +
        '<button class="li" data-go="suppliers"><span class="ico">' + icon('cash') + '</span><span class="grow"><span class="t1">الموردين</span><span class="t2">إضافة مورد — وممكن يكون عميل كمان</span></span></button>' +
        '<button class="li" data-go="production"><span class="ico">' + icon('chart') + '</span><span class="grow"><span class="t1">الإنتاج</span><span class="t2">الخام والناتج وتكلفة الطن</span></span></button>' +
        '<button class="li" data-go="supply"><span class="ico">' + icon('box') + '</span><span class="grow"><span class="t1">خروج إنتاج</span><span class="t2">إنتاج خارج بالكيلو بيتسجل على العميل</span></span></button>' +
        '<button class="li" data-go="electricity"><span class="ico">' + icon('bolt') + '</span><span class="grow"><span class="t1">الكهرباء</span><span class="t2">القراءات والاستهلاك للطن</span></span></button>' +
        '<button class="li" data-go="statement"><span class="ico">' + icon('doc') + '</span><span class="grow"><span class="t1">كشف حساب طرف</span><span class="t2">الحركة والرصيد بعدها</span></span></button>' +
        '<button class="li" data-go="print"><span class="ico">' + icon('doc') + '</span><span class="grow"><span class="t1">نماذج الطباعة</span><span class="t2">هيدر باللوجو + كشف حساب جاهز للطباعة</span></span></button>' +
        '<button class="li" data-act="notifs"><span class="ico">' + icon('bell') + '</span><span class="grow"><span class="t1">الإشعارات</span><span class="t2">' + unreadCount() + ' جديدة</span></span></button>' +
        '<button class="li" data-act="about"><span class="ico">' + icon('gear') + '</span><span class="grow"><span class="t1">عن البروتوتايب</span><span class="t2">بيانات تجريبية بس</span></span></button>' +
      '</div>' +
      '<div class="card" style="margin-top:12px"><b style="font-size:13.5px">لوحة المالك على اللاب</b>' +
      '<div class="muted" style="margin-top:6px;line-height:1.7">افتح نفس الملف على شاشة كبيرة — القائمة بتتحول لسايدبار والشاشة بتتقسم عمودين. مفيش نسخة تانية، نفس الملف.</div></div>';
  }


  /* ---------------- employees / attendance / payroll ---------------- */
  const n2 = (v) => (Math.round((v + Number.EPSILON) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const isoAdd = (iso, n) => { const p = String(iso).split('-').map(Number); const d = new Date(p[0], p[1] - 1, p[2]); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  const payrollDays = () => { const out = []; for (let i = 6; i >= 0; i--) out.push(isoAdd(DB.today.iso, -i)); return out; };
  const hm = (t) => { const p = String(t || '').split(':'); return p.length === 2 ? (Number(p[0]) + Number(p[1]) / 60) : 0; };
  const hmLabel = (h) => String(Math.round(h * 100) / 100);
  const attOf = (empId, date) => DB.attendance.filter((a) => a.emp === empId && a.date === date)[0];
  const empOf = (id) => DB.employees.filter((e) => e.id === id)[0];
  function payrollFor(emp) {
    const days = payrollDays();
    let present = 0, absent = 0, late = 0, ot = 0, worked = 0;
    const rows = days.map((d) => {
      const a = attOf(emp.id, d);
      if (!a) { absent++; return { date: d, absent: true }; }
      present++;
      const s = hm(emp.start), e = hm(emp.end), i = hm(a.in), o = hm(a.out);
      const l = i > s ? i - s : 0;
      const x = o > e ? o - e : 0;
      const w = o > i ? o - i : 0;
      late += l; ot += x; worked += w;
      return { date: d, in: a.in, out: a.out, worked: w, late: l, ot: x };
    });
    const hourly = emp.daily / 9;
    let adv = 0, bonus = 0;
    (emp.advances || []).forEach((a) => { if (a.kind === 'bonus') bonus += a.amount; else adv += a.amount; });
    const gross = present * emp.daily;
    const lateDed = late * hourly;
    const otPay = ot * hourly;
    const net = gross - lateDed + otPay - adv;
    return { rows: rows, present: present, absent: absent, late: late, ot: ot, worked: worked, hourly: hourly, adv: adv, bonus: bonus, gross: gross, lateDed: lateDed, otPay: otPay, net: net, total: net + bonus };
  }

  function renderMaterials() {
    const el = $('#s-materials'); if (!el) return;
    el.innerHTML =
      '<div class="card">' +
        '<b style="font-size:14px">خامة جديدة</b>' +
        '<div class="row" style="gap:8px"><div class="field" style="flex:0 0 90px"><label>الكود</label><input id="matId" type="text" inputmode="numeric" placeholder="04"></div>' +
        '<div class="field" style="flex:1"><label>الاسم</label><input id="matName" type="text" placeholder="بولي إيثيلين"></div></div>' +
        '<div class="row" style="gap:8px"><div class="field" style="flex:1"><label>النوع</label><input id="matType" type="text" placeholder="HDPE"></div>' +
        '<div class="field" style="flex:1"><label>اللون</label><input id="matColor" type="text" placeholder="أبيض"></div></div>' +
        '<div class="field"><label>ملاحظات</label><input id="matNotes" type="text" placeholder="اختياري"></div>' +
        '<button class="btn" data-act="saveMaterial">حفظ الخامة</button>' +
      '</div>' +
      '<div class="sec-title"><h2>خامات الشغل (' + DB.materials.length + ')</h2></div>' +
      '<div class="list">' + DB.materials.map((m) => '<div class="li"><span class="ico">' + icon('box') + '</span>' +
        '<span class="grow"><span class="t1">' + esc(m.id) + ' — ' + esc(m.name) + '</span><span class="t2">' + esc(m.type) + (m.color ? ' · ' + esc(m.color) : '') + (m.notes ? ' · ' + esc(m.notes) : '') + '</span></span>' +
        '<span class="row" style="gap:4px"><button class="mini" data-act="rowEdit" data-kind="mat" data-id="' + esc(m.id) + '">تعديل</button>' +
        '<button class="mini danger" data-act="rowDel" data-kind="mat" data-id="' + esc(m.id) + '">حذف</button></span></div>').join('') + '</div>';
  }

  function saveMaterial() {
    const id = ((($('#matId') || {}).value) || '').trim();
    const name = ((($('#matName') || {}).value) || '').trim();
    const type = ((($('#matType') || {}).value) || '').trim();
    const color = ((($('#matColor') || {}).value) || '').trim();
    const notes = ((($('#matNotes') || {}).value) || '').trim();
    if (!id || !name) { toast('اكتب كود الخامة واسمها.', 'warn'); return; }
    if (DB.materials.some((m) => m.id === id)) { toast('الكود ده مستخدم بالفعل.', 'warn'); return; }
    DB.materials.push({ id: id, name: name, type: type, color: color, notes: notes });
    renderAll(); go('materials');
    toast('اتضافت الخامة ' + id + ' — ' + name + '.', 'ok');
  }

  function rowDel(kind, id, idx) {
    if (!confirm('متأكد إنك عايز تحذف؟')) return;
    if (kind === 'tx') DB.transactions = DB.transactions.filter((t) => t.id !== id);
    else if (kind === 'order') DB.orders = DB.orders.filter((o) => o.id !== id);
    else if (kind === 'dlv') { const o = order(id); if (o && o.deliveries) o.deliveries.splice(Number(idx), 1); }
    else if (kind === 'party') DB.customers = DB.customers.filter((c) => c.name !== id);
    else if (kind === 'emp') DB.employees = DB.employees.filter((e) => e.id !== id);
    else if (kind === 'mat') DB.materials = DB.materials.filter((m) => m.id !== id);
    else if (kind === 'supply') DB.supplies.splice(Number(idx), 1);
    renderAll();
    toast('اتحذف.', 'warn');
  }

  function rowEdit(kind, id, idx) {
    let v;
    if (kind === 'tx') {
      const t = DB.transactions.filter((x) => x.id === id)[0]; if (!t) return;
      v = prompt('المبلغ (ج.م)', t.amount); if (v === null) return;
      t.amount = Number(v) || t.amount;
      const d = prompt('الوصف', t.title); if (d !== null) t.title = d;
    } else if (kind === 'order') {
      const o = order(id); if (!o) return;
      v = prompt('الكمية الداخلة (كجم)', o.inKg); if (v === null) return;
      o.inKg = Math.round(Number(v)) || o.inKg;
      const r = prompt('المصنعية (ج/كجم)', o.rate || 6.5); if (r !== null) o.rate = Number(r) || o.rate;
      const ds = prompt('الخصم (ج.م)', o.discount || 0); if (ds !== null) o.discount = Number(ds) || 0;
    } else if (kind === 'dlv') {
      const o = order(id); if (!o || !o.deliveries || !o.deliveries[idx]) return;
      v = prompt('وزن الدفعة (كجم)', o.deliveries[idx].kg); if (v === null) return;
      o.deliveries[idx].kg = Math.round(Number(v)) || o.deliveries[idx].kg;
    } else if (kind === 'party') {
      const c = custOf(id); if (!c) return;
      v = prompt('الاسم', c.name); if (v === null) return;
      if (v.trim()) { if (DB.statements[c.name]) { DB.statements[v.trim()] = DB.statements[c.name]; } c.name = v.trim(); }
      const ph = prompt('الموبايل', c.phone || ''); if (ph !== null) c.phone = ph.trim();
    } else if (kind === 'emp') {
      const e = empOf(id); if (!e) return;
      v = prompt('الاسم', e.name); if (v !== null && v.trim()) e.name = v.trim();
      const d = prompt('الأجر اليومي', e.daily); if (d !== null && Number(d) > 0) e.daily = Math.round(Number(d));
    } else if (kind === 'mat') {
      const m = DB.materials.filter((x) => x.id === id)[0]; if (!m) return;
      v = prompt('الاسم', m.name); if (v !== null && v.trim()) m.name = v.trim();
      const t = prompt('النوع', m.type || ''); if (t !== null) m.type = t.trim();
    }
    renderAll();
    toast('اتحفظ التعديل.', 'ok');
  }

  function renderEmployees() {
    const el = $('#s-employees'); if (!el) return;
    el.innerHTML =
      '<div class="card">' +
        '<b style="font-size:14px">موظف جديد</b>' +
        '<div class="field"><label>الاسم</label><input id="empName" type="text" placeholder="مثال: رزق"></div>' +
        '<div class="field"><label>الأجر اليومي (ج.م)</label><input id="empDaily" type="number" inputmode="decimal" placeholder="300"></div>' +
        '<div class="row" style="gap:8px"><div class="field" style="flex:1"><label>بداية الشيفت</label><input id="empStart" type="text" inputmode="numeric" value="07:00" placeholder="07:00"></div>' +
        '<div class="field" style="flex:1"><label>نهاية الشيفت</label><input id="empEnd" type="text" inputmode="numeric" value="16:00" placeholder="16:00"></div></div>' +
        '<button class="btn" data-act="saveEmployee">حفظ الموظف</button>' +
      '</div>' +
      '<div class="sec-title"><h2>الموظفين (' + DB.employees.length + ')</h2></div>' +
      '<div class="list">' + DB.employees.map((e) => '<div class="li"><span class="ico">' + icon('users') + '</span>' +
        '<span class="grow"><span class="t1">' + esc(e.name) + '</span><span class="t2">يومية <span class="num">' + n0(e.daily) + '</span> ج.م · شيفت ' + esc(e.start) + ' — ' + esc(e.end) + '</span></span>' +
        '<span class="pill gray">' + n2(e.daily / 9) + ' ج/ساعة</span>' +
        '<span class="row" style="gap:4px;margin-inline-start:8px"><button class="mini" data-act="rowEdit" data-kind="emp" data-id="' + esc(e.id) + '">تعديل</button>' +
        '<button class="mini danger" data-act="rowDel" data-kind="emp" data-id="' + esc(e.id) + '">حذف</button></span></div>').join('') + '</div>' +
      '<div class="muted" style="margin-top:10px">دفعات الموظفين (سلف وإكراميات) بتتسجل من شاشة المصروف — اختار الموظف هناك.</div>';
  }

  function renderAttendance() {
    const el = $('#s-attendance'); if (!el) return;
    const d = DB.ui.attDate || DB.today.iso;
    el.innerHTML =
      '<div class="card">' +
        '<div class="field" style="margin:0"><label>يوم الحضور</label><input id="attDate" type="text" inputmode="numeric" value="' + fmtDMY(d) + '" placeholder="dd/mm/yyyy"><div class="hint">سجّل الدخول والخروج بالساعة والدقيقة.</div></div>' +
      '</div>' +
      '<div class="sec-title"><h2>حضور ' + esc(dLabel(d)) + '</h2></div>' +
      '<div class="list">' + DB.employees.map((e) => {
        const a = attOf(e.id, d);
        return '<div class="li" style="align-items:center"><span class="ico">' + icon('users') + '</span>' +
          '<span class="grow"><span class="t1">' + esc(e.name) + '</span>' +
          '<span class="t2">' + (a ? 'دخل ' + esc(a.in) + ' · خرج ' + esc(a.out) : 'مفيش تسجيل — غياب') + '</span>' +
          '<span class="row" style="gap:6px;margin-top:6px">' +
            '<input class="att-in" data-emp="' + e.id + '" type="text" inputmode="numeric" placeholder="07:00" value="' + (a ? esc(a.in) : '') + '" style="width:76px;padding:6px 8px;font-size:13px">' +
            '<input class="att-out" data-emp="' + e.id + '" type="text" inputmode="numeric" placeholder="16:00" value="' + (a ? esc(a.out) : '') + '" style="width:76px;padding:6px 8px;font-size:13px">' +
            '<button class="btn small" data-act="saveAtt" data-emp="' + e.id + '">حفظ</button>' +
            (a ? '<button class="btn ghost small" data-act="delAtt" data-emp="' + e.id + '">مسح</button>' : '') +
          '</span></span></div>';
      }).join('') + '</div>';
  }

  function renderPayroll() {
    const el = $('#s-payroll'); if (!el) return;
    const rows = DB.employees.map((e) => ({ e: e, p: payrollFor(e) }));
    const total = rows.reduce((t, r) => t + r.p.net, 0);
    const totalBonus = rows.reduce((t, r) => t + r.p.bonus, 0);
    el.innerHTML =
      '<div class="card"><div class="row between"><b style="font-size:14px">كشف يوم الخميس</b><span class="pill ok">' + esc(dLabel(isoAdd(DB.today.iso, 1))) + '</span></div>' +
      '<div class="muted" style="margin-top:6px">يومية × أيام الحضور، ناقص التأخير بالساعة، زايد الإضافي بالساعة، ناقص السلف. الساعة = اليومية ÷ 9.</div></div>' +
      rows.map((r) => '<div class="card" style="margin-top:10px">' +
        '<div class="row between"><b style="font-size:15px">' + esc(r.e.name) + '</b><b class="num" style="color:var(--green)">' + n2(r.p.net) + ' ج.م</b></div>' +
        '<div class="kv"><span>أيام الحضور</span><b><span class="num">' + r.p.present + '</span> يوم × ' + n0(r.e.daily) + ' = <span class="num">' + n2(r.p.gross) + '</span></b></div>' +
        '<div class="kv"><span>غياب</span><b><span class="num">' + r.p.absent + '</span> يوم</b></div>' +
        '<div class="kv"><span>تأخير</span><b><span class="num">' + hmLabel(r.p.late) + '</span> ساعة × ' + n2(r.p.hourly) + ' = −<span class="num">' + n2(r.p.lateDed) + '</span></b></div>' +
        '<div class="kv"><span>إضافي</span><b><span class="num">' + hmLabel(r.p.ot) + '</span> ساعة × ' + n2(r.p.hourly) + ' = +<span class="num">' + n2(r.p.otPay) + '</span></b></div>' +
        '<div class="kv"><span>سلف الأسبوع</span><b>−<span class="num">' + n2(r.p.adv) + '</span></b></div>' +
        '<div class="kv"><span>إكراميات</span><b>+<span class="num">' + n2(r.p.bonus) + '</span></b></div>' +
        '<div class="kv" style="border-top:1px solid var(--line);margin-top:6px;padding-top:6px"><span><b>الصافي</b></span><b style="color:var(--green)"><span class="num">' + n2(r.p.net) + '</span> ج.م</b></div>' +
        '<div class="kv"><span>المستحق مع الإكرامية</span><b><span class="num">' + n2(r.p.total) + '</span> ج.م</b></div>' +
        '<button class="btn ghost small" style="margin-top:8px" data-act="empReport" data-emp="' + r.e.id + '">تقرير مفصل</button>' +
        (DB.ui.reportEmp === r.e.id ? '<div style="margin-top:10px">' + r.p.rows.map((x) => '<div class="kv" style="font-size:12.5px"><span>' + esc(dLabel(x.date)) + '</span><b>' + (x.absent ? '<span style="color:var(--red)">غياب</span>' : esc(x.in) + ' → ' + esc(x.out) + ' · ' + hmLabel(x.worked) + ' س' + (x.late ? ' · متأخر ' + hmLabel(x.late) : '') + (x.ot ? ' · إضافي ' + hmLabel(x.ot) : '')) + '</b></div>').join('') + '</div>' : '') +
      '</div>').join('') +
      '<div class="card" style="margin-top:10px"><div class="row between"><b>إجمالي الصافي</b><b class="num" style="color:var(--green)">' + n2(total) + ' ج.م</b></div>' +
      '<div class="kv"><span>إجمالي الإكراميات</span><b class="num">' + n2(totalBonus) + ' ج.م</b></div></div>';
  }

  function saveEmployee() {
    const name = ((($('#empName') || {}).value) || '').trim();
    const daily = Number((($('#empDaily') || {}).value) || 0);
    const start = ((($('#empStart') || {}).value) || '07:00').trim();
    const end = ((($('#empEnd') || {}).value) || '16:00').trim();
    if (!name) { toast('اكتب اسم الموظف.', 'warn'); return; }
    if (!daily || daily <= 0) { toast('اكتب الأجر اليومي.', 'warn'); return; }
    const id = 'E' + (Math.max.apply(null, DB.employees.map((e) => Number(String(e.id).replace('E', '')) || 0)) + 1);
    DB.employees.push({ id: id, name: name, daily: Math.round(daily), start: start, end: end, advances: [] });
    renderAll(); go('employees');
    toast('اتضاف ' + name + ' — يومية ' + n0(daily) + ' ج.م، ساعة = ' + n2(daily / 9) + ' ج.', 'ok');
  }

  function saveAdvance() {
    const empId = ($('#advEmp') || {}).value;
    const amount = Number((($('#advAmount') || {}).value) || 0);
    const kind = DB.ui.advKind || 'advance';
    const date = parseDMY(($('#advDate') || {}).value) || DB.today.iso;
    const e = empOf(empId);
    if (!e) return;
    if (!amount || amount <= 0) { toast('اكتب المبلغ.', 'warn'); return; }
    if (!e.advances) e.advances = [];
    e.advances.push({ date: date, amount: Math.round(amount), kind: kind });
    renderAll(); go('employees');
    toast((kind === 'bonus' ? 'اتسجلت إكرامية ' : 'اتسجلت سلفة ') + n0(amount) + ' ج.م لـ' + e.name + (kind === 'bonus' ? ' (مش تتخصم من المرتب).' : ' (تتخصم من كشف الخميس).'), 'ok');
  }

  function saveAtt(empId) {
    const d = DB.ui.attDate || DB.today.iso;
    const i = (($('.att-in[data-emp="' + empId + '"]') || {}).value) || '';
    const o = (($('.att-out[data-emp="' + empId + '"]') || {}).value) || '';
    if (!i || !o) { toast('اكتب وقت الدخول ووقت الخروج.', 'warn'); return; }
    const rec = attOf(empId, d);
    if (rec) { rec.in = i; rec.out = o; }
    else DB.attendance.push({ emp: empId, date: d, in: i, out: o });
    renderAll(); go('attendance');
    toast('اتسجل حضور ' + empOf(empId).name + ' يوم ' + dLabel(d) + ': ' + i + ' → ' + o + '.', 'ok');
  }

  function delAtt(empId) {
    const d = DB.ui.attDate || DB.today.iso;
    DB.attendance = DB.attendance.filter((a) => !(a.emp === empId && a.date === d));
    renderAll(); go('attendance');
    toast('اتمسح تسجيل ' + empOf(empId).name + ' — بقى غياب.', 'warn');
  }


  function partyRow(p) {
    const bal = p.balance || 0;
    const owes = bal > 0;
    const both = (p.roles || ['customer']).length > 1;
    return '<div class="li"><span class="ico' + (owes ? ' out' : '') + '">' + icon('users') + '</span>' +
      '<span class="grow"><span class="t1">' + esc(p.name) + '</span>' +
      '<span class="t2">' + (p.phone ? '<span class="ph-num">' + esc(p.phone) + '</span> · ' : '') +
        (bal === 0 ? 'رصيد صفر' : (owes ? 'عليه لنا ' : 'ليه عندنا ') + '<span class="num">' + n0(Math.abs(bal)) + '</span> ج.م') + '</span></span>' +
      (both ? '<span class="pill gray">عميل ومورد</span>' : '') +
      '<span class="pill ' + (owes ? 'bad' : 'ok') + '">' + (owes ? 'عليه' : 'له') + '</span>' +
      '<span class="row" style="gap:4px;margin-inline-start:8px"><button class="mini" data-act="rowEdit" data-kind="party" data-id="' + esc(p.name) + '">تعديل</button>' +
      '<button class="mini danger" data-act="rowDel" data-kind="party" data-id="' + esc(p.name) + '">حذف</button></span></div>';
  }

  function partyForm(role) {
    const p = role === 'supplier' ? 'sup' : 'cus';
    const roles = (DB.ui.roles && DB.ui.roles[p]) || [role];
    const chip = (v, label) => '<button class="chip" data-act="partytoggle" data-p="' + p + '" data-v="' + v + '" aria-pressed="' + (roles.indexOf(v) >= 0) + '">' + label + '</button>';
    return '<div class="card">' +
      '<b style="font-size:14px">' + (role === 'supplier' ? 'مورد جديد' : 'عميل جديد') + '</b>' +
      '<div class="muted" style="margin:4px 0 10px">نفس الطرف ممكن يكون عميل ومورد في نفس الوقت — علّم على الاتنين.</div>' +
      '<div class="field"><label>الاسم</label><input id="' + p + 'Name" type="text" placeholder="مثال: شركة النور"></div>' +
      '<div class="field"><label>الموبايل</label><input id="' + p + 'Phone" type="tel" inputmode="tel" placeholder="01xxxxxxxxx"></div>' +
      '<div class="field"><label>الطرف ده إيه؟</label><div class="chips">' + chip('customer', 'عميل') + chip('supplier', 'مورد') + '</div></div>' +
      '<div class="field"><label>رصيد افتتاحي (اختياري)</label><input id="' + p + 'Bal" type="number" inputmode="decimal" placeholder="0"><div class="hint">موجب = عليه لنا، سالب = ليه عندنا.</div></div>' +
      '<button class="btn" data-act="saveParty" data-role="' + role + '">حفظ</button>' +
    '</div>';
  }

  function renderCustomers() {
    const el = $('#s-customers'); if (!el) return;
    el.innerHTML = partyForm('customer') +
      '<div class="sec-title"><h2>العملاء (' + parties('customer').length + ')</h2></div>' +
      '<div class="list">' + parties('customer').map(partyRow).join('') + '</div>';
  }

  function renderSuppliers() {
    const el = $('#s-suppliers'); if (!el) return;
    el.innerHTML = partyForm('supplier') +
      '<div class="sec-title"><h2>الموردين (' + parties('supplier').length + ')</h2></div>' +
      '<div class="list">' + parties('supplier').map(partyRow).join('') + '</div>';
  }

  function saveParty(role) {
    const p = role === 'supplier' ? 'sup' : 'cus';
    const name = ((($('#' + p + 'Name') || {}).value) || '').trim();
    const phone = ((($('#' + p + 'Phone') || {}).value) || '').trim();
    const balv = Number((($('#' + p + 'Bal') || {}).value) || 0);
    if (!name) { toast('اكتب اسم الطرف الأول.', 'warn'); return; }
    if (DB.customers.some((c) => c.name === name)) { toast('الاسم ده موجود بالفعل — شوفه في القائمة تحت.', 'warn'); return; }
    let roles = ((DB.ui.roles && DB.ui.roles[p]) || [role]).slice();
    if (!roles.length) roles = [role];
    DB.customers.push({ name: name, phone: phone, balance: Math.round(balv), roles: roles });
    DB.ui.roles[p] = roles;
    renderAll(); go(role === 'supplier' ? 'suppliers' : 'customers');
    toast('اتضاف ' + name + ' (' + roles.map((r) => (r === 'customer' ? 'عميل' : 'مورد')).join(' + ') + ').', 'ok');
  }

  /* ---------------- biometric sign-in (demo: client-side credential only) ---------------- */
  const bioKeyName = 'amon.bio.last';
  const b64 = (buf) => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
  const unb64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
  const randBytes = (n) => crypto.getRandomValues(new Uint8Array(n));
  const bioSupported = () => !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create);
  async function bioAvailable() {
    if (!bioSupported()) return false;
    try { return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (e) { return false; }
  }
  function bioStored() {
    try { const v = JSON.parse(localStorage.getItem(bioKeyName) || 'null'); return v && v.id ? v : null; } catch (e) { return null; }
  }
  async function bioRegister(u) {
    if (!(await bioAvailable())) return false;
    try {
      const cred = await navigator.credentials.create({ publicKey: {
        challenge: randBytes(32),
        rp: { name: 'أمون بلاست', id: location.hostname },
        user: { id: randBytes(16), name: u.username, displayName: u.username },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
        timeout: 60000,
        attestation: 'none'
      } });
      if (!cred) return false;
      localStorage.setItem(bioKeyName, JSON.stringify({ id: b64(cred.rawId), username: u.username }));
      return true;
    } catch (e) { return false; }
  }
  async function bioSignin() {
    const stored = bioStored();
    if (!stored) { toast('مفيش بصمة مسجلة على الجهاز ده. دخل بالباسورد الأول.', 'warn'); return; }
    try {
      const cred = await navigator.credentials.get({ publicKey: {
        challenge: randBytes(32),
        rpId: location.hostname,
        allowCredentials: [{ type: 'public-key', id: unb64(stored.id) }],
        userVerification: 'required',
        timeout: 60000
      } });
      if (!cred) { toast('البصمة ما اتقبلتش. جرّب تاني أو دخل بالباسورد.', 'warn'); return; }
      const u = findUser(stored.username);
      if (!u) { toast('الحساب المرتبط بالبصمة مش موجود.', 'warn'); return; }
      DB.user = u.username;
      go('dashboard');
      toast('أهلًا ' + u.username + ' — دخلت بالبصمة.', 'ok');
    } catch (e) {
      const n = (e && e.name) || '';
      if (n === 'NotAllowedError' || n === 'AbortError') toast('اتلغت البصمة. تقدر تدخل بالباسورد.', 'warn');
      else toast('البصمة مش اشتغلت على الجهاز ده. استخدم الباسورد.', 'warn');
    }
  }
  async function refreshBioButton() {
    const btn = $('#bioBtn'), note = $('#bioNote');
    if (!btn) return;
    const ok = await bioAvailable();
    const stored = bioStored();
    if (!ok) {
      btn.disabled = true;
      btn.textContent = 'دخول بالبصمة (مش متاح على الجهاز ده)';
      if (note) note.textContent = 'الجهاز أو المتصفح مش بيدعم بصمة أو فيس آي دي. دخل بالباسورد.';
      return;
    }
    if (!stored) {
      btn.disabled = true;
      btn.textContent = 'دخول بالبصمة';
      if (note) note.textContent = 'سجّل دخول بالباسورد مرة واحدة، وبعدها البصمة تتسجل على الجهاز.';
      return;
    }
    btn.disabled = false;
    btn.textContent = 'دخول بالبصمة (' + stored.username + ')';
    if (note) note.textContent = 'البصمة متسجلة على الجهاز ده.';
  }

  function renderLogin() {
    $('#s-login').innerHTML =
      '<div class="login-wrap">' +
        '<img class="login-logo" src="data:image/png;base64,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" alt="أمون بلاست — إعادة تدوير البلاستيك">' +
        '<h2>أهلًا بيك في أمون بلاست</h2>' +
        '<span class="muted">سجّل دخولك تتابع المصنع من موبايلك</span>' +
        '<div class="card">' +
          '<div class="field"><label>رقم الموبايل أو اسم المستخدم</label><input id="loginUser" type="text" inputmode="text" placeholder="01096396310 أو a.elrefaie" autocomplete="username"></div>' +
          '<div class="field"><label>كلمة السر</label><input id="loginPass" type="password" autocomplete="current-password"></div>' +
          '<button class="btn" data-act="signin">دخول</button>' +
          '<button class="btn ghost" id="bioBtn" data-act="bio" style="width:100%;margin-top:8px" disabled>دخول بالبصمة</button>' +
          '<div class="hint" id="bioNote" style="margin-top:6px">بصمة / فيس آي دي بعد أول دخول بالباسورد.</div>' +
          '<button class="btn ghost small" data-act="bioFallback" style="width:100%;margin-top:8px">استخدم الباسورد بدلًا من البصمة</button>' +
          '<button class="btn ghost small" data-act="forgot" style="width:100%;margin-top:8px">نسيت كلمة السر؟</button>' +
        '</div>' +
        '<div class="login-foot">نسخة تجريبية — بيانات تجريبية بس، مفيش بيانات مصنع حقيقية. الدخول بحسابين تجريبيين فقط (رقم الموبايل أو اسم المستخدم).</div>' +
      '</div>';
    setTimeout(refreshBioButton, 0);
  }

  function renderPrint() {
    const name = DB.ui.statementCustomer || 'شركة النور';
    const rows = DB.statements[name] || [];
    let run = 0, debit = 0, credit = 0;
    const body = rows.map((r) => {
      run += r.debit - r.credit; debit += r.debit; credit += r.credit;
      return '<tr><td>' + esc(dLabel(r.date)) + '</td><td>' + esc(r.desc).replace(/-/g, '\u2011') + '</td>' +
        '<td class="n">' + (r.debit ? n0(r.debit) : '—') + '</td>' +
        '<td class="n">' + (r.credit ? n0(r.credit) : '—') + '</td>' +
        '<td class="n">' + n0(run) + '</td></tr>';
    }).join('');
    $('#s-print').innerHTML =
      '<div class="doc">' +
        '<div class="doc-head">' +
          '<img src="data:image/png;base64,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" alt="أمون بلاست">' +
          '<div class="who"><b>أمون بلاست</b>إعادة تدوير البلاستيك<br>طريق بلقاس – المنصورة القديم، مركز طلخا، الدقهلية<br>0100 000 0000</div>' +
        '</div>' +
        '<h3 class="doc-title">كشف حساب عميل</h3>' +
        '<div class="doc-sub">' + esc(name) + ' · حتى ' + esc(DB.today.label) + '</div>' +
        '<table><thead><tr><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr></thead>' +
        '<tbody>' + body + '</tbody></table>' +
        '<div class="totals"><span>الرصيد المستحق: <span class="num">' + n0(run) + '</span> ج.م</span><span>مدين <span class="num">' + n0(debit) + '</span> · دائن <span class="num">' + n0(credit) + '</span></span></div>' +
        '<div class="doc-foot"><span>أمون بلاست — نموذج طباعة</span><span>صفحة 1 من 1</span></div>' +
      '</div>' +
      '<div class="doc-actions"><button class="btn small" data-act="print">طباعة</button>' +
      '<button class="btn ghost small" data-act="stmtRemind">تذكير العميل</button></div>' +
      '<div class="muted" style="margin-top:10px;line-height:1.7">ده نفس الهيدر اللي بيطلع في أي مستند مطبوع: اللوجو + بيانات المصنع، وبعده عنوان المستند والجدول.</div>';
  }

  function renderAll() {
    renderDashboard(); renderTransactions(); renderExpense(); renderOrders(); renderOrder();
    renderDebts(); renderElectricity(); renderStatement(); renderProduction(); renderMore();
    renderLogin(); renderPrint(); renderSupply(); renderCustomers(); renderSuppliers(); renderEmployees(); renderAttendance(); renderPayroll(); renderMaterials();
    renderNotifs(); renderBadge();
  }

  /* ---------------- actions ---------------- */
  function saveExpense() {
    const amountEl = $('#expAmount');
    const amount = Number(amountEl && amountEl.value);
    if (!amount || amount <= 0) { toast('اكتب مبلغ أكبر من صفر الأول.', 'warn'); if (amountEl) amountEl.focus(); return; }
    const cat = DB.ui.expenseCat || 'تشغيل';
    const desc = ($('#expDesc') && $('#expDesc').value.trim()) || ('مصروف ' + cat);
    const party = ($('#expParty') && $('#expParty').value.trim()) || '—';
    const after = bal() - amount;
    const empId = (cat === 'أجور' && ($('#expEmp') || {}).value) || '';
    const empKind = DB.ui.expKind || 'advance';
    DB.transactions.unshift({ id: 't' + Date.now(), date: DB.today.iso, time: 'الآن', dir: 'out', title: desc, cat: cat, party: party, amount: amount, bal: after, photo: expPhotoData || '' });
    if (empId) {
      const emp = empOf(empId);
      if (emp) {
        if (!emp.advances) emp.advances = [];
        emp.advances.push({ date: DB.today.iso, amount: Math.round(amount), kind: empKind });
        toast((empKind === 'bonus' ? 'اتسجلت إكرامية ' : 'اتسجلت سلفة ') + n0(amount) + ' ج.م لـ' + emp.name + ' — هتظهر في كشف الخميس.', 'ok');
      }
    }
    expPhotoData = '';
    renderAll();
    toast('تم حفظ مصروف ' + n0(amount) + ' ج.م. الرصيد بقى ' + n0(after) + '.', 'ok');
    pushNotif({ kind: 'info', icon: 'cash', title: 'مصروف جديد', body: cat + ' — ' + n0(amount) + ' ج.م. الرصيد بقى ' + n0(after) + '.', time: 'الآن' });
    go('transactions');
  }

  function advanceOrder(id) {
    const o = order(id);
    if (!o) return;
    o.progress = Math.min(100, o.progress + 10);
    if (o.progress === 100) { o.status = 'done'; o.stage = 'تم التسليم'; }
    else if (o.status === 'new') o.status = 'active';
    renderOrders(); renderOrder(); renderDashboard();
    toast('تم تحديث ' + o.id + ' — التقدم بقى ' + o.progress + '%.', 'ok');
  }

  function saveMeter() {
    const nowEl = $('#meterNow');
    const now = Number(nowEl && nowEl.value);
    if (!now || now <= DB.electricity.meter) { toast('القراية لازم تكون أكبر من آخر قراية (' + n0(DB.electricity.meter) + ').', 'warn'); return; }
    const kwh = now - DB.electricity.meter;
    const mdate = parseDMY(($('#meterDate') || {}).value) || DB.today.iso;
    DB.electricity.meter = now;
    DB.electricity.decRead = true;
    DB.electricity.readings.push({ m: 'ديسمبر', kwh: kwh, tons: monthOut(), date: mdate });
    renderElectricity(); renderDashboard();
    toast('تم حفظ قراية ' + dLabel(mdate) + ': ' + n0(kwh) + ' ك.و استهلاك كهرباء.', 'ok');
    pushNotif({ kind: 'info', icon: 'bolt', title: 'قراية العداد اتسجلت', body: 'ديسمبر: ' + n0(kwh) + ' ك.و استهلاك (كهرباء بس).', time: 'الآن' });
  }

  function saveProduction() {
    const raw = Number($('#prodRaw').value), out = Number($('#prodOut').value);
    if (!raw || !out || out > raw) { toast('راجع الأرقام: الناتج لازم يكون أقل من الخام.', 'warn'); return; }
    DB.production.raw = raw; DB.production.out = out;
    renderProduction(); renderDashboard();
    toast('تم حفظ إنتاج النهاردة: ' + n1(out) + ' طن من ' + n1(raw) + ' خام.', 'ok');
  }

  function openNewOrder() {
    if ($('#newOrderCard')) return;
    const host = $('#s-orders');
    const div = document.createElement('div');
    div.className = 'card'; div.id = 'newOrderCard'; div.style.marginBottom = '12px';
    div.innerHTML =
      '<b style="font-size:14px">أمر شغل جديد</b>' +
      '<div class="field" style="margin-top:10px"><label>العميل</label><select id="noCustomer">' +
        parties('customer').map((c) => '<option>' + esc(c.name) + '</option>').join('') + '<option>عميل جديد</option></select></div>' +
      '<div class="field"><label>نوع أمر التشغيل *</label><select id="noType"><option>غسيل</option><option>بلورة</option><option>غسيل وبلورة</option></select></div>' +
      '<div class="field"><label>الخامة *</label><select id="noMaterial">' + DB.materials.map((m) => '<option value="' + m.id + '">' + m.id + ' — ' + esc(m.name) + ' (' + esc(m.type) + ')</option>').join('') + '</select><div class="hint">كود أمر الشغل = كود العميل - تاريخ الدخول - كود الخامة.</div></div>' +
      '<div class="field"><label>الكمية الداخلة (كجم) *</label><input id="noInKg" type="number" inputmode="numeric" placeholder="1000"><div class="hint">الناتج 70% من الداخل — مثال: 1000 كجم داخل = 700 كجم ناتج</div></div>' +
      '<div class="field"><label>المصنعية (ج/كجم) *</label><input id="noRate" type="number" inputmode="decimal" step="0.1" value="6.5"></div>' +
      '<div class="field"><label>خصم (ج.م)</label><input id="noDiscount" type="number" inputmode="decimal" placeholder="0"></div>' +
      '<div class="field"><label>تاريخ التسليم</label><input id="noDue" type="text" inputmode="numeric" placeholder="dd/mm/yyyy" value="08/12/2026"></div>' +
      '<div class="row" style="gap:8px"><button class="btn small" data-act="saveOrder">حفظ الأمر</button>' +
      '<button class="btn ghost small" data-act="cancelOrder">إلغاء</button></div>';
    host.insertBefore(div, host.firstChild);
    div.scrollIntoView({ block: 'start' });
  }

  function addDelivery(id) {
    const o = order(id);
    if (!o) return;
    const kgEl = $('#dlvKg'), dEl = $('#dlvDate');
    const kg = Math.round(Number(kgEl && kgEl.value));
    const date = parseDMY((dEl && dEl.value)) || DB.today.iso;
    if (!kg || kg <= 0) { toast('اكتب وزن الدفعة بالكيلو الأول.', 'warn'); if (kgEl) kgEl.focus(); return; }
    if (!o.deliveries) o.deliveries = [];
    o.deliveries.push({ kg: kg, date: date });
    const total = outKgOf(o);
    o.outKg = total;
    const value = Math.round(kg * (o.rate || 6.5));
    postToCustomer(o.customer, value, 'دفعة ' + o.id + ' — ' + n0(kg) + ' كجم');
    DB.ui.openOrder = o.id;
    renderAll(); go('order');
    toast('اتسجلت دفعة ' + n0(kg) + ' كجم بتاريخ ' + dLabel(date) + '. إجمالي الناتج بقى ' + n0(total) + ' كجم، والمطلوب ' + n0(billedOf(o)) + ' ج.م.', 'ok');
    pushNotif({ kind: 'info', icon: 'box', title: 'دفعة جديدة', body: o.id + ' — ' + n0(kg) + ' كجم، الإجمالي ' + n0(total) + ' كجم.', time: 'الآن' });
  }

  /* work-order key: customer id - entry date (DDMMYY) - material id. One place to change. */
  function woKey(custId, iso, matId) {
    const p = String(iso).split('-');
    const dmy = p[2] + p[1] + p[0].slice(2);
    return [custId, dmy, matId].join('-');
  }

  function saveOrder() {
    const cust = $('#noCustomer').value;
    const type = $('#noType').value;
    const inKg = Math.round(Number($('#noInKg').value));
    const rate = Number($('#noRate').value) || 6.5;
    const discount = Number($('#noDiscount').value) || 0;
    const due = parseDMY(($('#noDue') || {}).value) || '2026-12-08';
    if (!inKg || inKg <= 0) { toast('اكتب الكمية الداخلة بالكيلو.', 'warn'); return; }
    const outKg = Math.round(inKg * OUT_RATIO);
    const billed = Math.max(0, Math.round(outKg * rate - discount));
    const custRec = custOf(cust) || {};
    const matId = ($('#noMaterial') || {}).value || (DB.materials[0] || {}).id || '00';
    let id = woKey(custRec.id || '00', DB.today.iso, matId);
    if (DB.orders.some((o) => o.id === id)) id = id + '-' + (DB.orders.filter((o) => String(o.id).indexOf(id) === 0).length + 1);
    DB.orders.unshift({ id: id, customer: cust, inKg: inKg, outKg: 0, deliveries: [], type: type, due: due, progress: 0, status: 'new', stage: 'انتظار', rate: rate, discount: discount, notes: '' });
    if (discount > 0) postToCustomer(cust, -discount, 'خصم على ' + id);
    renderAll(); go('orders');
    toast('تم إنشاء ' + id + ': داخل ' + n0(inKg) + ' كجم، الناتج المتوقع ' + n0(outKg) + ' كجم. الحساب بيتحسب مع كل دفعة صادرة.', 'ok');
    pushNotif({ kind: 'info', icon: 'box', title: 'أمر شغل جديد', body: id + ' — ' + type + '، داخل ' + n0(inKg) + ' كجم، ' + cust + '.', time: 'الآن' });
  }

  function renderSupply() {
    const el = $('#s-supply');
    if (!el) return;
    el.innerHTML =
      '<div class="card">' +
        '<div class="muted" style="margin-bottom:10px">خروج إنتاج المصنع بالكيلو — بيتسجل على حساب العميل.</div>' +
        '<div class="field"><label>العميل</label><select id="supCustomer">' + parties('customer').map((c) => '<option>' + esc(c.name) + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>الكمية (كجم)</label><input id="supKg" type="number" inputmode="numeric" placeholder="1000"></div>' +
        '<div class="field"><label>التاريخ</label><input id="supDate" type="text" inputmode="numeric" placeholder="dd/mm/yyyy" value="' + fmtDMY(DB.today.iso) + '"></div>' +
        '<div class="field"><label>المصنعية (ج/كجم)</label><input id="supRate" type="number" inputmode="decimal" step="0.1" value="6.5"></div>' +
        '<div class="field"><label>الإجمالي</label><div class="amount-input"><input id="supTotal" type="text" readonly value="0"><span>ج.م</span></div></div>' +
        '<div class="field"><label>المدفوع مع التسليم (اختياري)</label><input id="supPaid" type="number" inputmode="decimal" placeholder="0"><div class="hint">لو ما دفعش حاجة، الإجمالي كله يتسجل عليه.</div></div>' +
        '<button class="btn" style="margin-top:6px" data-act="saveSupply">حفظ</button>' +
      '</div>' +
      '<div class="sec-title"><h2>آخر خروج إنتاج</h2></div>' +
      '<div class="list">' + (DB.supplies.length ? DB.supplies.map((x) =>
        '<div class="li"><span class="ico">' + icon('box') + '</span><span class="grow"><span class="t1">' + esc(x.customer) + ' — ' + n0(x.kg) + ' كجم</span>' +
        '<span class="t2">' + esc(dLabel(x.date)) + ' · ' + n0(x.value) + ' ج.م' + (x.paid ? ' · مدفوع ' + n0(x.paid) : ' · على الحساب') + '</span></span>' +
        '<span class="pill ' + (x.due ? 'bad' : 'ok') + '">' + (x.due ? 'عليه ' + n0(x.due) : 'مدفوع') + '</span>' +
        '<span class="row" style="gap:4px;margin-inline-start:8px"><button class="mini danger" data-act="rowDel" data-kind="supply" data-id="' + esc(x.customer) + '" data-idx="' + DB.supplies.indexOf(x) + '">حذف</button></span></div>').join('') : '<div class="empty">لسه مفيش خروج إنتاج مسجل.</div>') + '</div>';
  }

  function saveSupply() {
    const cust = $('#supCustomer').value;
    const kg = Math.round(Number($('#supKg').value));
    const rate = Number($('#supRate').value) || 6.5;
    const date = parseDMY(($('#supDate') || {}).value) || DB.today.iso;
    if (!kg || kg <= 0) { toast('اكتب الكمية بالكيلو.', 'warn'); return; }
    const total = Math.round(kg * rate);
    const paid = Math.min(total, Math.max(0, Number(($('#supPaid') || {}).value) || 0));
    const due = Math.max(0, total - paid);
    DB.supplies.unshift({ customer: cust, kg: kg, rate: rate, value: total, paid: paid, due: due, date: date });
    if (due > 0) postToCustomer(cust, due, 'خروج إنتاج ' + n0(kg) + ' كجم × ' + rate + (paid ? ' (دفع ' + n0(paid) + ')' : ''));
    if (paid > 0) {
      DB.transactions.unshift({ id: 't' + Date.now(), date: date, time: '', dir: 'in', title: 'دفعة مع خروج إنتاج', cat: 'تحصيل', party: cust, amount: paid, bal: bal() + paid });
    }
    ['supKg', 'supPaid', 'supTotal'].forEach(function (id) { const el = $('#' + id); if (el) el.value = ''; });
    renderAll(); go('supply');
    toast('تم تسجيل ' + n0(kg) + ' كجم لـ' + cust + ' بإجمالي ' + n0(total) + ' ج.م' + (due ? '، واتسجل عليه ' + n0(due) + ' ج.م.' : ' مدفوعة بالكامل.'), 'ok');
    pushNotif({ kind: 'info', icon: 'box', title: 'خروج إنتاج', body: cust + ' — ' + n0(kg) + ' كجم، ' + n0(total) + ' ج.م' + (due ? '، عليه ' + n0(due) : ' مدفوع') + '.', time: 'الآن' });
  }

  function openNotif(id) {
    const n = DB.notifications.filter((x) => x.id === id)[0];
    if (!n) return;
    n.read = true;
    renderNotifs();
    closeNotifs();
    if (n.go === 'order' && n.ref) { DB.ui.openOrder = n.ref; renderOrder(); go('order'); }
    else if (n.go) go(n.go);
  }

  document.addEventListener('input', function (e) {
    if (e.target && (e.target.id === 'supKg' || e.target.id === 'supRate')) {
      const kg = Number((($('#supKg') || {}).value)) || 0;
      const rate = Number((($('#supRate') || {}).value)) || 0;
      const t = $('#supTotal');
      if (t) t.value = n0(Math.round(kg * rate));
    }
  });

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    const closer = e.target.closest('[data-close]');
    if (closer) {
      if (closer.dataset.close === 'chat') closeChat();
      if (closer.dataset.close === 'notif') closeNotifs();
      return;
    }
    const goEl = e.target.closest('[data-go]');
    if (goEl) { go(goEl.dataset.go); return; }
    const actEl = e.target.closest('[data-act]');
    if (!actEl) return;
    const act = actEl.dataset.act;
    const v = actEl.dataset.v;
    if (act === 'notifs') openNotifs();
    else if (act === 'notif') openNotif(actEl.dataset.id);
    else if (act === 'txfilter') { DB.ui.txFilter = v; renderTransactions(); }
    else if (act === 'orderfilter') { DB.ui.orderFilter = v; renderOrders(); }
    else if (act === 'expcat') {
      DB.ui.expenseCat = v;
      $$('#expCats .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.v === v)));
      var wrap = $('#expEmpWrap');
      if (wrap) wrap.style.display = (v === 'أجور' ? '' : 'none');
    }
    else if (act === 'saveExpense') saveExpense();
    else if (act === 'order') { DB.ui.openOrder = actEl.dataset.id; renderOrder(); go('order'); }
    else if (act === 'advance') advanceOrder(actEl.dataset.id);
    else if (act === 'orderStatement') {
      const o = order(actEl.dataset.id);
      if (o) { DB.ui.statementCustomer = o.customer; renderStatement(); go('statement'); }
    }
    else if (act === 'newOrder') openNewOrder();
    else if (act === 'saveOrder') saveOrder();
    else if (act === 'cancelOrder') { const c = $('#newOrderCard'); if (c) c.remove(); }
    else if (act === 'saveMeter') saveMeter();
    else if (act === 'saveProduction') saveProduction();
    else if (act === 'markRead') { DB.notifications.forEach((n) => { n.read = true; }); renderNotifs(); }
    else if (act === 'stmtPdf') toast('تصدير PDF هيشتغل في التطبيق الحقيقي. البروتوتايب مش بيصدّر ملفات.', 'warn');
    else if (act === 'stmtRemind') toast('التذكير مش بيتبعت من البروتوتايب — دي شاشة عرض بس.', 'warn');
    else if (act === 'about') toast('بروتوتايب ببيانات تجريبية. مفيش أي بيانات حقيقية للمصنع هنا.', 'ok');
    else if (act === 'forgot') toast('الاستعادة مش متفعّلة في البروتوتايب — اكتب أي رقم وكلمة سر واضغط دخول.', 'warn');
    else if (act === 'print') { try { window.print(); } catch (e) { toast('الطباعة مش متاحة في المتصفح ده.', 'warn'); } }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'stmtCustomer') { DB.ui.statementCustomer = e.target.value; renderStatement(); }
  });

  document.addEventListener('input', function (e) {
    if (e.target && (e.target.id === 'prodRaw' || e.target.id === 'prodOut')) {
      const raw = Number($('#prodRaw').value) || 0, out = Number($('#prodOut').value) || 0;
      const net = raw > 0 ? Math.round((out / raw) * 100) : 0;
      const netEl = $('#prodNet'), lossEl = $('#prodLoss'), hint = $('#prodHint');
      if (netEl) netEl.textContent = net + '%';
      if (lossEl) lossEl.textContent = (raw > 0 ? 100 - net : 0) + '%';
      if (hint) hint.textContent = out > raw ? 'الناتج أكبر من الخام — راجع الأرقام.' : 'الفاقد ' + n1(Math.max(0, raw - out)) + ' طن';
    }
  });

  /* ---------------- assistant: understanding ---------------- */
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(/[^\u0621-\u064Aa-z0-9%\u0660-\u0669.\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  const STARTERS = [
    'كام إنتاج النهاردة؟',
    'نسبة التصافي كام؟',
    'الخزنة فيها كام؟',
    'مين عليه فلوس؟',
    'إيه اللي محتاج مراجعة النهاردة؟'
  ];

  function answerTreasury() {
    const t = DB.transactions[0];
    return {
      text: 'الخزنة فيها ' + n0(bal()) + ' جنيه.\n' +
        'لينا ' + n0(receivable()) + ' وعلينا ' + n0(payable()) + '، يعني الصافي ' + n0(receivable() - payable()) + '.\n' +
        'آخر حركة: ' + t.title + ' — ' + n0(t.amount) + ' جنيه ' + (t.dir === 'out' ? 'خارج' : 'داخل') + '.',
      chips: ['اعرض الحركات', 'مين عليه فلوس؟', 'إزاي أسجل مصروف؟']
    };
  }

  function answerProduction() {
    const p = DB.production;
    return {
      text: 'النهاردة دخلنا ' + n1(p.raw) + ' طن خام وطلعنا ' + n1(p.out) + ' طن ناتج.\n' +
        'الفاقد ' + n1(p.raw - p.out) + ' طن (' + lossPct() + '%) والتصافي ' + netPct() + '%.\n' +
        'الشهر كله ' + n1(monthOut()) + ' طن من مستهدف ' + p.target + ' — يعني ' + monthPct() + '%.',
      chips: ['نسبة التصافي كام؟', 'استهلاك الكهرباء', 'إنتاج الشهر كام؟']
    };
  }

  function answerNet() {
    return {
      text: 'نسبة التصافي النهاردة ' + netPct() + '% — من كل 100 كيلو خام بيطلع ' + netPct() + ' كيلو ناتج.\n' +
        'الفاقد ' + lossPct() + '% وده في الطبيعي (10–30% حسب نوع المادة).',
      chips: ['كام إنتاج النهاردة؟', 'تكلفة الطن كام؟', 'استهلاك الكهرباء']
    };
  }

  function answerReceivable() {
    const ins = DB.debts.filter((d) => d.dir === 'in').slice().sort((a, b) => b.amount - a.amount);
    const top = ins[0];
    const old = DB.debts.filter((d) => d.dir === 'in' && d.age === '90+');
    return {
      text: 'لينا ' + n0(receivable()) + ' جنيه على ' + ins.length + ' عملاء.\n' +
        'أكبر مبلغ: ' + top.party + ' — ' + n0(top.amount) + ' (' + ageLabel(top.age) + ').\n' +
        (old.length ? 'أقدم مبلغ: ' + old[0].party + ' — ' + n0(old[0].amount) + ' قديم أكتر من 90 يوم، ده اللي محتاج متابعة.' : 'مفيش مبالغ قديمة أكتر من 90 يوم.'),
      chips: ['علينا كام؟', 'مين تعدى حد الائتمان؟', 'كشف حساب شركة النور']
    };
  }

  function answerPayable() {
    const outs = DB.debts.filter((d) => d.dir === 'out');
    return {
      text: 'علينا ' + n0(payable()) + ' جنيه:\n' + outs.map((d) => '• ' + d.party + ' — ' + n0(d.amount) + ' (استحقاق ' + dLabel(d.due) + ')').join('\n'),
      chips: ['لينا كام؟', 'الخزنة فيها كام؟', 'إيه اللي محتاج مراجعة النهاردة؟']
    };
  }

  function answerLate() {
    const late = lateOrders();
    if (!late.length) return { text: 'مفيش أوامر شغل متأخرة دلوقتي. كله ماشي في الميعاد.', chips: STARTERS };
    return {
      text: 'فيه ' + late.length + ' أوامر متأخرة:\n' +
        late.map((o) => '• ' + o.id + ' — ' + o.customer + '، ' + n0(outKgOf(o)) + ' كجم، متأخر ' + daysWord(daysLate(o.due)) + '، التقدم ' + o.progress + '%').join('\n'),
      chips: ['أوامر الشغل كلها', 'إيه اللي محتاج مراجعة النهاردة؟', 'كشف حساب شركة النور']
    };
  }

  function answerOrders() {
    const open = openOrders();
    return {
      text: 'فيه ' + open.length + ' أوامر شغالين:\n' +
        open.map((o) => '• ' + o.id + ' — ' + o.customer + '، ' + n0(outKgOf(o)) + ' كجم، ' + (o.status === 'late' ? 'متأخر ' + daysWord(daysLate(o.due)) : 'التسليم ' + o.due) + '، التقدم ' + o.progress + '%').join('\n'),
      chips: ['أوامر الشغل المتأخرة', 'إزاي أعمل أمر شغل؟', 'إنتاج الشهر كام؟']
    };
  }

  function answerElectricity() {
    const rs = DB.electricity.readings;
    const last = rs[rs.length - 1];
    return {
      text: 'آخر قراية ' + n0(DB.electricity.meter) + ' ك.و.\n' +
        last.m + ': استهلكنا ' + n0(last.kwh) + ' ك.و على ' + n1(last.tons) + ' طن = ' + n1(last.kwh / last.tons) + ' ك.و/طن.\n' +
        'متوسط آخر ' + rs.length + ' شهور ' + n1(avgKwhPerTon()) + ' ك.و/طن. ' + (DB.electricity.decRead ? 'قراية ديسمبر اتسجلت.' : 'قراية ديسمبر لسه ما اتسجلتش.'),
      chips: ['إزاي أسجل قراية العداد؟', 'كام إنتاج النهاردة؟', 'إيه اللي محتاج مراجعة النهاردة؟']
    };
  }

  function answerCredit() {
    const owes = DB.customers.filter((c) => c.balance > 0);
    let t = '';
    if (owes.length) t += owes.map((c) => c.name + ': عليه ' + n0(c.balance) + ' ج.م.').join('\n');

    return { text: t || 'كل العملاء تحت حدود الائتمان.', chips: ['مين عليه فلوس؟', 'كشف حساب شركة النور', 'علينا كام؟'] };
  }

  function answerHowExpense() {
    return {
      text: 'تسجيل مصروف في 4 خطوات:\n' +
        '1. من الرئيسية اضغط "مصروف" (أو من تحت: الحركات ← تسجيل مصروف جديد).\n' +
        '2. اكتب المبلغ، واختار النوع: تشغيل، صيانة، أجور، سولار، نقل.\n' +
        '3. اكتب وصف قصير ومين استلم.\n' +
        '4. اضغط حفظ — الرصيد بيتحدث والحركة تتنزل في الحركات على طول.',
      chips: ['إزاي أعمل أمر شغل؟', 'الخزنة فيها كام؟', 'إيه اللي محتاج مراجعة النهاردة؟']
    };
  }

  function answerHowOrder() {
    return {
      text: 'أمر شغل جديد:\n' +
        '1. من الرئيسية اضغط "أمر شغل".\n' +
        '2. اختار العميل، واكتب الكمية بالطن، واختار النوع (غسيل/تكسير).\n' +
        '3. حدد تاريخ التسليم.\n' +
        '4. بعد الحفظ افتح الأمر واضغط "تقدّم +10%" كل ما تخلص مرحلة — والتأخير بيظهر لوحده في الإشعارات.',
      chips: ['أوامر الشغل المتأخرة', 'إزاي أسجل مصروف؟', 'كام إنتاج النهاردة؟']
    };
  }

  function answerReview() {
    const late = lateOrders(), owes = DB.customers.filter((c) => c.balance > 0);
    const lines = [];
    if (late.length) lines.push('• ' + late.length + ' أوامر شغل متأخرين: ' + late.map((o) => o.id + ' (' + o.customer + ')').join('، ') + '.');
    if (owes.length) lines.push('• ' + owes.map((c) => c.name + ' عليه ' + n0(c.balance) + ' ج.م').join('، ') + '.');
    if (!DB.electricity.decRead) lines.push('• قراية عداد ديسمبر لسه ما اتسجلتش.');
    if (!lines.length) return { text: 'كله تمام النهاردة — مفيش تأخير ولا تعدي حدود ولا قرايات ناقصة.', chips: STARTERS };
    return { text: 'النهاردة محتاج تبص على ' + lines.length + ' حاجات:\n' + lines.join('\n'), chips: ['أوامر الشغل المتأخرة', 'مين تعدى حد الائتمان؟', 'الخزنة فيها كام؟'] };
  }

  function answerStatement() {
    const name = DB.ui.statementCustomer || 'شركة النور';
    const rows = DB.statements[name] || [];
    let run = 0;
    rows.forEach((r) => { run += r.debit - r.credit; });
    const last = rows[rows.length - 1];
    return {
      text: 'كشف حساب ' + name + ': الرصيد الحالي ' + n0(run) + ' جنيه.\n' +
        (last ? 'آخر حركة: ' + last.desc + ' — ' + (last.debit ? n0(last.debit) + ' مدين' : n0(last.credit) + ' دفعة') + ' بتاريخ ' + dLabel(last.date) + '.' : ''),
      chips: ['مين عليه فلوس؟', 'مين تعدى حد الائتمان؟', 'اعرض الحركات']
    };
  }

  function answerRate() {
    const p = DB.production;
    const cost = (p.fuel + p.wages) / p.out;
    return {
      text: 'المصنعية ' + n0(p.rate) + ' جنيه للطن.\n' +
        'تكلفة التشغيل عندك حوالي ' + n0(cost) + ' جنيه للطن (سولار + أجور)، يعني الهامش ' + n0(p.rate - cost) + ' جنيه للطن.\n' +
        'الخام بيكلف حوالي 30,000 للطن، والطن المغسول بيتباع بحوالي 42,000.',
      chips: ['نسبة التصافي كام؟', 'إنتاج الشهر كام؟', 'استهلاك الكهرباء']
    };
  }

  function answerMonthly() {
    const p = DB.production;
    return {
      text: 'الشهر ' + n1(monthOut()) + ' طن من ' + p.target + ' طن مستهدف — ' + monthPct() + '%.\n' +
        'فاضل ' + n1(p.target - monthOut()) + ' طن.',
      chips: ['كام إنتاج النهاردة؟', 'أوامر الشغل المتأخرة', 'تكلفة الطن كام؟']
    };
  }

  function answerHelp() {
    return {
      text: 'أنا أمون، مساعد المصنع. أقدر أجاوبك على:\n' +
        '• الإنتاج والتصافي وتكلفة الطن\n' +
        '• الخزنة والحركات\n' +
        '• المديونيات وحدود الائتمان\n' +
        '• أوامر الشغل والمتأخر منها\n' +
        '• الكهرباء والقراءات\n' +
        '• وإزاي تعمل أي حاجة جوه التطبيق',
      chips: STARTERS
    };
  }

  const INTENTS = [
    { k: ['ازاي اسجل مصروف', 'تسجيل مصروف', 'ازاي اضيف مصروف', 'ازاي احفظ مصروف', 'اسجل مصروف', 'اضيف مصروف', 'طريقه المصروف'], a: answerHowExpense },
    { k: ['ازاي اعمل امر شغل', 'امر شغل جديد', 'انشاء امر شغل', 'ازاي ابدا امر شغل', 'اعمل امر شغل', 'اضيف امر شغل'], a: answerHowOrder },
    { k: ['اوامر الشغل المتاخره', 'اوامر متاخره', 'متاخر', 'متاخرين', 'التاخير', 'متاخره'], a: answerLate },
    { k: ['نسبه التصافي', 'التصافي', 'الفاقد', 'نسبه الفقد', 'الناتج الصافي'], a: answerNet },
    { k: ['انتاج النهارده', 'كام انتاج', 'انتاج اليوم', 'انتجنا', 'كام طن', 'انتاج', 'انتاجنا'], a: answerProduction },
    { k: ['الخزنه فيها', 'الخزنه', 'رصيد الخزنه', 'الكاش', 'معايا كام', 'فلوس الخزنه', 'سيوله', 'الرصيد', 'رصيدي'], a: answerTreasury },
    { k: ['مين عليه فلوس', 'عليهم فلوس', 'مديونيات العملاء', 'لينا', 'مستحقات', 'فلوس عند الناس', 'العملاء اللي عليهم'], a: answerReceivable },
    { k: ['علينا', 'مستحق علينا', 'الموردين', 'فلوس علينا', 'مدفوعات'], a: answerPayable },
    { k: ['الكهرباء', 'كهربا', 'عداد', 'الاستهلاك', 'كيلو وات', 'ك.و', 'ك و'], a: answerElectricity },
    { k: ['حد الائتمان', 'تعدي الحد', 'تجاوز الحد', 'الحد الائتماني', 'تعدى حد'], a: answerCredit },
    { k: ['محتاج مراجعه', 'مراجعه النهارده', 'اعمل ايه النهارده', 'ايه المهم', 'ملخص', 'النهارده محتاج', 'محتاج انتباهي'], a: answerReview },
    { k: ['كشف حساب', 'حساب شركه', 'حساب عميل', 'كشف'], a: answerStatement },
    { k: ['سعر الطن', 'المصنعيه', 'بكام الطن', 'سعر المصنعيه', 'سعر الخام', 'تكلفه الطن', 'الهامش'], a: answerRate },
    { k: ['انتاج الشهر', 'الشهر كله', 'المستهدف', 'التارجت', 'الشهر كام'], a: answerMonthly },
    { k: ['اوامر الشغل', 'الاوامر', 'اوامر'], a: answerOrders },
    { k: ['السلام عليكم', 'سلام عليكم', 'ازيك', 'اهلا', 'هاي', 'صباح الخير', 'مساء الخير', 'هلا'], a: () => ({ text: 'أهلًا أحمد، أنا أمون مساعد المصنع.\nاسألني عن الإنتاج، الخزنة، المديونيات، أو أوامر الشغل — أو دوس على أي اقتراح تحت.', chips: STARTERS }) },
    { k: ['شكرا', 'تسلم', 'ميرسي', 'شكرا جدا'], a: () => ({ text: 'العفو. لو محتاج حاجة تانية أنا هنا.', chips: STARTERS }) },
    { k: ['بتعرف تعمل ايه', 'تقدر تعمل ايه', 'ساعدني', 'مساعده', 'بتعرف ايه', 'مين انت'], a: answerHelp }
  ];

  function respond(qRaw) {
    const q = norm(qRaw);
    if (!q) return { text: 'اكتب سؤالك وأنا أجاوبك من بيانات المصنع.', chips: STARTERS };
    let best = null, bestScore = 0;
    INTENTS.forEach((it) => {
      let score = 0;
      it.k.forEach((k) => {
        if (q.indexOf(norm(k)) !== -1) score += norm(k).split(' ').length * 3 + norm(k).length / 8;
      });
      if (score > bestScore) { bestScore = score; best = it; }
    });
    if (best && bestScore > 0) return best.a();
    const guesses = ['كام إنتاج النهاردة؟', 'الخزنة فيها كام؟', 'مين عليه فلوس؟'];
    return {
      text: 'مش متأكد إني فهمت السؤال ده.\nأقرب حاجات أقدر أجاوبك عليها دلوقتي:\n• ' + guesses.join('\n• ') +
        '\nولو تقصد حاجة تانية في التطبيق، اسألني عنها بطريقة تانية وأنا أحاول.',
      chips: guesses.concat(['إزاي أسجل مصروف؟'])
    };
  }

  INTENTS.unshift({
    k: ['اعرض الحركات', 'الحركات', 'اخر الحركات', 'حركات', 'المصروفات', 'الصادر والوارد'],
    a: () => ({
      text: 'آخر الحركات:\n' + DB.transactions.slice(0, 3).map((t) =>
        '• ' + t.title + ' — ' + n0(t.amount) + ' جنيه ' + (t.dir === 'out' ? 'خارج' : 'داخل') + ' (' + dLabel(t.date) + ')').join('\n') +
        '\nالرصيد الحالي ' + n0(bal()) + ' جنيه.',
      chips: ['الخزنة فيها كام؟', 'مين عليه فلوس؟', 'إزاي أسجل مصروف؟']
    })
  });

  /* ---------------- assistant: chat UI ---------------- */
  const chat = { messages: [], muted: false, opened: false, listening: false };

  function openChat() {
    $('#chatSheet').classList.add('open');
    chat.opened = true;
    const dot = $('#fabDot'); if (dot) dot.classList.add('hidden');
    setTimeout(() => { const i = $('#chatInput'); if (i) i.focus(); }, 250);
    const body = $('#chatBody'); if (body) body.scrollTop = body.scrollHeight;
  }
  function closeChat() {
    $('#chatSheet').classList.remove('open');
    stopMic();
    if (supportsTTS()) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }

  function seedChat() {
    chat.messages = [];
    addMsg('bot', 'أهلًا أحمد، أنا أمون مساعد المصنع.\nاسألني عن الإنتاج، الخزنة، المديونيات، أو أوامر الشغل — ولو مش عارف تبدأ، دوس على أي سؤال تحت.', STARTERS, false);
  }

  function renderChat() {
    const body = $('#chatBody');
    body.innerHTML = chat.messages.map((m, i) => {
      if (m.role === 'bot') {
        return '<div class="msg bot"><span class="av"><img src="data:image/png;base64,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" alt=""></span><div><div class="bubble">' + esc(m.text).replace(/\n/g, '<br>') + '</div>' +
          '<div class="meta"><button data-act="speak" data-idx="' + i + '">' + icon('sound') + ' اسمع</button></div></div></div>';
      }
      return '<div class="msg user"><div class="bubble">' + esc(m.text) + '</div></div>';
    }).join('');
    const lastBot = chat.messages.slice().reverse().filter((m) => m.role === 'bot')[0];
    setChips(lastBot && lastBot.chips ? lastBot.chips : []);
    body.scrollTop = body.scrollHeight;
  }

  function setChips(chips) {
    $('#chatChips').innerHTML = (chips || []).map((c) => '<button class="chip" data-act="chip" data-q="' + esc(c) + '">' + esc(c) + '</button>').join('');
  }

  function addMsg(role, text, chips, doRender) {
    chat.messages.push({ role: role, text: text, chips: chips || [] });
    if (doRender !== false) renderChat();
    else renderChat();
  }

  let typingTimer = null;
  function sendChat(raw) {
    const text = String(raw || '').trim();
    if (!text) return;
    const input = $('#chatInput'); if (input) input.value = '';
    addMsg('user', text);
    const body = $('#chatBody');
    const row = document.createElement('div');
    row.className = 'msg bot'; row.id = 'typingRow';
    row.innerHTML = '<span class="av"><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAA4kElEQVR4nOW9d3gVVff+/dkzc2p6LyQkhA7SQUCUIoqiIiIGwa6gYH+sKIgBbNhFRRFEBCtEka4IAkFBqvQaCCUQID0np5+Z2e8fJ2B59Clfg4/v9buvK4TrJDlnZt+z117rXmvtLfh/BwKQCMi66oKpSHknphQoolwKreuxRd8fJg+FCZh/9UX9vwABkJHbza56xRxFVQaYuiGR0lQsmioNY2VAhAacXLzFD38tAcpf+WH/M+TmKoBU/fRSLdoAU9d1QCCEauqGFKp6sc3U2gAmubnqX3lp/28QUAchxXXSNH/9hEtpAlKqaksASkv/Uqug/ZUfVp+QUgpAiCFDwgP2ewOXnCwByM83AYEUHaWUCpKfja9AIoRASsdfcuG/wf9fCBDkIdiTKygtFRQUGEIICcjwyvrvkTOoe7IRNDMwBQjxT2QJSTL/gzXxb09A7txc9cuhXxpMkFKSD4THzzDN2HfzZzW+Z+zDakbjZg5NU1tYNFWqStiEG6aBLvW9pkC3mxz1aKbQgiLij8mSbQGJ2/2XkvC39YKklKqmqoZxxmRbaUWrhq0JhbrdMvi6LrMmPNf04OGi1HtefoFDJSfQTROv34eUEinBomlYVRWLxQKmrDBNo1gi2gspURSVM3PAME2kaZpC0wxp6EOPLt0wj06dLGzZEvor7vNvR0DYtguECFuWvvdcPzAzKWV0XGRkt5Y5OaJBUjLJcbF0btECDBNd1+XJykpcHo9RXFpK8enT7D92lL1HjlBYXKxWuWowpClioqIQEnTDwO31YkoJUuJ02LFbrNIMTyy3kOqgw0t+WEGvXhoFBfq5vt+/FQFSSlFn23G5Sq49VXbykbjo6AsSEzMIO2ymge6Rrtpa4fH5FECoioLdZgUETpsNzRkNqIBBVcUpDp04zperVsnPvl0mPT6fEuV00v+CHkQ7nZgIvt/6E0Ulx3HY7OGlWQifKc2rjy1Zv4LcXJX8fONc3vPfZg3Iy8tThBBSSqmCfzbYb4iKcnL4yGFz+YYv2bx3r7L/2DG1oqYat9eDUBQEEAiF8Pr9aIpCUlw8SbFxJMfH06xhQzo2a8b5bdrSomG2KK2sFIN69+GNhx4hKbkhYUItlJTs4/J/3E9VrUtoimICDkVV5mddfcGAo/n5q8jLU5gw4ZwFZ3+LGdArL09bPX68AQiMqrmHT58ePHvBV/rqnzaJIydPqS6PB4umEeFwENJ1aty1xEZGEQyFyExJpV2z5hw+cZwt+/aiqQogCIRCuL1eUuITkEhaNcrhhXvv42BxMZF2B3uOHGbdjm2Mv3MUX6z8jne+mEtibByGoRtCU1VpyBNqRETrolY9apkwQfKfOVv/Nf7XM0ABZMGECfqWAQMsnxcs/vTQqeLBK9at1SVCi3I6cdhsxEZFcceAgdyXO4SKmhqmzvuC2UuXYLNY8Ab8DB8wkG4dOjBnySKeeHcKgWCQHu3aM6Bnb1asX8eCNQW0bNSIqpoabs4bR0JsLKqi0DK7EYeOF1NRU4PFooVjMiFUqRu6YrU0ML2ep5kw4ZFzaYr+d5FwOOQ3Adlo4EWDr5v44A+ff/f1dcUlJ4zenbtqTTIyMUyTanctpmHwzhdzeeHDD8nJashLDz3GxLtGEQiFqKiu5taJeRQfP8r1Vw7mgSHD8Ab87Dp0iH7nd2HcHcNRFIWqmhqaNMggOy2NmMhIrJrGzf2vAEVhzoplWDTt5/BACNUM6QaKeCj76q5dyc83zpVE8T8xQatWrdL69rlY73Tz5c2qaj0zheACXTcQUhq3XzVQvan/laQnxrNm608sWvsDX61ehWEYeP1+brtqAC/dez8WZwRvzP6Q52bNBCkZfPHFvP34k0jT4Manx/H1uh+IcDiIi4qhoqaa1IQEvnzhJW6e8DSHS0qwaBouj5uQrnPdxZdSWlXBxj27SYiOQTcMkNIQmqZK01iX2CDUe8u0LQbnQKj762dAr15anz59dLOh9ZLC4uPfV7pqLiivqDT8fr8JqG/M+ZTLHribGYsWckmPi5j8+JPMeXYSGckpOOw2Zi5ayMQZ74MRYtR1uVzUvj1CCJauXcvWPXuwWG14/X4apTfg6eEj+fiZSTxy4y3sP3qUk5WVXN79ApplZtClZUtGDR7GRe060LhBA76ePJVOzVtS6XJhUdU6U6SbiqpeUFXi6Mk5Eur+UgLmzp2rUlCgS+m7Y/4Hny2a/NCjyS/f84B+0xVXqQ1T05QatxuHzUZQ13n8rckMe+IxqirK6N6xA59OfJaMpFQinQ6mLfiKZWvXYXdGMXHEXURHRFLr9fLBkkXUulxsLzzAQ8NuZOehg0z+7CNKKyuwaBobd++kZ/vOtGrUjLiYOJKiI5lw10hemDWTafPmsvDVN+jQvAUVLheaqoLARAhpYvQFzolQ95cRsGrVKm3IkCHG4jWLHygqLprRs11b+y1XDDDvGHyj9ubocXzz+mSmjXmK9MQkajweGiQlsXTdD4x4/jlqq6tonNWQmU89hcNmRwjImzGd0tMlnNeiNdf06o2Ukm9+XMe+Y0dp1rAhHp+PDbt20LZxYypd1disVnYcLERRJFarBaRk7Y5t2K12erRrz5h33+b5me+z7K236di8OTVuN6qiKtI0hTTlFeTmqhQU1PtC/NcQ0KmTpU+fPnrjq3vc8vjbr0/ufeftxvnDb5Pdh9+m/OOlCfz403piY2O49tLLWPDKawy9tB+l1VWkxieyYtMG8qZPRw8Gad2sGU/dPgLTlBw4eoS38ucA8OCQITTJzORURTkbd+/m4k5dWLFpI93atCMzJYUxt96BYRps3b+fSIeThJgY4qIiiYmMoMrtol2Tpgy/+hremPMZnyxdyuLX3yY7vQFev18RppRCEW2ygifaAJK8+h2zc09ALipbtoQaXtW9b8jQp3rcHkPTVKEbhjh2qoTZSxczaPRj3D1pEidOHCc1KZF3Hh/N+BEjKauuIiUunvcXzufdL78ECTddfjn9unYDJPkrv+PAoUIyMxsz4MKeSAlffLeCYf0uY9fBg7Rv0oQ1W3/i7pcm0SgtnUqXi1MVFUQ4nIQMk0hnJFbNim4YNEpPp33T5oyc9DyLf1jNx+MnIgFTmoaiqgoGfQBY3ev/RwTk5Sl8IYyYnq37APNtFpvD5w8oNR6PUl1bi5SSxNhYIh0OPv1mKdeNeYIte3aDlDwwdBgT7xpFldtNUlwck2Z/yI/btqHa7Yy+6SYSYmI5VVHOrKVLQJpc1+distLS2LJ/H8dOneT5e+7lmQ9mMKhPX2q9Hto3a0mkw8n2gwfISErCHwjhD4QwTZO0xETKqqpIS0wgyulk5AvPYUrJ2NuGU+mqFYoQIOXlSAS9C+rVEzqXBIRFHSmtXVq1mb7wldcjl7zyujE7b6KYOvpJHhp2E82ysqmsqcHj95GWmEjRiWKuH/MkG/fsAT3EfcOGcc+111FVU4NEkvf+NHy1Ltq0aM3Anr0xTZP5a1ZzrPgQrZu34pLOXfEF/Hz67TKG9B9E8+wsxk9/j5njxnNZ9x7YbTaOlJTgsNuwaAoxkREcPhl2Scuqq2mSkYluGjTLzObel19kWL9+tG7USHh8fhQhmqUN6OSoS9rX22J87gjIzVWUCRNMS4esm+4cdE3jds276k0b56iX9byE3Muv5ulR9/L1a68zfew4ctIzKKuuIjYyCl8gwI1PP8WeI0cxgwHG3TGcAT17YRgmW/fvY9aSJaCojLzmGrJS0zleepp5q9eAsHBNr55ER0SwfudOXDWlPDz0Btbu2MbzH85kaP8BxERGoCoqEQ4HTdNSSY2LIzYmhpPl5RSfPkVGcgpur5dbrxzAkZMlzF2xnDsHDhK1bjdCiHRNs6UBkPf3J0CQn2+mXdMloUGDBs+u3rxZvvrh6+qcpUv4ZOEc1m5aS9HhQhRFYdAlV1MwdTpXXnAhJysqiHQ6qXG7eeC1V/EGgqiK4LlR95CakICiCN5fuIDTp0po2rgZt/S/gmBIZ9Ha7/G7K+jepg0ts3PYc+Qwy9ato0+XbnRq3pIvVi5n9OuTcHu9CCEIBYPMXLqEF2bPZNeBfQRDIU6Wl5OVloamqhw7fYrM5BTyV66gUYMM4bTbTSmEFUPkALAn929OQF0VgtW03i0V0j5eutjImz5NjHpxEg+8/hpDn36KAY89wpWPPMyjrz7Djzu3M/u5STx20y2cLC8nITqaTXt388rHH4FQyEhJZtztwwHB4ZMlzFmxAhBc27sPWalprP5pM4t/WENkTCpD+l5CdkoK+48dxeGMZWi/y0hPTObDJYvYf/QozRtmceh4MTv27MHt89GqUWNOV1VSUl5GRlIyDVPTCAQDNExNpby6mgZJScRHx5iGNFExOwL1Gg+cCzFOkJ9vNMm9PMnvrrw/yhkhk7JyFARUuVx4A37cPi9ev4+Kmhq2H9jPzMULuaxbd95+bDTHS0v5fPkyUuLjmfLlF/TpdD69OrRl8MV9WfTDDyxYs5pPv/2aIX0vpnF2Njf1v4KiE8fJTm9AyFfJyIEDGTFgAKY08deWct/gwdx69UCenTaVt7/IJzEujqsuuggUBYEgp0EGhcXFVNbU4A8GaZ3TmHU7d9AwNY1arxeLqpGRlMzuY4exa5Zw5cSZZH89oP4J6NVLpaBAd1eXXZEQH5f8xTPPG4kxcapuGJyurKSsuorC48Ws/mkLP+7YTkgIoiMiWPzD9xw9eZJPn3mOY6dO8tP+vVhUlRdmz6Rr65ewahpjbruNlVs2sbuoiO2FB0lJSuKxYTdgczpBD+Hx+QBQFAWLoqEIgW4YJMXHMWLgID75dhl5097lu80bSYiORiKY9tWXmFKy/O13aJndiJEDr6Fg2zYOHDtGVa2LkB4iPSlJbD10AIfF2ow681pfw1X/YlxenqJMmGjauzeb/8Ttt1897s7RJnq5iqqC0H7+yJCPzfv28ewHM1i5eRMp8fFUuVy0bdqUp0eMZOQLzxIIBnF5PLz6wD+4/ZprkMEg0xcuIjMlhT4dOyClxDQMFEVgt9kRVhsoCkgTDAO/z4dQFILBIKera9heeIAjJSX4ggEi7E6qamtw+3yMuuZamjVpgd9VgUVTUZ2R3PjkaBZ+X8DWWZ/w8bJv5BtzPhOJMTEnpd3fsih/Sw1nSh3/JOqbAAHIC+64Oupw8YnC6/r2TWmV00Q2SkkRqqqiGwaRDgdpCUkkxkQTkxCuBPnwq7mMnfoOFk2jyuXiur6X0KNtex5/6w1sVitxUdEUvPseUQ4bVqsdAL/Pi91mA7sD3eul8Phx9hQdYu+RIxw4fozSqiqKT51GVRV0w6CkrIyGqanER8cgpUl2WgOiIpw0ycggJ70BzbOyaJaRibBooNp4bvq7PDXlLZa9NYW9R47IcdOniuS4+CqpGi2KvvqxlHoioH5NUG6uQn6+UVxa2jsiMiJl7vLlZkj/WrFYLABIKbFaLETYHSTFxdE0M5MuLVsxoGcvUhMSePD1V0mMi2Puim9pld2IQb378MXK73jytjuwWi1ICbXuWpx2O/boaA4UHeLTb79l6dq1HDl5EkURJMfFER8dQ9PMTJo1bIgAWmbnEOmMwBfws6foELphEDIMCouL+X7bVsqqq1EUhcYNMujbuTN3DByMrusgwtfcIitLCIkEYg2UHKD0zL3+2SE7JxkxBTHY5XYjpWlqmqb8showFArhMgxcHjcHjh1hfsFqnvngfS7u3IWOzVuyZusWkuLief3zT3l25D3cPmAgF3TsiN9VgyIEUfHxFB4q4vnZs1hQsIrMlBSuurAnfTt1okurVkTFxtfd1pkvCYSAAJgGKGrdawIMHT0Q4FRFBcdOl7Kt8ADfbFjPV6vvp9JVQ1RkFIZhoGgqUkoQCN3Q6zU1WZ8ECPLzjZRL20YISZ/eHTpht1gUU0rCkTyoikJFTQ3FpaVU1tQQ1EM4bTasVivfrF+H1WLBabPj8njo1KIVV/S4gOSEBGrKy4iJicHl8fLitPd49ZOPaZCUxBsPPcJ1F/fFGZUOoUq+WbeWn/bvY+/RowT1EM0zG5IcF0e7ps1omd2IxJhoPD7Xz1WJQiCEICOzIRmZ2VzQuQv3DLuNysrTjH33baZ99SVCCLKSU3DY7VJKKWLtUbEn6nHQ6o+APAQTkKdPVjS+oHN25id5E9A0TZw1kxIQgkAwQFWtm+Olpfy4exfzVq9kZ2EhkU4nmqpS6/WSlZrKJxOfIcbpoLamhpjERDbv3MnISc9TeOwoj9xwC/cPGUJ8QhIEfcxe8BGvf/Yp2woPkBgTQ4TDDhJWbdlCZU0NFk0jKzWNp4eP4Pp+/Qj6fCiKgpQSu8PBZ0sWM23BfCqrqoiKjKBFdg5jb72NKlctW/bvo1PLliiKMKMjo5Qnbx7e/Pq5K5bltWolJtTb4NUHevXSBECL5GFvff6ulDKgS/9JKYOlv/4KlYW/GxVSmpVSGhVy9oLZsuW1fWTD/l1lq8F9ZNGRbVIGS2WgtliawTL52uy3ZHLf9rLrzVfJ7Xt/lFKvkDJUJsvLi+QdefdL2mfKK+67UX66+GNZU3ko/P6BUhlwH5c79/4oX/zgNdnk6otk7qPDpRksld7qI9JTfUTKUJl857N3pdI5R/YZca28c8LDcvj4f8hutwyQHYb2k3lTnpfX/ONWKUPlMueq7qExbz8jpZSjAKSU9fLw1tsM6AUUACmZmR0FghU/rpABnx9F+dnRklKiqRpZaWlYNJW0xGSWb9zAJ8u+xu314PK4UVWNGQsX8MTNt+LyeXli0gssWfsDhmlwz+Bc2rZoA7qPXYeKuCnvKUrKypgxbjx3XHs9YLD8hzVsO7CfSpeLKGcEnZo34/Gbb+HB3OtxuV2EgkEQAouq4Kp188onH3HfdUOYPPo5wmuFBOxM/XwqE2ZMJzUhkeJTp/jyhZdo3CgH9OqWZ26nPsat3ggoKAjLtJEOZ4fnZ31A0OcXQvm10iGRKEIhyunEarGQHJ/AgWNHcbnd9OnUmZTEBH7YupXnZrzPtsJCTpWXs/fIYRokJ+PyeEhPTCQY8PHBgnk88fabtGvalHmTXiYnux1LV8/nlU8/ITstne5t2pKWlEqNu5bPV67i4bfe4pm7RnLtpZfiralBKAoWi5U9R4vRTZML23Xg0dfGU15ZgcVqpVVWNhe1b4/dZsXj92EaBu1btQLFgt/jia+vMYP6I0AAJhc0j6qudTW3aBqaxfL7OpOEGrcb3TSornUhhMLsvImkJydzqqKcsbeNYMaCr3j5k9k0Ts+g63lt2HukiNioKDo1b87SNatY/P33vPP4aG64ahDVlWXcP+kJSsrKuH/IUCKdEewpKmTDrh3ERkXR7bx2dGrRggXfr+Gybt2xaCqGEfbKwjNSZd6qFVzb5xKEkJwsK8VqtfHOvHl1v6dT7faQGQgg7AqqotZrvWi9EJCbm6vk5+cb/Tt0yr5z4KDU2KhoaRj671XhA6AqgrU7d/LKx7O45YoBRDqd9Bo5gqDXw6O3j+Dlh/OocXs4eqqEC9u354dtP9G38/nERkcx8KKLuObSAVRXnmTKZ7NZuWkzF3c5n17tO/DqJ7PZduAAiiLQVA1TSiLtNho1yOTFe+5DFaLOnfz5wnTDYNhl/Vm7fRvfbdqIy+MmOy2dqy7qyYZdOykuPc0PO7bRrnULQGJKs16D13ohYO7cuQghWPjqWxmazalhes3fa4LANMHQweqgUYMGTJo9k+ZZWcxcvJCh/S6jT6cujHhuAs0aNuSZu+7i1c8+QRGCUCDIiKsHIqw2Vqxby6fLlrFs/TrKqiq5qEMnVm7ZxLxlXzN25D20adKMBQWriIuOprSykvfHPs38ggL+Mfk1vn1zCk6LhjRNkBKtrr703XlfcLD42Fm5usbjYeGaAtw+L5qq8v22rdw7eDBYrUizfisU69ME4QsGsvWAH7+7xhTil1K3wDRNopxO7DY7FiVEIKifXcYSY2NplpnJbdfcitfnZdx773Jxp07ck3s9R04c583HR9O7ywU88spLvJX/OUmxcWSnpTPgop7YrVYM02TYlQPYdmA/ZdXV1Hq9BEIhTGmyfOMGCouPcbD4OBVVVcSkp2EYBsFQiJwGDYhyOhlwYU9OVZTxdv5cIux24mNiqKipIRAKkp6UxOa9eyk6fpycnBbYnaJeU5L1QsCQIUMkQM9Rt2dpmgU9GPq1yCTANEwS4+KIj4rBkCaaIrBoKqcqKjgvpwlFx48BHu4efB3fbtzAFytXMnr4SBIjnHRv356gt4bBffpw9YUX0Sg9nYToaCIiI0Gru4VAgN1HjrB2+za2HyzENE0UIXB53Aztdxljbr2d5NhYdF1HUcL6kDMyik4tWzJrySIyUlJx2GzopklJWRmXdDmf+dVVjBp0Ha988hHLNm5SRuW0Y+WGguZ1d1UvRNQLAfl13/cfPZxhtdpQDPk7Mp+gqOQEhhEeAJvViqqobN67h0u7dKXoRDELvvuG5z+cSccWLanxeJBSJxAKEXK5UFWVC9q2BSGQoRAhw8DncYdtOiAUhdbZWbRu1jQcdkNd+F1XzKbrBP3+cGMG4QUYVSMrJRVfIMinz77I1j078AUCtGncBLvVwnebN6IoCnFRUcxbtZK7h97C4ZKSKABN0/5GbmidPj7mljtyKt21FB45qlg0DflPrrJAURT8AT8nysrxBwLsPFhIbFQEjdIbMHfFCnRDZ/aSRTxx6+0IJKqioKphLcbnC7cgKUKACL/XL+EPBDD9vrOfBfxMhhAoQjm7/iqKAkE/V194EZ/ljaO0rITObdqArmPoOv5QiOiISJ5+7x2iIyOpdtdy+vQxhl56qXEn8Ntu1/8r6msNkFJKDb0yAU0j6KkND9JvfwkQCIJ6CLfXz4nyMvredzcL1qzh/mG3crikhMduupncJ0eTlpCARKHK7UZTNRKiI9EN81cezG8hhEAVv1++KeGsFyQBRQj8fh8dz2tD08yGzFr6NU8MH47L7cZutRLSdTw+L4Zp4gsEqPV4WLVlC0OvGCTqbrg+xu3P54Tz8vLOvEcyishAGljtdqHZ7fz2y2K3o9ltOJ1OkpPi6XBeFwb36csHixcSYbeSFBeHVVUY1KcPhikRIpKthQc4dvoUqsV61nz8tzgz+L5gEN0MO2gSME2JQPLI0GF8sWol3loPNk3DarFyovQ0Uc4I8p9/kWlPjCEhJpal69eCGfyzQ/Yr1FskPGPBDIK+IEIRmMbve6EQtghNMzKwWS1Y7A5a5+Tw4eKFzF22mA7NmrH7cBFXX3gR/R64j76du+D2evH4/HRu2w4pvf9yBvwRVCEI6DpfrlrFkL590Q0DTVVRNQ1fbS09OnQgNSGeH3fuoO/5XQAor6mhUXoDLunRDxAs+XEt36xfz/7Dh9Hqkkv1gT9NwIQJYU1w9NtTkLqOEMrPdvcPYNE0hKIgTZMIh4O0pCQmz53D+2PGgVA4v1UrJt51N0kJcQRDIUqrajiraf+XMKXE5nRSsH49dpuNiNh0MN34PR6Cuk50RARYo7FaLFS7a8MpTSE4XlaGBHbs24qUJukJSVS5ali2/kccNhu1Xu//Zbj+CfWckBG/2gXgj2CYZjgoA6pqa3HYbOw/epQZixbyxuNP4qkq59GbbwIt7BaeKDuTAfzvcSby9QeDfL5iOVkZWXy4cB4b9+wmEAox5tbb8Pr8+ANBLu3aDZ/bjSMqCo/fz6LvC/h+6xZ0w8CiasRGRbPwhwJC9fT0Qz0QkJcHEybA40OHEjLCNyv/pYcgOHi8GF/AX7dQh5+2UxXlfPLNUq7t1YueXbvjqiglOiGd4tOn2Xf0CFIP/aFZ+1dQFYWgx0Ofzl3I/24FwyeOCydosrLZdbiIf7z+Gr07dWb62LFE2m34fD6QsL3wILUeN0q4Kx/TNImIcLL/6GHhDwT+z+P1W9TDDMgDJvD48PvADIAiwDD+ta3W9bMkSSnxh3R+2r+PQaMf54HXX+Wd0WNol9OE3ft2kf/dd1gtFlwuF06bFcMw/msiTCmxaiofjH2KGreb+IQEkJLKykpOlJfTKisLIQSBQACLphH0+Thw7Cg3XNaf1IQkQnoITbOYG/btUg4cPrwPoL4a9+rXBOl6eOD/HQFCIKzW8H8Bp9XKhV168fIDD/LwG68ybOwTZCanUFpdRY3bjdVi4cjJEto2bYpuGP+VMQqXmEuMQABVVYlPSsL0+/H4/cQnJBKflAZGkKAvbNMtNhs7Dh7EFwjw/pixaA5n+L60SHbs38ql99/nAcjl5wD0z6AeCAgvwsPHP45uiLqdX0zEHwyTlBJVVWmRlYWmaei6TmZKCokxMbTIyqJ3x86s3bGdY6dPUev1cv/1w/h+21a+3bCBdq3Pw/R6UdT/vFVLUxS0qGhAQQa8fLV8OTMXL6La7SYnPQOPz0NsVDQv3nsvkQ4HWKx8v20raQkJaDYHnuqqcDCohMsYr7zwQmXm8i3kzs0lX/x5CurBCwp/X7B2HYppIhQVaZrh4f/DWSBZ+L0Jss5HVxREXWQbExGJw2bDomlUu930aNOG1Lg4ZixcwIPDbqhrxP73OKP1V7ndfDLvK/zBIN9t2kDRiRPERkVRVl3FnsNFZKc34Pj2bQT1ENOfHIuo66TZvG8v/R+4F8PQz1wyqs1KTY0LgPwhf2bUfka9mSC7ZlECgYCi6zoWVcU0TUwz3Pz+ezjz6pmUpZQSXdcpq64k0uE8Kzn8uHMH9+Vez9ip7/Dld98x7Mor8dZUo/4Hs0DVNCpqali5aQPnt27N2Ntu56J27TFMk+LTp9ANg6zUdDRV8OOu3QQDfmo9bn7av48at5sNu3fWeb4SIUFYNJQ6Vzi/XgxQ/RAgAS5u38XXPCe7VlMVe05aOtUeN2VVVWiq+juaUPivFEWjvLqS42WnCe/zIwiGgmzZtzdcj6MonCwvJzGpIcMu7cfod96mX9euREc4w6rmv5ElgsEgOenpLJz8JhgmL876kCqXi4s7d6FxTmNAYvh8LNuwnihHBJFxySxaPJ8TZWW0zmn8K29OIlGtVnQ9RDnb620NqNfsjpT6T6B2gFoTVOVfv3043QfybEyAYYLFzpjJr/De/HlYNAs9O3Tkk4nPU+NxcdGdI+jSshWzn5uEt6YybLb+A4/IMAwUVWXX4cOMnfou+48dpUVWNpqiUHi8mIapabz18CM0b9SMK/5xD6nx8Ux96ml8v5hpEnRbZIwW8gVmR8U2uFVKqQoh/l5e0JYd6xSLzULI70fUBWW/hSAciEU5nSTGxSMJ6/ZnpnpichpXX9STmUsWI4CyykrMoI/E6Gg+mfgMlz94P09PmczEe/9ByF1NUNfDPb3/AmfU1M4tW/LNa2/w+XcryF+5gtLKKm7tfwUPDr2BiOgodu3ZzYbdu/hs4rPYrJHYos26SrrwtWGJwWYN7P7Frfxp1CsBA0c/qgpFhJ9kcaZ29fcykyZOu53YqOizHpOsk56z09LDyRKbDV8ggD8YxBcKIYGOLVuy8JXXufrRhzhVUcFrDz5EZEwMPpfr7GL+RxBC4KtLOQ7r359hl12OqYdQ7HZ8NTUgJZ+tWI5pGkxfuIAPFy/BlGZYAQGkKdFsNgIBfy1A7/Hj62XM6jMlKRVF1AhFwTTCOdc/CphURQlLvN6TnCFIEH5Sj5wsAQSRdjsWTaO0uoqq2loapabidrno1rYNBe++x9BxY+l6x208f+99DOzZC5D4vd6wTl9XcoiUPydshEBVVRQhCHg84bJEwFNZic1m41jxceavKSDK4WT15k2Ysm6jxTq3WVUEQtMwTVMBKFi9ul4Grn4IqKsUjnI69gtV6yHCpQNKUNf/kATxi3+p2zmyurYWIcIuqdvvx2GzEdJ1qmpryU5PR1NVXNXVtGzShO1z5jFuymRuzhvH+a1a8+Stt9GnUycUqxVMCXooLKypWl10buL3uPEEg6h1ZYmqqhIVEQG2GD786COKT58iNSGRmKios8Spiorb68Eb8KOqKhYh6rWtq17s2JkFqeTk/o8tdseNIuTXVSG00H8hG4R0nSMnT+IPBrHU6fFjp75DpcvFR+MncuWFFxIMBth75BjT5n9F+6bNyL2kL9VuN0+/9x5L1q6hY4tWXHp+V5o0yKBpZia1Xi+FxcXsO3KYPUeOcOzUSVweNxAuR7FZrWSlptGyUSNWbd5EWXU1s/Mm0O28NvgDYU3IlJLTlZVUuGp0Z0S05vMFRlzc7ZIZq1at0vr06fOna4TqyQStFgAJ0XEnrM5oykuP4fL5UFXl3yrIgvBNJsbE0L1dKnX+KQjBZ8uX8e2GDeFSECEIBUO0zs7i0RtuZPmmjdwyfjwNkpPo36Mn7Zo25aOlS3j+wxmoikqU00lI1/EG/CTHxtM0M5PGDRogFIUmGRnERkYigW0HDvDx10tRhODSrt1o27Q5Ne5akGC3WkmOiSE1IREURUWzAxF7AHr3Lvv75IR7j18NwFWjH9rp9niorKoUCPGHcsRvIaVJcnwCDpudkB4iOiKCuc+/QKfmLVhQsJrC48WgqAhA13UapaVyW//+3NDvMtbu2MGHSxZxsLiYYCiI02bH6XBg1HlHaQmJrJk6ncSkHMANoQChYBBVCccnqiOBZ997g9c++5jdRYfoffdddVtfmjhtdpLjE5DSDL8mBPqZNWXI3ycQ497WrWUBMP/FyYXL1q2WY955Szl66hQWTf2dGfD7zunRU6cwZdgl9Xt9bN+/n47NWyAAt8/3q2RMSEq+37GDH7Zt4/zz2jJj7Dg8Xi/r9+xl2vwv2bxnN067HaNuj+4VmzayvfBj9h09xsHio3j9fuw2GyfKSrnu4ktolJaOYRqUlJdjmMbZ9UlKycHjxWc/NyrSiaIp9Ro71VdpoikQzJz7+dFO7Vq7Vk2dFvPhwgXSqmnCNGWdR8HZwOl3KajzSoQQePx+oiMicTocREZEUlh8DEzjbEOFEQzSt3NnWufkML9gNfd/t5zoCCeXdO3BBW3asm7HNpzYUVUVl8fNMx/M4Pl77uWB62/gm/XrmPz5p1TX1vLivffTo0NXXp79Plmp6bz1yKOYZ5MtMpx4kYT7zEzJmKnvmEdLT9drUri+2Aw7/RkZDkemc8fTd45s8sTtD5oY1QqqE7Dxc+Sr/4cfa1BWepqeo+4iJT6eb16fjIKkbjnANE2sFguq04m/tpZvNmzku82bWLP1J6pcNWeDL9M06d2pM16/n8zkZEbfchsxERF4/AFiIpzM+vprVm7exOGSE6yeMhXDCJ19QCJiYuqu1SHf+fwDMfbdKeWp8Skt9s3/ruLsPf9J1FtZCqBw/LgvrWOPg5Nmz2zi9XjlxHvu5c2P32f34SISYuI4UXqasqpKVPVM79Y/40zZyvmtzmP8yFE0zWzI3iNFuL1e4qIiMPWwwKcoCiHDIFBdg6oqXNO7F9dcMpD35s7kiSlvkhATgykltV4PQ/peSrd2HXhqymTa3jiUvl3O57LuFzJh+lRGXTuYBklJfPPjWjrffvPZZLuqqmQmp2DVNAzTZOPe3fTp1IV5r30gRV15y/8lQ/db1F8k3KuXQkGBKQ15ICk+4fLXP/tUOu12hlzaj6lfzWNvUREOh70uQPrjtxFCEDJ0Nu7Zw6M33Ei7pk1Z/dMmymqqSYyNJaj/nJAJB29ht7zW5cIZIzhjoSVhhTXC7mD0228yavBgpj4xhgl3jeKFDz/gscmvMPHOUdw9bBR3TnwY0zSpdLnOti65vV4OHT+OlJJIhwO73caDQ2+o971D671L0lSMrRgKyfFx4pmZM2ielc3yN6dw7ysvYbda/6NyDiEE/kAAl9dD60bZ+INBSsrKaNk4B+n/dXn5GYSTJsqvuBVC4AsEGNirD1v27Sdn0EAeHnYDbzz0CG889iQnSo4zfPw/qKypoVGDBswaN54Iux3d0Dl0ogTd0LFZ7bzyyUemN+hX2zVtchio/uUWy38W9UdA7wKTAlB0yzpTMUICLMlxcfLul54XX782mfmvvwV6ADQn/7npNGhZU4NVs7DzUCF9e/T47yrS6qLdwuJjzMx7hhOlpxg39R3enfclV17Uiznffs244Xey78gRiktLaZ6VTTAUQCDITksHwGZz8OJHs8hpkEFsXKJfCGHWHR5RL6g/AiaElbf4TN/h8hLrPoRoo4TdZ/HoW2+y9I03KS45web9+7Fbw1Vuf3QXQgj8wQCtcxqTkZJCXHQ02w8egn9R8PV7MKXEbrWy53ARF424lZHXXseXL77CzoOFjHv3LV645z5aNmrM+wvmU1ZVSbcRt58lOPxdoioqxadP0TS7IWBY/uww/Rb1aYIkuahbpm0JZV/ZbZeqaW1MIyRjIiLYtHcPHy9dSq+OHblr0vNYNO0P3VEIm5Pq2lqu7tmT/Jdfo2lGJruKDuHzeP4j/f8MhBAEgkGy0tJ5+9HHGfvuFF7/9GPG3zmSb6d+yJffLuHh11+mcYMMik4c51RF+T+V1CiKQiAYlOFuf3X/mZeBeikOqt81oLSXgAJMIdYGAoFhRjAoVV0jNjKSVz/7mJv69+eewdcxJX8ucdHR6H9QP6QIQVREBEUnSgj6A7TIzmbe6pVUezykpabgqdta4MwO6n8EKSU2q5Vjp07y5coVfDj+WfYdOcxzH0znxY9moakqa9+fxTPvv0dqQiJzn30e3dB/9fdWm51bJ4wnGAoBWk3dj/6GJgiYe++9ckhBAVOfHLcuQtNMVbOqsxYv4MtV3+H1+5nyRT7jRtxFvy5dsVqt/9aem6aJogiaNcyi1uPl7pcm8eyouzmvWbOz9f56XQmMWSc9//YdZZ0Z2n7wEN1vv4k7rh7E3BdeYuPu3WSnpjDvuxX8uGMbibGxNM/KwvwNAZrdgdNuwzAMQK0M/2R1vY1ZvRIQjoih/wX994D7MEQ27tH2PPNkRZmybsd2Pl+xnBFXX83F3bqFt5T5dw+SNMESViwjnU6+3/YTPUbcwW1XXc2wfpfRtnFjnDExYJoYfj9C0dB+k5RRFYVKl4vrL7mELuc9zI1PPcl7X+Uz6b6H+fjrJVTXumjbtDmLf1jDhSNHYJrmzyTWRcGFx46JFo1zAMu++hwvqGcChBCyV16eJoQIPPX2s59Ue9xPa4owTVMqDpudouPF/LRvHw1TUrhxwngiHPY/nAWKouBye3jtwX/QvmlTgqEQuX0vISE2jjc+/Zip876gU4uWXNa9O+e3ak1OejopSSZunx9VUcJrRZ1bGhURwfjp0xh57WC+efMdtuzby+NvvkbjjExmjhvPI2+8RsjQ2Xf0KLqu/6riQlEUGdJDSsAfAjgSfrV3vfWJ1XscUFDXO/Xs5Mnz4jJSx0jDVG1WG1FOJ26fjxWbN5I3YiTlVVVs3lOC3WY7qxX96sJUFVdVFV//+CNjbr+DmKgoDpeU8Pitw7n1ygHMXfEtc5cvY+L705FSkhAbW3eoQxBN03B5PARDQew2O6Zp0uG8Nni8XnoMv4WHb7yFbR99Sll1DaMmPUd8TAyN0jN474mxuGpriImK5ky0a7VYeeC1l8XOgwfcwEmA8fWUjoRzt329kHKu0njg5I1CUToawZCBEOoZj6Rg6jTem/cla7dvx+Gw/27rp1AEXp+P7ue14f5hw7js/nvZvGcP0RERXN/vMob1u5wGCQmcKC9nzdYtbC8s5ODx4rPl8REOB00yG3Ko+Bg/HdhPQkws748ZR0x0DGPenkxpVSW+QIAJd42iutbFpNmzWP7mlLM6E5xZxO3miEnPKt9v3XIo0eFvffCbgwHqSQeCc0VA3QlE2Vd1f0Co6mQzFNLr9ivDlJKFL71C+/PaAhbqDtH4nUs581oQjCDDn5nAou+/R1VVqmtriY6IoHVOY3q0bUf3NueRkZRCdEQEQoRbYjXNgma1MmXOp7z31TyinE5UVaVf1+5MHHUfqzetRwhBZEQkz8yYRtGJ49isNhQhflZvEeiGbghVURVFWVm04IdLBOJMFX694NwcYVIXFUvVXCh1Xq4bfKmqqqipqWHbwYO0adqMyZ99wPGyst99C1G34Z7TbufZu++mRcMs5vi+ZUDPXpRWVbFp9y427dnN5r27mfKFitPuICEm5uzfSwkujxuv30+U00lQ1/nq+RdZsnYt7YZdy2M3347dauWDRfOZcOdd3PD0U9TUutANA2vdDl+mNIl2OLFarfj9wWIhhCS37oimesK5IWBC+LCDo/n5R7IHdJ8iFO0hMxgyCHcLsXH3Lm67ehBzV65g4+7dRDqd/9R1eGaO64bB8KsG0LZJEwLBIM0bZjFj3ERWbFzLZ8uWsXH3bmrctbg8Hipdrl+9h8NmIzoiAr0ul/DklLd48va7yL2kH3c+O55ar4evXnqVt+bOwWa1Mu6O4WiqSrOMzLONes0aN5Fv5c9h0vRpPwlA1sU69YVzd4hP3QGapqk+IwxjiFCVdNM0TZvVpmw7sB/T1Ln+kkupqq0lPjoa3TCQv2gvPlPnU1Xr4mRlBQ2SUoiPjWX6gq/YsHsXt155FS/d/yCGblBUcoIDx44QCIZzJYZp0iApmZyMhqTEx3PbxDy27t+H027nibdepWlmFnOeewHDNBnz7hQapafjsNm4uFMXWjZrB6Ybb20tPr8fq8OhhkK6aZZXr1cAWY97hsK5W4TDqGtiyLqy2yChqvNkSDcQQjVMk8WvvEabJk0IBsPil/YLeeKXJEgpUS0Wjhw/zmUPPYjX58Pl9QCCtIQEup3Xlo4tWpCekETD1BRio6Lx+LwcOlFCaVUF2wsPsH7XTopPn6Z/9wuY/lQeL876kMU/FCAQTBh5N21zcuhx13DioqNJTUxC1rVF+fwB0xRSkYZ5wowUTY/nr/dRjwswnGsC4GcSruqWr6jadcKQoQpXjeWp24bzyM03s37bVmKiYjl+uoRan7euZufnizNMg5bZOWSmpXHxvXdT63HTOKMhW/buxuP3EwyF0FQVTVWx22yoihreNTcYwDDqWoscjjo32EvL7Bwm3f8wNhUMJG6Pl8ffmkyk08nWA/vwBwJodf1gIPWG6emaqRtz1s9eNDQvL0+ZUM+Hup17AupOnMjZ0iPDQG5UFSXF5XIZF3XspM576RWuePABtuzbi6oqBEO/3mNCURTcXi8Xdz6fha+/yZUP3kvx6dOsfvc9TldWsmbrTxT8tIXdhw9TWlWJPxg4+2xqWliDSk1MxKJqHDh2lNioKG7pfxWzly6ieVY2V/XsxWNvvMbSN95m+vwvKSo5wbN3P4AiDRo3yACkkZTSSAVjuBCOD6SUmhDi77df0L/EBEzy8pSixROO5Qzseak09W8jIiNSt+zdY5wuL1ev6N6dr9euISEu/p8WYlNKFEVhz5EijICPFlnZrN2xjUGPP8qlXbtxVY8LGdbvMgxD50RZGcWlpWiKgm6aRDkcNM/KIj42lu82bmL4cxOpcrmIjYpk+ZRpzFq8kInTp/Hi/Q9S7nKhqCpef4AIhxVM2LBnF6crK1RVWx/MTm+48cwl1ffwnPsZcAZ1pij7yvPbaRbr1+XVNWkfPDnGuKjT+er8lStw2Gz/JEsIITAMA4fdTu5l/Xll9iye+3AGEfawOXHYbCTFxtG2SRNaZGXRNCOT2KioOj1Hsu1AIT/u2klRyQm8fj9SSrx+P2mJiQy79DIu7noh67ZtYu53y+nVoRMzFs4Pd1XqOoFg0DSkFIoiDnjX7msHBDkHxxn+dQTA2QCtTe4lbU6Ul624tk+f5OnjntFrq8o03y9qNn91gXWafmJCIosKVnPnC88RHx2Ny+MOl6YrKmZd9cOZshWgThkNJ1TO5HX9wSB9u3Tl1isHMGnWB5yurOBURQVOux1FUQkE/WiaRlJsHBEOu2G12VWf1zdm08dLXpDn6Hjbv/YsyYICnV69tJ35K3bGXnjepT9s37bA5arM/nzFcmP0lLfV5Li4f8oZq6pKRXU1741+knZNm+L1+7nrmkHkXtqf+atW8OOunRSfOkWNx00gGDwrSat1W+LERkTSMieH46dPU3z6FFv37+Xa3r1Z8c40rn38YeKjY5g46m4yk1IoPH6MR954nSsvuFA+/+BYJeAp9dgi0meJjwV5vXubEwrqz/8/g792BpxBbq6q5H9hmEkydfXi5fmdW7W8sNHAK3Wv369qqibkLwICTVWprKzi0Vtu5ak7htP2xmFkpqQytN/lXNypI2mJSXh9Pkqrqjh66iRShj2fmMgoGiSlEhcdhc3h4Ln33+PDJYtx2mxkpaURFxVNSDeYmTee1Pg4gn4/1sgM3p3zHm/O+Vy//vIrtGi7fcojtz5wX25urpp/jg7z/N8QAOTm5qpffvGlYZiGFWqmr9iw8Zad+/agqpohkWf1YKWugbplTg59O3Wi1z2jOHTiBEadTNEwNZVG6Q1old2ISLuTRhnp+AIBSkrLcfu97Dt6hN1Fh6hx12K1WKlxu7ntygG0a9qUHYWFTHpoLOCj6PBhvt++nQ27d8l38+cYEVERqudwcXtOeHacyzOF/2cEQHirmwl1Z/VKKR+CwLOgO8MtNooEM3w4MAKMEMGAn8FPPM6G3bvDzdd15e9n7L005Vkt3zANFBEuVVEUBcM0CekhLKoGQpCTnk6lq5ZBvXrRKDObNVs28u2G9bRr0jTUvvV5FiMYmvvO2JeuNwxDEaJ+94n7Jf6n5wlPmDDhTImHEEK8PnfJ3BVzC5Y/X+2uvQpA6gZCKHowFFJSExKY8+xzolF6A7Hj0CGeHn4nu4sOsfNgISXl5VS5XBhSEqxbB+xWGwA2i4X0pGSaZWZyUYcOpMQn8srHsyk8XozTZuODxYukNE0ppTS7nteGp0fea+nRuvVCLPF3JfhtZ6Tac4b/6Qz4JX7ZdWi9sHlujN15t5BcoFottmAggCkl+z//gllLF/Pi7FnmtCefkm0aNxGJsdH4AkHKa6oxDUMcKikR/kCAltnZADhsdmKjoqiscbGr6JC5fPMG1m7bxsnycqSUxMdEK6pmCXtMFg2fxzuleOmG++ouq15lh9/D34YAACmlAkghhBRAu2FXNvX4aockxcYNiIxwpE59fGzK9sID9juemxDe+M9iJT0xkQZJSaQlJpISG0dmSgqmaWIYBoXHi6mocbHv6FGKS09T6/UggJSERHp36sSgXn0YN/Wd4KnKil1Wi/WHoKkvO7Fkw1IppRg/fryob9nh9/C3IuAswkGbpC7ydNrteHy+GKDhvBULGj70xqRGdov1vEAo1CgQCqQHg7oR0EMgyZZSxlBXO1hn/6XDbhMWVauNjIgouurCngzu0089v+15ZRC1Yti4u7/+/Nmp2/j5ST/nT/0v8f8B1OYWuChSMaYAAAAASUVORK5CYII=" alt=""></span><div class="bubble typing"><i></i><i></i><i></i></div>';
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
    clearTimeout(typingTimer);
    typingTimer = setTimeout(function () {
      const t = $('#typingRow'); if (t) t.remove();
      const ans = respond(text);
      chat.messages.push({ role: 'bot', text: ans.text, chips: ans.chips || [] });
      renderChat();
      speak(ans.text);
    }, 520);
  }

  /* ---------------- voice ---------------- */
  function supportsSR() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  function supportsTTS() { return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined'; }
  let recog = null;

  function note(text, bad) {
    const n = $('#voiceNote');
    if (!n) return;
    if (!text) { n.classList.add('hidden'); n.innerHTML = ''; return; }
    n.classList.remove('hidden');
    n.innerHTML = bad ? '<b>!</b> ' + esc(text) : esc(text);
  }

  function stopMic() {
    chat.listening = false;
    const btn = $('#micBtn'); if (btn) btn.classList.remove('rec');
    note('');
    if (recog) { try { recog.stop(); } catch (e) {} }
  }

  function toggleMic() {
    if (chat.listening) { stopMic(); return; }
    if (!supportsSR()) {
      note('المتصفح ده مش بيدعم الإدخال بالصوت. اكتب سؤالك في الخانة وأنا أرد.', true);
      toast('المتصفح مش بيدعم الإدخال بالصوت — اكتب سؤالك.', 'warn');
      return;
    }
    try {
      if (!recog) {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        recog = new SR();
        recog.lang = 'ar-EG';
        recog.interimResults = true;
        recog.continuous = false;
        recog.maxAlternatives = 1;
        recog.onstart = function () { note('بسمعك… اتكلم'); };
        recog.onresult = function (ev) {
          let txt = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
          const input = $('#chatInput');
          if (input) input.value = txt;
          if (ev.results[ev.results.length - 1].isFinal) {
            stopMic();
            if (txt.trim()) sendChat(txt);
          }
        };
        recog.onerror = function (ev) {
          stopMic();
          const map = {
            'not-allowed': 'محتاج تسمح للميكروفون من إعدادات المتصفح، وبعدها جرب تاني.',
            'no-speech': 'ما سمعتش حاجة. جرب تقرب من الميكروفون.',
            'network': 'التعرف على الصوت محتاج إنترنت في المتصفح ده. اكتب سؤالك بدل الصوت.',
            'audio-capture': 'مفيش ميكروفون متاح على الجهاز ده.'
          };
          note(map[ev.error] || 'حصلت مشكلة في الصوت. جرب تاني أو اكتب سؤالك.', true);
        };
        recog.onend = function () { chat.listening = false; const b = $('#micBtn'); if (b) b.classList.remove('rec'); };
      }
      chat.listening = true;
      $('#micBtn').classList.add('rec');
      recog.start();
    } catch (e) {
      stopMic();
      note('مش قادر أشغل الميكروفون على المتصفح ده.', true);
    }
  }

  function cleanForSpeech(t) {
    return String(t).replace(/[•👋%]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function speak(text) {
    if (chat.muted) return;
    if (!supportsTTS()) return;
    try {
      window.speechSynthesis.cancel();
      const u = new window.SpeechSynthesisUtterance(cleanForSpeech(text));
      u.lang = 'ar-EG';
      const voices = window.speechSynthesis.getVoices() || [];
      const ar = voices.filter((v) => /^ar/i.test(v.lang))[0];
      if (ar) u.voice = ar;
      u.rate = 1;
      u.pitch = 1;
      window.speechSynthesis.speak(u);
    } catch (e) { /* speech is a bonus, never a blocker */ }
  }

  function toggleMute() {
    chat.muted = !chat.muted;
    const b = $('#muteBtn');
    b.innerHTML = '<svg><use href="#i-' + (chat.muted ? 'mute' : 'sound') + '"/></svg>';
    b.setAttribute('aria-label', chat.muted ? 'تشغيل الصوت' : 'كتم الصوت');
    if (chat.muted && supportsTTS()) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    toast(chat.muted ? 'الصوت مقفول — أمون هيرد كتابة بس.' : (supportsTTS() ? 'الصوت شغال — أمون هيقرا الإجابة.' : 'المتصفح ده مش بيدعم قراءة الإجابة بصوت.'), chat.muted ? 'warn' : 'ok');
  }

  document.addEventListener('click', function (e) {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'saveSupply') { saveSupply(); return; }
    if (a.dataset.act === 'addDelivery') { addDelivery(a.dataset.id); }
    else if (a.dataset.act === 'saveParty') { saveParty(a.dataset.role); }
    else if (a.dataset.act === 'clearExpPhoto') {
      expPhotoData = '';
      const box = $('#expPhotoBox'), inp = $('#expPhoto'), img = $('#expPhotoImg');
      if (box) box.hidden = true; if (img) img.src = ''; if (inp) inp.value = '';
      toast('اتشالت صورة الفاتورة.', 'warn');
    }
    else if (a.dataset.act === 'bio') { bioSignin(); }
    else if (a.dataset.act === 'bioFallback') {
      const p = $('#loginPass'); if (p) p.focus();
      toast('اكتب اسم المستخدم والباسورد. البصمة اختيارية.', 'ok');
    }
    else if (a.dataset.act === 'saveMaterial') { saveMaterial(); }
    else if (a.dataset.act === 'rowDel') { rowDel(a.dataset.kind, a.dataset.id, a.dataset.idx); }
    else if (a.dataset.act === 'rowEdit') { rowEdit(a.dataset.kind, a.dataset.id, a.dataset.idx); }
    else if (a.dataset.act === 'saveEmployee') { saveEmployee(); }
    else if (a.dataset.act === 'saveAdvance') { saveAdvance(); }
    else if (a.dataset.act === 'saveAtt') { saveAtt(a.dataset.emp); }
    else if (a.dataset.act === 'delAtt') { delAtt(a.dataset.emp); }
    else if (a.dataset.act === 'empReport') {
      DB.ui.reportEmp = DB.ui.reportEmp === a.dataset.emp ? null : a.dataset.emp;
      renderPayroll();
    }
    else if (a.dataset.act === 'expkind') {
      DB.ui.expKind = a.dataset.v;
      $$('[data-act=expkind]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === a.dataset.v)));
    }
    else if (a.dataset.act === 'advkind') {
      DB.ui.advKind = a.dataset.v;
      $$('[data-act=advkind]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === a.dataset.v)));
    }
    else if (a.dataset.act === 'partytoggle') {
      const p = a.dataset.p, v = a.dataset.v;
      let cur = ((DB.ui.roles && DB.ui.roles[p]) || []).slice();
      const i = cur.indexOf(v);
      if (i >= 0) cur.splice(i, 1); else cur.push(v);
      if (!cur.length) { toast('الطرف لازم يكون عميل أو مورد على الأقل.', 'warn'); return; }
      DB.ui.roles[p] = cur;
      $$('[data-act=partytoggle][data-p="' + p + '"]').forEach((b) => b.setAttribute('aria-pressed', String(cur.indexOf(b.dataset.v) >= 0)));
    }
    else if (a.dataset.act === 'signin') { doSignin(); }
    else if (a.dataset.act === 'chip') { sendChat(a.dataset.q); }
    else if (a.dataset.act === 'speak') {
      const i = Number(a.dataset.idx);
      const m = chat.messages[i];
      if (m) {
        if (!supportsTTS()) { note('المتصفح ده مش بيدعم قراءة النص بصوت.', true); return; }
        const wasMuted = chat.muted; chat.muted = false; speak(m.text); chat.muted = wasMuted;
      }
    }
  });

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('amon.theme', t); } catch (e) {}
    const b = $('#themeBtn');
    if (b) b.innerHTML = '<svg><use href="#i-' + (t === 'dark' ? 'sun' : 'moon') + '"/></svg>';
    if (b) b.setAttribute('aria-label', t === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي');
  }
  function toggleTheme() {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  }
  const fmtDMY = (iso) => { const p = String(iso || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; };
  const parseDMY = (v) => {
    const m = String(v || '').trim().match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
    if (!m) return '';
    const y = m[3].length === 2 ? '20' + m[3] : m[3];
    return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  };

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'attDate') {
      DB.ui.attDate = parseDMY(e.target.value) || DB.today.iso;
      renderAttendance();
      return;
    }
    if (!e.target || e.target.id !== 'expPhoto') return;
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) { toast('الصورة كبيرة — اختار صورة أصغر من 4 ميجا.', 'warn'); return; }
    const r = new FileReader();
    r.onload = function () {
      expPhotoData = r.result;
      const box = $('#expPhotoBox'), img = $('#expPhotoImg'), nm = $('#expPhotoName');
      if (img) img.src = r.result;
      if (nm) nm.textContent = f.name;
      if (box) box.hidden = false;
    };
    r.readAsDataURL(f);
  });


  /* v5 bootstrap: screens that the shipped HTML does not carry yet */
  (function(){
    var host = document.querySelector('#screens');
    ['customers','suppliers','employees','attendance','payroll','materials'].forEach(function(id){
      if (!document.getElementById('s-'+id) && host) {
        var sec = document.createElement('section');
        sec.className = 'screen'; sec.id = 's-'+id;
        host.appendChild(sec);
      }
    });
    var nav = document.querySelector('.bottom-nav');
    var fab = document.querySelector('.fab.face');
    if (nav && fab && !nav.querySelector('.amon-item')) {
      var b = document.createElement('button');
      b.className = 'amon-item';
      b.setAttribute('aria-label', 'أمون - اسألني');
      var im = fab.querySelector('img');
      b.innerHTML = '<img src="' + (im ? im.src : '') + '" alt=""><span>أمون</span>';
      b.onclick = function(){ if (window.amonApp && window.amonApp.openChat) window.amonApp.openChat(); };
      nav.appendChild(b);
      fab.style.display = 'none';
    }
    var l = document.querySelector('link[href*="app.css"]');
    if (l && l.getAttribute('href').indexOf('v=15') < 0) l.setAttribute('href', 'app.css?v=15');
  })();

  function init() {
    renderAll();
    go('login');
    seedChat();
    $('#fabAssistant').addEventListener('click', openChat);
    $('#bellBtn').addEventListener('click', openNotifs);
    applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#sendBtn').addEventListener('click', function () { sendChat($('#chatInput').value); });
    $('#chatInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); sendChat($('#chatInput').value); }
    });
    $('#micBtn').addEventListener('click', toggleMic);
    $('#muteBtn').addEventListener('click', toggleMute);
    $('#markRead').addEventListener('click', function () {
      DB.notifications.forEach(function (n) { n.read = true; });
      renderNotifs();
      toast('تم تحديد كل الإشعارات كمقروءة.', 'ok');
    });
    window.amonApp = { DB: DB, go: go, bal: bal, toast: toast, saveExpense: saveExpense, saveOrder: saveOrder, saveSupply: saveSupply, monthOut: monthOut, openChat: openChat, sendChat: sendChat };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* v3: the floating assistant steps aside while the page scrolls */
(function(){
  function wire(){
    var f = document.querySelector('.fab.face');
    if (!f) return;
    var t = null;
    var lastY = -1;
    function away(){
      f.classList.add('fab-away');
      clearTimeout(t);
      t = setTimeout(function(){ f.classList.remove('fab-away'); }, 500);
    }
    window.addEventListener('scroll', away, {passive:true});
    document.addEventListener('scroll', away, {passive:true, capture:true});
    setInterval(function(){
      var y = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      if (lastY < 0) { lastY = y; return; }
      if (Math.abs(y - lastY) > 6) { lastY = y; away(); }
    }, 160);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
