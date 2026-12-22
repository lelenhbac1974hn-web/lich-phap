"use strict";
// Phiên lưu trữ. 1.54.0 chỉ biết khóa v3. Không ghi ngược vào đó.
const KHO_BO = "lichphap:bo-nhac-v4", KHO_CU = "lichphap:bo-nhac-v3";
const KHO_TRUONG = ["lichphap:nhac", "lichphap:viec", "lichphap:nhac-ram", "lichphap:nam-sinh"];
let chuoiCu, boCu;
function kiemBo(bo) {
  if (!bo || !KHO_TRUONG.every(k => Object.hasOwn(bo,k) && (bo[k] === null || typeof bo[k] === "string"))) throw Error("Kho nhắc không hợp lệ");
  return bo;
}
function docBoCu() {
  const s = localStorage.getItem(KHO_CU);
  return s === null ? Object.fromEntries(KHO_TRUONG.map(k => [k,localStorage.getItem(k)])) : kiemBo(JSON.parse(s));
}
function mocCu(bo) { return Object.fromEntries(KHO_TRUONG.map(k => [k,bo[k]])); }
function docBoNhac() {
  const s = localStorage.getItem(KHO_BO);
  if (s === null) {
    const cu = docBoCu();
    return {...cu, _lpBase:mocCu(cu)};
  }
  if (s === chuoiCu) return boCu;
  const bo = kiemBo(JSON.parse(s));
  if (Object.hasOwn(bo,"_lpBase")) kiemBo(bo._lpBase);
  chuoiCu = s; boCu = bo;
  return bo;
}
function ghiBoNhac(thay, goc = docBoNhac()) {
  try {
    const s = JSON.stringify({...goc,...thay});
    localStorage.setItem(KHO_BO,s);
    return true;
  } catch { return false; }
}
const docChon = k => { try { return docBoNhac()[k]; } catch { return null; } };
const ghiChon = (k,v) => ghiBoNhac({[k]:v});
