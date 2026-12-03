/**
 * Shared print, Excel-sheet export, history filtering, and workshop blank Job Order utilities.
 */

export const HISTORY_SPECIALTY_FILTERS = [
  { key: "all", label: "كل التخصصات", keywords: [] },
  {
    key: "electrical",
    label: "كهرباء",
    keywords: ["كهرب", "ضفير", "بطاري", "دينامو", "مارش", "سلف", "انوار", "أنوار", "نور", "لمب", "فيوز", "حساس", "كمبيوتر", "كشف اعطال", "كشف أعطال", "abs", "obd", "شحن"]
  },
  {
    key: "mechanics",
    label: "ميكانيكا",
    keywords: ["ميكانيك", "محرك", "موتور", "فرامل", "تيل", "طنابير", "سير", "بوجيه", "دبرياج", "كلاتش", "فتيس", "جير", "طلمب", "ردياتير", "تبريد", "جوان", "وش سلندر"]
  },
  {
    key: "suspension",
    label: "عفشة وزوايا",
    keywords: ["عفش", "زوايا", "ترصيص", "مساعد", "مقص", "بيض", "كاوتش", "إطار", "اطار", "دركسيون", "بارة", "بارا", "كبالن", "كوبلن", "رولمان", "بلي"]
  },
  {
    key: "oils",
    label: "زيوت وصيانة دورية",
    keywords: ["زيت", "زيوت", "فلتر", "فلاتر", "تشحيم", "شحم", "صيانة دوري", "صيانه دوري", "سوائل"]
  },
  {
    key: "ac",
    label: "تكييف",
    keywords: ["تكييف", "فريون", "كمبروسر", "سربنتين", "ثلاج", "r134"]
  },
  {
    key: "external",
    label: "سمكرة / خارجية",
    keywords: ["خارج", "مخرط", "خراط", "سمكر", "دهان", "دوكو", "لحام", "تلميع", "غسيل"]
  }
];

export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeSearchText(text) {
  if (!text) return "";
  return String(text)
    .toLowerCase()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

function collectVisitSearchableText(visit) {
  const parts = [];
  if (visit.jobNumber) parts.push(visit.jobNumber);
  if (visit.customerName) parts.push(visit.customerName);
  if (visit.carPlate) parts.push(visit.carPlate);
  if (visit.carModel) parts.push(visit.carModel);
  if (visit.notes) parts.push(visit.notes);
  if (visit.rawImportedText) parts.push(visit.rawImportedText);

  if (Array.isArray(visit.services)) {
    for (const s of visit.services) {
      if (s?.serviceName) parts.push(s.serviceName);
      if (s?.category) parts.push(s.category);
      if (s?.notes) parts.push(s.notes);
    }
  }
  if (Array.isArray(visit.products)) {
    for (const p of visit.products) {
      if (p?.productName) parts.push(p.productName);
      if (p?.notes) parts.push(p.notes);
    }
  }
  return normalizeSearchText(parts.join(" "));
}

/**
 * Filters a sorted-descending list of visits by source, specialty, keyword search,
 * and slices to the last N matching visits when lastNVisits > 0.
 */
export function filterVisitsHistory(visits, { sourceFilter = "all", specialtyKey = "all", searchTerm = "", lastNVisits = 0 } = {}) {
  let list = Array.isArray(visits) ? [...visits] : [];

  if (sourceFilter === "system") {
    list = list.filter(v => !v.isHistorical);
  } else if (sourceFilter === "imported") {
    list = list.filter(v => v.isHistorical);
  }

  if (specialtyKey && specialtyKey !== "all") {
    const preset = HISTORY_SPECIALTY_FILTERS.find(f => f.key === specialtyKey);
    if (preset && preset.keywords.length) {
      const normalizedKeywords = preset.keywords.map(normalizeSearchText);
      list = list.filter(v => {
        const hay = collectVisitSearchableText(v);
        return normalizedKeywords.some(kw => hay.includes(kw));
      });
    }
  }

  if (searchTerm && searchTerm.trim()) {
    const q = normalizeSearchText(searchTerm.trim());
    list = list.filter(v => collectVisitSearchableText(v).includes(q));
  }

  // Ensure newest visits appear first before slicing Last N
  list.sort((a, b) => {
    const da = new Date(a.date || a.closedDate || a.insertDate || 0).getTime();
    const db = new Date(b.date || b.closedDate || b.insertDate || 0).getTime();
    return db - da;
  });

  const n = Number(lastNVisits) || 0;
  if (n > 0) {
    list = list.slice(0, n);
  }

  return list;
}

/**
 * Prints standalone HTML cleanly using a hidden iframe (with popup fallback),
 * avoiding SPA scroll clipping and @media print visibility bugs.
 */
export function printHtmlDocument(html, title = "طباعة المستند") {
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "1px";
  iframe.style.height = "1px";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const cleanup = () => {
    setTimeout(() => {
      try {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      } catch (_) {}
    }, 60000);
  };

  try {
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) throw new Error("No iframe document");

    doc.open();
    doc.write(html);
    doc.close();
    doc.title = title;

    let printed = false;
    const doPrint = () => {
      if (printed) return;
      printed = true;
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (_) {
        const win = window.open("", "_blank");
        if (win) {
          win.document.open();
          win.document.write(html);
          win.document.close();
          win.focus();
          setTimeout(() => {
            try { win.print(); } catch (__) {}
          }, 300);
        }
      }
      cleanup();
    };

    iframe.onload = () => setTimeout(doPrint, 250);
    setTimeout(doPrint, 600);
  } catch (_) {
    cleanup();
    const win = window.open("", "_blank");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => {
        try { win.print(); } catch (__) {}
      }, 300);
    }
  }
}

/**
 * Downloads an HTML-based spreadsheet as an .xls file that opens natively in Microsoft Excel
 * with full borders, Arabic RTL layout, and A4 print styling.
 */
export function downloadExcelHtml(filename, html) {
  const safeName = filename.endsWith(".xls") ? filename : `${filename}.xls`;
  const excelWrapped = `\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>JobOrder</x:Name><x:WorksheetOptions><x:DisplayRightToLeft/><x:Print><x:ValidPrinterInfo/><x:PaperSizeIndex>9</x:PaperSizeIndex></x:Print></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
</head>
${html.replace(/^[\s\S]*?<body/i, "<body")}`;

  const blob = new Blob([excelWrapped], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/**
 * Builds the printable A4 report HTML for Client / Vehicle service history.
 */
export function buildHistoryPrintHtml({
  branchName = "Car Clinic",
  title = "سجل صيانة وتاريخ المركبة",
  vehicle = null,
  client = null,
  visits = [],
  filterSummary = ""
}) {
  const formatVisitDate = (d) => {
    if (!d) return "—";
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return escapeHtml(d);
    return dt.toLocaleDateString("ar-EG", { year: "numeric", month: "2-digit", day: "2-digit" });
  };

  const totalAmount = visits.reduce((sum, v) => sum + (Number(v.amount ?? v.totalAmount) || 0), 0);

  const rowsHtml = visits.length
    ? visits.map((v, idx) => {
        const servicesText = (v.services || [])
          .map(s => escapeHtml(s.serviceName) + (s.notes ? ` <span style="color:#64748b">(${escapeHtml(s.notes)})</span>` : ""))
          .join("<br/>");
        const productsText = (v.products || [])
          .map(p => `${escapeHtml(p.productName)}${p.quantity > 1 ? ` × ${p.quantity}` : ""}`)
          .join("<br/>");
        const notesText = [v.notes, v.isHistorical && v.rawImportedText ? `يومية: ${v.rawImportedText}` : ""]
          .filter(Boolean)
          .map(escapeHtml)
          .join("<br/>");

        return `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td style="font-family:monospace;white-space:nowrap;">${formatVisitDate(v.date || v.closedDate || v.insertDate)}</td>
            <td style="font-family:monospace;font-weight:bold;">#${escapeHtml(v.jobNumber || v.id)}</td>
            ${!vehicle ? `<td style="font-family:monospace;">${escapeHtml(v.carPlate || "—")}<div style="font-size:10px;color:#64748b;font-family:sans-serif;">${escapeHtml(v.carModel || "")}</div></td>` : ""}
            <td style="text-align:center;font-family:monospace;">${v.odometer ? Number(v.odometer).toLocaleString() + " كم" : "—"}</td>
            <td>${servicesText || "—"}</td>
            <td>${productsText || "—"}</td>
            <td>${notesText || "—"}</td>
            <td style="text-align:left;font-family:monospace;font-weight:bold;">${(Number(v.amount ?? v.totalAmount) || 0).toLocaleString()} ج.م</td>
          </tr>`;
      }).join("")
    : `<tr><td colspan="${vehicle ? 8 : 9}" style="text-align:center;padding:24px;color:#64748b;">لا توجد زيارات مطابقة للتصفية المحددة</td></tr>`;

  const clientName = vehicle?.clientName || client?.name || visits[0]?.customerName || "—";
  const clientPhone = vehicle?.clientPhone || client?.phone || visits[0]?.customerPhone || "—";

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
    color: #0f172a;
    margin: 0;
    padding: 0;
    font-size: 12px;
    line-height: 1.45;
    background: #fff;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid #0f172a;
    padding-bottom: 10px;
    margin-bottom: 12px;
  }
  .brand { font-size: 18px; font-weight: 800; }
  .doc-title { font-size: 15px; font-weight: 800; text-align: center; }
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px 16px;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 10px 12px;
    margin-bottom: 10px;
    font-size: 11.5px;
  }
  .filter-banner {
    background: #fefce8;
    border: 1px solid #fde047;
    border-radius: 6px;
    padding: 6px 10px;
    margin-bottom: 10px;
    font-size: 11px;
    font-weight: 700;
    color: #854d0e;
  }
  table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 11px; }
  th {
    background: #1e293b;
    color: #fff;
    padding: 7px 6px;
    border: 1px solid #1e293b;
    text-align: right;
    font-weight: 700;
  }
  td {
    border: 1px solid #cbd5e1;
    padding: 6px;
    vertical-align: top;
  }
  tr:nth-child(even) td { background: #f8fafc; }
  .summary {
    display: flex;
    justify-content: space-between;
    font-weight: 800;
    font-size: 12px;
    border-top: 2px solid #0f172a;
    padding-top: 8px;
  }
  .footer {
    margin-top: 16px;
    font-size: 10px;
    color: #64748b;
    display: flex;
    justify-content: space-between;
  }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">${escapeHtml(branchName)}</div>
    <div class="doc-title">${escapeHtml(title)}</div>
    <div style="font-size:11px;color:#475569;">تاريخ الطباعة: ${new Date().toLocaleDateString("ar-EG")}</div>
  </div>

  <div class="meta-grid">
    <div><strong>العميل:</strong> ${escapeHtml(clientName)}</div>
    <div><strong>الهاتف:</strong> <span dir="ltr">${escapeHtml(clientPhone)}</span></div>
    <div><strong>عدد الزيارات المعروضة:</strong> ${visits.length}</div>
    ${vehicle ? `
      <div><strong>رقم اللوحة:</strong> <span style="font-family:monospace;font-weight:800;">${escapeHtml(vehicle.plateNumber || "—")}</span></div>
      <div><strong>السيارة:</strong> ${escapeHtml([vehicle.brand, vehicle.model, vehicle.year].filter(Boolean).join(" ") || "—")}</div>
      <div><strong>آخر عداد:</strong> ${(vehicle.currentMileage || 0).toLocaleString()} كم</div>
    ` : ""}
  </div>

  ${filterSummary ? `<div class="filter-banner">تصفية التقرير: ${escapeHtml(filterSummary)}</div>` : ""}

  <table>
    <thead>
      <tr>
        <th style="width:28px;text-align:center;">#</th>
        <th style="width:80px;">التاريخ</th>
        <th style="width:90px;">رقم الأمر</th>
        ${!vehicle ? `<th style="width:95px;">السيارة</th>` : ""}
        <th style="width:72px;text-align:center;">العداد</th>
        <th>الأعمال والصيانة</th>
        <th>قطع الغيار والزيوت</th>
        <th>ملاحظات</th>
        <th style="width:82px;text-align:left;">الإجمالي</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="summary">
    <span>إجمالي الزيارات المطبوعة: ${visits.length} زيارة</span>
    <span>إجمالي التكلفة: ${totalAmount.toLocaleString()} ج.م</span>
  </div>

  <div class="footer">
    <span>${escapeHtml(branchName)}</span>
    <span>Page 1 of 1</span>
  </div>
</body>
</html>`;
}

/**
 * Generates the blank Workshop Job Order sheet matching the workshop Excel layout
 * so technicians/engineers can write spare parts, quantities, faults, and recommendations by hand.
 */
export function buildBlankJobOrderHtml({
  branchName = "Car Clinic",
  jobNumber = "",
  invNumber = "",
  clientCode = "",
  clientName = "",
  brand = "",
  model = "",
  year = "",
  plateNumber = "",
  odometer = "",
  color = "",
  complaint = "",
  initialDiagnosis = "",
  rowCount = 16
}) {
  const safeRows = Math.max(8, Math.min(30, Number(rowCount) || 16));
  const now = new Date();
  const formattedDate = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  let emptyPartRows = "";
  for (let i = 0; i < safeRows; i++) {
    emptyPartRows += `
      <tr>
        <td style="height:24px;"></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
      </tr>`;
  }

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>Job Order ${escapeHtml(jobNumber || clientName || "")}</title>
<style>
  @page { size: A4 portrait; margin: 10mm 12mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
    color: #000;
    background: #fff;
    margin: 0;
    padding: 0;
    font-size: 12px;
    line-height: 1.4;
  }
  .top-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 10px;
    direction: ltr;
  }
  .workshop-brand {
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.3px;
    min-width: 170px;
    text-align: left;
  }
  .doc-heading {
    font-size: 21px;
    font-weight: 800;
    text-decoration: underline;
    text-align: center;
    padding-top: 6px;
  }
  .job-inv-box {
    min-width: 170px;
    text-align: left;
    font-size: 11.5px;
    font-weight: 700;
    line-height: 1.8;
  }
  .meta-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 8px;
    direction: rtl;
  }
  .meta-table td {
    padding: 2px 6px;
    font-size: 12px;
    font-weight: 700;
    vertical-align: middle;
  }
  .meta-val {
    font-weight: 600;
    padding-right: 6px;
    font-size: 12.5px;
  }
  .notes-block {
    margin: 6px 0 12px 0;
    font-size: 12.5px;
    font-weight: 700;
    direction: rtl;
  }
  .notes-line {
    min-height: 22px;
    margin-bottom: 6px;
    border-bottom: 1px dotted #cbd5e1;
    padding-bottom: 2px;
  }
  .grid-table {
    width: 100%;
    border-collapse: collapse;
    direction: rtl;
    margin-bottom: 14px;
  }
  .grid-table th, .grid-table td {
    border: 1px solid #000;
    padding: 4px 6px;
    font-size: 12px;
  }
  .grid-table th {
    background: #f3f4f6;
    font-weight: 800;
    text-align: center;
    height: 26px;
  }
  .rec-label {
    font-size: 12.5px;
    font-weight: 800;
    text-decoration: underline;
    margin-bottom: 28px;
    direction: rtl;
  }
  .tech-table {
    width: 78%;
    margin: 0 auto 22px auto;
    border-collapse: collapse;
    direction: rtl;
  }
  .tech-table th, .tech-table td {
    border: 1px solid #000;
    padding: 4px 8px;
    font-size: 12px;
  }
  .tech-table th {
    background: #f3f4f6;
    font-weight: 800;
    text-align: center;
    height: 24px;
  }
  .tech-table td {
    height: 24px;
  }
  .page-footer {
    display: flex;
    justify-content: space-between;
    font-size: 10.5px;
    color: #111;
    margin-top: 10px;
    direction: ltr;
  }
</style>
</head>
<body>
  <div class="top-header">
    <div class="workshop-brand">${escapeHtml(branchName || "Car Clinic")}</div>
    <div class="doc-heading">Job Order</div>
    <div class="job-inv-box">
      <div>JOB NO. &nbsp;&nbsp; <span style="font-family:monospace;">${escapeHtml(jobNumber)}</span></div>
      <div>INV NO. &nbsp;&nbsp;&nbsp; <span style="font-family:monospace;">${escapeHtml(invNumber)}</span></div>
    </div>
  </div>

  <table class="meta-table">
    <tr>
      <td style="width:36%;">CODE : <span class="meta-val" style="font-family:monospace;">${escapeHtml(clientCode)}</span></td>
      <td style="width:32%;"></td>
      <td style="width:32%;"></td>
    </tr>
    <tr>
      <td>الاسم :- <span class="meta-val">${escapeHtml(clientName)}</span></td>
      <td></td>
      <td></td>
    </tr>
    <tr>
      <td>الماركة :- <span class="meta-val">${escapeHtml(brand)}</span></td>
      <td></td>
      <td>الموديل :- <span class="meta-val">${escapeHtml(model)}</span></td>
    </tr>
    <tr>
      <td>سنة الصنع :- <span class="meta-val" style="font-family:monospace;">${escapeHtml(year)}</span></td>
      <td>رقم اللوحات :- <span class="meta-val" style="font-family:monospace;">${escapeHtml(plateNumber)}</span></td>
      <td>قراءة العداد :- <span class="meta-val" style="font-family:monospace;">${odometer ? escapeHtml(Number(odometer).toLocaleString()) : ""}</span></td>
    </tr>
    <tr>
      <td></td>
      <td></td>
      <td>اللون:- <span class="meta-val">${escapeHtml(color)}</span></td>
    </tr>
  </table>

  <div class="notes-block">
    <div class="notes-line"><span style="text-decoration:underline;">شكوى العميل :-</span> <span style="font-weight:500;">${escapeHtml(complaint)}</span></div>
    <div class="notes-line"><span style="text-decoration:underline;">التشخيص المبدئي :-</span> <span style="font-weight:500;">${escapeHtml(initialDiagnosis)}</span></div>
  </div>

  <table class="grid-table">
    <thead>
      <tr>
        <th style="width:7%;">ID</th>
        <th style="width:37%;">قطع غيار</th>
        <th style="width:9%;">الوحدة</th>
        <th style="width:10%;">السعر</th>
        <th style="width:11%;">الاجمالي</th>
        <th style="width:22%;">ملاحظات</th>
        <th style="width:4%;">D</th>
      </tr>
    </thead>
    <tbody>
      ${emptyPartRows}
    </tbody>
  </table>

  <div class="rec-label">توصيـــــــــــــــات :-</div>

  <table class="tech-table">
    <thead>
      <tr>
        <th style="width:42%;">اسم الفني</th>
        <th style="width:58%;">الاعطال</th>
      </tr>
    </thead>
    <tbody>
      <tr><td></td><td></td></tr>
      <tr><td></td><td></td></tr>
      <tr><td></td><td></td></tr>
    </tbody>
  </table>

  <div class="page-footer">
    <span>${escapeHtml(formattedDate)}</span>
    <span>Page 1 of 1</span>
  </div>
</body>
</html>`;
}
