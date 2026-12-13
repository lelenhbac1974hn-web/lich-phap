"use strict";
function jdHomNay(d = new Date()) {
  return jdFromDate(d.getDate(), d.getMonth() + 1, d.getFullYear());
}
/* Mốc 23 giờ: giờ Tý (23 giờ) đã sang ngày mới theo can chi, nhưng ngày dương, ngày âm và luận ngày vẫn là hôm nay.
   Chỉ phần can chi (can chi ngày, mười hai giờ, hướng thần, ngày xung) đổi sang ngày mới — jdCanChi. */
const jdLich = () => jdHomNay();
const sauGioTy = () => new Date().getHours() >= 23;
const jdCanChi = (j, luc = new Date()) => j + (j === jdHomNay(luc) && luc.getHours() >= 23 ? 1 : 0);
