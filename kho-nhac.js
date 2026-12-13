"use strict";
// Chỉ bốn trường dùng cho nhắc. Đọc khóa cũ cho đến lần ghi đầu tiên.
const KHO_BO = "lichphap:bo-nhac-v3";
const KHO_TRUONG = ["lichphap:nhac", "lichphap:viec", "lichphap:nhac-ram", "lichphap:nam-sinh"];
let chuoiCu, boCu;
function docBoNhac() {
  const s = localStorage.getItem(KHO_BO);
  if (s == null) return Object.fromEntries(KHO_TRUONG.map(k => [k, localStorage.getItem(k)]));
  if (s === chuoiCu) return boCu;
  const bo = JSON.parse(s);
  if (!bo || !KHO_TRUONG.every(k => Object.hasOwn(bo,k) && (bo[k] === null || typeof bo[k] === "string"))) throw Error("Kho nhắc không hợp lệ");
  chuoiCu = s; boCu = bo;
  return bo;
}
function ghiBoNhac(thay) {
  try {
    localStorage.setItem(KHO_BO, JSON.stringify({...docBoNhac(), ...thay}));
    return true;
  } catch { return false; }
}
const docChon = k => { try { return docBoNhac()[k]; } catch { return null; } };
const ghiChon = (k,v) => ghiBoNhac({[k]:v});
