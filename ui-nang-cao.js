/* Lịch Pháp © 2026 Lê Lệnh Bắc. Bảo lưu mọi quyền. Bản chính thức, miễn phí: https://lelenhbac1974hn-web.github.io/lich-phap/ — cấm đưa lên chợ ứng dụng, bán hay phát hành lại khi chưa được phép (xem LICENSE). */
/* GIAO DIỆN — LỚP NÂNG CAO: mở khóa bằng mã tác giả cấp (mỗi người một mã), việc Cưới hỏi và Nhập trạch xét cả tuổi người.
   Mã chỉ so bằng băm SHA-256 (ma-nang-cao.js); đây là khóa hiển thị, không phải khóa bảo mật dữ liệu. */
"use strict";

const KHOA_NC = "lichphap:nang-cao";
const MUOI_NC = "lichphap-nang-cao:";
const docNC = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const ghiNC = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* trình duyệt chặn lưu */ } };
/* Đã mở khóa khi băm đã lưu còn trong danh sách mã đang dùng (mã bị thu hồi thì tự khóa lại ở bản sau) */
const moKhoaNC = () => { const h = docNC(KHOA_NC); return !!h && (window.LP_MA || []).includes(h); };
async function bamMa(ma) {
  const chuan = String(ma).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!(window.crypto && crypto.subtle)) throw new Error("Trình duyệt không hỗ trợ kiểm mã (cần mở qua https)");
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(MUOI_NC + chuan));
  return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
}

// Xét riêng theo tuổi, không đưa thông tin cá nhân vào điểm ngày.
const namNC = Object.create(null);
let moCuoiPhien = false;
const moCuoi = () => moKhoaNC() && moCuoiPhien;
const viecHien = () => VIEC.filter(v => !v.nangCao || (v.id==="cuoihoi" ? moCuoi() : moKhoaNC()));
function giuViecHopLe() { if (!viecHien().some(v=>v.id===st.viec)) st.viec="chung"; }
function xoaNC(cuoi) {
  for (const k of cuoi ? ["trai","gai"] : ["giaChu"]) delete namNC[k];
}
function traNC(j,id,n) {
  const am=amCuaJd(j), nam=am.year, chi=chiNamNC(nam), ngay=ccNgay(j);
  const cuoi=id==="cuoihoi", T=window.LUAN_GIAI?.tuoi;
  const ds=cuoi?[["gai","Cô dâu"],["trai","Chú rể"]]:[["giaChu","Người nhập trạch"]];
  const cau=[], thieu=[];
  // 玉匣攢要通用, ảnh 43, bên trái. Giữ riêng dị bản của Ly sào.
  const lySao = ["Đinh Mão","Mậu Thìn","Kỷ Tỵ","Tân Tỵ","Mậu Dần","Mậu Tý","Kỷ Sửu","Nhâm Ngọ","Nhâm Thân","Mậu Thân","Mậu Ngọ","Mậu Tuất","Nhâm Tuất","Tân Sửu","Tân Hợi","Kỷ Hợi","Quý Hợi"];
  if(lySao.includes(ngay))cau.push(ngay+" thuộc mục Ly sào (離巢日), bản 1926 ảnh 43 ghi kỵ cả vào nhà và cưới. Đây là đối chiếu riêng, không đổi mức ngày.");
  if(["Đinh Mão","Tân Mão","Nhâm Thân","Kỷ Dậu"].includes(ngay))thieu.push("Danh sách Ly sào khác giữa bản 1926 ảnh 43 và Thông Thư tr.140–141. Chưa kết luận theo mục này.");
  const coNam=k=>Number.isInteger(n[k]) && n[k]>=1900 && n[k]<=Math.min(nam, new Date().getFullYear());
  const bang=T?.xungTuoi?.bang?.[ngay];
  const duBang=Array.isArray(bang)&&bang.length===2&&new Set(bang).size===2&&bang.every(s=>typeof s==="string"&&s.split(" ").length===2&&CAN.includes(s.split(" ")[0])&&CHI.includes(s.split(" ")[1]));
  if(!duBang) thieu.push("Thiếu bảng ngày xung tuổi.");
  for (const [k,ai] of ds) {
    if(!coNam(k)){thieu.push(ai+" cần năm sinh âm hợp lệ, không sau năm đang xét hoặc năm hiện tại.");continue;}
    const y=n[k], cc=ccCuaNam(y), c=chiNamNC(y);
    if(duBang)cau.push(ai+" · "+cc+". Ngày "+ngay+(bang.includes(cc)?" xung đúng năm sinh.":" không trùng hai tuổi xung trong bảng.")+" (Thông Thư tr.137–140)");
    if(!cuoi)continue;
    const hn=T?.hungNien?.[k]?.[c];
    if(!CHI.includes(hn))thieu.push("Thiếu bảng năm kỵ của "+ai.toLowerCase()+".");
    else if(k==="gai"&&c==="Ngọ"&&["Dần","Dậu"].includes(chi))
      thieu.push("Cô dâu tuổi Ngọ. Bản Hán ghi năm Dậu, Thông Thư tr.98 ghi Dần. Chưa kết luận năm kỵ.");
    else cau.push(ai+" tuổi "+c+" gặp năm "+chi+(hn===chi?" trùng":" không trùng")+" năm kỵ "+hn+" theo bảng cưới.");
    if(k==="gai"){
      const tuoi=nam-y+1;
      cau.push("Cô dâu "+tuoi+" tuổi mụ theo năm âm. Theo cách đọc hàng đơn vị 1, 3, 6, 8 ở Thông Thư tr.37, tuổi này "+([1,3,6,8].includes(tuoi%10)?"trùng":"không trùng")+" nhóm Kim lâu. Chỉ tham khảo vì còn cách tính theo cung.");
      const dl=T?.daiLoi?.[c]?.[0];
      if(am.leap)thieu.push("Tháng nhuận chưa rõ cách tra tháng đại lợi.");
      else if(!Array.isArray(dl)||dl.length!==2)thieu.push("Thiếu bảng tháng đại lợi.");
      else if(["Dần","Thân"].includes(c)&&[2,7].includes(am.month))
        thieu.push("Tháng đại lợi cho cô dâu tuổi "+c+" khác bản. Bản Hán và Chánh Tông ghi 2, 8. Thông Thư tr.88 ghi 7, 8.");
      else cau.push("Tháng "+am.month+" âm "+(dl.includes(am.month)?"thuộc":"ngoài")+" tháng đại lợi của cô dâu ("+dl.join(" và ")+"). Ngoài tháng đại lợi chưa đủ để kết luận kỵ.");
    }
  }
  if(cuoi)cau.push("Lễ thành hôn · Ngọc hạp ký quyển 2, tờ 50 (HN01 ảnh 52, HN03 ảnh 50), Chánh Tông tr.88–89. Không suy sang dạm ngõ hoặc đính hôn.");
  else {
    const q=window.LUAN_GIAI?.quyTac||[];
    const han=q.find(v=>v.ten.includes("入宅移居吉日"))?.bang, viet=q.find(v=>v.ten==="Nhập trạch cư cát nhật")?.bang;
    if(!Array.isArray(han)||!Array.isArray(viet))thieu.push("Thiếu bảng ngày nhập trạch.");
    else if(han.includes(ngay)!==viet.includes(ngay))thieu.push(ngay+" có trong một bản, thiếu ở bản kia. HN01, HN03 và bản Tohoku ảnh 66 có Nhâm Tuất, danh sách Thông Thư tr.147 không ghi. Chưa đủ căn cứ kết luận theo danh sách ngày thuận.");
    else cau.push("Ngày "+ngay+(han.includes(ngay)?" có trong cả hai danh sách ngày thuận.":" ngoài cả hai danh sách ngày thuận, chưa thể suy là kỵ."));
    cau.push("Vào nhà mới, chuyển chỗ ở · HN01 quyển 3 tờ 56, HN03 ảnh 56, Thông Thư tr.147. Không áp phép cất nhà cho người nhập trạch.");
  }
  return {cau,thieu};
}
function chiNamNC(y){return CHI[(y+8)%12];}
function oTuoi(){
  const id=st.viec, cuoi=id==="cuoihoi";
  if(!viecHien().some(v=>v.nangCao&&v.id===id))return "";
  const o=(k,t)=>`<label class="nc-o"><span>${t}</span><input type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Năm âm" data-nguoi="${k}" value="${namNC[k]||""}"><em>${namNC[k]?esc(ccCuaNam(namNC[k])):""}</em></label>`;
  return `<div class="nc-tuoi"><b>${cuoi?"Lễ thành hôn":"Nhập trạch"} · tra theo tuổi</b>
    <small>Điểm trên chỉ xét ngày. Nhập năm sinh âm lịch. Sinh trước Tết, dùng năm âm trước. Dữ liệu chỉ ở phiên này.</small>
    ${cuoi?o("gai","Cô dâu")+o("trai","Chú rể"):o("giaChu","Người đứng nhập trạch")}
    <button type="button" class="nut nho" data-xoa-nc>Xóa năm sinh</button>
    <div aria-live="polite" class="nc-doc">${loiNC()}</div></div>`;
}
function loiNC(){
  const r=traNC(st.jd,st.viec,namNC);
  return `<b>${r.thieu.length?"Chưa đủ căn cứ":"Đối chiếu theo phong tục"}</b>`+[...r.thieu,...r.cau].map(x=>`<p>${esc(x)}</p>`).join("");
}
document.addEventListener("input",e=>{
  const i=e.target.closest("[data-nguoi]");
  if(!i || !viecHien().some(v=>v.id===st.viec&&v.nangCao))return;
  const k=i.dataset.nguoi,y=Number(i.value);
  if(/^\d{4}$/.test(i.value)&&y>=1900&&y<=new Date().getFullYear())namNC[k]=y;else delete namNC[k];
  i.nextElementSibling.textContent=namNC[k]?ccCuaNam(y):"";
  i.closest(".nc-tuoi").querySelector(".nc-doc").innerHTML=loiNC();
});
function trangNangCao(){
  const root=moKhoaNC(),ok=moCuoi();
  return `<section><h4>${root?"Đã mở lớp nâng cao":"Mã lớp nâng cao"}</h4>
   ${root?'<p>Nhập trạch đã mở. Chọn trong Luận ngày để tra theo năm âm của người vào nhà.</p><h4>Cưới hỏi · '+(ok?"đã mở trong phiên này":"mã riêng do tác giả cấp")+'</h4>':'<p>Nhập mã gốc do tác giả cấp để vào lớp nâng cao.</p>'}
   ${ok?'<button class="nut" data-nc="dong">Khóa lại Cưới hỏi</button>':`<form class="nc-nhap"><input type="password" data-nc-ma aria-label="${root?"Mã Cưới hỏi":"Mã lớp nâng cao"}" autocomplete="off" spellcheck="false"><button type="submit" class="nut nut-chinh" data-nc="${root?"cuoi":"mo"}">Mở khóa</button></form>`}
   <p class="nc-bao" role="status"></p>${root?'<button class="nut" data-nc="khoa">Khóa lại toàn bộ</button>':""}</section>`;
}
function khoaNC(tatCa){
  moCuoiPhien=false;xoaNC(true);
  if(tatCa)xoaNC(false);
  giuViecHopLe();ve();
}
document.addEventListener("click",e=>{
  if(e.target.closest("[data-xoa-nc]")){xoaNC(st.viec==="cuoihoi");ve();return;}
  const b=e.target.closest('[data-nc="dong"],[data-nc="khoa"]');
  if(!b)return;
  const all=b.dataset.nc==="khoa",w=b.closest(".gt-than");
  if(all)ghiNC(KHOA_NC,null);
  khoaNC(all);w.innerHTML=trangNangCao();
  if(all&&moKhoaNC())w.querySelector(".nc-bao").textContent="Không thể xóa quyền đã lưu trên máy.";
});
document.addEventListener("submit",async e=>{
  const f=e.target.closest("form.nc-nhap");if(!f)return;
  e.preventDefault();
  const w=f.closest(".gt-than"),bao=w.querySelector(".nc-bao"),i=f.querySelector("input"),cuoi=!!f.querySelector('[data-nc="cuoi"]');
  try {
    const ma=i.value;i.value="";
    if(!ma){bao.textContent="Chưa nhập mã.";return;}
    const h=cuoi?Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("cuoi:"+PHIEN_BAN+":"+ma))),x=>x.toString(16).padStart(2,"0")).join(""):await bamMa(ma);
    if(!f.isConnected || cuoi!==moKhoaNC())return;
    if(cuoi&&h===BAM_CUOI)moCuoiPhien=true;
    else if(!cuoi&&window.LP_MA?.includes(h)){
      ghiNC(KHOA_NC,h);
      if(!moKhoaNC()){bao.textContent="Máy không lưu được quyền.";return;}
    }else{bao.textContent="Mã không đúng hoặc không còn hiệu lực.";return;}
    ve();w.innerHTML=trangNangCao();
  }catch{bao.textContent="Không thể kiểm tra mã trên trình duyệt này.";}
});
window.addEventListener("storage",e=>{if(e.key===KHOA_NC||e.key===null){khoaNC(true);document.querySelectorAll(".gt-than [data-nc]").forEach(b=>{const w=b.closest(".gt-than");if(w)w.innerHTML=trangNangCao();});}});
