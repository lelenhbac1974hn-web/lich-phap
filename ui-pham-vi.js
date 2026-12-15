// Lựa chọn trong phiên. Hủy bản nháp giữ nguyên phạm vi đã áp dụng.
const boLocPV = (() => {
  const daChon = new Map();
  const ten = {nha_lon:"Làm nhà lớn",lam_nha:"Làm nhà",dat_coc:"Đặt cọc",phat_moc:"Phạt mộc",ha_mong_nha:"Hạ móng nhà",tu_sua_nha:"Tu sửa nhà",dao_mong:"Đào móng",lam_kho:"Làm kho",lam_bep:"Làm bếp",lop_nha:"Lợp nhà",mo_duong:"Mở đường",mo_cua:"Mở cửa",dao_ao:"Đào ao",giao_dich:"Giao dịch",tai_chinh:"Xuất nhập tiền",cau_muu:"Cầu mưu",mo_kho:"Mở kho",nhap_kho:"Nhập kho",dinh_hon:"Đính hôn",chuyen_cho_o:"Chuyển chỗ ở"};
  window.phamViChon = id => daChon.get(id)?.slice() ?? null;
  document.addEventListener("click", e => {
    const btn=e.target.closest("[data-pv-mo]");
    if(!btn) return;
    const id=st.viec, ds=hangMucCua(id), pv=phamViChon(id);
    const dlg=document.createElement("dialog");
    dlg.className="pv-dialog";
    dlg.setAttribute("aria-labelledby","pv-title");
    dlg.innerHTML=`<h3 id="pv-title">Hạng mục · ${esc(VIEC.find(v=>v.id===id).ten)}</h3>
      <p>Chọn tất cả mục có liên quan. Nếu chưa rõ, giữ cảnh báo theo điều kiện.</p>
      ${ds.map(k=>`<label><input type="checkbox" value="${k}" ${pv?.includes(k)?"checked":""}> ${ten[k]}</label>`).join("")}
      <button data-pv="apply">Áp dụng các mục đã chọn</button>
      <button data-pv="none">Xác nhận không thuộc mục nào</button>
      <button data-pv="reset">Chưa rõ · giữ cảnh báo</button>
      <button data-pv="cancel">Hủy</button>`;
    const chosen=()=>Array.from(dlg.querySelectorAll("input:checked"),el=>el.value);
    const sync=()=>{dlg.querySelector("[data-pv=apply]").disabled=!chosen().length;};
    dlg.onchange=sync; sync();
    dlg.onclose=()=>dlg.remove();
    dlg.onclick=ev=>{
      const action=ev.target.dataset.pv;
      if(!action)return;
      if(action==="cancel"||id!==st.viec){dlg.close();return;}
      if(action==="reset")daChon.delete(id);
      else daChon.set(id,action==="none"?[]:chosen());
      const root=btn.parentElement.closest("[id]");
      dlg.close(); ve();
      root?.querySelector("[data-pv-mo]")?.focus({preventScroll:true});
    };
    document.body.append(dlg);dlg.showModal();
  });
  return ()=>{
    if(st.kieu!=="sach"||!hangMucCua(st.viec).length)return "";
    const pv=phamViChon(st.viec);
    return `<button class="pv-mo" data-pv-mo>Hạng mục · ${pv===null?"Chưa khai":pv.length?pv.map(k=>ten[k]).join(", "):"Đã xác nhận không thuộc mục nào"} ›</button>`;
  };
})();
