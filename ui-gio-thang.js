/* Lịch Pháp © 2026 Lê Lệnh Bắc. Bảo lưu mọi quyền. Bản chính thức, miễn phí: https://lelenhbac1974hn-web.github.io/lich-phap/ — cấm đưa lên chợ ứng dụng, bán hay phát hành lại khi chưa được phép (xem LICENSE). */
/* GIAO DIỆN — PHÁN ĐỊNH, GIỜ, THÁNG: thẻ phán định (Cộng sao / Theo sách), dải tóm tắt, mặt đồng hồ 12 giờ, ba thẻ trực · thần · tú, lịch tháng.
   Giao diện chia nhiều tệp, nạp theo thứ tự trong index.html: ui-chung → ui-to-lich → ui-gio-thang → ui-sao → ui-nhac → ui-khoi-dong.
   Các tệp dùng chung tên khai báo ở mức ngoài cùng (hằng, hàm, trạng thái st); chỉ ui-khoi-dong.js gắn sự kiện chung và vẽ lần đầu. */
"use strict";

/* ── Phán định tốt xấu ── */
/* Bỏ ghi chú số trang "(TT tr.9)" khỏi câu hiện cho người dùng */
const boTrang = s => String(s).replace(/\s*\(TT tr\.[^)]*\)/g, "");
/* Nút chọn kiểu luận: Cộng sao (thang điểm) · Theo sách (quy tắc Ngọc Hạp Thông Thư) — tab gạch chân trên đầu tờ */
const nutKieu = () => `<div class="pd-kieu" role="tablist" aria-label="Kiểu luận">
    <button type="button" role="tab" data-kieu="sao" aria-selected="${st.kieu === "sao"}">Cộng sao</button>
    <button type="button" role="tab" data-kieu="sach" aria-selected="${st.kieu === "sach"}">Theo sách</button></div>`;
/* Ba thông số của ngày (trực · hoàng đạo · nhị thập bát tú): chữ in trên tờ Luận ngày, không phải thẻ */
function thongSoNgay(x) {
  const { truc, than, saoTen, saoTot } = x.cd;
  const o = (nhan, ten, lop, tag, mo) => `<div><small>${nhan}</small><b>${ten}</b><em class="${lop}">${tag}</em><span>${mo}</span></div>`;
  return `<div class="pd-ba">` +
    o("Thập nhị trực", `Trực ${truc.t}`, truc.g > 0 ? "tot" : truc.g < 0 ? "xau" : "vua",
      truc.g > 0 ? "Trực tốt" : truc.g < 0 ? "Trực xấu" : "Trực vừa", esc(truc.v)) +
    o("Hoàng đạo", than.t, than.hd ? "tot" : "xau", than.hd ? "Hoàng đạo" : "Hắc đạo",
      than.hd ? "Thần hoàng đạo chủ trì — thuận cho việc khởi sự." : "Thần hắc đạo chủ trì — nên tránh việc lớn.") +
    o("Nhị thập bát tú", `Sao ${saoTen}`, saoTot ? "tot" : "xau", saoTot ? "Cát tú" : "Hung tú",
      `Năm ${x.ccNam} · tuổi ${x.conGiap}. Tiết ${x.tiet}.`) + `</div>`;
}
/* Hai kiểu lệch nhau từ 2 bậc thì ghi một dòng kiểu kia nói gì, để người xem không bị bất ngờ khi chuyển nút */
function dongKieuKhac(sach, cd, ls) {
  if (Math.abs(cd.bac - ls.bac) < 2) return "";
  const t = sach ? `Cộng sao chấm <b>${BAC_UI[cd.bac].t}</b> (${cd.diem > 0 ? "+" : ""}${cd.diem} điểm): thang điểm không xét các ngày kiêng sách ghi.`
    : `Theo sách: <b>${BAC_UI[ls.bac].t}</b> — ${esc(boTrang(ls.ket))}.`;
  return `<p class="pd-khac">${t}</p>`;
}
/* Lời luận thành văn (luan-van.js): chỉ cho năm việc thường; lỗi thì bỏ qua, các mục bên dưới vẫn đủ */
function loiLuan(x) {
  if (!window.LUAN_VAN2 || !["chung", "dongtho", "kyket", "khaitruong", "xuathanh"].includes(st.viec)) return "";
  let b; try { b = LUAN_VAN2.ghep(x.j, st.viec); } catch (e) { return ""; }
  const tho = k => b.tho.filter(t => t.sau === k + 1).map(t => `${t.dan ? `<p>${esc(t.dan)}</p>` : ""}
    <blockquote class="pd-tho">${t.t.map(x => "<span>" + esc(x) + "</span>").join("")}<small>${esc(t.nguon.replace(/\s*\(.*\)$/, ""))}</small></blockquote>`).join("");
  const {chung:r,apDung} = b.danY;
  const dong = apDung.map(o => {
    const ten = VIEC.find(v => v.id === o.id).ten.split(" · ")[0];
    return `<button type="button" class="pd-ap" data-viec="${o.id}"><b>${esc(ten)}${o.id==="kyket"?" · mức cơ sở":""}</b>
      <strong class="${BAC_UI[o.bac].lop}">${esc(BAC_UI[o.bac].t)}${o.scopeLabel ? "*" : ""} ›</strong>
      <span>${esc(o.ly)}${o.scopeLabel ? " · " + esc(o.scopeLabel) : ""}${o.ky ? " · Còn kỵ " + esc(o.ky) : ""}</span></button>`;
  }).join("");
  const ghi = a => a.map(t=>`<p>${esc(t)}</p>`).join("");
  const chu = r.bac<2 ? "Điều kỵ quyết định" : "Căn cứ";
  const thoNgay = b.doan.map((_,k)=>tho(k)).join("");
  return `<div class="pd-loi pd-chung"><h4>${chu}</h4><p class="pd-can">${esc(r.ly)}</p>
    ${r.trang.length ? `<small>${esc("Ngọc Hạp Thông Thư · " + r.trang.map(t=>t.replace("TT ","")).join(" · "))}</small>` : ""}
    <h4>Điều cần lưu ý</h4>
    ${r.ky ? `<p><b>Còn kỵ</b> · ${esc(r.ky)}</p>` : ""}
    ${r.giai.length ? `<p><b>Giải thần chế hóa theo phép xét</b> · ${esc(r.giai.join(", "))}.${r.bac<2?" Điều kỵ quyết định vẫn còn.":""}</p>` : ""}
    ${ghi(r.luu) || (!r.ky && !r.giai.length ? "<p>Không có lưu ý thêm theo phép xét ngày.</p>" : "")}
    <h4>${dong?"Áp dụng từng việc":"Áp dụng"}</h4>${dong || ghi(r.ap)}
    <details><summary>${thoNgay ? "Lời bình và trích dẫn" : "Lời bình"}</summary>
      <p>Ngày ${esc(b.ccNgay)} gặp ${esc(x.ls.than.t)} ${x.ls.than.hd?"hoàng đạo":"hắc đạo"}, trực ${esc(x.ls.truc.t)}.
      ${r.bac<2 ? "Điều chi phối mức ngày là " + esc(r.ly) + "." : r.ky ? "Có điều thuận nhưng vẫn cần xét riêng các sao kỵ." : "Mức ngày được xét theo những điều đã nêu."}
      ${dong ? "Mỗi việc có điều kiêng riêng, cần xem đúng việc định làm." : esc(r.ap[0])}</p>${thoNgay}</details></div>`;
}
function vePhanDinh(x) {
  const sach = st.kieu === "sach", cd = x.cd, ls = x.ls, soBac = sach ? ls.bac : cd.bac, bac = BAC_UI[soBac];
  const viec = VIEC.find(v => v.id === st.viec) || VIEC[0];
  const tom = !viec.nangCao ? DAN_Y.giaiNgay(ls,viec.id) : null;
  const li = (ds, lop) => ds.map(t => `<li class="${lop}">${esc(t)}</li>`).join("");
  /* Lý do luận theo sách hiện bằng lời thường; số trang sách chỉ giữ trong dữ liệu (luan-sach.js), không đưa lên màn hình */
  /* Tên sao, tên ngày kỵ trong lý do chạm được: mở thẻ giải thích (review 1.30.0 — "chỗ tra không ra") */
  const tenSao = new Map((typeof CSDL !== "undefined" ? CSDL.sao : []).map(s => [s.ten, s])), tenKy = new Map(window.LUAN_GIAI.quyTac.filter(q => q.nd && !q.nguon && /hung/.test(q.muc)).map(q => [q.ten, q.id]));
  const noi = t => {
    if (tenKy.has(t)) return `<button type="button" class="pd-tra" data-ky-id="${tenKy.get(t)}">${esc(t)}</button>`;
    const m = /^(Sao tốt hợp việc|Sao xấu kỵ việc này|Sao xấu nhẹ|Có Giải thần giải trừ sao xấu): (.+?)( — .*)?$/.exec(t);
    if (!m) return esc(t);
    return esc(m[1]) + ": " + m[2].split(", ").map(n => tenSao.has(n) && tenSao.get(n).id ? `<button type="button" class="pd-tra" data-sao-id="${esc(tenSao.get(n).id)}">${esc(n)}</button>` : esc(n)).join(", ") + esc(m[3] || "");
  };
  const gomCanCu = ds => {
    const nhom = new Map();
    for(const k of ds){
      const id=JSON.stringify([k.t,k.moTa,k.muc]);
      if(!nhom.has(id))nhom.set(id,{...k,trang:new Set()});
      if(k.trang)nhom.get(id).trang.add(String(k.trang));
    }
    return [...nhom.values()].map(k=>({...k,trang:[...k.trang].join(" · ")}));
  };
  const liSach = (ds, lop) => gomCanCu(ds).map(m => `<li class="${lop}">${noi(boTrang(m.t))}</li>`).join("");
  const khongThem = ls.khongCuu.length ? '<li class="rong">Ngoài ngày đại kỵ nêu trên, không phạm thêm</li>' : '<li class="rong">Không phạm</li>';
  /* Ngày lễ, Tết mà mức xấu: một câu cho người xem khỏi hoảng (review 1.30.0, L10) */
  const leLon = sach && soBac <= 1 && x.le.some(l => l.nghi) ? `<p class="pd-le">Hôm nay là ngày lễ. Mức trên chỉ để cân nhắc khi chọn ngày làm việc lớn; còn sum họp, vui lễ vẫn như thường.</p>` : "";
  $("phan-dinh").className = `the to-giay the-phan-dinh ${bac.lop}`;
  const dau = `<div class="tg-dau pd-dau"><h3 class="pd-nhan">Luận ngày<span> · ${esc(viec.ten)}</span></h3>${nutKieu()}</div>`;
  /* Trên điện thoại, kiểu luận nằm ở thanh Luận giải ngoài vùng cuộn (đứng yên); trong tờ thì ẩn bằng CSS */
  $("lt-kieu").innerHTML = `<span>Kiểu luận · ${esc(viec.ten)}</span>${nutKieu()}`;
  /* Ngày đang luận ghi ngay trên tờ (cùng cách viết với tờ Giờ), người xem khỏi nhìn lên ô ngày ở đầu màn */
  const ngayLuan = `<p class="tg-phu">${nhanNgay(x.j, true)} · ${nhanAm(x.j)} · ngày ${ccNgay(x.j)}</p>`;
  $("phan-dinh").innerHTML = dau + ngayLuan + `<div class="tg-than">` + boLocPV() + (sach ? `
    <div class="pd-chinh"><div class="pd-bac">${viec.id==="kyket"?"Cơ sở · ":""}${bac.t}</div></div>
    <div class="pd-ket">${esc(tom ? tom.ket : boTrang(ls.ket))}</div>
    ${ls.dieuKien.length ? `<details class="pd-bang" open><summary>Điều kiện cần xác định</summary>${gomCanCu(ls.dieuKien).map(k=>`<p>${esc(k.t)} · ${esc(k.moTa)} ${esc(String(k.trang||""))}</p>`).join("")}</details>` : ""}
    ${leLon}
    <hr class="pd-ke">
    ${oTuoi()}
    ${dongKieuKhac(true, cd, ls)}
    ${loiLuan(x)}
    ${tom ? '<details class="pd-bang"><summary>Tra sao và các điều kiêng</summary>' : ""}
    ${ls.khongCuu.length ? `<div class="pd-chan"><b>Ngày đại kỵ — sao tốt không cứu được</b><ul>${liSach(ls.khongCuu, "tru")}</ul></div>` : ""}
    <div class="pd-ly">
      <div><h4>Điều tốt</h4><ul>${liSach(DAN_Y.dieuThuan(ls,st.viec), "cong") || '<li class="rong">Không có</li>'}</ul></div>
      ${ls.kyNho ? `<div><h4>Kỵ lớn — nên tránh</h4><ul>${liSach(ls.kyLon, "tru") || khongThem}</ul>
        <h4>Kỵ nhỏ — gia chủ cân nhắc</h4><ul>${liSach(ls.kyNho, "nhac") || '<li class="rong">Không có</li>'}</ul></div>`
        : `<div><h4>Điều kiêng</h4><ul>${liSach(ls.kieng, "tru") || khongThem}</ul></div>`}
    </div>
    ${ls.thamKhao && ls.thamKhao.length ? `<div class="pd-tk"><h4>Sách tham khảo</h4><ul>${ls.thamKhao.map(m => `<li class="${/cat/.test(m.muc) ? "cong" : "tru"}">${esc(m.t)} <small>· ${esc(m.nguon)}${m.phamVi ? " · " + esc(m.phamVi) : ""}</small></li>`).join("")}</ul></div>` : ""}
    ${ls.nhac.length ? `<ul class="pd-nhac">${liSach(ls.nhac, "nhac")}</ul>` : ""}
    ${tom ? "</details>" : ""}
    ${thongSoNgay(x)}
    <p class="pd-nguon">${ls.kyNho ? "Sách chính: Ngọc Hạp Thông Thư; Chánh Tông, bản chữ Hán chỉ để tham khảo. " : ""}Xét theo Ngọc Hạp Thông Thư: sáu ngày đại kỵ → ngày kiêng theo việc → hoàng đạo, trực, sao tốt xấu hợp việc. <button type="button" class="pd-lien" data-gioi-thieu="gt-luan">Cách luận ›</button></p>` : `
    <div class="pd-chinh">
      <div class="pd-bac">${bac.t}</div>
      <div class="pd-diem"><b>${cd.diem > 0 ? "+" : ""}${cd.diem}</b><span>điểm</span></div>
    </div>
    <hr class="pd-ke">
    ${oTuoi()}
    ${dongKieuKhac(false, cd, ls)}
    ${cd.chan.length ? `<div class="pd-chan"><b>${cd.daiKy.length ? "Ngày đại kỵ — sao tốt không cứu được" : "Kỵ tuyệt đối cho việc này"}</b>${cd.chan.map(esc).join(" · ")}</div>` : ""}
    <div class="pd-ly">
      <div><h4>Điểm cộng</h4><ul>${li(cd.cong, "cong") || '<li class="rong">Không có</li>'}</ul></div>
      <div><h4>Điểm trừ</h4><ul>${li(cd.tru, "tru") || '<li class="rong">Không có</li>'}</ul></div>
    </div>
    ${thongSoNgay(x)}
    <p class="pd-nguon">Cộng điểm hoàng đạo, trực tốt, cát tú, sao tốt; trừ điểm hắc đạo, sao xấu. <button type="button" class="pd-lien" data-gioi-thieu="gt-luan">Cách luận ›</button></p>`) + `</div>`;
}

/* Sáu ngày đại kỵ (Thụ tử, Sát chủ, Tam nương, Nguyệt kỵ, Dương công kỵ, con nước) ghi bằng chữ trong dòng phụ của dải tốt xấu — không thêm hàng,
   để dải luôn cao như nhau và tờ lịch không co giãn giữa các ngày */
const kyNgay = cd => cd.daiKy;

/* Lý do rút gọn cho hàng tốt xấu ở chân tờ lịch: điều nặng nhất trước (đại kỵ → kiêng → điều tốt), bỏ ghi chú trong ngoặc */
function lyDoNgan(x) {
  if (st.kieu !== "sach") { const cd = x.cd, ky = kyNgay(cd); return (ky.length ? ky.join(" · ") + " · " : "") + `Trực ${cd.truc.t} · ${cd.than.t}`; }
  const ls = x.ls;
  if(ls.scopeLabel) return ls.scopeLabel + " · " + (ls.khongCuu[0]?.t || ls.kieng[0]?.t || "Xem Luận ngày");
  const gon = (m, ky) => boTrang(m.t).replace(/\s*\([^)]*\)/g, "").replace(/^Sao tốt hợp việc:\s*/, "").replace(/^Sao xấu kỵ việc này:\s*/, ky);
  const noi = t => t.map((s, i) => i ? chuThuong(s) : s).join(" · ");
  /* Ngày Tốt, Rất tốt (anh Bắc giao 24/11/2026): nêu điều tốt trước, điều kiêng theo sau — không để ngày tốt chỉ hiện một điều kiêng */
  if (!ls.khongCuu.length && ls.bac >= 3 && ls.tot.length) {
    const t = noi(DAN_Y.dieuThuan(ls,st.viec).map(m => gon(m, ""))) || "Xem luận ngày";
    return ls.kieng.length ? `${t} · có điều kiêng: ${ls.kieng.map(m => gon(m, "")).join(", ")}` : t;
  }
  const ds = ls.khongCuu.length ? ls.khongCuu : ls.kieng.length ? ls.kieng : DAN_Y.dieuThuan(ls,st.viec);
  /* Sao đã nêu tên ở mục ngày kỵ (Tiểu hồng sa…) thì không nhắc lại ở "Kỵ: …" (1.44.0) */
  const laSao = m => /^Sao xấu kỵ việc này:/.test(boTrang(m.t)), da = new Set(ds.filter(m => !laSao(m)).map(m => gon(m, "")));
  const t = ds.map(m => { if (!laSao(m)) return gon(m, "Kỵ: "); const con = gon(m, "").split(/,\s*/).filter(n => !da.has(n)); return con.length ? "Kỵ: " + con.join(", ") : ""; }).filter(Boolean);
  return t.length ? noi(t) : boTrang(ls.ket);
}

/* ── Dải tóm tắt dưới tờ lịch (màn hình hẹp): chạm để sang mục Luận giải ── */
function veTomTat(x) {
  const sach = st.kieu === "sach", cd = x.cd, soBac = sach ? x.ls.bac : cd.bac, bac = BAC_UI[soBac];
  const viec = VIEC.find(v => v.id === st.viec) || VIEC[0];
  const el = $("tom-tat");
  el.className = `tom-tat ${bac.lop}`;
  const ky = kyNgay(cd);
  const phu = sach ? (x.ls.scopeLabel ? lyDoNgan(x) : boTrang((x.ls.khongCuu[0] || x.ls.kieng[0] || { t: x.ls.ket }).t))
    : (ky.length ? ky.join(" · ") + " · " : "") + `Trực ${cd.truc.t} · ${cd.than.t} · Sao ${cd.saoTen}`;
  el.innerHTML = `
    <span class="tt-nhan">${sach ? "Theo sách" : "Phán định"} · ${viec.id==="kyket"?"Ký kết · mức cơ sở":esc(viec.ten)}</span>
    <b class="tt-diem">${sach ? "" : (cd.diem > 0 ? "+" : "") + cd.diem}</b>
    <strong class="tt-bac">${bac.t}</strong>
    <span class="tt-phu">${esc(phu)} <em>›</em></span>
    <span class="pd-thang">${BAC_UI.map((b, i) => `<i class="${b.lop}${i === soBac ? " dang" : ""}"></i>`).join("")}</span>`;
}

/* ── Mặt đồng hồ 12 giờ can chi ── */
/* Ý nghĩa 12 thần trực giờ (tóm tắt theo lịch dân gian) */
const Y_THAN = {
  "Thanh Long": "Mọi việc hanh thông, hợp khởi sự việc lớn.",
  "Minh Đường": "Lợi gặp quý nhân, cầu công danh, giao dịch.",
  "Thiên Hình": "Kỵ kiện tụng, tranh chấp, động dao kéo.",
  "Chu Tước": "Kỵ cãi vã, giấy tờ, kiện cáo; giữ lời ăn tiếng nói.",
  "Kim Quỹ": "Lợi cầu tài, cưới hỏi, nhập kho.",
  "Bảo Quang": "Lợi việc lớn, xuất hành, khai trương.",
  "Bạch Hổ": "Kỵ đi xa, an táng; đề phòng tai nạn, thương tích.",
  "Ngọc Đường": "Lợi học hành, ký kết, nhậm chức.",
  "Thiên Lao": "Việc dễ trì trệ, vướng víu; kỵ việc quan.",
  "Nguyên Vũ": "Đề phòng mất mát, lừa gạt; kỵ giao tiền.",
  "Tư Mệnh": "Tốt cho việc ban ngày, cúng lễ, cầu an.",
  "Câu Trần": "Kỵ khởi công, dời nhà, đào đất."
};
/* Hướng xuất hành theo can ngày (bảng phổ biến trong lịch vạn niên Việt Nam) */
const HY_THAN = ["Đông Bắc", "Tây Bắc", "Tây Nam", "Chính Nam", "Đông Nam", "Đông Bắc", "Tây Bắc", "Tây Nam", "Chính Nam", "Đông Nam"];
const TAI_THAN = ["Đông Nam", "Đông Nam", "Chính Đông", "Chính Đông", "Chính Bắc", "Chính Nam", "Tây Nam", "Tây Nam", "Chính Tây", "Tây Bắc"];

/* Đón giờ đi — Thông Thư tr.117–119 ("Lục nhâm đại độn"); cùng phép với 李淳風六壬時課 (HN01 q.5 tờ 86–87).
   Từ Đại an khởi tháng giêng, trên tháng khởi mồng một, trên ngày khởi giờ Tý; mỗi bước một cung.
   Sách không nói tháng nhuận: anh Bắc chốt 21/11/2026 lấy số tháng của tháng trước nó (a.month).
   Ngày tính từ đầu giờ Tý (23 giờ) như can chi — Thông Thư tr.159. Lời quẻ: lục bát Thông Thư tr.117–119. */
const LUC_NHAM = [
  { t: "Đại an", tot: 1, y: ["Đại an gặp được quý nhân", "Có cơm có rượu có tiền tiễn đưa", "Chẳng thời cũng được đại an", "Bình an vô sự tâm thân thanh nhàn"] },
  { t: "Lưu liên", tot: 0, y: ["Lưu liên là chuyện bất thường", "Tìm bạn chẳng thấy nửa đường phân ly", "Không thì lưu lạc một khi", "Nhiều đường trắc trở nhiều khi nhọc nhằn"] },
  { t: "Tốc hỷ", tot: 1, y: ["Tốc hỷ là bạn trùng phùng", "Gặp trùng gặp bạn vợ chồng sánh đôi", "Có tài có lộc hẳn hoi", "Cầu gì cũng được mừng vui thỏa lòng"] },
  { t: "Xích khẩu", tot: 0, y: ["Xích khẩu là quá bần cùng", "Sinh ra khẩu thiệt bạn cùng thị phi", "Chẳng thời mất của có khi", "Không thì chó cắn phân ly vợ chồng"] },
  { t: "Tiểu cát", tot: 1, y: ["Tiểu cát gặp hội thanh long", "Cầu tài cầu lộc ở trong quẻ này", "Cầu gì toại ý vui vầy", "Bình an vô sự gặp thầy, gặp quen"] },
  { t: "Không vong", tot: 0, y: ["Không vong gặp quẻ khẩn cần", "Bệnh tật khẩu thiệt chẳng làm được chi", "Không thì ốm tiểu thê nhi", "Không thì trộm cắp phân ly bất thường"] }
];
const lucNham = (a, gio) => LUC_NHAM[(a.month - 1 + a.day - 1 + gio) % 6];

function gioChiTiet(j) {
  const canNgay = (j + 9) % 10, chiNgay = (j + 1) % 12, dau = khoiDau(chiNgay);
  return CHI.map((chi, i) => {
    const than = THAN[(i - dau + 12) % 12];
    return { i, chi, khung: KHUNG[i], can: CAN[(canNgay * 2 + i) % 10], than: than.t, hd: than.hd, xung: CHI[(i + 6) % 12] };
  });
}
const gioHienTai = () => Math.floor(((new Date().getHours() + 1) % 24) / 2);

/* ── Trang Giờ: dải 12 giờ, mức và lời luận theo việc đang chọn (1.42.0, anh Bắc duyệt mẫu 24/11/2026; thay mặt đồng hồ) ──
   Mức giờ: hoàng đạo +1, hắc đạo −1 (TT tr.45–47; việc chung: hắc đạo 0 — sách chỉ dạy nên chọn giờ hoàng đạo);
   Xuất hành thêm Lục nhâm tốt +1, kém −1 (TT tr.117–119). Bước 2 (1.43.0): các phép trong gio-phep.js (sinh từ CSDL, đối chiếu
   sách ở doi-chieu-gio.md, quyết ở quyet-dinh-gio.md) — phép tốt cộng 1; phép xấu chặn mức: "tran_xau" tối đa Xấu,
   "tran_rat_xau" là Rất xấu (kỵ lớn quyết định mức, như luận ngày). Đồng hồ nhỏ và vạch thời gian trôi chỉ hiện khi xem hôm nay. */
const MUC_GIO = [["Rất xấu", "b0"], ["Xấu", "b1"], ["Bình thường", "b2"], ["Tốt", "b3"], ["Rất tốt", "b4"]];
let dgCuon = null; // ngày đã tự cuộn tới giờ hiện tại (chỉ cuộn một lần mỗi ngày, các lần vẽ lại giữ chỗ cuộn của người dùng)
function cuonToiGio() {
  const ds = document.querySelector("#mat-gio .dg-ds"), d = ds && ds.querySelector(".dg-dong.dang");
  if (!ds || !ds.clientHeight || dgCuon === st.jd) return;
  dgCuon = st.jd;
  if (d) ds.scrollTop = Math.max(0, d.offsetTop - ds.offsetTop - 8);
}
function veMatGio(x) {
  const jG = jdCanChi(x.j);   // từ 23 giờ hôm nay: mười hai giờ, hướng thần theo ngày can chi mới
  const gio = gioChiTiet(jG), aG = amCuaJd(jG);
  const laHomNay = x.j === jdLich(), bay = new Date(), nay = laHomNay ? gioHienTai() : -1;
  const viec = VIEC.find(v => v.id === st.viec) || VIEC[0], xh = viec.id === "xuathanh";
  const tenViec = (typeof DAI_VIEC !== "undefined" && DAI_VIEC[viec.id] || [viec.ten])[0];
  const canNgay = (jG + 9) % 10, chiNgay = (jG + 1) % 12;
  const PH = phepCuaGio(jG, aG, viec.id);
  const dong = gio.map(g => { const ln = lucNham(aG, g.i), ph = PH[g.i]; return { g, ln, ph, m: MUC_GIO[mucGio(g, ln, viec.id, ph)] || ["Không đủ căn cứ", ""] }; });
  const ss=xh && XuatHanh.soSanh(x,jG,dong);
  const tot = dong.filter(r => r.m[1] === "b3" || r.m[1] === "b4").map(r => r.g.chi);
  /* Đồng hồ nhỏ: mặt kim + số giờ, cùng giờ can chi hiện tại và mức của nó */
  let dongHo = "", troi = 0;
  if (laHomNay) {
    const hh = bay.getHours(), mm = bay.getMinutes(), d = (goc, dai) => { const r = goc * Math.PI / 180; return [(32 + dai * Math.sin(r)).toFixed(1), (32 - dai * Math.cos(r)).toFixed(1)]; };
    const [kx, ky] = d((hh % 12 + mm / 60) * 30, 15), [px, py] = d(mm * 6, 22);
    const vach = [...Array(12)].map((_, k) => { const [ax, ay] = d(k * 30, k % 3 ? 25 : 22), [bx, by] = d(k * 30, 27); return `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" class="${k % 3 ? "vach" : "vach dam"}"/>`; }).join("");
    dongHo = `<div class="dg-dh" role="img" aria-label="Bây giờ ${hai(hh)}:${hai(mm)}, giờ ${gio[nay].chi}, ${dong[nay].m[0].toLowerCase()}">
      <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" class="mat"/>${vach}
        <line x1="32" y1="32" x2="${kx}" y2="${ky}" class="kim-gio"/><line x1="32" y1="32" x2="${px}" y2="${py}" class="kim-phut"/><circle cx="32" cy="32" r="2.6" class="tam"/></svg>
      <div><b>${hai(hh)}:${hai(mm)}</b><small>giờ ${gio[nay].chi} · ${dong[nay].m[0].toLowerCase()}</small></div></div>`;
    troi = (((hh + 1) % 2) * 60 + mm) / 120; // phần đã trôi của giờ can chi hiện tại (mỗi giờ can chi hai tiếng, bắt đầu giờ lẻ)
  }
  const hang = dong.map(({ g, ln, ph, m }) => {
    const mo = g.i === st.gioChon, dang = g.i === nay;
    const ly = [`${g.hd ? "Hoàng đạo" : "Hắc đạo"} · ${g.than}`].concat(ph.xau.map(p => `<span class="dg-xau">${p.ten}</span>`),
      ph.tot.map(p => p.ten), xh ? [`Đón giờ đi: ${ln.t}`] : []).join(" · ");
    const hdHuong = xh ? duLieuHuongGio(g,ph) : null;
    const nguon = ["hoàng đạo: Thông Thư tr.45–47"].concat(xh ? ["đón giờ đi: Thông Thư tr.117–119"] : [],
      ph.tot.concat(ph.xau).map(p => `${chuThuong(p.ten)}: ${(p.nguon || "").replace(/\s*\(.*\)$/, "")}`), hdHuong?.status === "VALID" ? ["hướng đi theo giờ: " + esc(hdHuong.provenance.nguon)] : []);
    const luan = mo && !ph.duCanCu ? '<div class="dg-luan"><p>Thiếu dữ liệu phép giờ cho việc đang chọn.</p></div>' : mo ? `<div class="dg-luan">
        ${xh ? XuatHanh.chiTiet(x,jG,g,ph,m) : `<p class="dg-ket"><b>${esc(tenViec)} · ${m[0]}</b> (${g.khung} giờ). ${ph.xau.length
          ? `Phạm ${ph.xau.map(p => p.ten).join(", ")}, nên ${ph.tran === 0 ? "tránh hẳn giờ này" : "chọn giờ khác"}.`
          : m[1] === "b2" ? "Có thể cân nhắc giờ tốt hơn trong ngày."
          : ["b0","b1"].includes(m[1]) ? "Nên chọn giờ khác trong ngày."
          : "Đây là khung giờ thuận theo các phép đang xét."}</p>`}
        <p>Giờ <b>${g.can} ${g.chi}</b> thuộc ${g.hd ? "hoàng đạo" : "hắc đạo"}. Theo dân gian, thần <b>${g.than}</b> ${chuThuong(Y_THAN[g.than] || "")}</p>
        ${xh ? `<p>Riêng phép đón giờ đi (Lục nhâm) cho cung <b>${ln.t}</b>, ${ln.tot ? "thuận" : "kém thuận"} cho xuất hành.</p>` : ""}
        ${xh ? `<p class="dg-tho">${ln.y[0]},<br>${ln.y[1]}.<br>${ln.y[2]},<br>${ln.y[3]}.</p>` : ""}
        ${ph.tot.length ? `<p>Giờ này còn là ${ph.tot.map(p => `<b>${chuThuong(p.ten)}</b> — ${p.loi}`).join("; ")}.</p>` : ""}
        ${ph.xau.length ? `<p class="dg-pham">Điều kỵ theo giờ · ${ph.xau.map(p => `<b>${p.ten}</b>${p.han ? ` ${p.han}` : ""} — ${p.loi}`).join("; ")}.</p>` : ""}
        ${xh ? `<p>Hướng xuất hành theo giờ · ${hdHuong.status === "VALID" ? esc(hdHuong.provenance.raw) : "Chưa đủ căn cứ"}.</p>` : ""}
        <p class="dg-xung">Giờ xung con giáp <b>${g.xung}</b></p>
        <p class="dg-nguon">Theo ${nguon.join(" · ")}.</p>
      </div>` : "";
    return `<li class="dg-dong${dang ? " dang" : ""}${mo ? " mo" : ""}"${dang ? ` style="--troi:${(troi * 100).toFixed(0)}%"` : ""}>
      <button type="button" class="dg-gio" data-gio="${g.i}" aria-expanded="${mo}" aria-label="Giờ ${g.can} ${g.chi}, ${g.khung} giờ, ${m[0]}">
        <b>${g.can} ${g.chi}</b><small>${window.BieuTuong.conGiap(g.i)}${g.khung}</small></button>
      <div class="dg-giua">
        <div class="dg-muc ${m[1]}"><strong>${m[0]}</strong>${ss?`<small>giờ chung</small>`:""}${dang ? "<em>đang diễn ra</em>" : ""}</div>
        <div class="dg-ly">${ss?XuatHanh.dongSoSanh(ss.ds[g.i]):""}${!ss||mo?ly:""}${xh&&!ss?XuatHanh.dong(x,g,ph):""}</div>${luan}
      </div></li>`;
  }).join("");
  const ds = document.querySelector("#mat-gio .dg-ds"), giu = ds ? ds.scrollTop : 0;
  /* Đầu tờ (đồng hồ, việc và số giờ tốt, hướng của ngày) đứng yên; chỉ danh sách 12 giờ cuộn */
  $("mat-gio").innerHTML = `
    <div class="tg-dau dg-dau"><div class="dg-td"><h3>Giờ trong ngày</h3><span class="dg-phu">${nhanNgay(x.j, true)} · ${nhanAm(x.j)} · ${jG !== x.j ? "từ 23 giờ sang ngày" : "ngày"} ${ccNgay(jG)}</span></div>${dongHo}</div>
    ${xh ? XuatHanh.dau(x,jG) : ""}
    ${ss ? ss.head : `<p class="dg-tom">${xh ? "Xét riêng giờ" : esc(tenViec)}: <b>${PH[0].duCanCu ? tot.length + " giờ tốt" : "Không đủ căn cứ"}</b>${tot.length ? " — " + tot.join(" · ") : ""}</p>
    <div class="dg-huong"><span>Hỷ thần ngày <b>${HY_THAN[canNgay]}</b></span><span>Tài thần ngày <b>${TAI_THAN[canNgay]}</b></span><span>Ngày xung <b>${CHI[(chiNgay + 6) % 12]}</b>${window.BieuTuong.conGiap(chiNgay + 6)}</span><span>Khởi giờ <b>${CAN[(canNgay * 2) % 10]} Tý</b></span></div>`}
    <ol class="dg-ds${ss?" ss-ds":""}">${hang}</ol>`;
  const moi = document.querySelector("#mat-gio .dg-ds");
  if (dgCuon === st.jd) moi.scrollTop = giu; else cuonToiGio();
}

/* Khởi giờ (giờ Tý đầu ngày) theo can ngày — Thông Thư tr.82 "Định can giờ":
   Giáp Kỷ khởi Giáp Tý · Ất Canh khởi Bính Tý · Bính Tân khởi Mậu Tý · Đinh Nhâm khởi Canh Tý · Mậu Quý khởi Nhâm Tý
   (cùng công thức can giờ trong gioChiTiet: CAN[(canNgay*2 + i) % 10]). */

/* ── Tìm ngày tốt (thẻ Tìm ngày, anh Bắc duyệt mẫu 21/11/2026) ──
   Từ hôm nay, trong khoảng chọn; mức theo kiểu luận đang chọn (Theo sách / Cộng sao) và việc đang chọn ở dải trên cùng. */
const KHOANG_TIM = [[31, "1 tháng"], [92, "3 tháng"], [183, "6 tháng"], [365, "1 năm"]];
function locNgayTot(tu, soNgay, viec, muc) {
  const r = [];
  for (let j = tu; j < tu + soNgay; j++) {
    const a = amCuaJd(j);
    if(st.kieu==="sach") { const ls=luanTheoSach(j, a, viec, window.phamViChon?.(viec) ?? null); if(ls.bacCanhBao>=muc) r.push({j,a,b:ls.bac}); }
    else { const b=bacTheoKieu(j,a,viec); if(b>=muc) r.push({j,a,b}); }
  }
  return r;
}
const gonLy = s => boTrang(s).replace(/\s*\([^)]*\)/g, "").replace(/^Sao tốt hợp việc:\s*/, "").trim();
/* Điều tốt chính và lưu ý (điều kiêng còn lại) của một ngày đạt mức */
function lyDoTim(j, a, viec) {
  if (st.kieu === "sach") {
    const ls = luanTheoSach(j, a, viec, window.phamViChon?.(viec) ?? null);
    const luu = ls.kieng.map(m => m.sao ? gonLy(m.t).replace(/^Sao xấu kỵ việc này:\s*/, "sao ") + " kỵ việc này" : gonLy(m.t));
    if(ls.scopeLabel) luu.push(ls.scopeLabel);
    luu.push(...new Set(ls.nhac.filter(m=>["co_dieu_kien","che_hoa","pham_vi"].includes(m.vaiTro)).map(m=>gonLy(m.t))));
    return { tot: [...new Set(DAN_Y.dieuThuan(ls,viec).map(m => gonLy(m.t)))].join(" · "), luu: [...new Set(luu)].join(" · ") };
  }
  const cd = chamDiem(j, a, viec);
  return { tot: [...new Set(cd.cong)].join(" · "), luu: [...new Set(cd.tru)].join(" · ") };
}
function veTimNgay() {
  const el = $("tim-ngay");
  if (!el) return;
  const viec = VIEC.find(v => v.id === st.viec) || VIEC[0], hom = jdHomNay();
  const tu = st.timTu ?? hom, muc = st.timMuc || 3;
  const kh = Math.min(st.timKhoang || 92, JD_MAX - tu + 1);
  const ds = locNgayTot(tu, kh, viec.id, muc);
  const ngayVN = j => { const [d, m, y] = jdToDate(j); return `${hai(d)}/${hai(m)}/${y}`; };
  const chip = (attr, gt, hien, chu) => `<button type="button" class="c${gt === hien ? " chon" : ""}" ${attr}="${gt}">${chu}</button>`;
  /* Ít hơn 3 ngày: gợi ý khoảng dài hơn kế tiếp có thêm ngày */
  let goiY = "";
  if (ds.length < 3 && !st.timTu) {
    const sau = KHOANG_TIM.find(([n]) => n > kh);
    if (sau) { const so = locNgayTot(hom, sau[0], viec.id, muc).length; if (so > ds.length) goiY = `<button type="button" class="tn-goi" data-tim-khoang="${sau[0]}">Ít ngày đạt ngưỡng. <u>Xem ${sau[1]} tới: ${so} ngày ›</u></button>`; }
  }
  const chonTim = st.timChon || st.jd;
  let thangTruoc = "", dong = "";
  ds.forEach(({ j, a, b }) => {
    const [d, m, y] = jdToDate(j), k = j - hom, thu = thuCuaJd(j), ld = lyDoTim(j, a, viec.id);
    if (`${m}/${y}` !== thangTruoc) { thangTruoc = `${m}/${y}`; dong += `<li class="tn-td">Tháng ${m} · ${y}</li>`; }
    dong += `<li class="tn-dong${j === chonTim ? " sang" : ""}" data-tim-chon="${j}" tabindex="0">
      <button type="button" class="tn-so${thu === 0 ? " cn" : ""}" data-jd="${j}" aria-label="Mở tờ lịch ngày ${ngayVN(j)}"><b>${d}</b><small>${THU_NGAN[thu]}</small></button>
      <span class="tn-nd"><b>${k === 0 ? "Hôm nay · " : k === 1 ? "Ngày mai · " : ""}${a.day}/${a.month}${a.leap ? " nhuận" : ""} âm</b>${ld.tot ? `<span>${esc(ld.tot)}</span>` : ""}${viec.id==="xuathanh" && XuatHanh.canhBao(j)?`<em>${XuatHanh.canhBao(j)}</em>`:""}${ld.luu ? `<em>Lưu ý: ${esc(ld.luu)}</em>` : ""}</span>
      <span class="tn-muc ${BAC_UI[b].lop}">${BAC_UI[b].t}${viec.id==="kyket"?"*":""}<i></i></span></li>`;
  });
  el.innerHTML = `
    <div class="tg-dau pd-dau"><h3 class="tn-ten">Tìm ngày tốt</h3>${nutKieu()}</div>
    ${boLocPV()}${viec.id==="kyket" ? '<small>* Mức ngày cơ sở. Chưa có phép riêng cho ký hợp đồng.</small>' : ""}<div class="tn-loc">
      <span>Trong</span><div class="sx-chip">${KHOANG_TIM.map(([n, t]) => chip("data-tim-khoang", n, st.timTu ? null : kh, t)).join("")}</div>
      <span>Mức</span><div class="sx-chip">${chip("data-tim-muc", 3, muc, "Tốt trở lên")}${chip("data-tim-muc", 4, muc, "Chỉ Rất tốt")}</div>
    </div>
    <p class="tn-tom"><button type="button" id="tim-tuy-chon">Chọn khoảng ngày ›</button> <b>${ds.length} ngày</b> đạt ngưỡng ${viec.id==="kyket"?"cơ sở, chưa xét riêng hợp đồng":esc(viec.ten)} từ ${ngayVN(tu)} đến ${ngayVN(tu + kh - 1)}</p>
    ${goiY}
    ${ds.length ? `<ul class="tn-ds">${dong}</ul>` : `<p class="tn-rong">Không có ngày nào đạt mức này trong khoảng đã chọn.</p>`}`;
  /* Quay lại thẻ: dòng đang đánh dấu nằm giữa vùng nhìn, khỏi cuộn tìm */
  const khung = el.querySelector(".tn-ds"), sang = el.querySelector(".tn-dong.sang");
  if (khung && sang) khung.scrollTop = Math.max(0, sang.offsetTop - (khung.clientHeight - sang.offsetHeight) / 2);
}

/* ── Lịch tháng ── */
function veLichThang(x) {
  const dau = jdFromDate(1, x.mm, x.yy);
  const soNgay = jdFromDate(1, x.mm === 12 ? 1 : x.mm + 1, x.mm === 12 ? x.yy + 1 : x.yy) - dau;
  const lech = (thuCuaJd(dau) + 6) % 7; // tuần bắt đầu Thứ Hai
  const hom = jdLich();
  let o = "";
  /* Ngày của tháng trước / tháng sau lấp chỗ trống đầu và cuối lưới, tô nhạt */
  const oNgoai = j => {
    const am = amCuaJd(j), d = jdToDate(j)[0];
    return `<button type="button" class="o ngoai${thuCuaJd(j) === 0 ? " do" : ""}" data-jd="${j}" title="${esc(ccNgay(j))}">
      <span class="o-duong">${d}</span><span class="o-am">${am.day === 1 ? `${am.day}/${am.month}${am.leap ? "n" : ""}` : am.day}</span></button>`;
  };
  for (let i = lech; i > 0; i--) o += oNgoai(dau - i);
  for (let n = 0; n < soNgay; n++) {
    const j = dau + n, am = amCuaJd(j), lsNgay = st.kieu==="sach" ? luanTheoSach(j, am, st.viec, window.phamViChon?.(st.viec) ?? null) : null, bacNgay = lsNgay ? lsNgay.bac : bacTheoKieu(j, am, st.viec);
    const dk = lsNgay?.scopeLabel || "";
    const le = leCuaNgay(j), thu = thuCuaJd(j);
    const lop = ["o", BAC_UI[bacNgay].lop];
    if (j === st.jd) lop.push("chon");
    if (j === hom) lop.push("hom-nay");
    else if (j < hom) lop.push("qua"); // ngày đã qua: số nhạt đi, vạch tốt xấu giữ nguyên (người tìm ngày khỏi chọn nhầm)
    if (thu === 0 || le.some(l => l.nghi)) lop.push("do");
    const amTxt = am.day === 1 ? `${am.day}/${am.month}${am.leap ? "n" : ""}` : am.day;
    const nh = nhacCuaNgay(j);
    const vh = viecCuaNgay(j);
    const td = nhacTuDong(j);
    const ten = nh.map(n => n.ten).concat(vh.map(v => v.ten), td.map(o => o.ten), le.length ? [le[0].ten] : []).join(" · ");
    /* Đọc màn hình: đọc đủ ngày, ngày âm, mức tốt xấu (review L7) */
    const nhanO = `${nhanNgay(j, true)} · ${nhanAm(j)} · ${BAC_UI[bacNgay].t}${dk ? " · " + dk : ""}${ten ? " · " + ten : ""}`;
    /* Luật giao diện 9: tối đa 3 dấu, không dấu nào đè số — vạch tốt xấu ở đáy; góc phải trên tối đa hai chấm:
       vàng = lễ tết, xanh dương = việc hoặc ngày nhắc người dùng ghi. Biểu tượng lễ lớn chỉ hiện trên tờ lịch ngày đó. */
    const cham = (le.length ? '<i class="c-le"></i>' : "") + (nh.length || vh.length || td.length ? '<i class="c-ta"></i>' : "");
    o += `<button type="button" class="${lop.join(" ")}" data-jd="${j}" aria-label="${esc(nhanO)}" title="${esc(`${BAC_UI[bacNgay].t} · ${ccNgay(j)}${dk ? " · " + dk : ""}${ten ? " · " + ten : ""}`)}">
      ${cham ? `<span class="o-goc" aria-hidden="true">${cham}</span>` : ""}
      <span class="o-duong">${n + 1}</span>
      <span class="o-am${am.day === 1 || am.day === 15 ? " moc" : ""}">${amTxt}${dk ? "*" : ""}</span>
      <span class="o-cham"></span>
    </button>`;
  }
  /* Luôn đủ 6 tuần (42 ô) để tờ lịch tháng cao như nhau, không nhảy khi tháng có 5 hay 6 tuần */
  for (let i = 0; lech + soNgay + i < 42; i++) o += oNgoai(dau + soNgay + i);
  const amDau = amCuaJd(dau), amCuoi = amCuaJd(dau + soNgay - 1);
  /* Chú thích đủ mọi dấu trong ô */
  const chuThich = `<div>${BAC_UI.map(b => `<span class="${b.lop}"><i></i>${b.t}</span>`).join("")}</div>
    <div><span class="ct-le"><i></i>Lễ tết</span><span class="ct-ta"><i></i>Ngày nhắc, sự kiện</span><span class="ct-hn"><i></i>Hôm nay</span><span class="ct-chon"><i></i>Ngày đang xem</span><span class="ct-qua"><i></i>Ngày đã qua</span></div>`;
  /* (1.40.1, anh Bắc 24/11/2026: bỏ dòng lý do — trùng đích với nút Luận giải; hai nút có biểu tượng, đứng cạnh nhau) */
  /* Tóm tắt ngày đang chọn ngay dưới lưới (anh Bắc duyệt mẫu 24/11/2026): chạm ô chỉ chọn ngày, ở lại lịch tháng;
     mở tờ lịch bằng nút hoặc chạm lần nữa vào ô đang chọn */
  const xb = BAC_UI[st.kieu === "sach" ? x.ls.bac : x.cd.bac], xd = jdToDate(x.j)[0];
  const xle = leCuaNgay(x.j), xnh = nhacCuaNgay(x.j), xvh = viecCuaNgay(x.j);
  const xghi = xle.map(l => `<span class="nc-le">${esc(l.ten)}</span>`)
    .concat(xnh.map(n => `<span class="nc-ta">${esc(n.ten)}</span>`), xvh.map(v => `<span class="nc-ta">${esc(v.ten)}</span>`), nhacTuDong(x.j).map(o => `<span class="nc-ta">${esc(o.ten)}</span>`)).join("");
  const ngayChon = `<div class="ngay-chon" aria-live="polite">
    <div class="nc ${xb.lop}${thuCuaJd(x.j) === 0 || xle.some(l => l.nghi) ? " do" : ""}">
      <div class="nc-so" aria-hidden="true">${xd}</div>
      <div class="nc-giua">
        <div class="nc-ngay">${esc(nhanNgay(x.j, true))} · <span>${esc(nhanAm(x.j))}</span></div>
        <div class="nc-muc"><b>${xb.t}${st.kieu==="sach" && x.ls.scopeLabel ? "*" : ""}</b><span>${esc(ccNgay(x.j))}</span></div>
        ${st.kieu==="sach" && x.ls.scopeLabel ? `<small>${esc(x.ls.scopeLabel)}</small>` : ""}
        ${xghi ? `<div class="nc-ghi">${xghi}</div>` : ""}
      </div>
    </div>
    <div class="nc-lien"><button type="button" data-mo-to>${ic("lich")}Mở tờ lịch</button><button type="button" data-tab="luan">${ic("luan")}Luận giải</button></div>
  </div>`;
  $("lich-thang").innerHTML = `
    <div class="the-tieu-de">
      <h3><button type="button" data-doi-ngay>Tháng ${x.mm} <small>${x.yy}</small> ▾</button></h3>
      <span>Âm lịch: tháng ${THANG_AM[amDau.month - 1]}${amDau.month !== amCuoi.month ? " – " + THANG_AM[amCuoi.month - 1] : ""}, năm ${ccNam(amCuoi.year)}</span>
      <div class="doi-thang">
        <button type="button" class="lat nho" data-thang="-1" aria-label="Tháng trước">‹</button>
        <button type="button" class="lat nho" data-thang="1" aria-label="Tháng sau">›</button>
      </div>
    </div>
    <div class="luoi dau-thu">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((t, i) => `<div class="${i === 6 ? "do" : ""}">${t}</div>`).join("")}</div>
    <div class="luoi">${o}</div>
    ${ngayChon}
    <div class="chu-thich">${chuThich}${st.kieu==="sach" ? "<div>* Mức cơ sở, cần xét phạm vi riêng.</div>" : ""}</div>`;
}

