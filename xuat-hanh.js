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
      <h3>So sánh giờ xuất hành</h3>
      <label>Ngày đi <input type="date" name="ngay" min="1900-01-01" max="2199-12-31" required value="${jdSangO(st.jd)}"></label>
      <label>Năm sinh âm lịch <input name="nam" type="text" inputmode="numeric" maxlength="4" placeholder="Để trống" value="${nam||''}"></label>
      <output aria-live="polite"></output>
      ${y && y<=max ? `<button type="button" class="nut" id="xh-dung">Dùng năm đã lưu · ${y} (${ccCuaNam(y)})</button>` : ""}
      <label>Hướng đi <select name="huong"><option value="">Chưa chọn</option>${phuong.map(h=>`<option ${h===huong?"selected":""}>${h}</option>`).join("")}</select></label>
      <small>Năm sinh và hướng đều có thể bỏ trống. Nếu sinh trước Tết, nhập năm âm tương ứng. Chỉ dùng trong lần mở này, không đổi năm ở Nhắc tự động.</small>
      <button class="nut nut-chinh">So sánh 12 giờ</button>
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
    el.querySelector("#xh-xoa").onclick=()=>{input.value="";f.elements.huong.value="";f.elements.ngay.value=jdSangO(st.jd);f.requestSubmit();};
    f.onsubmit=e=>{
      e.preventDefault();
      if(!xem()){input.focus();return;}
      nam=+input.value||null; huong=f.elements.huong.value;
      dongTam(); st.gioChon=null;
      den(oSangJd(f.elements.ngay.value),false);
      const ds=document.querySelector("#mat-gio .dg-ds");
      if(ds)ds.scrollTop=0;
      $("mat-gio").scrollTop=0;
      document.querySelector("#mat-gio .xh-chon")?.focus({preventScroll:true});
    };
  }
  function dau(x,j) {
    const b=st.kieu==="sach"?x.ls.bac:x.cd.bac;
    const label=[nam?ten(nam):"",huong].filter(Boolean).join(" · ");
    return `<div class="xh-dau"><button type="button" class="xh-chon">${label||"Chọn ngày, hướng và tuổi"} ›</button>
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
  // So sánh các mức đã tính, không cộng điểm hướng hoặc tuổi.
  function kyNgay(j) {
    const a=amCuaJd(j);
    return a.day===1?"Tây":a.day===8?"Nam":a.day===15?"Đông":amCuaJd(j+1).day===1?"Bắc":"";
  }
  function huongGio(g,ph) {
    if(!huong || typeof ph.huong!=="string" || !ph.huong.trim())return null;
    return theoGio(g.i,huong);
  }
  function soSanh(x,j,rows) {
    if(!huong)return null;
    const b=st.kieu==="sach"?x.ls.bac:x.cd.bac;
    const ly=[],ky=kyNgay(j), am=amCuaJd(j);
    const lon=x.ls.khongCuu?.[0]?.t;
    if(lon)ly.push("Đại kỵ "+lon);
    else if(b<2)ly.push("Ngày "+BAC_UI[b].t.toLowerCase());
    if(ky===huong)ly.push("Kỵ hướng "+huong+" theo ngày âm");
    const thieu=nam && (nam>x.am.year || xung(x.j,nam)==null);
    if(nam && !thieu && xung(x.j,nam))ly.push("Ngày xung đúng tuổi");
    const ds=rows.map(({g,ph,m})=>{
      const h=huongGio(g,ph);
      const xungChi=nam && !thieu && g.xung===CHI[(nam+8)%12];
      const xau=["b0","b1"].includes(m[1]);
      const tot=["b3","b4"].includes(m[1]);
      const canh=ph.xau.map(p=>p.ten);
      if(canh.length)canh[0]="Tránh · "+canh[0];
      if(xungChi)canh.push("Xung chi tuổi");
      const tranh=xau||h===false||ly.length>0||ph.xau.length>0;
      const khuyet=!ph.duCanCu||h==null||thieu;
      const hop=!tranh&&!khuyet&&tot&&h===true&&!xungChi;
      return {g,h,canh,hop,tranh,khuyet};
    });
    const goi=ds.filter(o=>o.hop), thieuGio=ds.some(o=>o.khuyet&&!o.tranh);
    const title=ly.length?"Không có giờ phù hợp":thieu?"Không đủ căn cứ về tuổi":goi.length?
      "Giờ tốt thuận hướng "+huong:thieuGio?"Chưa đủ căn cứ để chọn giờ":"Không có giờ phù hợp";
    const phu=ly.length?ly.join(" · "):thieu?tuoi(x.j):goi.length?goi.map(o=>o.g.chi+" "+o.g.khung+"h").join(" · "):
      "Chưa có giờ tốt vừa thuận hướng vừa không vướng cảnh báo.";
    const head=`<section class="ss-kq" aria-live="polite"><b>${esc(title)}</b>
      <div>${esc(phu)}</div><small>Hướng ngày · ${ky?"Kỵ "+ky+" ("+am.day+"/"+am.month+" âm)":"Không nêu hướng kỵ ngày này"} · Bích Ngọc Kinh</small></section>`;
    return {head,ds};
  }
  function dongSoSanh(o) {
    const h=o.h===null?"Chưa rõ hướng giờ":o.h?"Thuận hướng giờ":"Kỵ hướng giờ";
    return `<span class="ss-huong ${o.h===false?"ss-ky":o.hop?"ss-hop":""}">${h}${o.hop?" · Phù hợp":o.h===false?" · Tránh":""}</span>${o.canh.length?`<span class="xh-luu">${esc(o.canh.join(" · "))}</span>`:""}`;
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
    else if(x.ls.khongCuu?.length)ly.push("ngày phạm đại kỵ theo sách");
    if(nam && nam<=x.am.year){
      if(xung(x.j,nam))ly.push("ngày xung đúng tuổi");
      if(xung(x.j,nam)==null)ly.push("thiếu bảng tuổi");
      const gioXung=g.xung===CHI[(nam+8)%12];
      if(gioXung)ly.push("giờ xung con giáp");
      const a=hanh((nam-4)%60), h=hanh((((j+9)%10)*12+g.i)%60);
      ds.push(`<b>${ten(nam)}</b> · ${tuoi(x.j)} (Thông Thư tr.137–140). Giờ ${g.chi} ${gioXung?"xung":"không xung"} chi tuổi. Nạp âm giờ ${g.can} ${g.chi} thuộc ${h}, ${quanHe(a,h)} (tr.119).`);
    }else if(nam)ly.push("ngày trước năm sinh");
    if(huong){
      const k=huongGio(g,ph);
      const am=amCuaJd(j), ky=kyNgay(j);
      if(k===false)ly.push("hướng kỵ theo giờ");
      if(ky===huong)ly.push("hướng kỵ theo ngày âm");
      if(k==null)ly.push("thiếu căn cứ về hướng giờ");
      ds.push(`<b>Hướng ${huong}</b> · ${k==null?"chưa đủ căn cứ":k?"thuận theo giờ":"kỵ theo giờ"}. ${ky?`Bích Ngọc Kinh kỵ hướng ${ky} ngày ${am.day}/${am.month} âm (HN01 tr.55).`:""}`);
    }
    const tai=TAI_DINH_CUC[(j+49)%60], can=(j+9)%10;
    ds.push(`Hướng ngày theo can · Hỷ thần ${HY_THAN[can]}, Tài thần ${TAI_THAN[can]}.`);
    if(tai!==TAI_THAN[can])ds.push(`Bảng Định cục ghi ${tai} cho ngày ${ccNgay(j)} (Thông Thư tr.119–137).`);
    if(ccNgay(j)==="Mậu Tuất")ds.push("Hỷ thần theo can ngày là Đông Nam. Bảng Định cục ghi Tây Nam.");
    if(ccNgay(j)==="Canh Dần")ds.push("Định cục để trống giờ tốt ngày Canh Dần, không cộng điểm từ bảng này.");
    if(["b0","b1"].includes(m[1]))ly.unshift("giờ "+m[0].toLowerCase());
    const ket=ly.length?"Cần cân nhắc vì "+ly.join(", ")+".":m[1]==="b2"?"Có thể cân nhắc giờ tốt hơn.":"Thuận theo phép giờ.";
    return `<p class="dg-ket"><b>Riêng giờ ${g.chi} · ${m[0]}</b> (${g.khung} giờ). ${ket}</p>${ds.map(t=>`<p>${t}</p>`).join("")}<p class="dg-nguon">Tuổi, nạp âm và hướng để đối chiếu riêng. Giờ tốt không hóa giải ngày kỵ.</p>`;
  }
  const TAI_DINH_CUC = ["Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Chính Tây", "Chính Nam", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Chính Đông", "Chính Đông", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Chính Đông", "Chính Đông", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Đông", "Chính Đông", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Đông Nam", "Chính Đông", "Chính Nam", "Chính Nam", "Đông Nam", "Đông Nam", "Chính Tây", "Chính Tây", "Chính Bắc", "Chính Bắc", "Chính Đông", "Chính Đông", "Chính Nam", "Chính Nam"];
  document.addEventListener("click",e=>{if(e.target.closest(".xh-chon"))form();});
  return {soSanh,dongSoSanh,dau,dong,chiTiet,xung,theoGio,hanh,quanHe,canhBao:j=>nam?tuoi(j):""};
})();
