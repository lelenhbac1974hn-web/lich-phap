"use strict";
// Điểm ngày và giờ giữ độc lập. Dữ liệu người đi chỉ tồn tại trong phiên này.
const XuatHanh = (() => {
  let nam = null, huong = "";
  const phuong = ["Bắc","Đông Bắc","Đông","Đông Nam","Nam","Tây Nam","Tây","Tây Bắc"];
  const nap = "Kim Hỏa Mộc Thổ Kim Hỏa Thủy Thổ Kim Mộc Thủy Thổ Hỏa Mộc Thủy Kim Hỏa Mộc Thổ Kim Hỏa Thủy Thổ Kim Mộc Thủy Thổ Hỏa Mộc Thủy".split(" ");
  const hanh = k => nap[Math.floor(k/2)];
  const vong = ["Mộc","Hỏa","Thổ","Kim","Thủy"];
  function quanHe(a,b) {
    return ["cùng hành","mệnh sinh giờ","mệnh khắc giờ","giờ khắc mệnh","giờ sinh mệnh"][(vong.indexOf(b)-vong.indexOf(a)+5)%5];
  }
  const ten = y => ccCuaNam(y) + " · " + hanh((y-4)%60);
  function xung(j,y) {
    const ds = window.LUAN_GIAI?.tuoi?.xungTuoi?.bang?.[ccNgay(j)];
    return !Array.isArray(ds) || ds.length!==2 ? null : ds.includes(ccCuaNam(y));
  }
  function tuoi(j) {
    if(!nam) return "Chưa xét tuổi";
    if(amCuaJd(j).year<nam) return "Ngày trước năm sinh";
    const k=xung(j,nam);
    if(k==null) return "Thiếu bảng xung tuổi";
    return k ? "Ngày xung đúng tuổi" : (j+7)%12===(nam+8)%12 ? "Chỉ xung con giáp" : "Không xung theo bảng ngày";
  }
  function form() {
    const y=layNamSinh(), max=new Date().getFullYear();
    const el=moTam(`<form id="xh-form" class="tim-form">
      <h3>Người đi và hướng đi</h3>
      <label>Năm sinh âm lịch <input name="nam" type="text" inputmode="numeric" maxlength="4" placeholder="Để trống" value="${nam||''}"></label>
      <output aria-live="polite"></output>
      ${y && y<=max ? `<button type="button" class="nut" id="xh-dung">Dùng năm đã lưu · ${y} (${ccCuaNam(y)})</button>` : ""}
      <label>Hướng đi <select name="huong"><option value="">Chưa chọn</option>${phuong.map(h=>`<option ${h===huong?"selected":""}>${h}</option>`).join("")}</select></label>
      <small>Cả hai mục đều tùy chọn. Nếu sinh trước Tết, nhập năm âm tương ứng. Chỉ dùng trong lần mở này, không đổi năm ở Nhắc tự động.</small>
      <button class="nut nut-chinh">Xem luận giải</button>
      <button type="button" class="nut" id="xh-xoa">Bỏ tuổi và hướng</button></form>`);
    const f=el.querySelector("form"), input=f.elements.nam;
    const xem=()=>{
      const v=input.value.trim(), ok=!v || /^\d{4}$/.test(v) && +v>=1900 && +v<=max;
      f.querySelector("output").textContent=ok ? (v?ten(+v):"") : "Nhập năm từ 1900 đến "+max;
      return ok;
    };
    input.oninput=xem; xem();
    const dung=el.querySelector("#xh-dung");
    if(dung) dung.onclick=()=>{input.value=y;xem();};
    el.querySelector("#xh-xoa").onclick=()=>{input.value="";f.elements.huong.value="";f.requestSubmit();};
    f.onsubmit=e=>{
      e.preventDefault();
      if(!xem()){input.focus();return;}
      nam=+input.value||null; huong=f.elements.huong.value;
      dongTam();ve();
      document.querySelector("#mat-gio .xh-chon")?.focus({preventScroll:true});
    };
  }
  function dau(x,j) {
    const b=st.kieu==="sach"?x.ls.bac:x.cd.bac;
    const label=[nam?ten(nam):"",huong].filter(Boolean).join(" · ");
    return `<div class="xh-dau"><button type="button" class="xh-chon">${label||"Chọn tuổi và hướng đi"} ›</button>
      <div>Ngày ${BAC_UI[b].t.toLowerCase()} (${st.kieu==="sach"?"Theo sách":"Cộng sao"}) · ${tuoi(x.j)}</div>
      ${j!==x.j?`<div>Từ 23h, giờ và hướng theo ${ccNgay(j)}. Tuổi theo ngày dân sự.</div>`:""}</div>`;
  }
  // HN01 q.3 tr.55. Chỉ đối chiếu hướng có trong bảng, không suy thuận cho hướng không nêu.
  function theoGio(i,h) {
    const k=phuong.indexOf(h);
    if(k<0)return null;
    if([0,5].includes(i))return k===5?true:k===1?false:null;
    if([1,7,10].includes(i))return k===7?true:k===3?false:null;
    if(i===2)return false;
    if(i===3)return k===4;
    if(i===4||i===6)return k===0;
    if(i===8)return k!==0;
    return i===9||i===11?true:null;
  }
  function dong(x,g,ph) {
    const ds=[];
    if(nam && nam<=x.am.year && g.xung===CHI[(nam+8)%12]) ds.push("Xung chi tuổi");
    if(huong && ph.huong && theoGio(g.i,huong)===false) ds.push("Kỵ hướng "+huong);
    return ds.length?`<span class="xh-luu">${ds.join(" · ")}</span>`:"";
  }
  function chiTiet(x,j,g,ph,m) {
    const b=st.kieu==="sach"?x.ls.bac:x.cd.bac, ly=[], ds=[];
    if(b<2)ly.push("ngày "+BAC_UI[b].t.toLowerCase());
    if(nam && nam<=x.am.year){
      if(xung(x.j,nam))ly.push("ngày xung đúng tuổi");
      if(xung(x.j,nam)==null)ly.push("thiếu bảng tuổi");
      const gioXung=g.xung===CHI[(nam+8)%12];
      if(gioXung)ly.push("giờ xung con giáp");
      const a=hanh((nam-4)%60), h=hanh((((j+9)%10)*12+g.i)%60);
      ds.push(`<b>${ten(nam)}</b> · ${tuoi(x.j)} (Thông Thư tr.137–140). Giờ ${g.chi} ${gioXung?"xung":"không xung"} chi tuổi. Nạp âm giờ ${g.can} ${g.chi} thuộc ${h}, ${quanHe(a,h)} (tr.119).`);
    }else if(nam)ly.push("ngày trước năm sinh");
    if(huong){
      const k=ph.huong?theoGio(g.i,huong):null;
      const am=amCuaJd(j), ky=am.day===1?"Tây":am.day===8?"Nam":am.day===15?"Đông":amCuaJd(j+1).day===1?"Bắc":"";
      if(k===false)ly.push("hướng kỵ theo giờ");
      if(ky===huong)ly.push("hướng kỵ theo ngày âm");
      if(k==null)ly.push("thiếu căn cứ về hướng giờ");
      ds.push(`<b>Hướng ${huong}</b> · ${k==null?"chưa đủ căn cứ":k?"thuận theo giờ":"kỵ theo giờ"}. ${ky?`Bích Ngọc Kinh kỵ hướng ${ky} ngày ${am.day}/${am.month} âm (HN01 tr.55).`:""}`);
    }
    const tai=TAI_DINH_CUC[(j+49)%60], can=(j+9)%10;
    if(tai!==TAI_THAN[can])ds.push(`Tài thần theo can ngày ở đầu bảng là ${TAI_THAN[can]}. Bảng Định cục ghi ${tai} cho ngày ${ccNgay(j)} (Thông Thư tr.119–137).`);
    if(ccNgay(j)==="Mậu Tuất")ds.push("Hỷ thần theo can ngày là Đông Nam. Bảng Định cục ghi Tây Nam.");
    if(ccNgay(j)==="Canh Dần")ds.push("Định cục để trống giờ tốt ngày Canh Dần, không cộng điểm từ bảng này.");
    if(["b0","b1"].includes(m[1]))ly.unshift("giờ "+m[0].toLowerCase());
    const ket=ly.length?"Cần cân nhắc vì "+ly.join(", ")+".":m[1]==="b2"?"Có thể cân nhắc giờ tốt hơn.":"Thuận theo phép giờ.";
    return `<p class="dg-ket"><b>Riêng giờ ${g.chi} · ${m[0]}</b> (${g.khung} giờ). ${ket}</p>${ds.map(t=>`<p>${t}</p>`).join("")}<p class="dg-nguon">Tuổi, nạp âm và hướng để đối chiếu riêng. Giờ tốt không hóa giải ngày kỵ.</p>`;
  }
  const TAI_DINH_CUC = ["Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Chính Tây", "Chính Nam", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Chính Đông", "Chính Đông", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Chính Đông", "Chính Đông", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Đông", "Chính Đông", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Đông Nam", "Chính Đông", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Chính Đông", "Chính Đông", "Chính Nam", "Chính Nam"];
  document.addEventListener("click",e=>{if(e.target.closest(".xh-chon"))form();});
  return {dau,dong,chiTiet,xung,theoGio,hanh,quanHe,canhBao:j=>nam?tuoi(j):""};
})();