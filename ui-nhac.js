/* Lịch Pháp © 2026 Lê Lệnh Bắc. Bảo lưu mọi quyền. Bản chính thức, miễn phí: https://lelenhbac1974hn-web.github.io/lich-phap/ — cấm đưa lên chợ ứng dụng, bán hay phát hành lại khi chưa được phép (xem LICENSE). */
/* GIAO DIỆN — NHẮC: biểu tượng, Ngày lặp lại (giỗ, sinh nhật, kỷ niệm), Nhắc việc, hiểu câu tiếng Việt, thông báo tạm, nhắc đúng giờ.
   Giao diện chia nhiều tệp, nạp theo thứ tự trong index.html: ui-chung → ui-to-lich → ui-gio-thang → ui-sao → ui-nhac → ui-khoi-dong.
   Các tệp dùng chung tên khai báo ở mức ngoài cùng (hằng, hàm, trạng thái st); chỉ ui-khoi-dong.js gắn sự kiện chung và vẽ lần đầu. */
"use strict";

/* ── Biểu tượng: bộ vẽ sẵn trong bieu-tuong.js, tự chọn theo nội dung hoặc người dùng chọn ── */
const BTU = window.BieuTuong;
const chonBieu = (ten, loai, daChon) => BTU.svg(BTU.chon(ten, loai, daChon));
const bieuHopLe = b => typeof b === "string" && BTU.BT[b] ? b : "";
function veChonBieu(id) {
  $(id).innerHTML = `<button type="button" class="cb-tu chon" data-bieu="" title="Tự chọn theo nội dung">Tự động</button>` +
    BTU.ds.map(k => `<button type="button" data-bieu="${k}" title="${BTU.BT[k].ten}" aria-label="${BTU.BT[k].ten}">${BTU.svg(k)}</button>`).join("");
  $(id).addEventListener("click", e => { const b = e.target.closest("[data-bieu]"); if (b) datBieu(id, b.dataset.bieu); });
}
function datBieu(id, k) { $(id).querySelectorAll("[data-bieu]").forEach(b => b.classList.toggle("chon", b.dataset.bieu === (k || ""))); }
const docBieu = id => ($(id).querySelector(".chon") || { dataset: { bieu: "" } }).dataset.bieu;

/* ═════════ TỜ SOẠN (Nhắc việc, Ngày lặp lại) ═════════
   Một tờ giấy trượt lên che danh sách; mỗi trường là một dòng kẻ của trang sổ. Ngày, giờ, loại… chọn bằng lịch nhỏ,
   lưới số và chip của app — không bật bảng chọn ngày/giờ hay hộp chọn của hệ điều hành. Giá trị vẫn nằm trong các ô ẩn
   (v-ngay, v-gio, v-lap, n-loai, n-ngay, n-thang, n-truoc) để phần hiểu câu và lưu dữ liệu giữ nguyên. */
function dungSoan() {
  if ($("sx-nen")) return;
  const nen = document.createElement("div");
  nen.className = "sx-nen"; nen.id = "sx-nen";
  document.body.append(nen, $("f-viec"), $("f-nhac"));
  nen.addEventListener("click", dongSoanDangMo);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("dang-soan")) dongSoanDangMo(); });
}
function hienSoan(id, mo) {
  $(id).classList.toggle("mo", mo);
  document.body.classList.toggle("dang-soan", !!document.querySelector(".tam-soan.mo"));
  if (mo) $(id).querySelector(".sx-than").scrollTop = 0;
}
function dongSoanDangMo() {
  if ($("f-viec").classList.contains("mo")) { dongFormViec(); veViec(); }
  if ($("f-nhac").classList.contains("mo")) { xoaForm(); veNhac(); }
}
const chip = (chon, attr, chu) => `<button type="button" class="c${chon ? " chon" : ""}" ${attr}>${chu}</button>`;
/* Lịch nhỏ của app: một tháng, mỗi ô có ngày âm; hôm nay vòng vàng, ngày chọn tô màu chính */
function lichNho(jdChon, xem) {
  const dau = jdFromDate(1, xem.mm, xem.yy), soNgay = jdFromDate(1, xem.mm === 12 ? 1 : xem.mm + 1, xem.mm === 12 ? xem.yy + 1 : xem.yy) - dau;
  const lech = (thuCuaJd(dau) + 6) % 7, hom = jdHomNay();
  let o = "";
  for (let k = 0; k < Math.ceil((lech + soNgay) / 7) * 7; k++) {
    const j = dau - lech + k, t = ttNgay(j), ngoai = t.mm !== xem.mm;
    const lop = [ngoai ? "ngoai" : "", j === hom ? "hn" : "", j === jdChon ? "chon" : "", thuCuaJd(j) === 0 ? "cn" : ""].filter(Boolean).join(" ");
    o += `<button type="button" class="${lop}" data-ln-jd="${j}" aria-label="${nhanNgay(j, true)} · ${nhanAm(j)}"><b>${t.dd}</b><small>${t.am.day === 1 ? `1/${t.am.month}` : t.am.day}</small></button>`;
  }
  return `<div class="ln-dau"><button type="button" data-ln-thang="-1" aria-label="Tháng trước">‹</button><b>Tháng ${xem.mm} · ${xem.yy}</b><button type="button" data-ln-thang="1" aria-label="Tháng sau">›</button></div>
    <div class="ln-luoi">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((t, i) => `<i${i === 6 ? ' class="cn"' : ""}>${t}</i>`).join("")}${o}</div>`;
}
/* Lưới giờ 24 tiếng và phút */
const PHUT = [0, 10, 15, 20, 30, 45];
function luoiGio(gio) {
  const [h, p] = gio ? gio.split(":").map(Number) : [null, null];
  return `<p>Giờ</p><div class="lg lg-gio">${[...Array(24)].map((_, i) => `<button type="button" class="${i === h ? "chon" : ""}" data-lg-h="${i}">${hai(i)}</button>`).join("")}</div>
    <label>Nhập giờ và phút <input id="v-gio-tay" type="time" value="${gio || ""}" step="60"></label>
    <p>Phút</p><div class="lg lg-phut">${PHUT.map(x => `<button type="button" class="${x === p ? "chon" : ""}" data-lg-p="${x}">${hai(x)}</button>`).join("")}</div>
    ${gio ? `<button type="button" class="sx-lien" data-lg-bo>${ic("huy")}Không nhắc giờ</button>` : ""}`;
}

/* ═════════ NHẮC NGÀY LẶP LẠI ═════════ */
const KHOA_NHAC = "lichphap:nhac";
const LOAI = {
  gio: { ten: "Ngày giỗ", lich: "am", nam: "Năm mất", dem: k => `Giỗ năm thứ ${k}` },
  sinhnhat: { ten: "Sinh nhật", lich: "duong", nam: "Năm sinh", dem: k => `Tròn ${k} tuổi` },
  sukien: { ten: "Sự kiện", lich: "duong", nam: "Năm bắt đầu", dem: k => `Năm thứ ${k}` },
  sukienam: { ten: "Sự kiện âm lịch", lich: "am", nam: "Năm bắt đầu", dem: k => `Năm thứ ${k}` }
};
const NGAY_TOI_DA = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const soNguyen = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
function hopLe(n) {
  return n && typeof n.ten === "string" && n.ten.trim() && LOAI[n.loai] &&
    soNguyen(n.thang, 1, 12) &&
    soNguyen(n.ngay, 1, LOAI[n.loai].lich === "am" ? 30 : NGAY_TOI_DA[n.thang - 1]) &&
    (n.nam == null || soNguyen(n.nam, 1800, 2199));
}
function chuanHoa(n) {
  return {
    id: typeof n.id === "string" && n.id ? n.id : `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    ten: n.ten.trim().slice(0, 80), loai: n.loai, ngay: n.ngay, thang: n.thang,
    nam: n.nam == null ? null : n.nam,
    truoc: soNguyen(n.truoc, 0, 60) ? n.truoc : 3,
    ghi: typeof n.ghi === "string" ? n.ghi.trim().slice(0, 160) : "",
    bieu: bieuHopLe(n.bieu)
  };
}
const banTho = new WeakMap();
function hienNhac(x) { const a = chuanHoa(x); banTho.set(a,x); return a; }
function hienViec(x) { const a = chuanViec(x); banTho.set(a,x); return a; }
function docNhac() {
  try {
    const a = JSON.parse(docChon(KHOA_NHAC) || "[]");
    return Array.isArray(a) ? a.filter(hopLe).map(hienNhac) : [];
  } catch (e) { return []; }
}
let nhac = docNhac(), dangSua = null, nhacChon = null;
let nhacGoc = null;

/* Thông tin âm – dương của một ngày, có nhớ đệm */
const demNgay = new Map();
function ttNgay(j) {
  let t = demNgay.get(j);
  if (!t) {
    if (demNgay.size > 3000) demNgay.clear();
    const [dd, mm, yy] = jdToDate(j);
    t = { j, dd, mm, yy, am: amCuaJd(j) };
    demNgay.set(j, t);
  }
  return t;
}
/* Ngày j có trúng lời nhắc n không.
   – Âm lịch: bỏ qua tháng nhuận; ngày 30 gặp tháng thiếu thì lấy ngày 29 (ngày cuối tháng).
   – Dương lịch: 29/2 gặp năm không nhuận thì lấy 28/2. */
function khopNhac(n, t) {
  if (LOAI[n.loai].lich === "duong") {
    if (t.mm !== n.thang) return false;
    if (t.dd === n.ngay) return true;
    return n.ngay === 29 && n.thang === 2 && t.dd === 28 && ttNgay(t.j + 1).dd === 1;
  }
  if (t.am.leap || t.am.month !== n.thang) return false;
  if (t.am.day === n.ngay) return true;
  return n.ngay === 30 && t.am.day === 29 && ttNgay(t.j + 1).am.day === 1;
}
const nhacCuaNgay = j => { const t = ttNgay(j); return nhac.filter(n => khopNhac(n, t)); };
function lanToi(n, tu) {
  for (let k = 0; k < 400; k++) if (khopNhac(n, ttNgay(tu + k))) return tu + k;
  return null;
}
function soNam(n, j) {
  if (n.nam == null) return null;
  const t = ttNgay(j), k = (LOAI[n.loai].lich === "duong" ? t.yy : t.am.year) - n.nam;
  return k > 0 ? LOAI[n.loai].dem(k) : null;
}
const ngayGoc = n => `${n.ngay}/${n.thang} ${LOAI[n.loai].lich === "am" ? "âm lịch" : "dương lịch"}`;

/* ── Khuôn dòng danh sách dùng chung (luật giao diện 5, 6): biểu tượng · tên · dòng phụ · một nhãn phải.
   Chạm dòng hoặc nhấn Enter để mở chi tiết. */
function dongSo(o) {
  return `<li class="dong-so${o.sang ? " sang" : ""}${o.lop ? " " + o.lop : ""}" ${o.attr} tabindex="0" aria-selected="${!!o.sang}">
    <button type="button" class="ds-bieu ds-mo" data-mo aria-label="Mở chi tiết: ${esc(o.ten)}">${o.bieu}</button>
    <span class="ds-nd"><b>${esc(o.ten)}</b>${o.phu ? `<small>${o.phu}</small>` : ""}</span>
    ${o.dem ? `<span class="ds-dem${o.demLop ? " " + o.demLop : ""}">${o.dem}</span>` : ""}</li>`;
}
/* Nút có biểu tượng trước chữ (luật giao diện 4) */
const nutBt = (bt, chu, them) => `<button type="button" ${them || ""}>${ic(bt)}<span>${chu}</span></button>`;
/* Tấm trượt chi tiết một mục: tiêu đề, ngày, các dòng, ghi chú, hàng nút */
function moTamCT(o) {
  const el = moTam(`<div class="tam-ct">
    <div class="ct-dau"><span class="ds-bieu" aria-hidden="true">${o.bieu}</span><h3>${esc(o.ten)}</h3></div>
    ${o.ngay ? `<p class="ct-ngay">${o.ngay}</p>` : ""}
    ${o.dong.filter(Boolean).map(d => `<p>${d}</p>`).join("")}
    ${o.ghi ? `<p class="ct-ghi">${ic("ghiChu")}<span>${esc(o.ghi).replace(/\n/g, "<br>")}</span></p>` : `<p class="ct-rong">Chưa có ghi chú</p>`}
    <div class="ct-nut">${o.nut}</div></div>`, "lop-ct");
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-ct]");
    if (b) o.lam(b.dataset.ct);
    else if (e.target.closest("[data-jd]")) dongTam(); // "Xem tờ lịch": bộ xử lý chung mở ngày, ở đây chỉ đóng tấm
  });
  return el;
}
function sapToi() {
  const hom = jdHomNay();
  return nhac.map(n => { const j = lanToi(n, hom); return { n, j, con: j == null ? 9999 : j - hom }; })
    .sort((a, b) => a.con - b.con || a.n.ten.localeCompare(b.n.ten, "vi"));
}

function veNhac() {
  const ds = sapToi();
  const dem = $("dem-nhac");
  dem.hidden = !nhac.length; dem.textContent = nhac.length;
  const soGan = ds.filter(x => x.j != null && x.con <= x.n.truoc).length;
  $("dem-lap").hidden = !soGan; $("dem-lap").textContent = soGan;
  if (nhacChon && !nhac.some(x => x.id === nhacChon)) nhacChon = null;
  /* Một dải liền, ngày tới sớm nhất lên đầu; phân loại bằng biểu tượng, không tô nền theo loại */
  $("ds-nhac").innerHTML = ds.length ? `<ul class="ds-so">${ds.map(({ n, j, con }) => {
    const dn = j == null ? null : soNam(n, j);
    const phu = [j == null ? "" : nhanNgay(j), LOAI[n.loai].lich === "am" ? `${n.ngay}/${n.thang} âm` : "", dn ? chuThuong(dn) : ""].filter(Boolean).join(" · ");
    return dongSo({ attr: `data-chon="${esc(n.id)}"`, sang: nhacChon === n.id, bieu: chonBieu(n.ten, n.loai, n.bieu), ten: n.ten, phu,
      dem: con > 999 ? "—" : chuDem(con), demLop: con <= n.truoc ? "gan" : "" });
  }).join("")}</ul>` : `<div class="nhac-trong"><b>Chưa có ngày lặp lại nào</b>Bấm “Thêm” rồi gõ một câu, ví dụ “Giỗ bố 20/10 âm”. Ngày sắp đến sẽ hiện trên tờ lịch và lịch tháng.</div>`;
}
/* Tấm chi tiết một ngày lặp lại: Sửa · Xoá (xoá có Hoàn tác) · Xem tờ lịch ngày đó */
function moTamNhac(n) {
  const hom = jdHomNay(), j = lanToi(n, hom), dn = j == null ? null : soNam(n, j);
  moTamCT({
    bieu: chonBieu(n.ten, n.loai, n.bieu), ten: n.ten, ghi: n.ghi,
    ngay: j == null ? "" : `${nhanNgay(j, true)} · ${nhanAm(j)}`,
    dong: [`${LOAI[n.loai].ten} · hằng năm ngày ${ngayGoc(n)}${dn ? ` · ${chuThuong(dn)}` : ""}`,
      j == null ? "" : `${chuDem(j - hom)} · ${n.truoc ? `nhắc trước ${n.truoc} ngày` : "nhắc đúng ngày"}`],
    nut: (j == null ? "" : nutBt("homNay", "Xem tờ lịch", `class="ct-chu" data-jd="${j}"`)) +
      nutBt("sua", "Sửa", `class="ct-chu" data-ct="sua"`) + nutBt("xoa", "Xoá", `class="ct-chu ct-xoa" data-ct="xoa"`),
    lam: k => {
      dongTam();
      if (k === "sua") { napForm(n); veNhac(); return; }
      return xoaMuc(KHOA_NHAC, [n], `Đã xoá “${esc(n.ten)}”`);
    }
  });
}

/* ── Khung nhập ── */
/* Ngày giỗ (ngày mất) và sinh nhật (ngày sinh) là ngày đã xảy ra: có năm thì không được ở tương lai (anh Bắc chốt 19/11/2026).
   Âm lịch so theo năm – tháng – ngày âm của hôm nay; dương lịch so theo ngày dương. */
function loiTuongLai(n) {
  if (n.nam == null || !Number.isInteger(n.nam) || (n.loai !== "gio" && n.loai !== "sinhnhat")) return "";
  const am = LOAI[n.loai].lich === "am", t = ttNgay(jdHomNay());
  const nay = am ? [t.am.year, t.am.month, t.am.day] : [t.yy, t.mm, t.dd];
  const co = [n.nam, n.thang || 1, n.ngay || 1];
  const sau = co[0] !== nay[0] ? co[0] > nay[0] : co[1] !== nay[1] ? co[1] > nay[1] : co[2] > nay[2];
  if (!sau) return "";
  const goc = n.thang && n.ngay ? `${n.ngay}/${n.thang}${am ? " âm" : ""} năm ${n.nam}` : `năm ${n.nam}`;
  return n.loai === "gio" ? `Ngày mất ${goc} chưa tới. Ngày giỗ phải là ngày đã qua — xem lại năm mất.`
    : `Ngày sinh ${goc} chưa tới. Sinh nhật phải là ngày đã qua — xem lại năm sinh.`;
}
const docSoO = id => { const v = $(id).value.trim(); return v === "" ? null : Number(v); };
/* Cảnh báo ngay khi gõ năm hoặc đổi ngày, loại */
function kiemNam() {
  const n = { loai: $("n-loai").value, ngay: docSoO("n-ngay"), thang: docSoO("n-thang"), nam: docSoO("n-nam") };
  const tl = loiTuongLai(n);
  $("n-nam").classList.toggle("loi", !!tl);
  $("n-loi").textContent = tl;
  return tl;
}
function datNhanForm() {
  const l = LOAI[$("n-loai").value], am = l.lich === "am";
  $("n-nhan-ngay").textContent = am ? "Ngày âm" : "Ngày dương";
  $("n-nhan-nam").textContent = `${l.nam}${am ? " (âm)" : ""}`;
  veSoanLap();
}
/* Vẽ lại các chip, dòng ngày tháng và lưới của tờ soạn Ngày lặp lại theo giá trị trong các ô ẩn */
let luoiLapMo = false;
function veSoanLap() {
  const loai = $("n-loai").value, am = LOAI[loai].lich === "am", ngay = docSoO("n-ngay"), thang = docSoO("n-thang");
  $("n-loai-chon").querySelectorAll("[data-loai]").forEach(b => b.classList.toggle("chon", b.dataset.loai === loai));
  $("n-truoc-chon").querySelectorAll("[data-truoc]").forEach(b => b.classList.toggle("chon", b.dataset.truoc === $("n-truoc").value));
  const tenThang = thang ? (am ? THANG_AM[thang - 1] || "—" : thang) : "—";
  $("n-ngay-chon").innerHTML = ngay || thang ? `ngày <u>${ngay || "—"}</u> tháng <u>${tenThang}</u>${am ? "" : " dương"}` : `<span class="mo">Chọn ngày, tháng</span>`;
  $("n-ngay-chon").classList.toggle("dang-mo", luoiLapMo);
  $("n-luoi").hidden = !luoiLapMo;
  $("n-chon-so").hidden = !luoiLapMo;
  for (const key of ["ngay", "thang"]) {
    const o = $("n-so-" + key);
    o.disabled = !luoiLapMo;
    if (o !== document.activeElement) o.value = $("n-" + key).value;
  }
  if (luoiLapMo) {
    const toiDa = am ? 30 : NGAY_TOI_DA[thang - 1] || 31;
    $("n-luoi").innerHTML = `<p>Ngày</p><div class="lg lg-ngay">${[...Array(toiDa)].map((_, i) => `<button type="button" class="${i + 1 === ngay ? "chon" : ""}" data-nd="${i + 1}">${i + 1}</button>`).join("")}</div>
      <p>${am ? "Tháng âm" : "Tháng dương"}</p><div class="lg lg-thang">${[...Array(12)].map((_, i) => `<button type="button" class="${i + 1 === thang ? "chon" : ""}" data-nt="${i + 1}">${am ? THANG_AM[i] : `Tháng ${i + 1}`}</button>`).join("")}</div>`;
  }
}
/* Nút Thêm ở đầu thẻ Nhắc: khung nhập đang mở thì thành Đóng */
function datNutThem(id, mo) {
  $(id).innerHTML = mo ? `${ic("huy")}<span>Đóng</span>` : `${ic("them")}<span>Thêm</span>`;
  $(id).classList.toggle("dang-mo", mo);
}
function moForm(mo) {
  hienSoan("f-nhac", mo);
}
/* ── Hiểu câu tự nhiên cho Ngày lặp lại: "Giỗ bố 20/10 âm, năm mất 2021", "Kỷ niệm ngày cưới 25/6/2005" ── */
const SO_THANG = { giêng: 1, gieng: 1, chạp: 12, chap: 12, "mười một": 11, "muoi mot": 11, một: 1, mot: 1, hai: 2, ba: 3, tư: 4, tu: 4, bốn: 4, bon: 4, năm: 5, nam: 5, sáu: 6, bảy: 7, bay: 7, tám: 8, tam: 8, chín: 9, chin: 9, mười: 10, muoi: 10 };
const SO_NGAY = { một: 1, mot: 1, hai: 2, ba: 3, bốn: 4, bon: 4, năm: 5, nam: 5, sáu: 6, bảy: 7, bay: 7, tám: 8, tam: 8, chín: 9, chin: 9, mười: 10, muoi: 10 };
function phanTichLap(goc) {
  let chu = " " + goc + " ";
  const thuong = () => chu.toLowerCase();
  const B = "(?=[\\s,.;!?]|$)";
  const cat = (re, xuLy) => { const m = re.exec(thuong()); if (!m) return false; if (xuLy(m) === false) return false; chu = chu.slice(0, m.index) + " " + chu.slice(m.index + m[0].length); return true; };
  const ket = { ngay: null, thang: null, nam: null, truoc: null, am: false, coLoai: null };
  const t0 = thuong();
  if (/giỗ|gio |ngày kỵ|ngay ky|kỵ nhật|ky nhat|húy nhật|huý nhật/.test(t0)) ket.coLoai = "gio";
  else if (/sinh nhật|sinh nhat|mừng thọ|mung tho/.test(t0)) ket.coLoai = "sinhnhat";
  else if (/kỷ niệm|kỉ niệm|ky niem|ngày cưới|ngay cuoi|đám cưới|dam cuoi|thành lập|thanh lap/.test(t0)) ket.coLoai = "kyniem";
  // Nhắc trước N ngày
  cat(new RegExp(`\\s(?:nhắc|nhac)\\s+(?:trước|truoc)\\s*(\\d{1,2})\\s*(?:ngày|ngay)?${B}`), m => { ket.truoc = +m[1]; });
  // Năm mất / năm sinh / năm cưới
  cat(new RegExp(`\\s(?:năm mất|nam mat|mất năm|mat nam|năm sinh|nam sinh|sinh năm|sinh nam|năm cưới|nam cuoi|cưới năm|cuoi nam|từ năm|tu nam|năm|nam)\\s*(\\d{4})${B}`), m => { ket.nam = +m[1]; });
  // Rằm / mùng N tháng M
  const THANG_RE = "(giêng|gieng|chạp|chap|mười một|muoi mot|một|mot|hai|ba|tư|tu|bốn|bon|năm|nam|sáu|bảy|bay|tám|tam|chín|chin|mười|muoi|\\d{1,2})";
  const soThang = s => /^\d+$/.test(s) ? +s : SO_THANG[s];
  cat(new RegExp(`\\s(?:ngày\\s+|ngay\\s+)?(rằm|ram|(?:mùng|mồng|mung|mong)\\s*(\\d{1,2}|một|mot|hai|ba|bốn|bon|năm|nam|sáu|bảy|bay|tám|tam|chín|chin|mười|muoi))\\s+(?:tháng|thang)\\s+${THANG_RE}${B}`), m => {
    ket.ngay = /^r/.test(m[1]) ? 15 : (/^\d+$/.test(m[2]) ? +m[2] : SO_NGAY[m[2]]); ket.thang = soThang(m[3]); ket.am = true;
  });
  // Ngày D tháng M (năm Y)
  if (ket.ngay == null) cat(new RegExp(`\\s(?:ngày\\s+|ngay\\s+)?(\\d{1,2})\\s+(?:tháng|thang)\\s+${THANG_RE}(?:\\s+(?:năm|nam)\\s+(\\d{4}))?${B}`), m => {
    ket.ngay = +m[1]; ket.thang = soThang(m[2]); if (m[3]) ket.nam = +m[3];
  });
  // dd/mm(/yyyy)
  if (ket.ngay == null) cat(new RegExp(`\\s(?:ngày\\s+|ngay\\s+)?(\\d{1,2})\\s*[/\\-.]\\s*(\\d{1,2})(?:\\s*[/\\-.]\\s*(\\d{4}))?${B}`), m => {
    ket.ngay = +m[1]; ket.thang = +m[2]; if (m[3]) ket.nam = +m[3];
  });
  // Âm lịch / dương lịch nói rõ
  cat(new RegExp(`\\s(âm lịch|am lich|âm|am|ngày âm|ngay am)${B}`), () => { ket.am = true; });
  if (cat(new RegExp(`\\s(dương lịch|duong lich|dương|duong)${B}`), () => {})) ket.duong = true;
  if (!(ket.thang >= 1 && ket.thang <= 12)) { ket.thang = null; }
  // Loại lời nhắc
  if (ket.coLoai === "gio") ket.loai = ket.duong ? "sukien" : "gio";
  else if (ket.coLoai === "sinhnhat") ket.loai = ket.am ? "sukienam" : "sinhnhat";
  else ket.loai = ket.am ? "sukienam" : "sukien";
  ket.ten = chu.replace(/\s+/g, " ").replace(/^[\s,.;:-]+|[\s,.;:-]+$/g, "").replace(/\s+(ngày|ngay)$/i, "").trim();
  if (ket.ten) ket.ten = ket.ten[0].toUpperCase() + ket.ten.slice(1);
  return ket;
}
let chamLap = {}, loaiEp = null;
function hieuNhapLap() {
  const g = $("n-cau").value.trim(), the = [];
  const cu = nhac.find(n => n.id === dangSua);
  for (const khoa of ["ten", "ngay", "thang", "nam", "truoc", "loai"]) {
    if (!chamLap[khoa]) $("n-" + khoa).value = cu?.[khoa] ?? ({truoc: 3, loai: "gio"}[khoa] ?? "");
  }
  if (!g && !$("n-ngay").value && !$("n-thang").value) { $("n-hieu").innerHTML = ""; datNhanForm(); kiemNam(); return; }
  const k = g ? phanTichLap(g) : {loai:$("n-loai").value,coLoai:$("n-loai").value};
  if (chamLap.loai) k.loai = $("n-loai").value;
  else if (loaiEp) k.loai = loaiEp;
  const l = LOAI[k.loai];
  // Tự điền các ô người dùng chưa sửa tay
  if (!chamLap.ten && k.ten) $("n-ten").value = k.ten;
  if (!chamLap.loai) { $("n-loai").value = k.loai; datNhanForm(); }
  if (!chamLap.ngay && (k.ngay != null || k.thang != null)) $("n-ngay").value = k.ngay;
  if (!chamLap.thang && (k.ngay != null || k.thang != null)) $("n-thang").value = k.thang;
  if (!chamLap.nam && k.nam) $("n-nam").value = k.nam;
  if (!chamLap.truoc && k.truoc != null) $("n-truoc").value = String(k.truoc);
  const [bieu, tenLoai] = k.coLoai === "gio" ? [ic("nen"), "Ngày giỗ"] : k.coLoai === "sinhnhat" ? [ic("banh"), "Sinh nhật"] : k.coLoai === "kyniem" ? [ic("nhan"), "Kỷ niệm"] : [ic("ghim"), "Sự kiện"];
  the.push(`<span class="the-le">${bieu}${chamLap.loai ? l.ten : tenLoai} · ${l.lich === "am" ? "âm lịch" : "dương lịch"}</span>`);
  const loai = $("n-loai").value, ngay = +$("n-ngay").value, thang = +$("n-thang").value, nam = $("n-nam").value ? +$("n-nam").value : null;
  const thu = chuanHoa({ ten: $("n-ten").value || "x", loai, ngay, thang, nam, truoc: 3 });
  const saiNgay = nam != null && (l.lich === "am" ? lunar2Jd(ngay, thang, nam, false, TZ) == null : jdToDate(jdFromDate(ngay, thang, nam))[0] !== ngay);
  if (hopLe(thu) && !saiNgay) {
    const j = lanToi(thu, jdHomNay()), t = j != null && ttNgay(j), dn = j != null && soNam(thu, j);
    the.push(`<span class="the-ngay">${ic("lich")}Hằng năm ${ngayGoc(thu)}${t ? ` · lần tới ${THU_NGAN[thuCuaJd(j)]} ${hai(t.dd)}/${hai(t.mm)}/${t.yy}` : ""}</span>`);
    if (dn) the.push(`<span class="the-lap">${dn}</span>`);
  } else if (k.ngay || k.thang) the.push(`<span class="the-uu p3">Ngày tháng chưa hợp lệ</span>`);
  else the.push(`<span class="the-uu">Thêm ngày, ví dụ “20/10 âm” hoặc “mùng 3 tháng chạp”</span>`);
  // Gợi ý đổi âm/dương khi câu không nói rõ
  if (g && !k.am && !k.duong) {
    if (loai === "sinhnhat") the.push(`<button type="button" class="goi-y" data-ep-loai="sukienam">Tính theo âm lịch</button>`);
    else if (loai === "sukien") the.push(`<button type="button" class="goi-y" data-ep-loai="sukienam">Tính theo âm lịch</button>`);
    else if (loai === "gio") the.push(`<button type="button" class="goi-y" data-ep-loai="sukien">Giỗ theo dương lịch</button>`);
    else if (loai === "sukienam") the.push(`<button type="button" class="goi-y" data-ep-loai="${k.coLoai === "sinhnhat" ? "sinhnhat" : "sukien"}">Tính theo dương lịch</button>`);
  }
  $("n-hieu").innerHTML = the.join("");
  veSoanLap(); kiemNam();
}

function xoaForm() {
  dangSua = null; nhacGoc = null;
  chamLap = {}; loaiEp = null;
  if ($("n-hieu")) $("n-hieu").innerHTML = "";
  moForm(false);
  $("f-nhac").reset(); $("n-them").open = false;
  /* Ô ẩn không về giá trị gốc khi reset: đặt lại tay */
  $("n-loai").value = "gio"; $("n-ngay").value = ""; $("n-thang").value = ""; $("n-truoc").value = "3";
  luoiLapMo = false;
  datBieu("n-bieu", "");
  $("n-loi").textContent = ""; $("n-nam").classList.remove("loi");
  $("n-td").textContent = "Ngày lặp lại mới";
  $("n-luu").innerHTML = `${ic("them")}<span>Thêm ngày</span>`;
  datNhanForm();
}
function napForm(n) {
  chamLap = {}; loaiEp = null;
  $("n-cau").value = ""; $("n-hieu").textContent = "";
  $("n-them").open = !!(n.ghi || n.bieu);
  dangSua = n.id; nhacGoc = n;
  moForm(true);
  $("khung").scrollTop = 0;
  $("n-ten").value = n.ten; $("n-loai").value = n.loai;
  $("n-ngay").value = n.ngay; $("n-thang").value = n.thang;
  $("n-nam").value = n.nam == null ? "" : n.nam;
  $("n-truoc").value = String(n.truoc); $("n-ghi").value = n.ghi; datBieu("n-bieu", n.bieu);
  $("n-td").textContent = "Sửa ngày lặp lại";
  $("n-luu").innerHTML = `${ic("luu")}<span>Lưu</span>`;
  $("n-loi").textContent = "";
  luoiLapMo = false;
  datNhanForm();
  kiemNam();
}
function docForm() {
  const so = docSoO;
  const n = {
    ten: $("n-ten").value, loai: $("n-loai").value,
    ngay: so("n-ngay"), thang: so("n-thang"), nam: so("n-nam"),
    truoc: Number($("n-truoc").value), ghi: $("n-ghi").value, bieu: docBieu("n-bieu")
  };
  const am = LOAI[n.loai].lich === "am";
  if (!n.ten.trim()) return { loi: "Chưa nhập tên lời nhắc.", o: "n-ten" };
  if (!soNguyen(n.thang, 1, 12)) return { loi: "Chưa chọn tháng.", o: "n-ngay-chon" };
  const toiDa = am ? 30 : NGAY_TOI_DA[n.thang - 1];
  if (!soNguyen(n.ngay, 1, toiDa)) return { loi: n.ngay == null ? "Chưa chọn ngày." : `Ngày phải từ 1 đến ${toiDa}${am ? " (tháng âm dài nhất 30 ngày)" : ` với tháng ${n.thang} dương lịch`}.`, o: "n-ngay-chon" };
  if (n.nam != null && !soNguyen(n.nam, 1800, 2199)) return { loi: "Năm phải từ 1800 đến 2199, hoặc để trống.", o: "n-nam" };
  if (!$("n-truoc").value || !soNguyen(n.truoc, 0, 60)) return {loi:"Nhập từ 0 đến 60 ngày.", o:"n-truoc"};
  if (!am && n.nam != null && jdToDate(jdFromDate(n.ngay,n.thang,n.nam))[0] !== n.ngay)
    return {loi:"Ngày này không tồn tại trong năm đã nhập.", o:"n-nam"};
  if (n.nam != null && LOAI[n.loai].lich === "am" && lunar2Jd(n.ngay, n.thang, n.nam, false, TZ) == null)
    return { loi: "Ngày âm này không có trong tháng thường của năm đã nhập.", o: "n-nam" };
  const tl = loiTuongLai(n);
  if (tl) return { loi: tl, o: "n-nam" };
  return { n };
}

// Không nhân đôi lần thêm khi nhấn Lưu liên tiếp trong lúc đợi khóa.
function ganLuuMotLan(id, luu) {
  let dangGhi = false;
  $(id).addEventListener("submit", async e => {
    e.preventDefault();
    if (dangGhi) return;
    dangGhi = true;
    try { await luu(); } finally { dangGhi = false; }
  });
}

function ganNhac() {
  dungSoan();
  /* Chip loại, nhắc trước; dòng ngày tháng mở lưới số */
  const doiTay = k => { chamLap[k] = 1; hieuNhapLap(); };
  $("n-loai-chon").addEventListener("click", e => { const b = e.target.closest("[data-loai]"); if (!b) return; $("n-loai").value = b.dataset.loai; loaiEp = null; chamLap.loai = 1; datNhanForm(); doiTay("loai"); });
  $("n-truoc").addEventListener("input", () => doiTay("truoc"));
  $("n-truoc-chon").addEventListener("click", e => { const b = e.target.closest("[data-truoc]"); if (!b) return; $("n-truoc").value = b.dataset.truoc; doiTay("truoc"); });
  $("n-ngay-chon").addEventListener("click", () => { luoiLapMo = !luoiLapMo; veSoanLap(); });
  for (const key of ["ngay", "thang"]) {
    $("n-so-" + key).addEventListener("input", e => {
      $("n-" + key).value = e.target.value;
      doiTay(key);
    });
  }
  $("n-luoi").addEventListener("click", e => {
    const d = e.target.closest("[data-nd]"), t = e.target.closest("[data-nt]");
    if (d) { $("n-ngay").value = d.dataset.nd; doiTay("ngay"); }
    if (t) { $("n-thang").value = t.dataset.nt; doiTay("thang"); }
    if ((d || t) && docSoO("n-ngay") && docSoO("n-thang")) { luoiLapMo = false; veSoanLap(); }
  });
  $("n-ten").addEventListener("change", () => { chamLap.ten = 1; });
  $("n-nam").addEventListener("input", () => {
    const v = $("n-nam").value.replace(/\D/g, "").slice(0, 4);
    if (v !== $("n-nam").value) $("n-nam").value = v;
    chamLap.nam = 1;
    if (v.length === 4 || v === "") hieuNhapLap(); else { $("n-loi").textContent = ""; $("n-nam").classList.remove("loi"); }
  });
  $("n-cau").addEventListener("input", () => { loaiEp = null; hieuNhapLap(); });
  $("n-cau").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("f-nhac").requestSubmit(); } });
  $("n-hieu").addEventListener("click", e => {
    const b = e.target.closest("[data-ep-loai]");
    if (b) { loaiEp = b.dataset.epLoai; chamLap.loai = 0; hieuNhapLap(); }
  });
  $("n-mo").addEventListener("click", () => { xoaForm(); moForm(true); $("n-cau").focus(); veNhac(); });
  $("n-huy").addEventListener("click", () => { xoaForm(); veNhac(); });
  $("n-lay").addEventListener("click", () => {
    const t = ttNgay(st.jd), am = LOAI[$("n-loai").value].lich === "am";
    $("n-ngay").value = am ? t.am.day : t.dd;
    $("n-thang").value = am ? t.am.month : t.mm;
    chamLap.ngay = chamLap.thang = 1; luoiLapMo = false; veSoanLap();
    $("n-loi").textContent = am && t.am.leap ? "Ngày đang xem thuộc tháng nhuận; lời nhắc sẽ lặp theo tháng thường cùng số." : "";
    if (!$("n-loi").textContent) kiemNam();
  });
  ganLuuMotLan("f-nhac", async () => {
    const kq = docForm();
    if (kq.loi) {
      $("n-loi").textContent = kq.loi;
      $("n-hieu").textContent = kq.loi;
      $(kq.o).focus();
      $("n-loi").scrollIntoView({block:"nearest"});
      return;
    }
    const moi = chuanHoa(dangSua ? { ...kq.n, id: dangSua } : kq.n);
    const goc = nhacGoc;
    const ok = goc ? await doiMuc(KHOA_NHAC, [goc], () => moi, false) : await themMuc(KHOA_NHAC, moi);
    if (!ok) return;
    if (nhacGoc !== goc) { ve(); return; }
    xoaForm();
    ve();

  });

  const chonNhac = (li, mo) => {
    const n = nhac.find(x => x.id === li.dataset.chon);
    if (!n) return;
    nhacChon = n.id; veNhac();
    if (mo) moTamNhac(n);
  };
  $("ds-nhac").addEventListener("click", e => { const li = e.target.closest("[data-chon]"); if (li) chonNhac(li, true); });
  $("ds-nhac").addEventListener("keydown", e => {
    const li = e.target.closest("[data-chon]");
    if (li && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); chonNhac(li, true); }
  });
  $("n-xuat").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ ung_dung: "lich-phap", phien: 3, nhac, viec, thietLap: { ram: layNhacRam(), nam: layNamSinh() } }, null, 2)], { type: "application/json" }));
    const t = ttNgay(jdHomNay());
    a.download = `lich-phap-sao-luu-${t.yy}${hai(t.mm)}${hai(t.dd)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $("n-nhap").addEventListener("click", () => $("n-tep").click());
  $("n-tep").addEventListener("change", async e => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      const cu = Array.isArray(d);
      if (!cu && (!d || d.ung_dung !== "lich-phap" || ![1,2,3].includes(d.phien) || !Array.isArray(d.nhac)
        || !(d.phien === 1 && d.viec == null || Array.isArray(d.viec)))) throw Error();
      const ds = cu ? d : d.nhac, dsViec = cu ? [] : d.viec || [];
      if (!ds.every(n => hopLe(n) && Object.hasOwn(LOAI,n.loai) && (n.truoc == null || soNguyen(n.truoc,0,60))) ||
          !dsViec.every(v => typeof v?.ten === "string" && v.ten.trim() &&
            (v.jd == null || soNguyen(v.jd, 2415021, 2524593)) &&
            (v.truocPhut == null || soNguyen(v.truocPhut,0,1440)) &&
            (v.gio == null || /^([01]\d|2[0-3]):[0-5]\d$/.test(v.gio)))) throw Error();
      const tl = d.phien === 3 ? d.thietLap : null;
      if (d.phien === 3 && (!tl || typeof tl.ram !== "boolean" ||
          !(tl.nam === null || namSinhHopLe(tl.nam)))) throw Error();
      const khoaNhac = n => JSON.stringify([n.loai,n.ngay,n.thang,n.ten.trim().toLowerCase()]);
      const khoaViec = v => JSON.stringify([v.ten.trim().toLowerCase(),v.jd,v.gio]);
      function mucMoi(ds, cu, chuan, khoa) {
        const co = new Set(cu.map(khoa));
        return ds.map(x => chuan({...x,id:null})).filter(x => {
          const k = khoa(x);
          if (co.has(k)) return false;
          co.add(k);
          return true;
        });
      }
      // Không giữ khóa trong thời gian người dùng xác nhận nhập.
      const xem = await khoaGhiNhac((bo,n,v) => ({bo,
        them:mucMoi(ds,n,chuanHoa,khoaNhac), themViec:mucMoi(dsViec,v,chuanViec,khoaViec)}));
      if (!xem) return;
      const {them,themViec} = xem;
      const trung = ds.length + dsViec.length - them.length - themViec.length;
      const tomTat = `Thêm ${them.length} ngày lặp lại, ${themViec.length} việc. Bỏ qua ${trung} mục trùng.`;
      const caiDat = tl ? `Nhắc rằm: ${tl.ram ? "bật" : "tắt"}. Năm sinh: ${tl.nam ?? "để trống"}.` : "Giữ thiết lập nhắc hiện tại.";
      if (!confirm(tomTat + "\n" + caiDat + "\nNhập vào máy này?")) return;
      const ok = await khoaGhiNhac((bo,n,v) => {
        canNhac(cungBan(bo,xem.bo), "Kho đã thay đổi. Hãy chọn lại tệp để kiểm tra bản nhập.");
        const thay = {[KHOA_NHAC]:JSON.stringify(n.concat(them)), [KHOA_VIEC]:JSON.stringify(v.concat(themViec))};
        if (tl) {
          thay["lichphap:nhac-ram"] = tl.ram ? "1" : "0";
          thay["lichphap:nam-sinh"] = tl.nam == null ? null : String(tl.nam);
        }
        // ID mới không được trùng dấu của mục vừa xóa ở tab khác.
        const moi = new Set([...them,...themViec].map(x => x.id));
        canNhac(!dauConHan(bo).some(x => moi.has(x[1])));
        ghiPhien(bo,thay,null,new Set());
        return true;
      });
      if (ok) { ve(); baoTam("Đã nhập. " + tomTat); }
    } catch (err) {
      baoTam("Tệp không đọc được: không phải tệp sao lưu của Lịch Pháp.");
    }
  });
  datNhanForm();
  datNutThem("n-mo", false);
  $("n-huy").innerHTML = `${ic("huy")}<span>Huỷ</span>`;
  $("n-xuat").innerHTML = `${ic("xuat")}<span>Xuất ra tệp</span>`;
  $("n-nhap").innerHTML = `${ic("nhap")}<span>Nhập từ tệp</span>`;
  $("n-lay").innerHTML = `${ic("homNay")}<span>Lấy ngày đang xem</span>`;
  $("n-luu").innerHTML = `${ic("them")}<span>Thêm ngày</span>`;
}

/* ═════════ NHẮC VIỆC ═════════
   Học theo Todoist (gõ câu tự nhiên, ưu tiên, việc lặp tự dời ngày), Apple Reminders (danh sách thông minh,
   sửa tại chỗ tự lưu) và Microsoft To Do (nhóm theo ngày, hoàn tác khi lỡ tay). */
const KHOA_VIEC = "lichphap:viec", KHOA_TRANG = "lichphap:nhac-trang";
const LAP = { khong: "Không lặp", ngay: "Hằng ngày", tuan: "Hằng tuần", thang: "Hằng tháng", nam: "Hằng năm" };
const UU = ["Không", "Thấp", "Vừa", "Cao"];
const docKhoa = (k, mac) => { try { const v = localStorage.getItem(k); return v == null ? mac : v; } catch (e) { return mac; } };
const ghiKhoa = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
function chuanViec(v) {
  const so = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  return {
    id: typeof v.id === "string" && v.id ? v.id : `v${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    ten: String(v.ten || "").trim().slice(0, 140),
    jd: so(v.jd, 2415021, 2524593) ? v.jd : null, // 1/1/1900 – 31/12/2199
    gio: typeof v.gio === "string" && /^\d{2}:\d{2}$/.test(v.gio) ? v.gio : null,
    truocPhut: so(v.truocPhut, 0, 1440) ? v.truocPhut : 0,
    uuTien: so(v.uuTien, 0, 3) ? v.uuTien : 0,
    lap: LAP[v.lap] ? v.lap : "khong",
    ngayNeo: (v.lap === "thang" || v.lap === "nam") && so(v.jd,2415021,2524593)
      ? (so(v.ngayNeo,1,31) ? v.ngayNeo : jdToDate(v.jd)[0]) : null,
    ghi: typeof v.ghi === "string" ? v.ghi.slice(0, 500) : "", bieu: bieuHopLe(v.bieu),
    xong: !!v.xong, xongLuc: Number(v.xongLuc) || null, taoLuc: Number(v.taoLuc) || Date.now(), daBao: !!v.daBao
  };
}
function docViec() {
  try { const a = JSON.parse(docChon(KHOA_VIEC) || "[]"); return Array.isArray(a) ? a.filter(v => v && v.ten).map(hienViec) : []; }
  catch (e) { return []; }
}
let viec = docViec();
let locViec = "homnay", viecChon = null, viecSua = null;
/* LP-UNDO-01. Một khóa cho cả bộ v3. Không await giữa lần đọc mới nhất
   và setItem. Bản ghi thô giữ các trường chưa biết, kể cả khi Undo. */
const HAN_HOAN = 4500;
const loiTranh = "Dữ liệu đã thay đổi. Hãy kiểm tra lại trước khi thao tác.";
const loiKho = "Kho nhắc không hợp lệ. Đã dừng ghi để bảo toàn dữ liệu.";
const loiGhi = "Không lưu được. Hãy kiểm tra dung lượng rồi thử lại.";
class LoiKhoNhac extends Error {}
function canNhac(ok, msg = loiTranh) { if (!ok) throw new LoiKhoNhac(msg); }
function cungBan(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function dsTho(bo, k) {
  const a = bo[k] === null ? [] : JSON.parse(bo[k]);
  canNhac(Array.isArray(a), loiKho);
  const ids = new Set();
  for (const v of a) {
    canNhac(typeof v?.id === "string" && v.id.trim() && !ids.has(v.id) &&
      typeof v.ten === "string" && v.ten.trim(), loiKho);
    if (k === KHOA_NHAC) canNhac(Object.hasOwn(LOAI, v.loai) && hopLe(v), loiKho);
    else canNhac((v.lap == null || Object.hasOwn(LAP, v.lap)) &&
      (v.jd == null || soNguyen(v.jd, 2415021, 2524593)) &&
      (v.gio == null || /^([01]\d|2[0-3]):[0-5]\d$/.test(v.gio)) &&
      ["xong","daBao"].every(f => v[f] == null || typeof v[f] === "boolean"), loiKho);
    ids.add(v.id);
  }
  return a;
}
function napBo(bo) {
  const n = dsTho(bo, KHOA_NHAC).map(hienNhac);
  const v = dsTho(bo, KHOA_VIEC).map(hienViec);
  nhac = n; viec = v; hienBaoCu(bo);
}
function dongBoKho() {
  try { napBo(docBoNhac()); } catch { return false; }
  ve(); return true;
}
// Đối chiếu một chiều. Mốc và kết quả được ghi nguyên tử trong khóa v4.
// Không có mã mới nào ghi vào khóa v3 của cửa sổ đã mở trước nâng cấp.
function doiChieuCu(bo) {
  if (!bo._lpBase) return bo;
  const cu = mocCu(docBoCu()), moc = bo._lpBase;
  if (cungBan(cu,moc)) return bo;
  const moi = {...bo, _lpBase:cu, _lpCoCu:true};
  const tranh = new Map((bo._lpTranh || []).map(d => [JSON.stringify([d.k,d.id]),d]));
  const themTranh = (k,id,banCu) => tranh.set(JSON.stringify([k,id]), {k,id,banCu});
  const doi = new Set(), rieng = new Set(bo._lpRieng || []);
  for (const k of [KHOA_NHAC,KHOA_VIEC]) {
    if (cu[k] === moc[k]) continue;
    // Xóa khóa lưu cũ không phải lệnh xóa cả danh sách.
    if (cu[k] === null) {
      themTranh(k,null,moc[k]);
      continue;
    }
    const truoc = new Map(dsTho(moc,k).map(x => [x.id,x]));
    const den = new Map(dsTho(cu,k).map(x => [x.id,x]));
    const dang = new Map(dsTho(bo,k).map(x => [x.id,x]));
    const daCo = new Set(dang.keys());
    for (const id of new Set([...truoc.keys(),...den.keys()])) {
      const x = truoc.get(id), y = den.get(id), z = dang.get(id);
      if (cungBan(x,y) || cungBan(y,z)) continue;
      const key = JSON.stringify([k,id]);
      doi.add(key);
      // Không để xóa rồi thêm lại cùng ID vượt qua lần xóa tại v4.
      if (rieng.has(key) || !cungBan(x,z)) {
        rieng.add(key);
        themTranh(k,id,y ?? null);
        continue;
      }
      if (y) dang.set(id,y);
      else dang.delete(id);
    }
    // Chèn lại các mục do bản cũ hoàn tác theo mốc phải, giữ thứ tự bên v4.
    const nhom = new Map();
    let phai = null;
    for (const id of [...den.keys()].reverse()) {
      if (!dang.has(id)) continue;
      if (daCo.has(id)) { phai = id; continue; }
      if (!nhom.has(phai)) nhom.set(phai,[]);
      nhom.get(phai).push(dang.get(id));
    }
    const a = [];
    const cuoi = [...den.keys()].filter(id => daCo.has(id) && dang.has(id)).at(-1);
    for (const id of daCo) {
      if (nhom.has(id)) for (const x of nhom.get(id).reverse()) a.push(x);
      if (dang.has(id)) a.push(dang.get(id));
      if (id === cuoi && nhom.has(null)) for (const x of nhom.get(null).reverse()) a.push(x);
    }
    if (cuoi === undefined && nhom.has(null)) for (const x of nhom.get(null).reverse()) a.push(x);
    moi[k] = JSON.stringify(a);
  }
  // Các thiết lập máy (kể cả năm sinh) chỉ đổi từ giao diện hiện hành.
  for (const k of KHO_TRUONG.slice(2)) {
    if (cu[k] !== moc[k] && cu[k] !== bo[k]) themTranh(k,null,cu[k]);
  }
  moi._lpRieng = [...rieng];
  moi._lpTranh = [...tranh.values()];
  moi._lpUndo1 = (bo._lpUndo1 || []).filter(([k,id]) => !doi.has(JSON.stringify([k,id])));
  canNhac(cungBan(bo,docBoNhac()));
  canNhac(ghiBoNhac(moi,bo) && cungBan(docBoNhac(),moi),loiGhi);
  return docBoNhac();
}
function hienBaoCu(bo) {
  const el = $("lp-ban-cu");
  if (!el) return;
  el.hidden = !bo._lpCoCu;
  if (!el.hidden) {
    el.querySelector("span").textContent = bo._lpTranh?.length
      ? "Có thay đổi trùng mục. Đã giữ bản mới. Đóng tab cũ và xuất dữ liệu để đối chiếu."
      : "Có thay đổi từ bản cũ. Hãy đóng các tab cũ và mở lại.";
    el.querySelector("button").onclick = () => {
      const data = {phien:1, loai:"doi-chieu-lich-phap", banCu:bo._lpBase, xungDot:bo._lpTranh || []};
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
      a.download = "lich-phap-doi-chieu-cu.json"; a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    };
    el.querySelector("[data-an]").onclick = () => {
      el.hidden = true; daAnCu = JSON.stringify(bo._lpBase);
    };
    if (daAnCu === JSON.stringify(bo._lpBase)) el.hidden = true;
  }
}
let daAnCu = null;
function kiemTraBanCu() {
  try {
    const bo = docBoNhac();
    hienBaoCu(bo);
    if (!bo._lpBase || (localStorage.getItem(KHO_BO) !== null && cungBan(bo._lpBase,mocCu(docBoCu())))) {
      dongBoKho(); return;
    }
    if (localStorage.getItem(KHO_BO) === null && KHO_TRUONG.every(k=>bo[k]===null)) {
      dongBoKho();return;
    }
    return khoaGhiNhac((hienTai) => {
      if (localStorage.getItem(KHO_BO) === null) canNhac(ghiBoNhac({},hienTai) && localStorage.getItem(KHO_BO) !== null,loiGhi);
      dongBoKho();
    });
  } catch { baoTam(loiKho); }
}
window.addEventListener("pageshow",kiemTraBanCu);
window.addEventListener("storage", e => {
  if (e.storageArea !== localStorage) return;
  if (e.key === KHO_CU || KHO_TRUONG.includes(e.key)) { kiemTraBanCu();return; }
  if ((e.key === KHO_BO || e.key === null) && !dongBoKho()) baoTam(loiKho);
});
async function khoaGhiNhac(lam, thuLai) {
  try {
    canNhac(navigator.locks?.request, "Không thể khóa kho nhắc. Hãy mở bằng HTTPS hoặc localhost trên trình duyệt hỗ trợ Web Locks.");
    return await navigator.locks.request(KHO_BO, {mode:"exclusive"}, () => {
      let bo, n, v;
      try {
        bo = docBoNhac();
        n = dsTho(bo, KHOA_NHAC); v = dsTho(bo, KHOA_VIEC);
        canNhac(bo._lpUndo1 === undefined || (Array.isArray(bo._lpUndo1) &&
          bo._lpUndo1.every(x => Array.isArray(x) && x.length === 4 &&
            [KHOA_NHAC,KHOA_VIEC].includes(x[0]) && typeof x[1] === "string" &&
            typeof x[2] === "string" && Number.isFinite(x[3]))), loiKho);
      } catch { throw new LoiKhoNhac(loiKho); }
      let sau;
      try { sau = doiChieuCu(bo); } catch (e) {
        if (e instanceof LoiKhoNhac) throw e;
        throw new LoiKhoNhac(loiKho);
      }
      if (sau !== bo) {
        napBo(sau); ve();
        n = dsTho(sau,KHOA_NHAC); v = dsTho(sau,KHOA_VIEC);
      }
      return lam(sau, n, v);
    });
  } catch (err) {
    dongBoKho();
    const msg = err instanceof LoiKhoNhac ? err.message : loiGhi;
    const con = thuLai ? thuLai.het - Date.now() : 0;
    if (msg === loiGhi && con > 0) baoTam(msg, thuLai, false, con);
    else baoTam(msg);
    return null;
  }
}
// Dấu sở hữu ngắn hạn trong cùng lần ghi, không lưu nội dung đã xóa.
// Mỗi lần ghi vào một ID hủy dấu cũ, kể cả chuỗi thay đổi rồi trở về như cũ.
function dauConHan(bo) {
  return (bo._lpUndo1 || []).filter(x => x[3] > Date.now());
}
function ghiPhien(bo, thay, k, ids, ma) {
  const dau = dauConHan(bo).filter(x => x[0] !== k || !ids.has(x[1]));
  if (ma) {
    const het = Date.now() + 2 * HAN_HOAN;
    for (const id of ids) dau.push([k, id, ma, het]);
  }
  if (k && bo._lpBase) {
    const rieng = new Set(bo._lpRieng || []);
    const cu = new Set(dsTho(bo._lpBase,k).map(x=>x.id));
    for (const id of ids) if (cu.has(id)) rieng.add(JSON.stringify([k,id]));
    thay._lpRieng = [...rieng];
  }
  const moi = {...bo, ...thay, _lpUndo1:dau};
  dsTho(moi, KHOA_NHAC); dsTho(moi, KHOA_VIEC);
  canNhac(cungBan(bo, docBoNhac()));
  const ghi = ghiBoNhac({...thay, _lpUndo1:dau},bo);
  canNhac(ghi, loiGhi);
  const docLai = docBoNhac();
  canNhac(cungBan(docLai, moi), "Không xác nhận được lần ghi. Hãy kiểm tra dữ liệu.");
  napBo(docLai);
}
const banGoc = x => banTho.get(x) || x;
function kiemMuc(ds, muc) {
  const theoId = new Map(ds.map(x => [x.id,x]));
  const ids = new Set();
  for (const x of muc) {
    canNhac(!ids.has(x.id) && cungBan(theoId.get(x.id), banGoc(x)));
    ids.add(x.id);
  }
  return ids;
}
// Không giữ mảng kho trong callback. Mỗi delta chỉ có ID, ảnh trước/sau
// và hai mốc vị trí. Mục liền kề bị xóa dùng chung mốc còn lại.
function taoHoan(k, ma, delta) {
  const het = Date.now() + HAN_HOAN, batDau = performance.now();
  let dang = false, xong = false;
  async function dao() {
    if (dang || xong) return;
    dang = true;
    const kq = await khoaGhiNhac((bo, n, v) => {
      canNhac(Date.now() < het && performance.now() - batDau < HAN_HOAN, "Đã hết thời gian hoàn tác.");
      const ds = k === KHOA_VIEC ? v : n;
      const soHuu = new Set(dauConHan(bo).filter(x => x[0] === k && x[2] === ma).map(x => x[1]));
      const hienTai = new Map(ds.map(x => [x.id, x]));
      const anToan = delta.filter(d => soHuu.has(d.id) && cungBan(hienTai.get(d.id) ?? null, d.sau));
      canNhac(anToan.length, "Không thể hoàn tác vì dữ liệu đã thay đổi.");
      const ids = new Set(anToan.map(d => d.id));
      const viTri = new Map(ds.map((x,i) => [x.id,i]));
      const chen = new Map();
      for (const d of anToan) {
        if (d.sau) { ds[viTri.get(d.id)] = d.truoc; continue; }
        const i = viTri.get(d.phai) ??
          (viTri.has(d.trai) ? viTri.get(d.trai)+1 : Math.min(d.dau, ds.length));
        if (!chen.has(i)) chen.set(i,[]);
        chen.get(i).push(d.truoc);
      }
      const moi = [];
      for (let i = 0; i <= ds.length; i++) {
        if (chen.has(i)) for (const x of chen.get(i)) moi.push(x);
        if (i < ds.length) moi.push(ds[i]);
      }
      ghiPhien(bo, {[k]:JSON.stringify(moi)}, k, ids);
      return {so:ids.size};
    }, dao);
    dang = false;
    if (!kq) return;
    xong = true; ve();
    if (kq.so !== delta.length)
      baoTam(`Đã khôi phục ${kq.so}/${delta.length} mục. Giữ nguyên ${delta.length-kq.so} mục có xung đột.`);
  }
  dao.het = het;
  return dao;
}
async function doiMuc(k, muc, sua, choHoan = true) {
  if (!muc.length) return null;
  return khoaGhiNhac((bo, n, v) => {
    const ds = k === KHOA_VIEC ? v : n;
    const ids = kiemMuc(ds, muc);
    const ma = choHoan ? crypto.randomUUID() : null;
    const delta = [], moi = [];
    let dau = 0, cuoi = 0;
    ds.forEach((x,i) => {
      if (!ids.has(x.id)) { moi.push(x); return; }
      if (i >= cuoi) {
        dau = cuoi = i;
        while (cuoi < ds.length && ids.has(ds[cuoi].id)) cuoi++;
      }
      const sau = sua ? {...x, ...sua(x), id:x.id} : null;
      if (sau) moi.push(sau);
      if (ma) delta.push({id:x.id, truoc:x, sau, dau, trai:ds[dau-1]?.id, phai:ds[cuoi]?.id});
    });
    ghiPhien(bo, {[k]:JSON.stringify(moi)}, k, ids, ma);
    return {hoan:ma && taoHoan(k, ma, delta)};
  });
}
async function themMuc(k, x) {
  return khoaGhiNhac((bo,n,v) => {
    const ds = k === KHOA_VIEC ? v : n;
    canNhac(!ds.some(y => y.id === x.id));
    ghiPhien(bo, {[k]:JSON.stringify(ds.concat(x))}, k, new Set([x.id]));
    return true;
  });
}
async function xoaMuc(k, muc, tin) {
  const gd = await doiMuc(k, muc, null);
  if (!gd) return;
  if (k === KHOA_VIEC) {
    if (muc.some(x => x.id === viecSua)) dongFormViec();
    viecChon = null;
  } else {
    if (muc.some(x => x.id === dangSua)) xoaForm();
    nhacChon = null;
  }
  ve(); baoTam(tin, gd.hoan);
}

/* ── Hiểu câu tiếng Việt: ngày, giờ, lặp, ưu tiên ── */
function phanTichViec(goc) {
  let chu = " " + goc + " ";
  const hom = jdHomNay(), bay = new Date(), ket = { jd: null, gio: null, lap: "khong", uuTien: 0, the: [] };
  const cat = (re, xuLy) => {
    const m = re.exec(chu.toLowerCase());
    if (!m) return false;
    const { jd, gio } = ket;
    if (xuLy(m) === false) return false;
    let truoc = chu.slice(0, m.index);
    // Chỉ bỏ giới từ sát cụm thời gian vừa nhận, không xóa "vào" ở nơi khác.
    if (ket.jd !== jd || ket.gio !== gio)
      truoc = truoc.replace(/(?:^|\s)(?:vào|vao)\s*$/iu, "");
    chu = truoc + " " + chu.slice(m.index + m[0].length);
    return true;
  };
  const B = "(?=[\\s,.;!?]|$)";
  // Lặp
  cat(new RegExp(`\\s(?:hằng|hàng|mỗi|hang|moi)\\s*(ngày|ngay|tuần|tuan|tháng|thang|năm|nam)${B}`), m => {
    ket.lap = { ngày: "ngay", ngay: "ngay", tuần: "tuan", tuan: "tuan", tháng: "thang", thang: "thang", năm: "nam", nam: "nam" }[m[1]];
  });
  // Ưu tiên
  cat(new RegExp(`\\s(!{1,3}|gấp|khẩn|gap|khan|quan trọng)${B}`), m => {
    ket.uuTien = m[1][0] === "!" ? m[1].length : (/quan/.test(m[1]) ? 2 : 3);
  });
  // Buổi + nay/mai không kèm giờ: "tối nay", "sáng mai"
  let buoiMacDinh = null;
  // Giờ: 8h, 8h30, 8:30, 8 giờ, 14h, kèm sáng/trưa/chiều/tối
  cat(new RegExp(`\\s(?:lúc|luc)?\\s*(\\d{1,2})\\s*(?:h|g|giờ|gio|:)\\s*(\\d{1,2})?\\s*(?:p|phút|phut)?\\s*(sáng|sang|trưa|trua|chiều|chieu|tối|toi|đêm|dem)?${B}`), m => {
    let h = +m[1], p = m[2] ? +m[2] : 0;
    if (h > 23 || p > 59) { ket.loi = "Giờ phải từ 00:00 đến 23:59."; return false; }
    const b = m[3] || "";
    if (/chiều|chieu|tối|toi/.test(b) && h < 12) h += 12;
    else if (/trưa|trua/.test(b) && h < 11) h += 12;
    else if (/đêm|dem/.test(b) && h >= 6 && h < 12) h += 12;
    ket.gio = `${hai(h)}:${hai(p)}`;
  });
  // Ngày
  const ngayTrongThang = (d, mo, y) => d >= 1 && mo >= 1 && mo <= 12 && d <= jdFromDate(1, mo === 12 ? 1 : mo + 1, mo === 12 ? y + 1 : y) - jdFromDate(1, mo, y);
  const daCo = () => ket.jd != null;
  /* Âm lịch: tìm ngày dương của ngày âm d/m, lần tới (từ hôm nay) */
  const amNay = ttNgay(hom).am;
  const jdAm = (d, mo, y) => { const j = lunar2Jd(d, mo, y, false, TZ); if (j == null) return null; const a = amCuaJd(j); return a.day === d && a.month === mo && !a.leap ? j : null; };
  const amToi = (d, mo) => { let j = jdAm(d, mo, amNay.year); if (j == null || j < hom) j = jdAm(d, mo, amNay.year + 1); if (j == null && d === 30) return null; return j; };
  const duongToi = (d, mo) => { const y = ttNgay(hom).yy; let j = jdFromDate(d, mo, y); if (j < hom) j = jdFromDate(d, mo, y + 1); return j; };
  const thangSau = (mo, y) => mo === 12 ? [1, y + 1] : [mo + 1, y];
  const SO = { một: 1, mot: 1, hai: 2, ba: 3, bốn: 4, bon: 4, tư: 4, tu: 4, năm: 5, nam: 5, sáu: 6, bảy: 7, bay: 7, tám: 8, tam: 8, chín: 9, chin: 9, mười: 10, muoi: 10, giêng: 1, gieng: 1, chạp: 12, chap: 12, "mười một": 11, "muoi mot": 11 };
  const THANG_RE = "(này|nay|tới|toi|sau|giêng|gieng|chạp|chap|mười một|muoi mot|một|mot|hai|ba|tư|tu|năm|nam|sáu|bảy|bay|tám|tam|chín|chin|mười|muoi|\\d{1,2})";
  const NGAY_RE = "(\\d{1,2}|một|mot|hai|ba|bốn|bon|năm|nam|sáu|bảy|bay|tám|tam|chín|chin|mười|muoi)";
  /* "rằm tháng này", "mồng một tháng tới", "mùng 5 tháng 5", "rằm tháng giêng" */
  const ngayAmTheoThang = (d, t) => {
    if (/^(này|nay)$/.test(t)) { const j = jdAm(d, amNay.month, amNay.year) ?? (d === 30 ? jdAm(29, amNay.month, amNay.year) : null); if (j != null && j < hom) ket.daQua = true; return j; }
    if (/^(tới|toi|sau)$/.test(t)) { const [mo, y] = thangSau(amNay.month, amNay.year); return jdAm(d, mo, y) ?? (d === 30 ? jdAm(29, mo, y) : null); }
    const mo = /^\d+$/.test(t) ? +t : SO[t];
    return mo >= 1 && mo <= 12 ? amToi(d, mo) : null;
  };
  if (!daCo()) cat(new RegExp(`\\s(?:ngày\\s+|ngay\\s+)?(rằm|ram|(?:mùng|mồng|mung|mong)\\s*${NGAY_RE})\\s+(?:tháng|thang)\\s+${THANG_RE}(?:\\s+(?:âm lịch|am lich|âm|am))?${B}`), m => {
    const d = /^r/.test(m[1]) ? 15 : (/^\d+$/.test(m[2]) ? +m[2] : SO[m[2]]);
    if (!(d >= 1 && d <= 30)) return false;
    const j = ngayAmTheoThang(d, m[3]);
    if (j == null) { ket.loi = "Ngày âm không hợp lệ."; return false; }
    ket.jd = j; ket.am = true;
  });
  /* "ngày 5 tháng 5 âm", "10/3 âm lịch" */
  if (!daCo()) cat(new RegExp(`\\s(?:ngày\\s+|ngay\\s+)?(\\d{1,2})(?:\\s+(?:tháng|thang)\\s+|/)(\\d{1,2})\\s+(?:âm lịch|am lich|âm|am)${B}`), m => {
    const j = amToi(+m[1], +m[2]); if (j == null) { ket.loi = "Ngày âm không hợp lệ."; return false; } ket.jd = j; ket.am = true;
  });
  /* Cuối tuần, cuối tháng, đầu tháng / đầu tuần sau */
  if (!daCo()) cat(new RegExp(`\\s(?:cuối|cuoi)\\s+(?:tuần|tuan)(\\s+(?:sau|tới|toi))?${B}`), m => {
    const thu = thuCuaJd(hom); let cach = thu === 0 ? 0 : 6 - thu;
    if (m[1]) cach += 7;
    ket.jd = hom + cach;
  });
  if (!daCo()) cat(new RegExp(`\\s(?:cuối|cuoi)\\s+(?:tháng|thang)(\\s+(?:sau|tới|toi|này|nay))?${B}`), m => {
    const t = ttNgay(hom); let [mo, y] = [t.mm, t.yy];
    if (m[1] && /sau|t[oớ]i/.test(m[1])) [mo, y] = thangSau(mo, y);
    const [m2, y2] = thangSau(mo, y);
    ket.jd = jdFromDate(1, m2, y2) - 1;
  });
  if (!daCo()) cat(new RegExp(`\\s(?:đầu|dau)\\s+(?:tháng|thang)\\s+(?:sau|tới|toi)${B}`), () => {
    const t = ttNgay(hom), [mo, y] = thangSau(t.mm, t.yy); ket.jd = jdFromDate(1, mo, y);
  });
  if (!daCo()) cat(new RegExp(`\\s(?:đầu|dau)\\s+(?:tuần|tuan)\\s+(?:sau|tới|toi)${B}`), () => { ket.jd = hom + ((8 - thuCuaJd(hom)) % 7 || 7); });
  if (!daCo()) cat(new RegExp(`\\s(?:ngày|ngay)?\\s*(\\d{1,2})[/\\-.](\\d{1,2})(?:[/\\-.](\\d{2,4}))?${B}`), m => {
    const t = ttNgay(hom); let d = +m[1], mo = +m[2], y = m[3] ? +m[3] : t.yy;
    if (y < 100) y += 2000;
    if (!m[3] && jdFromDate(d, mo, y) < hom) y++;
    if (!m[3] && d === 29 && mo === 2) while (!ngayTrongThang(d, mo, y)) y++;
    if (y < 1900 || y > 2199 || !ngayTrongThang(d, mo, y)) {
      ket.loi = "Ngày không tồn tại. Kiểm tra lại ngày, tháng và năm.";
      return false;
    }
    const j = jdFromDate(d, mo, y);
    ket.jd = j;
  });
  /* Tên lễ tết: hiểu ngày nhưng GIỮ chữ trong tên việc ("Mua bánh trung thu") */
  if (!daCo()) {
    const thuong = chu.toLowerCase();
    const LE = [
      [/giao thừa|giao thua|tất niên|tat nien/, () => { let j = jdAm(1, 1, amNay.year + 1) - 1; if (j < hom) j = jdAm(1, 1, amNay.year + 2) - 1; return j; }, "Giao thừa"],
      [/nguyên tiêu|nguyen tieu/, () => amToi(15, 1), "Tết Nguyên Tiêu (Rằm tháng Giêng)"],
      [/khai hạ|khai ha|hạ nêu|ha neu/, () => amToi(7, 1), "Khai hạ"],
      [/hàn thực|han thuc|bánh trôi|banh troi/, () => amToi(3, 3), "Tết Hàn thực"],
      [/giỗ tổ|gio to|hùng vương|hung vuong/, () => amToi(10, 3), "Giỗ Tổ Hùng Vương"],
      [/phật đản|phat dan/, () => amToi(15, 4), "Lễ Phật Đản"],
      [/đoan ngọ|doan ngo|sâu bọ|sau bo/, () => amToi(5, 5), "Tết Đoan Ngọ"],
      [/vu lan|xá tội|xa toi/, () => amToi(15, 7), "Lễ Vu Lan"],
      [/trung thu/, () => amToi(15, 8), "Tết Trung Thu"],
      [/trùng cửu|trung cuu/, () => amToi(9, 9), "Tết Trùng Cửu"],
      [/cơm mới|com moi|trùng thập|trung thap/, () => amToi(10, 10), "Tết Cơm mới"],
      [/hạ nguyên|ha nguyen/, () => amToi(15, 10), "Tết Hạ Nguyên"],
      [/ông táo|ong tao|ông công|ong cong|táo quân|tao quan/, () => amToi(23, 12), "Ông Công Ông Táo"],
      [/thanh minh|tảo mộ|tao mo/, () => { for (let k = 0; k < 370; k++) if (laNgayThanhMinh(hom + k)) return hom + k; return null; }, "Tiết Thanh minh"],
      [/quốc khánh|quoc khanh/, () => duongToi(2, 9), "Quốc khánh"],
      [/giải phóng miền nam|giai phong mien nam|ngày giải phóng|ngay giai phong|thống nhất đất nước/, () => duongToi(30, 4), "Ngày Giải phóng miền Nam"],
      [/quốc tế lao động|quoc te lao dong|ngày lao động|ngay lao dong/, () => duongToi(1, 5), "Quốc tế Lao động"],
      [/văn hoá việt nam|văn hóa việt nam|van hoa viet nam|ngày văn hoá|ngày văn hóa/, () => duongToi(24, 11), "Ngày Văn hóa Việt Nam"],
      [/nhà giáo|nha giao/, () => duongToi(20, 11), "Ngày Nhà giáo Việt Nam"],
      [/phụ nữ việt nam|phu nu viet nam|20\/10/, () => duongToi(20, 10), "Ngày Phụ nữ Việt Nam"],
      [/quốc tế phụ nữ|quoc te phu nu/, () => duongToi(8, 3), "Quốc tế Phụ nữ"],
      [/giáng sinh|giang sinh|noel/, () => duongToi(24, 12), "Lễ Giáng sinh"],
      [/valentine|tình nhân|tinh nhan/, () => duongToi(14, 2), "Lễ Tình nhân"],
      [/tết dương|tet duong|năm mới dương|nam moi duong/, () => duongToi(1, 1), "Tết Dương lịch"],
      [/(?:^|\s)(?:tết|tet)(?=[\s,.;!?]|$)/, () => amToi(1, 1), "Tết Nguyên Đán"]
    ];
    for (const [re, tinh, ten] of LE) if (re.test(thuong)) { const j = tinh(); if (j != null) { ket.jd = j; ket.le = ten; } break; }
  }
  if (!daCo()) cat(new RegExp(`\\s(sáng|sang|trưa|trua|chiều|chieu|tối|toi)\\s+(?:ngày\\s+|ngay\\s+)?(nay|mai|mốt|mot|kia)${B}`), m => {
    ket.jd = hom + (/mai/.test(m[2]) ? 1 : /m[oố]t|kia/.test(m[2]) ? 2 : 0);
    buoiMacDinh = /s[aá]ng/.test(m[1]) ? "08:00" : /tr[uư]a/.test(m[1]) ? "12:00" : /chi[eề]u/.test(m[1]) ? "15:00" : "20:00";
  });
  if (!daCo()) cat(new RegExp(`\\s(hôm nay|hom nay|nay)${B}`), () => { ket.jd = hom; });
  if (!daCo()) cat(new RegExp(`\\s(ngày mai|ngay mai|mai)${B}`), () => { ket.jd = hom + 1; });
  if (!daCo()) cat(new RegExp(`\\s(ngày kia|ngay kia|ngày mốt|ngay mot|mốt|mot|kia)${B}`), () => { ket.jd = hom + 2; });
  if (!daCo()) cat(new RegExp(`\\s(tuần sau|tuan sau|tuần tới|tuan toi)${B}`), () => { ket.jd = hom + ((8 - thuCuaJd(hom)) % 7 || 7); });
  if (!daCo()) cat(new RegExp(`\\s(?:(?:thứ|thu)\\s*(hai|ba|tư|tu|năm|nam|sáu|sau|bảy|bay|[2-7])|t([2-7])|(chủ nhật|chu nhat|cn))(\\s+(?:tuần sau|tuan sau))?${B}`), m => {
    const ten = { hai: 1, ba: 2, tư: 3, tu: 3, năm: 4, nam: 4, sáu: 5, sau: 5, bảy: 6, bay: 6 };
    const thu = m[3] ? 0 : m[2] ? +m[2] - 1 : /^\d$/.test(m[1]) ? +m[1] - 1 : ten[m[1]];
    let cach = (thu - thuCuaJd(hom) + 7) % 7 || 7;
    if (m[4]) cach += 7;
    ket.jd = hom + cach;
  });
  /* "rằm", "mồng một", "mùng 5" chưa nói tháng nào: lấy lần tới gần nhất và gợi ý tháng này / tháng tới */
  const goiYAm = (d, ten) => {
    const [mo2, y2] = thangSau(amNay.month, amNay.year);
    const nay = jdAm(d, amNay.month, amNay.year), toi = jdAm(d, mo2, y2);
    ket.goiY = [];
    if (nay != null && nay >= hom) ket.goiY.push({ nhan: `${ten} tháng này`, jd: nay });
    if (toi != null) ket.goiY.push({ nhan: `${ten} tháng tới`, jd: toi });
    return ket.goiY.length ? ket.goiY[0].jd : null;
  };
  if (!daCo()) cat(new RegExp(`\\s(rằm|ram)${B}`), () => { ket.jd = goiYAm(15, "Rằm"); ket.am = true; });
  if (!daCo()) cat(new RegExp(`\\s(?:mùng|mồng|mung|mong)\\s*${NGAY_RE}${B}`), m => {
    const n = /^\d+$/.test(m[1]) ? +m[1] : SO[m[1]]; if (!(n >= 1 && n <= 10)) return false;
    ket.jd = goiYAm(n, n === 1 ? "Mồng Một" : `Mùng ${n}`); ket.am = true;
  });
  if (!daCo()) cat(new RegExp(`\\s(?:ngày|ngay)\\s+(\\d{1,2})${B}`), m => {
    const t = ttNgay(hom); let d = +m[1], mo = t.mm, y = t.yy;
    if (d < t.dd) { mo++; if (mo > 12) { mo = 1; y++; } }
    if (!ngayTrongThang(d, mo, y)) { ket.loi = "Ngày không hợp lệ."; return false; }
    ket.jd = jdFromDate(d, mo, y);
  });
  if (!ket.gio && buoiMacDinh) ket.gio = buoiMacDinh;
  // Có giờ mà không có ngày: hôm nay nếu còn kịp, không thì ngày mai
  ket.ngayRo = ket.jd != null;
  if (!ket.loi && ket.gio && ket.jd == null) {
    const [h, p] = ket.gio.split(":").map(Number);
    ket.jd = h * 60 + p > bay.getHours() * 60 + bay.getMinutes() ? hom : hom + 1;
  }
  if (ket.lap !== "khong" && ket.jd == null) ket.jd = hom;
  ket.ten = chu.replace(/\s+/g, " ").replace(/^[\s,.;:-]+|[\s,.;:-]+$/g, "").trim();
  if (ket.ten) ket.ten = ket.ten[0].toUpperCase() + ket.ten.slice(1);
  return ket;
}

function nhanNgayViec(jd, coThu) {
  const hom = jdHomNay(), t = ttNgay(jd), k = jd - hom;
  if (k === 0) return "Hôm nay";
  if (k === 1) return "Ngày mai";
  if (k === -1) return "Hôm qua";
  const thu = THU_NGAN[thuCuaJd(jd)], nam = t.yy !== ttNgay(hom).yy ? `/${t.yy}` : "";
  return `${coThu === false ? "" : thu + " "}${hai(t.dd)}/${hai(t.mm)}${nam}`;
}
const hanCua = v => v.jd == null ? Infinity : v.jd * 1440 + (v.gio ? v.gio.split(":").reduce((h, p) => +h * 60 + +p) : 1439.5);
const bayGio = () => { const d = new Date(); return jdHomNay() * 1440 + d.getHours() * 60 + d.getMinutes(); };
const quaHan = v => !v.xong && v.jd != null && hanCua(v) < bayGio() && (v.gio || v.jd < jdHomNay());
const viecCuaNgay = j => viec.filter(v => !v.xong && v.jd === j);
const soViecCan = () => viec.filter(v => !v.xong && v.jd != null && v.jd <= jdHomNay()).length;

function ngayLapTiep(v) {
  const goc = v.jd == null ? jdHomNay() : v.jd;
  if (v.lap === "ngay") return goc + 1;
  if (v.lap === "tuan") return goc + 7;
  const t = ttNgay(goc);
  let mo = t.mm + (v.lap === "thang" ? 1 : 0), y = t.yy + (v.lap === "nam" ? 1 : 0);
  if (mo > 12) { mo = 1; y++; }
  const dai = jdFromDate(1, mo === 12 ? 1 : mo + 1, mo === 12 ? y + 1 : y) - jdFromDate(1, mo, y);
  return jdFromDate(Math.min(v.ngayNeo ?? t.dd, dai), mo, y);
}

/* ── Thông báo tạm có nút Hoàn tác ── */
let henBao = 0, luotBao = 0;
function baoTam(noiDung, hoanTac, giuLau, con = HAN_HOAN) {
  const el = $("bao-tam");
  clearTimeout(henBao);
  const luot = ++luotBao;
  el.innerHTML = `<span>${noiDung}</span>${hoanTac ? '<button type="button" id="bt-hoan">' + ic("moLai") + '<span>Hoàn tác</span></button>' : ""}`;
  el.classList.add("hien"); el.removeAttribute("aria-hidden");
  const an = () => {
    if (luot !== luotBao) return;
    luotBao++; el.classList.remove("hien"); el.setAttribute("aria-hidden", "true");
    if (hoanTac) $("bt-hoan").onclick = null;
  };
  if (hoanTac) $("bt-hoan").onclick = () => {
    if (luot !== luotBao) return;
    clearTimeout(henBao); an(); return hoanTac();
  };
  henBao = setTimeout(an, giuLau ? 9000 : con);
}

/* Một dòng việc. coNgay: ghi ngày ở dòng phụ khi nhóm không theo một ngày (Quá hạn, Đã xong) */
function veMucViec(v, coNgay) {
  const hom = jdHomNay(), qh = quaHan(v), k = v.jd == null ? null : v.jd - hom;
  const phu = [coNgay && v.jd != null ? nhanNgayViec(v.jd) : "", v.gio || "", v.lap !== "khong" ? `↻ ${chuThuong(LAP[v.lap])}` : "",
    v.uuTien ? `ưu tiên ${UU[v.uuTien].toLowerCase()}` : ""].filter(Boolean).join(" · ");
  const dem = v.xong ? "Đã xong" : k == null ? "" : qh ? (k < 0 ? chuDem(k) : "Quá giờ") : (k === 0 || k === 1) && !coNgay ? (v.gio || "") : k === 0 ? (v.gio || "Hôm nay") : chuDem(k); /* trong nhóm Hôm nay / Ngày mai không nhắc lại tên nhóm */
  return dongSo({ attr: `data-viec-id="${esc(v.id)}"`, sang: viecChon === v.id, lop: v.xong ? "da-xong" : "",
    bieu: chonBieu(v.ten, "viec", v.bieu), ten: v.ten, phu, dem, demLop: qh ? "qua" : k === 0 && !v.xong ? "nay" : "" });
}
/* Tấm chi tiết một việc: Xong (hoặc Mở lại) · Sửa · Xoá — Xong và Xoá đều có Hoàn tác */
function moTamViec(v) {
  const xongLuc = v.xong && v.xongLuc ? `Xong lúc ${new Date(v.xongLuc).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })}` : "";
  moTamCT({
    bieu: chonBieu(v.ten, "viec", v.bieu), ten: v.ten, ghi: v.ghi,
    ngay: v.jd == null ? "Chưa đặt ngày" : `${nhanNgay(v.jd, true)} · ${nhanAm(v.jd)}${v.gio ? ` · ${v.gio}` : ""}`,
    dong: [[v.truocPhut ? `Báo trước ${v.truocPhut} phút` : "", v.uuTien ? `Ưu tiên ${UU[v.uuTien].toLowerCase()}` : "Không ưu tiên", LAP[v.lap].toLowerCase()].join(" · "), xongLuc],
    nut: nutBt(v.xong ? "moLai" : "xong", v.xong ? "Mở lại" : "Xong", `class="ct-chinh" data-ct="xong"`) +
      nutBt("sua", "Sửa", `class="ct-chu" data-ct="sua"`) + nutBt("xoa", "Xoá", `class="ct-chu ct-xoa" data-ct="xoa"`),
    lam: k => {
      dongTam();
      if (k === "xong") { if (!v.xong && v.lap === "khong") viecChon = null; return tichViec(v.id, v); }
      if (k === "sua") { moFormViec(v); veViec(); $("khung").scrollTop = 0; return; }
      return xoaMuc(KHOA_VIEC, [v], `Đã xoá “${esc(v.ten)}”`);
    }
  });
}
/* Tiêu đề nhóm ngày trên trang sổ: chữ thường, con số viết Bodoni như tờ lịch */
function tieuDeNgay(j) {
  const k = j - jdHomNay(), t = ttNgay(j), so = `<span class="so">${hai(t.dd)}/${hai(t.mm)}${t.yy !== ttNgay(jdHomNay()).yy ? "/" + t.yy : ""}</span>`;
  return k === 0 || k === 1 ? `${k ? "Ngày mai" : "Hôm nay"}<em>${THU[thuCuaJd(j)]} ${hai(t.dd)}/${hai(t.mm)} · ${nhanAm(j)}</em>`
    : `${THU[thuCuaJd(j)]} ${so}<em>${nhanAm(j)}</em>`;
}

function veViec() {
  const hom = jdHomNay(), conLai = viec.filter(v => !v.xong);
  const nhom = {
    homnay: conLai.filter(v => v.jd != null && v.jd <= hom),
    saptoi: conLai.filter(v => v.jd != null && v.jd > hom),
    tatca: conLai,
    xong: viec.filter(v => v.xong)
  };
  const TEN = { homnay: "Hôm nay", saptoi: "Sắp tới", tatca: "Tất cả", xong: "Đã xong" };
  $("loc-viec").innerHTML = Object.keys(TEN).map(k =>
    `<button type="button" role="tab" class="loc l-${k}${locViec === k ? " chon" : ""}" data-loc="${k}" aria-selected="${locViec === k}">
      <b>${nhom[k].length}</b><span>${TEN[k]}</span></button>`).join("");

  const sap = ds => ds.slice().sort((a, b) => hanCua(a) - hanCua(b) || b.uuTien - a.uuTien || a.taoLuc - b.taoLuc);
  let html = "";
  if (!viec.some(v => v.id === viecChon)) viecChon = null;
  /* Cả danh sách nằm trên một trang sổ; mỗi nhóm ngày có một dòng tiêu đề */
  const nhomDs = (td, ds, coNgay, lop) => `<h4 class="ds-td${lop ? " " + lop : ""}">${td}</h4><ul class="ds-so">${ds.map(v => veMucViec(v, coNgay)).join("")}</ul>`;
  if (locViec === "xong") {
    const ds = nhom.xong.slice().sort((a, b) => (b.xongLuc || 0) - (a.xongLuc || 0)).slice(0, 60);
    html = ds.length ? `<div class="to-so">${nhomDs("Đã hoàn thành", ds, true)}</div>${nutBt("xoa", "Xoá hết việc đã xong", `class="nut nho xoa-xong" data-xoa-xong`)}` : "";
  } else {
    const ds = sap(nhom[locViec]), cum = new Map();
    ds.forEach(v => {
      const k = v.jd == null ? "khong" : quaHan(v) && v.jd < hom ? "qua" : String(v.jd);
      if (!cum.has(k)) cum.set(k, []);
      cum.get(k).push(v);
    });
    const thuTu = [...cum.keys()].sort((a, b) => (a === "qua" ? -1 : b === "qua" ? 1 : a === "khong" ? 1 : b === "khong" ? -1 : +a - +b));
    html = thuTu.length ? `<div class="to-so">${thuTu.map(k => k === "qua" ? nhomDs("Quá hạn", cum.get(k), true, "qua")
      : k === "khong" ? nhomDs("Chưa đặt ngày", cum.get(k), false) : nhomDs(tieuDeNgay(+k), cum.get(k), false)).join("")}</div>` : "";
  }
  if (!html) {
    const loi = { homnay: ["Hôm nay rảnh việc", "Bấm “Thêm”, gõ một câu như “Gọi anh Tuấn 9h sáng mai” — ứng dụng tự điền ngày, giờ."],
      saptoi: ["Chưa có việc sắp tới", "Thêm việc có ngày, ví dụ “Họp giao ban thứ 2 hằng tuần”, “Đi lễ chùa rằm”."],
      tatca: ["Chưa có việc nào", "Bấm “Thêm” để thêm việc đầu tiên."],
      xong: ["Chưa hoàn thành việc nào", "Chạm một việc rồi bấm “Xong”."] }[locViec];
    html = `<div class="viec-trong"><b>${loi[0]}</b>${loi[1]}</div>`;
  }
  $("ds-viec").innerHTML = html;

  const can = soViecCan();
  $("dem-viec").hidden = !can; $("dem-viec").textContent = can;
  const xb = $("xin-bao");
  xb.hidden = !("Notification" in window) || Notification.permission !== "default" || !viec.some(v => !v.xong && v.gio);
  if (!xb.hidden) xb.innerHTML = `<span>Bật thông báo để được nhắc đúng giờ khi ứng dụng đang mở.</span><button type="button" class="nut nho" data-xin-bao>Bật</button>`;
}

function capNhatViec(goc, sua, choHoan = false) {
  const moi = chuanViec({...goc,...sua});
  if (["jd","gio","truocPhut"].some(k => moi[k] !== goc[k])) moi.daBao = false;
  // Xong/Mở lại chỉ ghi các trường của thao tác, không chuẩn hóa lại
  // những trường không liên quan của một bản ghi cũ.
  const doi = choHoan ? {...sua} : moi;
  if (choHoan && moi.jd !== goc.jd) {
    doi.daBao = false;
    doi.ngayNeo = moi.ngayNeo;
  }
  return doiMuc(KHOA_VIEC, [goc], () => doi, choHoan);
}
async function tichViec(id, v = viec.find(x => x.id === id)) {
  if (!v) return;
  const tiep = !v.xong && v.lap !== "khong" ? ngayLapTiep(v) : null;
  if (tiep != null && tiep > JD_MAX) { baoTam("Lần tới ngoài phạm vi lịch. Đã giữ nguyên việc."); return; }
  const sua = v.xong ? {xong:false, xongLuc:null} : tiep != null ? {jd:tiep} : {xong:true, xongLuc:Date.now()};
  const gd = await capNhatViec(v, sua, true);
  if (!gd) return;
  ve();
  baoTam(`${v.xong ? "Đã mở lại" : "Đã xong"} “${esc(v.ten)}”` +
    (tiep == null ? "" : ` · lần tới ${nhanNgayViec(tiep)}`), gd.hoan);
}

/* ── Khung nhập việc (giống khung Ngày lặp lại) ── */
const jdSangO = jd => jd == null ? "" : (t => `${t.yy}-${hai(t.mm)}-${hai(t.dd)}`)(ttNgay(jd));
const oSangJd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? jdFromDate(+m[3], +m[2], +m[1]) : null; };
let chamTay = {}, viecGoc = null;
function datUu(n) { document.querySelectorAll("#v-uu [data-uu]").forEach(b => b.classList.toggle("chon", +b.dataset.uu === n)); }
const docUu = () => +(document.querySelector("#v-uu .chon") || { dataset: { uu: 0 } }).dataset.uu;
function moFormViec(v) {
  viecSua = v ? v.id : null; chamTay = {}; viecGoc = v;
  $("v-them").open = !!(v && (v.ghi || v.bieu || v.uuTien));
  $("v-truoc").value = v?.truocPhut ?? 0;
  hienSoan("f-viec", true);
  $("v-go").value = v ? v.ten : "";
  $("v-ngay").value = v ? jdSangO(v.jd) : ""; $("v-gio").value = v && v.gio || "";
  datUu(v ? v.uuTien : 0); $("v-lap").value = v ? v.lap : "khong"; $("v-ghi").value = v ? v.ghi : ""; datBieu("v-bieu", v ? v.bieu : "");
  $("v-td").textContent = v ? "Sửa việc" : "Việc mới";
  $("v-luu").innerHTML = v ? `${ic("luu")}<span>Lưu</span>` : `${ic("them")}<span>Thêm việc</span>`; $("v-loi").textContent = "";
  lichViecMo = gioViecMo = false;
  hieuNhap();
  /* Sửa việc: không tự đặt con trỏ, để bàn phím iPhone khỏi bật lên che nửa tờ khi chỉ muốn đổi ngày */
  if (!v) $("v-go").focus();
}
function dongFormViec() {
  viecSua = null;
  hienSoan("f-viec", false);
}
/* Dòng Ngày (chip Hôm nay · Ngày mai · Chọn ngày + lịch nhỏ), dòng Giờ nhắc (lưới giờ), chip Lặp lại */
let lichViecMo = false, gioViecMo = false, lichViecXem = null;
function veSoanViec() {
  const hom = jdHomNay(), j = oSangJd($("v-ngay").value), gio = $("v-gio").value;
  const khac = j != null && j !== hom && j !== hom + 1;
  $("v-ngay-chon").innerHTML = chip(j === hom, 'data-vn="0"', "Hôm nay") + chip(j === hom + 1, 'data-vn="1"', "Ngày mai") +
    chip(khac || lichViecMo, 'data-vn="lich"', `${ic("lich")}${khac ? `${THU_NGAN[thuCuaJd(j)]} ${hai(ttNgay(j).dd)}/${hai(ttNgay(j).mm)}${ttNgay(j).yy !== ttNgay(hom).yy ? "/" + ttNgay(j).yy : ""}` : "Chọn ngày"}`);
  $("v-lich").hidden = !lichViecMo;
  if (lichViecMo) {
    if (!lichViecXem) { const t = ttNgay(j ?? hom); lichViecXem = { mm: t.mm, yy: t.yy }; }
    $("v-lich").innerHTML = lichNho(j, lichViecXem) + (j != null ? `<button type="button" class="sx-lien" data-ln-bo>${ic("huy")}Chưa đặt ngày</button>` : "");
  }
  $("v-gio-chon").innerHTML = `${gio ? `<b>${gio}</b>` : `<span class="mo">Không nhắc giờ</span>`}${j != null ? `<em>${nhanNgay(j)} · ${nhanAm(j)}</em>` : ""}`;
  $("v-gio-chon").classList.toggle("dang-mo", gioViecMo);
  $("v-gio-luoi").hidden = !gioViecMo;
  $("v-bao-som").hidden = !gio;
  $("v-truoc").disabled = !gio;
  if (gioViecMo && document.activeElement?.id !== "v-gio-tay") $("v-gio-luoi").innerHTML = luoiGio(gio);
  $("v-lap-chon").innerHTML = Object.entries({ khong: "Không", ngay: "Ngày", tuan: "Tuần", thang: "Tháng", nam: "Năm" })
    .map(([k, t]) => chip($("v-lap").value === k, `data-vl="${k}"`, t)).join("");
}
function datNgayViec(j) {
  $("v-ngay").value = jdSangO(j); chamTay.ngay = 1; hieuNhap();
}
/* Gõ câu tự nhiên: hiện nhãn xem trước và tự điền các ô chưa sửa tay */
function hieuNhap() {
  const g = $("v-go").value.trim();
  const k = g === viecGoc?.ten ? {} : phanTichViec(g), the = [];
  if (!chamTay.ngay) $("v-ngay").value = jdSangO(k.ngayRo ? k.jd : viecGoc?.jd ?? k.jd);
  if (!chamTay.gio) $("v-gio").value = k.gio || viecGoc?.gio || "";
  if (!chamTay.lap) $("v-lap").value = k.lap && k.lap !== "khong" ? k.lap : viecGoc?.lap || "khong";
  if (!chamTay.uu) datUu(k.uuTien || viecGoc?.uuTien || 0);
  k.jd = oSangJd($("v-ngay").value);
  k.gio = $("v-gio").value;
  k.lap = $("v-lap").value;
  k.uuTien = docUu();
  $("v-loi").textContent = k.loi || "";
  if (k.loi) { $("v-hieu").textContent = k.loi; veSoanViec(); return; }
  if (k.jd != null) the.push(`<span class="the-ngay">${ic("lich")}${nhanNgayViec(k.jd)}${k.jd - jdHomNay() > 1 ? ` · ${ttNgay(k.jd).am.day}/${ttNgay(k.jd).am.month} âm` : ""}</span>`);
  if (k.gio) the.push(`<span class="the-hen">${ic("dongHo")}${k.gio}</span>`);
  if (k.lap !== "khong") the.push(`<span class="the-lap">↻ ${LAP[k.lap]}</span>`);
  if (k.uuTien) the.push(`<span class="the-uu p${k.uuTien}">${ic("co")}Ưu tiên ${UU[k.uuTien].toLowerCase()}</span>`);
  /* Gợi ý: tên lễ tết nhận ra được, ngày trùng lễ, và các lựa chọn khi câu chưa rõ tháng */
  const jdHien = chamTay.ngay ? oSangJd($("v-ngay").value) : k.jd;
  if (chamTay.ngay && jdHien != null && the.length && /the-ngay/.test(the[0])) the[0] = `<span class="the-ngay">${ic("lich")}${nhanNgayViec(jdHien)} · ${ttNgay(jdHien).am.day}/${ttNgay(jdHien).am.month} âm</span>`;
  if (k.le) the.push(`<span class="the-le">${ic("sao")}${esc(k.le)}</span>`);
  else if (jdHien != null) {
    const le = leCuaNgay(jdHien).filter(l => l.loai !== "ram").map(l => l.ten);
    if (le.length) the.push(`<span class="the-le">${ic("sao")}Trùng ${esc(le[0])}</span>`);
  }
  if (k.daQua) the.push(`<span class="the-uu p3">Ngày này trong tháng đã qua</span>`);
  if (k.goiY && k.goiY.length > 1) {
    the.push(`<span class="goi-y-nhan">Chọn:</span>` + k.goiY.map(g =>
      `<button type="button" class="goi-y${g.jd === jdHien ? " chon" : ""}" data-goi-jd="${g.jd}">${esc(g.nhan)} · ${hai(ttNgay(g.jd).dd)}/${hai(ttNgay(g.jd).mm)}</button>`).join(""));
  }
  $("v-hieu").innerHTML = the.join("");
  veSoanViec();
}

/* Chạm một dòng ghi trên tờ lịch: mở đúng mục trong thẻ Nhắc — đổi bộ lọc việc nếu mục nằm ở nhóm khác,
   làm sáng dòng đó và cuộn danh sách tới nó */
function chiToiMuc(trang, id) {
  if (trang === "viec") {
    const v = viec.find(x => x.id === id);
    if (!v) return;
    const hom = jdHomNay(), can = v.xong ? "xong" : v.jd == null ? "tatca" : v.jd > hom ? "saptoi" : "homnay";
    if (locViec !== can && !(locViec === "tatca" && !v.xong)) locViec = can;
    viecChon = id; veViec();
  } else {
    if (!nhac.some(x => x.id === id)) return;
    nhacChon = id; veNhac();
  }
  const toi = () => {
    const li = document.querySelector(trang === "viec" ? `#ds-viec [data-viec-id="${id}"]` : `#ds-nhac [data-chon="${id}"]`);
    if (!li) return;
    /* Đặt thẳng chỗ cuộn của khung danh sách (cuộn mềm bị hiệu ứng chuyển thẻ cắt ngang, không tới nơi); mục nằm giữa khung */
    const khung = li.closest("#ds-viec, #ds-nhac .ds-so");
    if (khung && khung.scrollHeight > khung.clientHeight) {
      const a = li.getBoundingClientRect(), b = khung.getBoundingClientRect();
      khung.scrollTop += a.top - b.top - (khung.clientHeight - a.height) / 2;
    } else li.scrollIntoView({ block: "center" });
    li.classList.remove("vua-them"); void li.offsetWidth; li.classList.add("vua-them");
  };
  /* Cuộn ngay (bố cục đã có sau veViec), cuộn lại một nhịp sau phòng thẻ Nhắc vừa hiện còn đổi kích thước */
  toi(); setTimeout(toi, 120);
}

/* ── Nhắc đúng giờ (khi ứng dụng đang mở) ── */
async function soatGio() {
  const denHan = (v, bay) => {
    if (v.xong || v.daBao || v.jd == null || !v.gio) return false;
    const han = hanCua(v) - v.truocPhut;
    return han <= bay && bay - han < 360;
  };
  const lucKiem = bayGio();
  if (!viec.some(v => denHan(v, lucKiem))) return;
  const bao = await khoaGhiNhac((bo,n,ds) => {
    const bay = bayGio(), muc = ds.map(hienViec).filter(v => denHan(v,bay));
    if (!muc.length) return [];
    const ids = new Set(muc.map(v => v.id));
    const moi = ds.map(v => ids.has(v.id) ? {...v,daBao:true} : v);
    ghiPhien(bo, {[KHOA_VIEC]:JSON.stringify(moi)}, KHOA_VIEC, ids);
    return muc;
  });
  if (!bao?.length) return;
  ve();
  bao.forEach(v => {
      baoTam(`${ic("dongHo")}${v.truocPhut ? "Hẹn lúc " + v.gio : "Đến giờ"}: “${esc(v.ten)}”${v.ghi ? ` — ${esc(v.ghi.split("\n")[0])}` : ""}`, null, true);
      if (navigator.vibrate) navigator.vibrate([180, 80, 180]);
      if ("Notification" in window && Notification.permission === "granted" && navigator.serviceWorker) {
        navigator.serviceWorker.getRegistration().then(r => r && r.showNotification(v.ten, {
          body: `${v.gio}${v.ghi ? " · " + v.ghi : ""}`, icon: "./icon-192.png", badge: "./icon-192.png", tag: v.id
        })).catch(() => {});
      }
  });
}

function ganViec() {
  const phu = document.createElement("div");
  phu.id = "lp-ban-cu"; phu.hidden = true; phu.className = "nhac-loi";
  phu.innerHTML = '<span></span> <button type="button" class="nut nho">Xuất đối chiếu</button> <button type="button" class="nut nho" data-an>Đóng</button>';
  $("nhac").querySelector(".nhac-nhanh").after(phu);
  const trang = docKhoa(KHOA_TRANG, "viec");
  const datTrang = t => {
    $("nhac").dataset.trang = t;
    document.querySelectorAll("[data-nhac-trang]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.nhacTrang === t)));
    ghiKhoa(KHOA_TRANG, t);
  };
  datTrang(trang === "lap" ? "lap" : "viec");
  $("v-huy").innerHTML = `${ic("huy")}<span>Huỷ</span>`;
  datNutThem("v-mo", false);
  $("nhac").addEventListener("click", e => {
    const b = e.target.closest("[data-nhac-trang]");
    if (b) datTrang(b.dataset.nhacTrang);
  });
  /* Khung nhập */
  $("v-go").addEventListener("input", hieuNhap);
  $("v-hieu").addEventListener("click", e => {
    const b = e.target.closest("[data-goi-jd]");
    if (!b) return;
    datNgayViec(+b.dataset.goiJd);
  });
  /* Ngày: chạm lại chip đang chọn thì bỏ ngày; "Chọn ngày" mở lịch nhỏ */
  $("v-ngay-chon").addEventListener("click", e => {
    const b = e.target.closest("[data-vn]"); if (!b) return;
    if (b.dataset.vn === "lich") { lichViecMo = !lichViecMo; lichViecXem = null; gioViecMo = false; veSoanViec(); return; }
    const j = jdHomNay() + +b.dataset.vn;
    lichViecMo = false;
    $("v-ngay").value = oSangJd($("v-ngay").value) === j ? "" : jdSangO(j); chamTay.ngay = 1; hieuNhap();
  });
  $("v-lich").addEventListener("click", e => {
    const t = e.target.closest("[data-ln-thang]"), d = e.target.closest("[data-ln-jd]");
    if (t) { let { mm, yy } = lichViecXem; mm += +t.dataset.lnThang; if (mm < 1) { mm = 12; yy--; } if (mm > 12) { mm = 1; yy++; } lichViecXem = { mm, yy }; veSoanViec(); }
    else if (d) { lichViecMo = false; datNgayViec(+d.dataset.lnJd); }
    else if (e.target.closest("[data-ln-bo]")) { lichViecMo = false; $("v-ngay").value = ""; chamTay.ngay = 1; hieuNhap(); }
  });
  $("v-gio-chon").addEventListener("click", () => { gioViecMo = !gioViecMo; lichViecMo = false; veSoanViec(); });
  $("v-gio-luoi").addEventListener("input", e => {
    if (e.target.id !== "v-gio-tay" || !e.target.value) return;
    $("v-gio").value = e.target.value;
    chamTay.gio = 1;
    if (!$("v-ngay").value) datNgayViec(jdHomNay());
    else hieuNhap();
  });
  $("v-gio-luoi").addEventListener("click", e => {
    const h = e.target.closest("[data-lg-h]"), p = e.target.closest("[data-lg-p]");
    const [h0, p0] = ($("v-gio").value || "08:00").split(":");
    if (h) $("v-gio").value = `${hai(+h.dataset.lgH)}:${p0}`;
    else if (p) { $("v-gio").value = `${h0}:${hai(+p.dataset.lgP)}`; gioViecMo = false; }
    else if (e.target.closest("[data-lg-bo]")) { $("v-gio").value = ""; gioViecMo = false; }
    else return;
    chamTay.gio = 1;
    if ($("v-gio").value && !oSangJd($("v-ngay").value)) { $("v-ngay").value = jdSangO(jdHomNay()); chamTay.ngay = 1; }
    hieuNhap();
  });
  $("v-lap-chon").addEventListener("click", e => { const b = e.target.closest("[data-vl]"); if (b) { chamTay.lap = 1; $("v-lap").value = b.dataset.vl; hieuNhap(); } });
  $("v-uu").addEventListener("click", e => { const b = e.target.closest("[data-uu]"); if (b) { chamTay.uu = 1; datUu(+b.dataset.uu); hieuNhap(); } });
  $("v-huy").addEventListener("click", () => { dongFormViec(); veViec(); });
  $("v-mo").addEventListener("click", () => { moFormViec(null); veViec(); });
  ganLuuMotLan("f-viec", async () => {
    const g = $("v-go").value.trim();
    if (!g) { $("v-loi").textContent = "Chưa nhập việc cần làm."; $("v-go").focus(); return; }
    const k = phanTichViec(g);
    if (k.loi && g !== viecGoc?.ten) { $("v-loi").textContent = k.loi; $("v-go").focus(); return; }
    if ($("v-gio").value && !$("v-ngay").value) { $("v-loi").textContent = "Chọn ngày cho giờ nhắc."; $("v-ngay-chon").querySelector("button").focus(); return; }
    // Tên: khi thêm mới lấy phần còn lại sau khi tách ngày giờ; khi sửa mà người dùng không gõ thêm ngày giờ thì giữ nguyên câu
    const ten = g === viecGoc?.ten ? g : k.ten || g;
    const du = { ten, truocPhut: $("v-gio").value ? Number($("v-truoc").value) : 0, jd: oSangJd($("v-ngay").value), gio: $("v-gio").value || null, uuTien: docUu(), lap: $("v-lap").value, ghi: $("v-ghi").value, bieu: docBieu("v-bieu") };
    if (du.lap !== "khong" && du.jd == null) du.jd = jdHomNay();
    let id;
    if (viecSua && (du.jd !== viecGoc.jd || du.lap !== viecGoc.lap)) du.ngayNeo = null;
    const goc = viecGoc;
    if (viecSua) {
      id = viecSua;
      if (!await capNhatViec(goc, du)) return;
      baoTam(`Đã lưu “${esc(ten)}”`);
    } else {
      const v = chuanViec(du);
      if (!await themMuc(KHOA_VIEC, v)) return;
      id = v.id;
    }
    if (viecGoc !== goc) { ve(); return; }
    const vMoi = viec.find(v => v.id === id);
    dongFormViec();
    viecChon = id;
    if (locViec === "xong" || (locViec === "homnay" && (vMoi.jd == null || vMoi.jd > jdHomNay())) || (locViec === "saptoi" && !(vMoi.jd > jdHomNay())))
      locViec = vMoi.jd == null ? "tatca" : vMoi.jd > jdHomNay() ? "saptoi" : "homnay";
    ve();
    const moi = document.querySelector(`[data-viec-id="${id}"]`);
    if (moi) { moi.classList.add("vua-them"); moi.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  });
  $("loc-viec").addEventListener("click", e => {
    const b = e.target.closest("[data-loc]");
    if (b) { locViec = b.dataset.loc; viecChon = null; veViec(); }
  });
  $("xin-bao").addEventListener("click", e => {
    if (!e.target.closest("[data-xin-bao]")) return;
    Notification.requestPermission().then(() => veViec()).catch(() => {});
  });
  const ds = $("ds-viec");
  ds.addEventListener("click", e => {
    const li = e.target.closest("[data-viec-id]"), id = li && li.dataset.viecId;
    if (e.target.closest("[data-xoa-xong]")) {
      const muc = viec.filter(v => v.xong);
      return xoaMuc(KHOA_VIEC, muc, `Đã xoá ${muc.length} việc đã xong`);
    }
    if (!id) return;

    const v = viec.find(x => x.id === id);
    if (v) { viecChon = id; veViec(); moTamViec(v); }
  });
  ds.addEventListener("keydown", e => {
    const li = e.target.closest("[data-viec-id]");
    if (li && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); li.querySelector("[data-mo]").click(); }
  });
  setInterval(soatGio, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { soatGio(); veViec(); } });
  soatGio();
}


/* ── Nói thay gõ (1.41.0, anh Bắc 24/11/2026): nút micro cạnh ô gõ câu, giọng nói đổi ra chữ rồi qua bộ hiểu câu như khi gõ.
   Dùng bộ nhận giọng của trình duyệt / điện thoại; chương trình không ghi, không lưu âm thanh — chỉ giữ chữ.
   Máy không có bộ nhận giọng thì không hiện nút (vẫn dùng được micro trên bàn phím). */
function ganGiong(idO, idLoi) {
  const NG = window.SpeechRecognition || window.webkitSpeechRecognition, o = $(idO);
  if (!NG || !o) return;
  const bao = $(idLoi), nut = document.createElement("button");
  nut.type = "button"; nut.className = "nut-noi"; nut.setAttribute("aria-label", "Nói thay gõ"); nut.title = "Nói thay gõ";
  nut.innerHTML = ic("micro");
  const hang = document.createElement("div"); hang.className = "go-noi";
  o.parentNode.insertBefore(hang, o); hang.append(o, nut);
  let nhan = null, goc = "";
  const xong = () => { nut.classList.remove("dang"); nut.setAttribute("aria-label", "Nói thay gõ"); nhan = null; };
  const LOI = { "not-allowed": "Chưa cho phép dùng micro — bật trong phần Cài đặt của máy.", "service-not-allowed": "Máy chưa cho nhận giọng nói ở đây — dùng micro trên bàn phím.",
    "no-speech": "Chưa nghe thấy tiếng nói, bấm micro rồi nói lại.", "audio-capture": "Không mở được micro.", "network": "Cần có mạng để đổi giọng nói ra chữ." };
  nut.addEventListener("click", () => {
    if (nhan) { nhan.stop(); return; }
    try { nhan = new NG(); } catch (e) { if (bao) bao.textContent = LOI["service-not-allowed"]; return; }
    nhan.lang = "vi-VN"; nhan.interimResults = true; nhan.continuous = false; nhan.maxAlternatives = 1;
    goc = o.value.trim(); if (bao) bao.textContent = "";
    nhan.onresult = e => {
      let chu = ""; for (let i = 0; i < e.results.length; i++) chu += e.results[i][0].transcript;
      o.value = (goc ? goc + " " : "") + chu.trim();
      o.dispatchEvent(new Event("input", { bubbles: true }));
    };
    nhan.onerror = e => { if (bao && e.error !== "aborted") bao.textContent = LOI[e.error] || LOI["service-not-allowed"]; xong(); };
    nhan.onend = xong;
    try { nhan.start(); nut.classList.add("dang"); nut.setAttribute("aria-label", "Dừng nghe"); } catch (e) { xong(); }
  });
}
ganGiong("v-go", "v-loi");
ganGiong("n-cau", "n-loi");
