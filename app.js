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
      { id: 't1', date: '2026-12-02', time: '09:15', dir: 'out', title: 'سولار للمعدات', cat: 'تشغيل', party: 'محطة التعاون', amount: 3200, bal: 84300 },
      { id: 't2', date: '2026-12-01', time: '17:40', dir: 'in', title: 'دفعة من شركة النور', cat: 'تحصيل', party: 'شركة النور', amount: 25000, bal: 87500 },
      { id: 't3', date: '2026-12-01', time: '11:05', dir: 'out', title: 'صيانة الكسارة', cat: 'صيانة', party: 'ورشة الشريف', amount: 4500, bal: 62500 },
      { id: 't4', date: '2026-11-30', time: '14:20', dir: 'out', title: 'أجور عمال الأسبوع', cat: 'أجور', party: 'عمال المصنع', amount: 12000, bal: 67000 },
      { id: 't5', date: '2026-11-29', time: '10:30', dir: 'in', title: 'مصنعية 4 طن', cat: 'مصنعية', party: 'مصنع الدلتا', amount: 26000, bal: 79000 },
      { id: 't6', date: '2026-11-28', time: '16:10', dir: 'out', title: 'قطع غيار للغسالة', cat: 'صيانة', party: 'ورشة الشريف', amount: 6800, bal: 53000 }
    ],
    production: { raw: 5.0, out: 4.2, monthOut: 21.6, target: 25, rate: 6500, fuel: 3200, wages: 2400 },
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
      { party: 'محطة التعاون', dir: 'out', amount: 3200, age: '0-30', due: '2026-12-04', note: 'سولار' }
    ],
    customers: [
      { name: 'شركة النور', limit: 50000, balance: 45000 },
      { name: 'مؤسسة الأمل', limit: 10000, balance: 12300 },
      { name: 'مصنع الدلتا', limit: 30000, balance: 18500 },
      { name: 'أحمد سعيد', limit: 10000, balance: 7200 }
    ],
    orders: [
      { id: 'WO-1042', customer: 'شركة النور', tons: 6, type: 'غسيل PE', due: '2026-12-01', progress: 70, status: 'late', stage: 'غسيل', rate: 6500, notes: 'مطلوب كسر ثم غسيل مرتين. العميل بيستلم بنفسه.' },
      { id: 'WO-1044', customer: 'مؤسسة الأمل', tons: 3, type: 'غسيل', due: '2026-11-29', progress: 25, status: 'late', stage: 'تكسير', rate: 6500, notes: 'الخام وصل ناقص 200 كيلو، اتسجل في الملاحظات.' },
      { id: 'WO-1043', customer: 'مصنع الدلتا', tons: 4, type: 'تكسير', due: '2026-12-04', progress: 40, status: 'active', stage: 'تكسير', rate: 6500, notes: '' },
      { id: 'WO-1045', customer: 'أحمد سعيد', tons: 2, type: 'غسيل', due: '2026-12-06', progress: 0, status: 'new', stage: 'انتظار', rate: 6500, notes: '' },
      { id: 'WO-1041', customer: 'شركة النور', tons: 5, type: 'غسيل PE', due: '2026-11-28', progress: 100, status: 'done', stage: 'تم التسليم', rate: 6500, notes: 'اتسلم 4.6 طن بعد الفاقد.' }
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
      { id: 'n2', kind: 'bad', icon: 'alert', title: 'تعدي حد الائتمان', body: 'مؤسسة الأمل عليها 12,300 جنيه والحد 10,000.', time: 'من 5 ساعات', go: 'debts', read: false },
      { id: 'n3', kind: 'warn', icon: 'clock', title: 'أمر شغل ورا الجدول', body: 'WO-1044 لمؤسسة الأمل متأخر 3 أيام والتقدم 25%.', time: 'امبارح', go: 'order', ref: 'WO-1044', read: false },
      { id: 'n4', kind: 'info', icon: 'bolt', title: 'قراية العداد', body: 'قراية ديسمبر لسه ما اتسجلتش. آخر قراية 48,320 ك.و.', time: 'النهاردة 8:00 ص', go: 'electricity', read: false }
    ],
    ui: { txFilter: 'all', orderFilter: 'open', statementCustomer: 'شركة النور', expenseCat: 'تشغيل', openOrder: 'WO-1042' }
  };

  /* ---------------- derived values (single source for screens + assistant) ---------------- */
  const bal = () => (DB.transactions.length ? DB.transactions[0].bal : DB.treasury);
  const receivable = () => DB.debts.filter((d) => d.dir === 'in').reduce((s, d) => s + d.amount, 0);
  const payable = () => DB.debts.filter((d) => d.dir === 'out').reduce((s, d) => s + d.amount, 0);
  const lateOrders = () => DB.orders.filter((o) => o.status === 'late');
  const openOrders = () => DB.orders.filter((o) => o.status !== 'done');
  const netPct = () => Math.round((DB.production.out / DB.production.raw) * 100);
  const lossPct = () => 100 - netPct();
  const monthPct = () => Math.round((DB.production.monthOut / DB.production.target) * 100);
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
  const overLimit = () => DB.customers.filter((c) => c.balance > c.limit);
  const nearLimit = () => DB.customers.filter((c) => c.balance <= c.limit && c.balance / c.limit >= 0.85);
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
      '<span class="t2">' + esc(t.party || t.cat) + ' · ' + esc(dLabel(t.date)) + '</span></span>' +
      '<span style="text-align:left"><span class="amt ' + (out ? 'out' : 'in') + '"><span class="num">' + (out ? '−' : '+') + n0(t.amount) + '</span></span>' +
      '<span class="sub">الرصيد <span class="num">' + n0(t.bal) + '</span></span></span>' +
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
          '<div class="row between"><b style="font-size:13.5px">إنتاج الشهر</b><span class="muted"><span class="num">' + n1(DB.production.monthOut) + '</span> / ' + DB.production.target + ' طن</span></div>' +
          '<div class="bar" style="margin-top:9px"><i style="width:' + monthPct() + '%"></i></div>' +
          '<div class="muted" style="margin-top:7px">فاضل <span class="num">' + n1(DB.production.target - DB.production.monthOut) + '</span> طن على المستهدف — يعني <span class="num">' + monthPct() + '</span>% خلصوا.</div>' +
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
            '<span class="t2">' + n1(o.tons) + ' طن · متأخر ' + daysWord(daysLate(o.due)) + ' · التقدم ' + o.progress + '%</span></span>' +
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
    const cats = ['تشغيل', 'صيانة', 'أجور', 'سولار', 'نقل', 'أخرى'];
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
        '<div class="field"><label>الوصف</label><input id="expDesc" type="text" placeholder="مثال: سولار للمعدات"></div>' +
        '<div class="field"><label>استلمها مين / الجهة</label><input id="expParty" type="text" placeholder="مثال: محطة التعاون"></div>' +
        '<button class="btn" data-act="saveExpense">حفظ المصروف</button>' +
      '</div>' +
      '<div class="sec-title"><h2>آخر المصاريف</h2></div>' +
      '<div class="list">' + last.map(txRow).join('') + '</div>';
  }

  function orderRow(o) {
    const cls = o.status === 'late' ? 'bad' : o.status === 'done' ? 'ok' : 'gray';
    const label = o.status === 'late' ? 'متأخر ' + daysWord(daysLate(o.due)) : o.status === 'done' ? 'تم التسليم' : o.status === 'new' ? 'لسه ما ابدأش' : 'شغال';
    return '<button class="li" data-act="order" data-id="' + o.id + '">' +
      '<span class="ico' + (o.status === 'late' ? ' amber' : '') + '">' + icon('box') + '</span>' +
      '<span class="grow"><span class="t1">' + o.id + ' — ' + esc(o.customer) + '</span>' +
      '<span class="t2">' + n1(o.tons) + ' طن ' + esc(o.type) + ' · التسليم ' + esc(dLabel(o.due)) + '</span>' +
      '<span class="bar ' + (o.status === 'late' ? 'warn' : '') + '" style="margin-top:7px"><i style="width:' + o.progress + '%"></i></span></span>' +
      '<span class="pill ' + cls + '">' + label + '</span>' +
    '</button>';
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
    const total = o.tons * o.rate;
    const late = o.status === 'late';
    $('#s-order').innerHTML =
      '<button class="btn ghost small" data-go="orders" style="margin-bottom:12px">' + icon('back') + ' كل الأوامر</button>' +
      '<div class="card">' +
        '<div class="row between"><div><div class="muted">' + esc(o.type) + '</div><b style="font-size:18px">' + o.id + '</b></div>' +
        '<span class="pill ' + (late ? 'bad' : o.status === 'done' ? 'ok' : 'gray') + '">' + (late ? 'متأخر ' + daysWord(daysLate(o.due)) : o.status === 'done' ? 'تم التسليم' : 'شغال') + '</span></div>' +
        '<div class="kv" style="margin-top:10px"><span>العميل</span><b>' + esc(o.customer) + '</b></div>' +
        '<div class="kv"><span>الكمية</span><b><span class="num">' + n1(o.tons) + '</span> طن</b></div>' +
        '<div class="kv"><span>تاريخ التسليم</span><b>' + esc(dLabel(o.due)) + '</b></div>' +
        '<div class="kv"><span>المصنعية</span><b><span class="num">' + n0(o.rate) + '</span> ج/طن</b></div>' +
        '<div class="kv"><span>إجمالي الأمر</span><b><span class="num">' + n0(total) + '</span> ج.م</b></div>' +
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
      '<div class="sec-title"><h2>الخام والناتج المتوقع</h2></div>' +
      '<div class="card">' +
        '<div class="kv"><span>خام مطلوب (بفاقد 16%)</span><b><span class="num">' + n1(o.tons / 0.84) + '</span> طن</b></div>' +
        '<div class="kv"><span>ناتج متوقع</span><b><span class="num">' + n1(o.tons) + '</span> طن</b></div>' +
        '<div class="kv"><span>تكلفة تشغيل تقديرية</span><b><span class="num">' + n0(o.tons * 1333) + '</span> ج.م</b></div>' +
        '<div class="kv"><span>هامش متوقع</span><b style="color:var(--green)"><span class="num">' + n0(total - o.tons * 1333) + '</span> ج.م</b></div>' +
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
      '<div class="sec-title"><h2>حدود الائتمان</h2></div>' +
      '<div class="list">' + DB.customers.map((c) => {
        const pct = Math.min(100, Math.round((c.balance / c.limit) * 100));
        const over = c.balance > c.limit;
        return '<div class="li"><span class="ico' + (over ? ' out' : '') + '">' + icon('users') + '</span>' +
          '<span class="grow"><span class="t1">' + esc(c.name) + '</span>' +
          '<span class="t2">' + n0(c.balance) + ' من ' + n0(c.limit) + ' · ' + pct + '%</span>' +
          '<span class="bar ' + (over ? 'bad' : pct >= 85 ? 'warn' : '') + '" style="margin-top:6px"><i style="width:' + pct + '%"></i></span></span>' +
          '<span class="pill ' + (over ? 'bad' : pct >= 85 ? 'warn' : 'ok') + '">' + (over ? 'تعدى الحد' : pct >= 85 ? 'قريب' : 'تمام') + '</span></div>';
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
        '<div class="field"><label>إنتاج الشهر (طن)</label><input id="meterTons" type="number" inputmode="decimal" placeholder="21.6"></div>' +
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
        (cust ? '<div class="split"><div><b class="num">' + n0(cust.limit) + '</b><i>حد الائتمان</i></div><div><b class="num">' + Math.round((cust.balance / cust.limit) * 100) + '%</b><i>من الحد</i></div></div>' : '') +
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
        '<div class="kv"><span>تكلفة التشغيل (سولار + أجور)</span><b><span class="num">' + n0(costPerTon) + '</span> ج/طن</b></div>' +
        '<div class="kv"><span>هامش الطن</span><b style="color:var(--green)"><span class="num">' + n0(p.rate - costPerTon) + '</span> ج/طن</b></div>' +
        '<div class="kv"><span>إنتاج الشهر</span><b><span class="num">' + n1(p.monthOut) + '</span> / ' + p.target + ' طن</b></div>' +
      '</div>';
  }

  function renderMore() {
    $('#s-more').innerHTML =
      '<div class="list">' +
        '<button class="li" data-go="production"><span class="ico">' + icon('chart') + '</span><span class="grow"><span class="t1">الإنتاج</span><span class="t2">الخام والناتج وتكلفة الطن</span></span></button>' +
        '<button class="li" data-go="electricity"><span class="ico">' + icon('bolt') + '</span><span class="grow"><span class="t1">الكهرباء</span><span class="t2">القراءات والاستهلاك للطن</span></span></button>' +
        '<button class="li" data-go="statement"><span class="ico">' + icon('doc') + '</span><span class="grow"><span class="t1">كشف حساب طرف</span><span class="t2">الحركة والرصيد بعدها</span></span></button>' +
        '<button class="li" data-go="print"><span class="ico">' + icon('doc') + '</span><span class="grow"><span class="t1">نماذج الطباعة</span><span class="t2">هيدر باللوجو + كشف حساب جاهز للطباعة</span></span></button>' +
        '<button class="li" data-act="notifs"><span class="ico">' + icon('bell') + '</span><span class="grow"><span class="t1">الإشعارات</span><span class="t2">' + unreadCount() + ' جديدة</span></span></button>' +
        '<button class="li" data-act="about"><span class="ico">' + icon('gear') + '</span><span class="grow"><span class="t1">عن البروتوتايب</span><span class="t2">بيانات تجريبية بس</span></span></button>' +
      '</div>' +
      '<div class="card" style="margin-top:12px"><b style="font-size:13.5px">لوحة المالك على اللاب</b>' +
      '<div class="muted" style="margin-top:6px;line-height:1.7">افتح نفس الملف على شاشة كبيرة — القائمة بتتحول لسايدبار والشاشة بتتقسم عمودين. مفيش نسخة تانية، نفس الملف.</div></div>';
  }


  function renderLogin() {
    $('#s-login').innerHTML =
      '<div class="login-wrap">' +
        '<img class="login-logo" src="assets/logo-full.png" alt="أمون بلاست — إعادة تدوير البلاستيك">' +
        '<h2>أهلًا بيك في أمون بلاست</h2>' +
        '<span class="muted">سجّل دخولك تتابع المصنع من موبايلك</span>' +
        '<div class="card">' +
          '<div class="field"><label>رقم الموبايل</label><input id="loginPhone" type="tel" inputmode="tel" value="0100 000 0000" autocomplete="username"></div>' +
          '<div class="field"><label>كلمة السر</label><input id="loginPass" type="password" value="1234" autocomplete="current-password"></div>' +
          '<button class="btn" data-act="signin">دخول</button>' +
          '<button class="btn ghost small" data-act="forgot" style="width:100%;margin-top:8px">نسيت كلمة السر؟</button>' +
        '</div>' +
        '<div class="login-foot">نسخة تجريبية ببيانات وهمية — مفيش أي حساب أو بيانات حقيقية للمصنع هنا.</div>' +
      '</div>';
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
          '<img src="assets/logo-full.png" alt="أمون بلاست">' +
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
    renderLogin(); renderPrint();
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
    DB.transactions.unshift({ id: 't' + Date.now(), date: DB.today.iso, time: 'الآن', dir: 'out', title: desc, cat: cat, party: party, amount: amount, bal: after });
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
    const nowEl = $('#meterNow'), tonsEl = $('#meterTons');
    const now = Number(nowEl && nowEl.value);
    const tons = Number(tonsEl && tonsEl.value) || DB.production.monthOut;
    if (!now || now <= DB.electricity.meter) { toast('القراية لازم تكون أكبر من آخر قراية (' + n0(DB.electricity.meter) + ').', 'warn'); return; }
    const kwh = now - DB.electricity.meter;
    DB.electricity.meter = now;
    DB.electricity.decRead = true;
    DB.electricity.readings.push({ m: 'ديسمبر', kwh: kwh, tons: tons });
    renderElectricity(); renderDashboard();
    toast('تم حفظ قراية ديسمبر: ' + n0(kwh) + ' ك.و على ' + n1(tons) + ' طن.', 'ok');
    pushNotif({ kind: 'info', icon: 'bolt', title: 'قراية العداد اتسجلت', body: 'ديسمبر: ' + n0(kwh) + ' ك.و، يعني ' + n1(kwh / tons) + ' ك.و/طن.', time: 'الآن' });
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
        DB.customers.map((c) => '<option>' + esc(c.name) + '</option>').join('') + '<option>عميل جديد</option></select></div>' +
      '<div class="field"><label>الكمية (طن)</label><input id="noTons" type="number" inputmode="decimal" step="0.1" placeholder="4"></div>' +
      '<div class="field"><label>النوع</label><select id="noType"><option>غسيل</option><option>تكسير</option><option>غسيل PE</option></select></div>' +
      '<div class="field"><label>تاريخ التسليم</label><input id="noDue" type="date" value="2026-12-08"></div>' +
      '<div class="row" style="gap:8px"><button class="btn small" data-act="saveOrder">حفظ الأمر</button>' +
      '<button class="btn ghost small" data-act="cancelOrder">إلغاء</button></div>';
    host.insertBefore(div, host.firstChild);
    div.scrollIntoView({ block: 'start' });
  }

  function saveOrder() {
    const cust = $('#noCustomer').value;
    const tons = Number($('#noTons').value);
    const type = $('#noType').value;
    const due = $('#noDue').value || '2026-12-08';
    if (!tons || tons <= 0) { toast('اكتب كمية بالطن.', 'warn'); return; }
    const id = 'WO-' + (1046 + DB.orders.filter((o) => /^WO-10/.test(o.id)).length - 4);
    DB.orders.unshift({ id: id, customer: cust, tons: tons, type: type, due: due, progress: 0, status: 'new', stage: 'انتظار', rate: 6500, notes: '' });
    renderAll(); go('orders');
    toast('تم إنشاء ' + id + ' لـ' + cust + ' — ' + n1(tons) + ' طن.', 'ok');
    pushNotif({ kind: 'info', icon: 'box', title: 'أمر شغل جديد', body: id + ' لـ' + cust + '، ' + n1(tons) + ' طن، التسليم ' + dLabel(due) + '.', time: 'الآن' });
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
    else if (act === 'expcat') { DB.ui.expenseCat = v; $$('#expCats .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.v === v))); }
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
    else if (act === 'signin') { go('dashboard'); toast('أهلًا أحمد، دخلت على حساب المصنع.', 'ok'); }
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
        'الشهر كله ' + n1(p.monthOut) + ' طن من مستهدف ' + p.target + ' — يعني ' + monthPct() + '%.',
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
        late.map((o) => '• ' + o.id + ' — ' + o.customer + '، ' + n1(o.tons) + ' طن، متأخر ' + daysWord(daysLate(o.due)) + '، التقدم ' + o.progress + '%').join('\n'),
      chips: ['أوامر الشغل كلها', 'إيه اللي محتاج مراجعة النهاردة؟', 'كشف حساب شركة النور']
    };
  }

  function answerOrders() {
    const open = openOrders();
    return {
      text: 'فيه ' + open.length + ' أوامر شغالين:\n' +
        open.map((o) => '• ' + o.id + ' — ' + o.customer + '، ' + n1(o.tons) + ' طن، ' + (o.status === 'late' ? 'متأخر ' + daysWord(daysLate(o.due)) : 'التسليم ' + o.due) + '، التقدم ' + o.progress + '%').join('\n'),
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
    const over = overLimit(), near = nearLimit();
    let t = '';
    if (over.length) t += over.map((c) => c.name + ' عدّى الحد: عليه ' + n0(c.balance) + ' والحد ' + n0(c.limit) + '.').join('\n');
    if (near.length) t += (t ? '\n' : '') + near.map((c) => c.name + ' قرب من الحد: ' + n0(c.balance) + ' من ' + n0(c.limit) + ' (' + Math.round((c.balance / c.limit) * 100) + '%).').join('\n');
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
    const late = lateOrders(), over = overLimit();
    const lines = [];
    if (late.length) lines.push('• ' + late.length + ' أوامر شغل متأخرين: ' + late.map((o) => o.id + ' (' + o.customer + ')').join('، ') + '.');
    if (over.length) lines.push('• ' + over.map((c) => c.name + ' عدّى حد الائتمان (' + n0(c.balance) + ' من ' + n0(c.limit) + ')').join('، ') + '.');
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
      text: 'الشهر ' + n1(p.monthOut) + ' طن من ' + p.target + ' طن مستهدف — ' + monthPct() + '%.\n' +
        'فاضل ' + n1(p.target - p.monthOut) + ' طن.',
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
        return '<div class="msg bot"><span class="av"><img src="assets/pharaoh-96.png" alt=""></span><div><div class="bubble">' + esc(m.text).replace(/\n/g, '<br>') + '</div>' +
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
    row.innerHTML = '<span class="av"><img src="assets/pharaoh-96.png" alt=""></span><div class="bubble typing"><i></i><i></i><i></i></div>';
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

  /* ---------------- init ---------------- */
  document.addEventListener('click', function (e) {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'chip') { sendChat(a.dataset.q); }
    else if (a.dataset.act === 'speak') {
      const i = Number(a.dataset.idx);
      const m = chat.messages[i];
      if (m) {
        if (!supportsTTS()) { note('المتصفح ده مش بيدعم قراءة النص بصوت.', true); return; }
        const wasMuted = chat.muted; chat.muted = false; speak(m.text); chat.muted = wasMuted;
      }
    }
  });

  function init() {
    renderAll();
    go('login');
    seedChat();
    $('#fabAssistant').addEventListener('click', openChat);
    $('#bellBtn').addEventListener('click', openNotifs);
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
    if (supportsTTS() && window.speechSynthesis) {
      try { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = function () {}; } catch (e) {}
    }
    window.amonApp = { DB: DB, respond: respond, go: go, bal: bal, sendChat: sendChat, openChat: openChat, toast: toast, saveExpense: saveExpense };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
