const TEN_PHEP_GIO = { quy_nhan: "Quý nhân", khong_vong: "Giờ không vong", sat_chu_gio: "Sát chủ giờ", thien_phien: "Thiên phiên địa phúc", dinh_cuc: "Giờ tốt định cục" };
/* Các phép giờ của gio-phep.js trúng từng giờ trong ngày (theo can ngày, tháng âm, can chi ngày hoặc chi giờ) */
/* THỬ NGHIỆM — Đọc một nguồn duy nhất GIO_PHEP.huong_gio.
   Quy tắc diễn giải 8 hướng tương thích v1.52.0; không tham gia tính mức giờ. */
const PHUONG_XUAT_HANH = Object.freeze(["Bắc","Đông Bắc","Đông","Đông Nam","Nam","Tây Nam","Tây","Tây Bắc"]);
const chuanHuongGio = s => s.normalize("NFC").trim().toLowerCase().replace(/\s+/gu," ");
function docHuongGio(p,i) {
  const indexOK = Number.isInteger(i) && i >= 0 && i < 12;
  const raw = indexOK && Array.isArray(p?.bang) ? p.bang[i] : undefined;
  const nguon = typeof p?.nguon === "string" && p.nguon.trim() ? p.nguon : null;
  const provenance = Object.freeze({id:"huong_gio", theo:"chi_gio", activity:"xuathanh",
    row:indexOK?i:null, nguon, raw:typeof raw === "string"?raw:null,
    rawType:raw===null?"null":typeof raw});
  const blank = () => PHUONG_XUAT_HANH.map(()=>null);
  const result = (status,values=blank()) => Object.freeze({status,values:Object.freeze(values),provenance});
  if(!indexOK)return result("INVALID_HOUR");
  if(p==null)return result("MISSING_SOURCE");
  if(p.theo!=="chi_gio" || p.loai!=="loi" || p.tacDong!=="loi" ||
     !Array.isArray(p.viec) || !p.viec.includes("xuathanh") || !nguon ||
     !Array.isArray(p.bang) || p.bang.length>12)return result("INVALID_SOURCE");
  if(raw==null || (typeof raw==="string"&&!raw.trim()))return result("MISSING_ROW");
  if(typeof raw!=="string")return result("INVALID_ROW");
  const s=chuanHuongGio(raw), values=blank();
  // Quy ước kế thừa từ v1.52.0: “bốn phương” áp cho cả 8 lựa chọn UI.
  const all=/^bốn phương đều (tốt|xấu)$/u.exec(s);
  if(all)return result("VALID",values.fill(all[1]==="tốt"));
  const parts=s.split(",").map(t=>t.trim());
  const names=PHUONG_XUAT_HANH.map(chuanHuongGio);
  const other=/^các hướng khác (tốt|xấu)$/u;
  // Phủ định/bổ sung toàn bộ chỉ khi có đúng một hướng làm mốc, trước phần còn lại.
  const complement=parts.length===2 && other.exec(parts[1]);
  for(let n=0;n<(complement?1:parts.length);n++){
    const m=/^(?:hướng )?(.+) (tốt|xấu)$/u.exec(parts[n]);
    const k=m?names.indexOf(m[1]):-1;
    if(k<0)return result("INVALID_ROW");
    const v=m[2]==="tốt";
    if(values[k]!==null && values[k]!==v)return result("CONFLICT");
    values[k]=v;
  }
  if(complement){
    const v=complement[1]==="tốt";
    if(values.includes(v))return result("INVALID_ROW");
    for(let k=0;k<values.length;k++)if(values[k]===null)values[k]=v;
  }
  return result("VALID",values);
}
// Một snapshot do phepCuaGio tạo ra. huong chỉ là projection tương thích UI.
function duLieuHuongGio(g,ph) {
  const d=ph?.huongDuLieu, i=g?.i;
  if(!d)return {status:"MISSING_EVIDENCE",provenance:null,values:null};
  if(!Number.isInteger(i)||i<0||i>=12||d.provenance?.id!=="huong_gio"||
     d.provenance.row!==i||d.provenance.activity!=="xuathanh"||
     d.provenance.theo!=="chi_gio"||!Object.isFrozen(d)||
     !Object.isFrozen(d.provenance)||!Array.isArray(d.values)||d.values.length!==8||
     !Object.isFrozen(d.values)||ph.huong!==d.provenance.raw)
    return {status:"EVIDENCE_MISMATCH",provenance:d.provenance||null,values:null};
  return d;
}
function ketQuaHuongGio(d,h) {
  const k=PHUONG_XUAT_HANH.indexOf(h);
  const value=d.status==="VALID"&&k>=0 ? d.values[k] : null;
  const reason=k<0?"INVALID_DIRECTION":d.status!=="VALID"?d.status:value==null?"NOT_STATED":"EXPLICIT_RULE";
  return {state:value===true?"THUAN":value===false?"KY":"CHUA_DU_CAN_CU",
    value:value===true?true:value===false?false:null,reason,provenance:d.provenance};
}

function phepCuaGio(jG, aG, viec) {
  const P = window.GIO_PHEP || {}, can = (jG + 9) % 10, chi = (jG + 1) % 12;
  let k = 0; while (k % 10 !== can || k % 12 !== chi) k++;
  const khoa = { can_ngay: can, thang_am: thangAnSao(aG) - 1, can_chi_ngay: k };
  const batBuoc = ["quy_nhan", "khong_vong"];
  if (["dongtho", "cuoihoi", "nhaptrach"].includes(viec)) batBuoc.push("sat_chu_gio");
  if (viec === "xuathanh") batBuoc.push("thien_phien", "dinh_cuc");
  const quyTac = {
    quy_nhan: ["can_ngay", "tot", "cong"], khong_vong: ["can_ngay", "xau", "tran_xau"],
    sat_chu_gio: ["thang_am", "xau", "tran_rat_xau"], thien_phien: ["thang_am", "xau", "tran_xau"],
    dinh_cuc: ["can_chi_ngay", "tot", "cong"]
  };
  const dungDuoc = id => {
    const p = P[id], hang = p?.bang?.[khoa[p.theo]];
    const [theo, loai, tacDong] = quyTac[id];
    return p?.theo === theo && p.loai === loai && p.tacDong === tacDong
      && Array.isArray(p.viec) && (p.viec.includes("*") || p.viec.includes(viec))
      && Array.isArray(hang) && hang.every(i => Number.isInteger(i) && i >= 0 && i < 12);
  };
  const coDuLieu = batBuoc.filter(dungDuoc);
  const duCanCu = coDuLieu.length === batBuoc.length;
  return CHI.map((_, i) => {
    const r = { duCanCu, tot: [], xau: [], tran: null, huong: null };
    if (viec === "xuathanh") {
      r.huongDuLieu = docHuongGio(P.huong_gio,i);
      r.huong = r.huongDuLieu.provenance.raw;
    }
    for (const id of coDuLieu) {
      const p = P[id];
      if (!(p.bang[khoa[p.theo]] || []).includes(i)) continue;
      const x = { id, ten: TEN_PHEP_GIO[id] || p.ten, han: p.han, loi: p.loi, nguon: p.nguon };
      if (p.loai === "tot") r.tot.push(x);
      else { r.xau.push(x); r.tran = Math.min(r.tran ?? 4, p.tacDong === "tran_rat_xau" ? 0 : 1); }
    }
    return r;
  });
}
function mucGio(g, ln, viec, ph) {
  if (!ph?.duCanCu) return null;
  const d = (g.hd ? 1 : viec === "chung" ? 0 : -1) + (viec === "xuathanh" ? (ln.tot ? 1 : -1) : 0) + (ph ? ph.tot.length : 0);
  const m = Math.max(0, Math.min(4, 2 + d));
  return ph && ph.tran != null ? Math.min(m, ph.tran) : m;
}
