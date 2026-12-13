const TEN_PHEP_GIO = { quy_nhan: "Quý nhân", khong_vong: "Giờ không vong", sat_chu_gio: "Sát chủ giờ", thien_phien: "Thiên phiên địa phúc", dinh_cuc: "Giờ tốt định cục" };
/* Các phép giờ của gio-phep.js trúng từng giờ trong ngày (theo can ngày, tháng âm, can chi ngày hoặc chi giờ) */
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
    if (viec === "xuathanh") r.huong = P.huong_gio?.bang?.[i];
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
