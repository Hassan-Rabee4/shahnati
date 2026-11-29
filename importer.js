/**
 * شحنتي — نموذج أولي
 * importer.js: رفع الطلبات من ملف Excel أو CSV (للتجار الذين ليس لديهم متجر إلكتروني).
 *
 * - CSV يُقرأ مباشرة بدون مكتبات.
 * - Excel (.xlsx) يُقرأ بمكتبة SheetJS التي تُحمَّل عند الحاجة فقط من cdnjs.
 * - كل صف يمر على مدقق العناوين الذكي قبل الاستيراد.
 */

const SHEETJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';

/** أسماء الأعمدة المقبولة (عربي أو إنجليزي) → اسم الحقل */
const IMPORT_COLUMNS = {
  customer: ['العميل', 'اسم العميل', 'customer', 'name'],
  phone: ['الجوال', 'رقم الجوال', 'phone', 'mobile'],
  city: ['المدينة', 'city'],
  address: ['العنوان', 'address'],
  weight: ['الوزن', 'weight'],
  cod: ['الدفع عند الاستلام', 'المبلغ', 'cod'],
};

const TEMPLATE_CSV = `العميل,الجوال,المدينة,العنوان,الوزن,الدفع عند الاستلام
خالد العمري,0551239876,الرياض,"حي الملقا، شارع أنس بن مالك، RMLA6620",2,0
منيرة السبيعي,0567781234,جدة,"حي الصفا، JSFA3318",1.5,180
بندر الشمري,0532221144,حائل,قرب مستشفى الملك خالد,3,95`;

let importPreview = [];

/* =====================================================================
 * قراءة الملفات
 * ===================================================================== */

/** قارئ CSV يدعم القيم بين علامات تنصيص وفيها فواصل */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += char;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter(r => r.some(value => value.trim()));
}

/** تحميل مكتبة SheetJS مرة واحدة عند أول ملف Excel */
function loadSheetJs() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SHEETJS_URL;
    script.onload = () => resolve(window.XLSX);
    script.onerror = () => reject(new Error('تعذر تحميل قارئ Excel'));
    document.head.appendChild(script);
  });
}

async function readFileRows(file) {
  if (/\.csv$/i.test(file.name)) return parseCsv(await file.text());
  const XLSX = await loadSheetJs();
  const workbook = XLSX.read(await file.arrayBuffer());
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  return XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' });
}

/** تحويل الصفوف إلى طلبات حسب عناوين الأعمدة */
function rowsToOrders(rows) {
  const [header, ...data] = rows;
  const indexOf = field =>
    header.findIndex(
      title =>
        IMPORT_COLUMNS[field].includes(String(title).trim().toLowerCase()) ||
        IMPORT_COLUMNS[field].includes(String(title).trim())
    );

  const columns = Object.fromEntries(
    Object.keys(IMPORT_COLUMNS).map(field => [field, indexOf(field)])
  );
  const missing = ['customer', 'city', 'weight'].filter(field => columns[field] < 0);
  if (missing.length) throw new Error('أعمدة مطلوبة غير موجودة: العميل، المدينة، الوزن');

  const value = (row, field) =>
    columns[field] >= 0 ? String(row[columns[field]] ?? '').trim() : '';
  return data
    .map(row => ({
      customer: value(row, 'customer'),
      phone: value(row, 'phone'),
      city: value(row, 'city'),
      address: value(row, 'address'),
      weight: parseFloat(value(row, 'weight')) || 1,
      cod: parseFloat(value(row, 'cod')) || 0,
    }))
    .filter(order => order.customer);
}

/* =====================================================================
 * الواجهة
 * ===================================================================== */

function showImport() {
  $('#mbody').innerHTML = `
    <div class="ch">
      <h2>رفع الطلبات من Excel</h2>
      <button class="x" data-close aria-label="إغلاق">✕</button>
    </div>
    <p class="note" style="margin:0 0 12px">الأعمدة: العميل، الجوال، المدينة، العنوان، الوزن، الدفع عند الاستلام</p>
    <label class="drop">
      <input type="file" id="importFile" accept=".csv,.xlsx,.xls">
      <b>اختر ملف Excel أو CSV</b>
      <small>أو اسحبه وأفلته هنا</small>
    </label>
    <div class="row" style="margin-top:10px">
      <button id="importSample">جرّب بملف تجريبي</button>
      <button id="copyTemplate">نسخ القالب</button>
    </div>
    <div id="importResult"></div>`;
  openModal();
}

function showImportPreview(parsed) {
  importPreview = parsed;
  const withIssues = parsed.filter(hasAddressIssues).length;

  $('#importResult').innerHTML = `
    <div class="ch" style="margin:16px 0 8px">
      <h2>${parsed.length} طلب جاهز</h2>
      ${withIssues ? `<span class="tag w">⚠ ${withIssues} بعنوان ناقص</span>` : '<span class="tag">✓ كل العناوين سليمة</span>'}
    </div>
    <div class="scroll">
      <table class="dbt">
        <thead><tr><th>العميل</th><th>المدينة</th><th>الوزن</th><th>التحصيل</th><th>العنوان</th></tr></thead>
        <tbody>${parsed
          .map(
            order => `
          <tr>
            <td>${escapeHtml(order.customer)}</td>
            <td>${escapeHtml(order.city)}</td>
            <td class="n">${order.weight} كجم</td>
            <td class="n">${order.cod ? formatSar(order.cod) : '—'}</td>
            <td>${hasAddressIssues(order) ? '<span class="tag w">ناقص</span>' : '<span class="tag">سليم</span>'}</td>
          </tr>`
          )
          .join('')}
        </tbody>
      </table>
    </div>
    <button class="pri" id="confirmImport" style="width:100%;margin-top:12px">استيراد ${parsed.length} طلب</button>`;
}

function showImportError(message) {
  $('#importResult').innerHTML = `<div class="warn">${escapeHtml(message)}</div>`;
}

async function handleImportFile(file) {
  if (!file) return;
  try {
    showImportPreview(rowsToOrders(await readFileRows(file)));
  } catch (error) {
    showImportError(error.message + '. جرّب ملف CSV.');
  }
}

function importSample() {
  showImportPreview(rowsToOrders(parseCsv(TEMPLATE_CSV)));
}

async function copyTemplate() {
  try {
    await navigator.clipboard.writeText(TEMPLATE_CSV);
    toast('نُسخ القالب، الصقه في Excel أو ملف CSV');
  } catch {
    toast('المتصفح منع النسخ');
  }
}

function confirmImport() {
  let nextId = 10490 + orders.length;
  importPreview.forEach(order => orders.push({ id: '#' + nextId++, source: 'Excel', ...order }));
  toast(`استُوردت ${importPreview.length} طلبات`);
  importPreview = [];
  closeModal();
  refreshDashboard();
}

/* سحب وإفلات الملف على منطقة الرفع */
document.addEventListener('dragover', event => {
  if (event.target.closest?.('.drop')) event.preventDefault();
});
document.addEventListener('drop', event => {
  if (!event.target.closest?.('.drop')) return;
  event.preventDefault();
  handleImportFile(event.dataTransfer.files[0]);
});
