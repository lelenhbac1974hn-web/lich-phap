/* Lịch Pháp © 2026 Lê Lệnh Bắc. Bảo lưu mọi quyền. Bản chính thức, miễn phí: https://lelenhbac1974hn-web.github.io/lich-phap/ — cấm đưa lên chợ ứng dụng, bán hay phát hành lại khi chưa được phép (xem LICENSE). */
/* LUẬN NGÀY THEO SÁCH — xét ngày theo đúng thứ tự Ngọc Hạp Thông Thư dạy, mỗi lý do kèm số trang.
   Dữ liệu: luan-giai.js (quy tắc chương luận giải), ngoc-hap.js (sao, nghĩa, nên, kỵ), lich-phap.js (âm lịch, can chi, trực, thần ngày).
   Cách xếp mức (5 bậc như kiểu cộng sao):
     0 Rất xấu  — phạm một trong sáu ngày "sao tốt không cứu được" (TT tr.9), hoặc ngày sách ghi kiêng mọi việc / đại hung cho việc này;
     1 Xấu      — phạm quy tắc kiêng của việc này, hoặc sao xấu kỵ việc này nhiều hơn sao tốt hợp việc này (không có Giải thần giải);
     2–4        — không phạm kiêng: xét hoàng đạo, trực tốt (TT tr.153–154), sao tốt hợp việc, quy tắc tốt theo việc;
                  sao xấu nhẹ (TT tr.11) chỉ bị trừ khi không có sao tốt gánh đỡ. */
(function () {
  "use strict";
  const MUA = m => m <= 3 ? "xuân" : m <= 6 ? "hạ" : m <= 9 ? "thu" : "đông";
  /* Từ khoá việc để đọc phần "nên / kỵ" của từng sao trong CSDL */
  const TU_VIEC = {
    dongtho: ["động thổ", "làm nhà", "xây", "khởi tạo", "khởi công", "dựng", "lợp", "đào", "sửa", "tu tạo", "tạo tác", "đặt cây nóc", "làm kho"],
    kyket: ["ký kết", "ký hợp đồng", "hợp đồng", "lập khế ước", "lập văn tự"],
    khaitruong: ["khai trương", "mở cửa hàng", "mở hàng"],
    xuathanh: ["xuất hành", "đi xa", "di chuyển", "rời chỗ ở", "đi lại"],
    cuoihoi: ["cưới", "giá thú", "hôn nhân", "gả", "lấy vợ", "lấy chồng", "ăn hỏi", "trầu cau", "nạp thái"],
    nhaptrach: ["nhập trạch", "về nhà mới", "nhà mới", "nhập thất", "di cư", "rời chỗ ở", "dời nhà"]
  };
  const MOI_VIEC = /mọi việc|trăm việc|bách sự/i;
  const ghep = t => t.toLowerCase();
  function hopViec(ds, viec) {
    const s = ghep((ds || []).join(" · "));
    if (MOI_VIEC.test(s)) return true;
    return viec !== "chung" && (TU_VIEC[viec] || []).some(k => s.includes(k));
  }
  // Phạm vi hẹp hơn tên nhóm UI; null = người xem chưa xác định hạng mục.
  // Generated from the reviewed RC03 registry; no dynamic source inference.
  const REGISTRY = {"version":"RC03","scopeGroups":{"chung":[],"dongtho":["nha_lon","lam_nha","dat_coc","phat_moc","ha_mong_nha","tu_sua_nha","dao_mong","lam_kho","lam_bep","lop_nha","mo_duong","mo_cua","dao_ao"],"kyket":["giao_dich","tai_chinh"],"khaitruong":["cau_muu","giao_dich","tai_chinh","mo_kho","nhap_kho"],"xuathanh":[],"cuoihoi":["dinh_hon"],"nhaptrach":["chuyen_cho_o"]},"inheritance":{"nha_lon":["lam_nha"]},"rules":{"ln09":{"dongtho":[["nha_lon"],"làm nhà lớn"]},"ln06":{"dongtho":[["lam_nha","dat_coc","phat_moc"],"làm nhà, đặt cọc hoặc phạt mộc"]},"gt18":{"khaitruong":[["cau_muu"],"cầu mưu, không phải riêng lễ khai trương"]},"gt27":{"khaitruong":[[],"nguồn nói xuất hành, giá thú, động thổ; không ghi riêng khai trương"]},"gt34":{"kyket":[["giao_dich"],"giao dịch thương mại"],"khaitruong":[["giao_dich"],"giao dịch thương mại, không phải riêng lễ khai trương"]},"kt02":{"kyket":[["giao_dich"],"giao dịch thương mại"],"khaitruong":[["giao_dich"],"giao dịch thương mại, không phải riêng lễ khai trương"]},"kt01":{"kyket":[["tai_chinh"],"buôn bán, cho vay hoặc xuất nhập tiền tài"],"khaitruong":[["tai_chinh"],"buôn bán, cho vay hoặc xuất nhập tiền tài"]},"ln02":{"dongtho":[["lam_nha"],"làm nhà"]},"ln03":{"dongtho":[["lam_nha"],"làm nhà"]},"ln04":{"dongtho":[["lam_nha"],"làm nhà"]},"ln17":{"dongtho":[["lam_nha"],"làm nhà"]},"gt20":{"dongtho":[["lam_nha"],"làm nhà"]},"gt22":{"dongtho":[["lam_nha"],"làm nhà"]},"gt24":{"dongtho":[["lam_nha"],"làm nhà"]},"gt25":{"dongtho":[["lam_nha"],"làm nhà"]},"ln01":{"dongtho":[["lam_nha","lop_nha","mo_duong"],"làm nhà, lợp nhà hoặc mở đường"]},"ln10":{"dongtho":[["lam_nha","ha_mong_nha","tu_sua_nha"],"làm nhà, hạ móng hoặc tu sửa"]},"ln15":{"dongtho":[["lam_nha","mo_cua"],"làm nhà hoặc làm cửa"]},"ln16":{"dongtho":[["lam_nha"],"làm nhà"]},"gt06":{"cuoihoi":[["dinh_hon"],"đính hôn"]}},"stars":{"LO_BAN_SAT":{"dongtho":[["lam_nha","dat_coc","phat_moc"],"làm nhà, đặt cọc hoặc phạt mộc"]},"THIEN_THANH":{"kyket":[["giao_dich"],"giao dịch thương mại"],"khaitruong":[["giao_dich"],"giao dịch thương mại, không phải riêng lễ khai trương"]},"NGUYET_TAI":{"kyket":[["giao_dich"],"buôn bán"],"dongtho":[["lam_kho","lam_bep"],"làm kho hoặc bếp"]},"TIEU_HAO":{"kyket":[["tai_chinh"],"buôn bán, cho vay hoặc xuất nhập tiền tài"],"khaitruong":[["tai_chinh"],"buôn bán, cho vay hoặc xuất nhập tiền tài"]},"CUU_KHONG":{"kyket":[["tai_chinh"],"cầu tài"],"khaitruong":[["tai_chinh","mo_kho"],"cầu tài hoặc mở kho"]},"THIEN_PHU":{"dongtho":[["lam_kho"],"xây kho"]},"MAU_THUONG":{"dongtho":[["lam_kho"],"xây kho"]},"LOC_KHO":{"khaitruong":[["nhap_kho"],"thu cất vào kho"]},"DIA_TAI":{"khaitruong":[["tai_chinh","nhap_kho"],"thu nhận tiền hoặc nhập kho"]},"NGUYET_KHONG":{"dongtho":[["lam_nha"],"làm nhà"]},"HOANG_AN":{"dongtho":[["lam_nha"],"làm nhà"]},"THIEN_TAC":{"dongtho":[["lam_nha"],"làm nhà"],"khaitruong":[["mo_kho"],"mở kho"]},"THO_PHU":{"dongtho":[["dao_ao","dao_mong"],"đào ao hoặc đào chân móng"]},"HOA_TAI":{"dongtho":[["lam_nha"],"làm nhà"]},"NGUYET_HOA":{"dongtho":[["lam_nha"],"làm nhà"]},"LUC_BAT_THANH":{"dongtho":[["lam_nha"],"làm nhà"]},"HA_KHOI":{"dongtho":[["lam_nha","mo_cua"],"làm nhà hoặc làm cửa"]},"NGUYET_HU":{"dongtho":[["mo_cua"],"làm cửa hoặc mở lối đi"]},"THIEN_NGUC":{"dongtho":[["lam_nha","lop_nha","mo_duong"],"làm nhà, lợp nhà hoặc mở đường"]},"TRUNG_TANG":{"dongtho":[["lam_nha"],"làm nhà"]},"TRUNG_PHUC":{"dongtho":[["lam_nha"],"làm nhà"]},"DUONG_THAC":{"nhaptrach":[["chuyen_cho_o"],"chuyển nơi cư trú"]}},"direct":{"SINH_KHI":["dongtho","cuoihoi"],"DAN_NHAT":["dongtho"],"THIEN_PHUC":["nhaptrach"],"THIEN_THANH":["cuoihoi"],"NGUYET_TAI":["khaitruong","xuathanh"],"HOANG_AN":["khaitruong"],"PHO_HO":["cuoihoi","xuathanh"],"ICH_HAU":["cuoihoi"],"TUC_THE":["cuoihoi"],"DICH_MA":["xuathanh"],"THO_ON":["dongtho"],"THIEN_ON":["nhaptrach"],"DIA_TAC":["dongtho","xuathanh"],"NGUYET_HU":["khaitruong"],"NHAN_CACH":["cuoihoi"],"PHI_MA_SAT":["cuoihoi","nhaptrach"],"NGU_QUY":["xuathanh"],"VANG_VONG":["xuathanh","cuoihoi"],"CUU_KHONG":["xuathanh"],"TRUNG_TANG":["cuoihoi","xuathanh"],"TRUNG_PHUC":["cuoihoi","xuathanh"],"CO_THAN":["cuoihoi"],"AM_THAC":["xuathanh"],"DUONG_THAC":["cuoihoi","xuathanh"],"THO_CAM":["dongtho"],"PHU_DAU_SAT":["dongtho"]},"equivalent":{"SINH_KHI":"gt35","THIEN_THANH":"gt34","THIEN_QUAN":"kt02"},"interactions":[{"id":"nt08","star":"GIAI_THAN","role":"MITIGATION_GENERAL_ONLY","pages":[9,153],"requires":["nt08_active","GIAI_THAN_active"],"confirmedTargets":[],"blockedBy":["SIX_ABSOLUTE","DAY_DAI_HUNG"],"scoreContribution":0}],"review":{"ky02b":"TT 91: Sát chủ mùa khác Sát chủ đại kỵ; giữ phép cũ, không nhập vào sáu đại kỵ.","ky02c":"TT 91–92: Sát chủ hai tháng; giữ phép cũ, chưa nâng thành đại kỵ.","ky08":"TT 10–11,145,155: gộp Đại hao, Tử khí, Quan phù; cần tách owner từng sao.","ky10":"TT 100–101,159: bảng và câu diễn nghĩa có sai khác; không tự sửa lịch.","ky13":"TT 102: phạm vi Sát sư chưa đủ rõ; giữ cũ.","ky14":"TT 110–111,159: xuất hành ghi rõ, ngày xấu nói chung; chưa suy lại phạm vi toàn cục.","ky15":"TT 11,146–147: nhiều việc không đồng nghĩa mọi việc; giữ cũ chờ đối chiếu.","gt18":"TT 99–103: Tam tang/Không ma, cầu mưu; giữ bảng đã dùng, cần tách owner.","gt27":"TT 106,142,157–158: dị bản tháng 11–12; giữ bảng đã dùng.","ln01":"TT 10,39,103–104,156: bảng Thiên hỏa cần đối chiếu riêng.","ln08":"TT 142,157: Thổ cấm khác bảng mùa; giữ nguyên bảng.","ln16":"TT 153: Thiên ân/Hoàng ân có tên và bảng chưa đồng nhất, chưa gộp.","kt01":"TT 10,145,156: Tiểu hao có dị bản bảng.","at05":"TT 149 và bảng sao Thiên đức khác điều kiện; chưa gộp.","HOANG_AN":"TT 153: chưa xác nhận đồng nhất với ln16.","THIEN_DUC":"TT 9,149: chưa xác nhận đồng nhất với at05.","THIEN_NGUC":"TT 10–11: tên hiển thị gộp Thiên ngục/Thiên hỏa; bảng hiện trùng, cần tách identity.","HA_KHOI":"TT 10: tên hiển thị gộp Hà khôi/Cấu giảo; cần tách identity."}};
  const PHAM_VI=REGISTRY.rules, PHAM_VI_SAO=REGISTRY.stars, SAO_TRUC_TIEP=REGISTRY.direct, TRUNG_CAN_CU=REGISTRY.equivalent;
  const hopSao=(s,polarity,v)=> (s[polarity]||[]).some(x=>["mọi việc","trăm việc","bách sự"].includes(x.trim().toLowerCase())) ||
    (SAO_TRUC_TIEP[s.id]||[]).includes(v);
  let SAO = null;
  function saoCSDL() {
    if (!SAO) {
      const theoMa = new Map(window.NGOC_HAP_CSDL.sao.map(s=>[s.id,s]));
      SAO = new Map([...SAO_TOT,...SAO_XAU].map(([ten,,id])=>[ten,theoMa.get(id)]));
    }
    return SAO;
  }
  /* Ngày có khớp một quy tắc không */
  function khop(q, n) {
    const b = q.bang;
    switch (q.kieu) {
      case "thang": return (b[n.thang] || []).some(v => khopSao(v, n.can, n.chi));
      case "ngayam": return (b[n.thangSo] || []).some(v => Number(v) === n.ngay);
      case "canchi": return b.includes(n.canChi);
      case "thangcanchi": return (b[n.thang] || []).includes(n.canChi);
      case "xichkhau": return (n.ngay + n.thangSo) % 6 === 4;   // Xích khẩu: T1 mùng 3, 9…; T2 mùng 2, 8…
      case "nam": return (b[n.canNam] || []).some(x => x.thang === n.thang && x.ngay === n.canChi);
      case "tiet": {
        const doi = n.tietMai !== n.tiet;
        if (doi && b.tu_ly.truoc_tiet.includes(n.tietMai)) return "Tứ ly (trước " + n.tietMai + " một ngày)";
        if (doi && b.tu_tuyet.truoc_tiet.includes(n.tietMai)) return "Tứ tuyệt (trước " + n.tietMai + " một ngày)";
        return false;
      }
    }
    return false;
  }
  const trangTT = tr => "TT tr." + (tr || []).join(", ");

  /* Thông tin ngày để khớp quy tắc. thang = tháng tra bảng theo địa chi (tháng nhuận chia đôi, thangAnSao — Chánh Tông tr.90);
     thangSo = số tháng âm, dùng cho quy tắc tính theo mùng (Dương công, con nước…) */
  function thongTinNgay(j, am) {
    const can = CAN[(j + 9) % 10], chi = CHI[(j + 1) % 12];
    return { thang: thangAnSao(am), thangSo: am.month, ngay: am.day, can, chi, canChi: can + " " + chi,
      canNam: CAN[(am.year + 6) % 10], tiet: tietKhi(j), tietMai: tietKhi(j + 1) };
  }
  /* Sáu ngày đại kỵ (Thụ tử, Sát chủ, Tam nương, Nguyệt kỵ, Dương công kỵ, con nước): sách dạy sao tốt không cứu được.
     Dùng chung cho cả hai kiểu luận để hai kiểu không bao giờ nói ngược nhau ở những ngày này. */
  function ngayDaiKy(j, am) {
    const LG = window.LUAN_GIAI, n = thongTinNgay(j, am);
    return LG.quyTac.filter(q => LG.khongCuu.ds.includes(q.id) && khop(q, n)).map(q => q.ten.split(" (")[0]);
  }
  /* Châu đường là phép theo ngày. Tuổi tra riêng ở ui-nang-cao.js. */
  function chuDuong(j, am, T) {
    const dauThang = j - am.day + 1, du = amCuaJd(dauThang + 29).day === 30, v = T.vong;
    const i0 = v.indexOf(du ? T.khoiDu : T.khoiThieu), buoc = (am.day - 1) % 8;
    return v[((i0 + (du ? buoc : -buoc)) % 8 + 8) % 8];
  }
  function xetLe(j, am, viecId, LG) {
    const T = LG.tuoi, tot = [], kieng = [], nhac = [];
    if (viecId === "cuoihoi" && T?.chuDuong) {
      /* Châu đường không cần tuổi: chỉ luận tháng đủ thiếu, không luận tiết khí */
      const cd = chuDuong(j, am, T.chuDuong);
      if (T.chuDuong.tot.includes(cd)) tot.push({ t: `Châu đường ngày cưới rơi chữ ${cd} — tốt`, muc: "cat", nd: 1, trang: T.chuDuong.trang });
      else if (T.chuDuong.chanhKy.includes(cd)) kieng.push({ t: `Châu đường ngày cưới rơi chữ ${cd} — chánh kỵ`, muc: "hung", lon: 1, trang: T.chuDuong.trang });
      else nhac.push({ t: `Châu đường rơi chữ ${cd} — kỵ nếu còn cha mẹ chồng`, trang: T.chuDuong.trang });
    }
    return { tot, kieng, nhac, thieu: false };
  }
  function kyTuoi() { return []; }
  function luanTheoSach(j, am, viecId = "chung", phamVi = null) {
    const LG = window.LUAN_GIAI;
    if (!LG) throw new Error("Chưa nạp luan-giai.js");
    const n = thongTinNgay(j, am);
    const khongCuu = [], kieng = [], tot = [], nhac = [], thamKhao = [], dieuKien = [];
    if (phamVi!==null && (!Array.isArray(phamVi) || phamVi.some(x=>!["nha_lon","lam_nha","dat_coc","phat_moc","cau_muu","giao_dich","tai_chinh","ha_mong_nha","tu_sua_nha","dao_mong","lam_kho","mo_kho","nhap_kho","lam_bep","lop_nha","mo_duong","mo_cua","dao_ao","chuyen_cho_o","dinh_hon"].includes(x)))) throw new TypeError("Phạm vi dụng sự không hợp lệ");
    if (!Object.hasOwn(REGISTRY.scopeGroups,viecId)) throw new TypeError("Dụng sự không hợp lệ");
    if (phamVi!==null && phamVi.some(x=>!REGISTRY.scopeGroups[viecId].includes(x))) throw new TypeError("Hạng mục không thuộc dụng sự");
    const pv = phamVi === null ? null : new Set(phamVi);
    if (pv) for(const x of pv) for(const parent of REGISTRY.inheritance[x]||[]) pv.add(parent);
    // 0 = không áp dụng; 1 = áp dụng; 2 = chưa đủ phạm vi; 3 = chỉ tham khảo.
    const xetPhamVi = (scope, m) => {
      if (!scope) return 1;
      const [ids, moTa] = scope;
      if (!ids.length) { thamKhao.push({...m,nguon:"Ngọc Hạp Thông Thư",phamVi:moTa}); return 3; }
      if (pv) return ids.some(id=>pv.has(id)) ? 1 : 0;
      dieuKien.push({...m,phamVi:ids,moTa}); return 2;
    };
    let coGiaiThan = false;
    /* 1. Quy tắc trong chương luận giải. Sách chính là Thông Thư; quy tắc từ sách khác (q.nguon: Chánh Tông, bản chữ Hán)
       chỉ ghi vào mục "Sách tham khảo", không tính vào mức */
    for (const q of LG.quyTac) {
      if (!q.viec.includes(viecId)) continue;
      const k = khop(q, n);
      if (!k) continue;
      const muc = { id:q.id, t: typeof k === "string" ? k : q.ten, nd: q.nd, trang: trangTT(q.trang), muc: q.muc };
      if (q.nguon) { thamKhao.push({ ...muc, nguon: q.nguon === "CT" ? "Ngọc Hạp Chánh Tông" : "Ngọc hạp ký (bản chữ Hán)" }); continue; }
      if (q.id === "nt08") { coGiaiThan = true; continue; }
      if (xetPhamVi(PHAM_VI[q.id]?.[viecId],muc) !== 1) continue;
      if (LG.khongCuu.ds.includes(q.id)) khongCuu.push(muc);
      else if (/hung/.test(q.muc)) kieng.push(muc);
      else tot.push(muc);
    }
    /* 2. Thần ngày hoàng đạo – hắc đạo (TT tr.45–47) và trực (TT tr.153–154) */
    const than = thanCuaNgay(j, thangAnSao(am)), truc = trucCuaNgay(j);
    if (than.hd) tot.push({ t: `Ngày hoàng đạo (${than.t})`, trang: "TT tr.45–47", muc: "cat" });
    else nhac.push({ t: `Ngày hắc đạo (${than.t})`, trang: "TT tr.45–47" });
    const trucTot = LG.trucTot.ds.includes(truc.t);
    if (trucTot) tot.push({ t: `Trực ${truc.t}`, trang: trangTT(LG.trucTot.trang), muc: "cat" });
    /* 3. Sao Ngọc Hạp của ngày, đọc "nên / kỵ" theo việc */
    const nh = saoNgocHap(j, thangAnSao(am)), m = saoCSDL();
    const saoCoGiai = nh.tot.some(s => s[0] === "Giải thần");
    const giai = coGiaiThan && saoCoGiai;
    const nhe = new Set(LG.saoXauNhe.ds);
    const laNhe = ten => ten.split(" · ").some(t => nhe.has(t)) || [...nhe].some(t => ten.startsWith(t));
    const saoTot = [], saoXau = [], saoXauNhe = [], saoXauGiai = [], saoXauCon = [], evidenceStars=[];
    const coTotNen = nh.tot.some(s=>s[0]!=="Giải thần");
    const trangSao={LO_BAN_SAT:"TT tr.10,108",THIEN_THANH:"TT tr.151–152",NGUYET_TAI:"TT tr.9",TIEU_HAO:"TT tr.10,156",CUU_KHONG:"TT tr.10"};
    const saoScope = (s,ten,muc) => PHAM_VI_SAO[s.id]?.[viecId] ?
      xetPhamVi(PHAM_VI_SAO[s.id][viecId],{id:s.id,t:ten,muc,sao:true,trang:trangSao[s.id] || (s.id==="HOANG_AN" ? "TT tr.153 (đối chiếu tên Hoàng ân/Thiên ân)" : "TT tr.9–11; bảng 12 tháng")}) : null;
    nh.tot.forEach(([ten]) => {
      const s=m.get(ten); if (!s || s.id==="GIAI_THAN") return;
      const k=saoScope(s,ten,"cat");
      if (k===1 || (k===null && hopSao(s,"nen",viecId))) {
        const duplicate=tot.find(q=>q.id===TRUNG_CAN_CU[s.id] && q.id);
        evidenceStars.push({id:s.id,ten,role:duplicate?"DUPLICATE_POSITIVE":"DIRECT_POSITIVE",owner:duplicate?.id||s.id});
        if (!duplicate) saoTot.push(ten);
      }
    });
    nh.xau.forEach(([ten]) => {
      const s = m.get(ten); if (!s) return;
      const k=saoScope(s,ten,"hung");
      if (k!==null && k!==1) return;
      if (khongCuu.some(q=>String(q.t).startsWith(ten))) return;
      if (k===1 || hopSao(s,"ky",viecId)) {saoXau.push(ten);evidenceStars.push({id:s.id,ten,role:"DIRECT_NEGATIVE",owner:s.id});}
      else if (laNhe(ten)) {saoXauNhe.push(ten);evidenceStars.push({id:s.id,ten,role:"LIGHT_CONTEXT",owner:s.id});}
    });
    // Tr.153 không định danh từng hung tinh được giải: giữ cơ chế cũ CHỈ cho
    // hung tinh cấp sao có phạm vi đúng việc; không xóa ngày đại kỵ/đại hung
    // hoặc sao có điều kỵ mọi việc. Đây là chính sách thử nghiệm, không phải danh sách gốc.
    const chanGiai = khongCuu.length>0 || kieng.some(k=>k.muc==="dai_hung");
    // TT 153 confirms general mitigation but names no exact target.
    // Fail closed until a source-authorized interaction pair is available.
    const choXacMinh = giai && !chanGiai ? saoXau.filter(ten=>!MOI_VIEC.test((m.get(ten).ky||[]).join(" · "))) : [];
    saoXauCon.push(...saoXau);
    if (saoTot.length) tot.push({ t: `Sao tốt hợp việc: ${saoTot.join(", ")}`, trang: "TT tr.9; bảng 12 tháng", muc: "cat", vaiTro:"thuan" });
    if (saoXauCon.length) kieng.push({ t: `Sao xấu kỵ việc này: ${saoXauCon.join(", ")}`, trang: "TT tr.10–11; bảng 12 tháng", muc: "hung", sao: true });
    if (saoXauGiai.length) nhac.push({ t: `Có Giải thần giải trừ sao xấu: ${saoXauGiai.join(", ")}`, trang: trangTT([9,153]), vaiTro:"che_hoa",id:"nt08" });
    if (giai && !saoXauGiai.length) nhac.push({t:chanGiai?"Giải thần hiện diện nhưng không hóa giải điều đại kỵ hoặc đại hung.":choXacMinh.length ? "Giải thần có tác dụng chế hóa nói chung; chưa đủ căn cứ xác định giải được: "+choXacMinh.join(", ")+". Vẫn giữ điều kỵ." : "Giải thần hiện diện, không tính là thuận trực tiếp; chưa có cặp chế hóa được xác nhận.",trang:trangTT([9,153]),vaiTro:"che_hoa",id:"nt08"});
    if (coGiaiThan!==saoCoGiai) nhac.push({t:"Bảng Giải thần và nt08 không khớp; cần tra nguồn.",vaiTro:"kiem_tra"});
    if (saoXauNhe.length) nhac.push({ t: `Sao xấu nhẹ: ${saoXauNhe.join(", ")} — ${saoTot.length || coTotNen ? "có sao tốt gánh đỡ" : "không có sao tốt gánh đỡ"}`, trang: trangTT(LG.saoXauNhe.trang) });
    const cheHoa={co:giai,daGiai:saoXauGiai,conKy:saoXauCon,choXacMinh,biChan:chanGiai,nguon:"TT tr.9,153",trangThai:!giai?"NONE":chanGiai?"BLOCKED":"GENERAL_ONLY"};
    const ketQua = r => {
      const bacCanhBao = dieuKien.reduce((b,k)=>/hung/.test(k.muc)?Math.min(b,k.muc==="dai_hung"?0:1):b,r.bac);
      const ghi = [...new Set(dieuKien.map(k=>k.moTa))];
      for(const k of dieuKien) nhac.push({t:`${k.t} — chỉ xét nếu việc gồm ${k.moTa}; chưa tính vào mức cơ sở.`,trang:k.trang,vaiTro:"co_dieu_kien",id:k.id});
      const scopeLabel = viecId==="kyket" ? "Mức cơ sở; bộ quy tắc chưa có phép riêng cho ký hợp đồng" :
        ghi.length ? "Mức cơ sở; có căn cứ phụ thuộc hạng mục" : "";
      if (viecId==="kyket") nhac.push({t:scopeLabel+". Giao dịch và xuất nhập tiền chỉ xét khi đúng nội dung công việc.",vaiTro:"pham_vi"});
      if (bacCanhBao<r.bac) nhac.push({t:"Có điều kỵ theo hạng mục chưa xác định; không chọn ngày chỉ dựa trên mức cơ sở.",vaiTro:"pham_vi"});
      return {...r,dieuKien,bacCanhBao,cheHoa,scopeLabel,phamVi:pv?[...pv]:null,
        evidence:{version:REGISTRY.version,star:evidenceStars,rule:[...r.khongCuu,...r.kieng,...r.tot].filter(k=>k.id).map(k=>({id:k.id,role:k.muc,source:k.trang})),
          context:{trucTot,lightStars:saoXauNhe.slice(),lightSupportLegacy:!!(saoTot.length||coTotNen)},
          mitigation:cheHoa,conditional:dieuKien.map(k=>({id:k.id,scope:k.phamVi,source:k.trang}))},
        ket:r.ket+(scopeLabel?" · "+scopeLabel+".":"")};
    };
    /* 3b. Lớp nâng cao: tuổi người */
    let tuoiThieu = false;
    if (viecId === "cuoihoi" || viecId === "nhaptrach") {
      const tu = xetLe(j, am, viecId, LG);
      tuoiThieu = tu.thieu;
      tot.push(...tu.tot); kieng.push(...tu.kieng); nhac.push(...tu.nhac);

    }
    /* 4. Xếp mức */
    let bac, ket;
    /* Lớp nâng cao: kỵ lớn (sáu ngày đại kỵ, luật Thông Thư ghi đại hung, tuổi phạm nặng) quyết định mức — nên tránh;
       kỵ nhỏ (luật Thông Thư ghi hung, sao xấu kỵ việc, Tam tai) không hạ mức, để gia chủ tùy bối cảnh mà quyết */
    if (viecId === "cuoihoi" || viecId === "nhaptrach") {
      const kyLon = kieng.filter(k => !k.sao && (k.muc === "dai_hung" || k.lon)), kyNho = kieng.filter(k => !kyLon.includes(k));
      const cat = tot.filter(t => t.nd && t.muc && /cat/.test(t.muc)).length;
      if (khongCuu.length) { bac = 0; ket = "Phạm ngày đại kỵ — sách dạy sao tốt không cứu được"; }
      else if (kyLon.some(k => k.muc === "dai_hung")) { bac = 0; ket = "Phạm kỵ lớn — sách ghi đại hung cho việc này"; }
      else if (kyLon.length) { bac = 1; ket = "Phạm kỵ lớn theo ngày lễ"; }
      else {
        const d = (than.hd ? 1 : 0) + (trucTot ? 1 : 0) + Math.min(saoTot.length, 2) + cat;
        bac = d >= 4 ? 4 : d >= 2 ? 3 : 2;
        ket = (bac === 4 ? "Không phạm kỵ lớn, nhiều điều tốt" : bac === 3 ? "Không phạm kỵ lớn, có điều tốt" : "Không phạm kỵ lớn, ít điều tốt") +
          (kyNho.length ? ` · ${kyNho.length} kỵ nhỏ, cần cân nhắc` : "");
      }
      return ketQua({ bac, ket, khongCuu, kieng, kyLon, kyNho, thamKhao, tot, nhac, than, truc, tuoiThieu });
    }
    const quyTacKieng = kieng.filter(k => !k.sao), daiHung = quyTacKieng.some(k => k.muc === "dai_hung");
    const catTheoViec = tot.filter(t => t.nd && t.muc && /cat/.test(t.muc)).length;
    if (khongCuu.length) { bac = 0; ket = "Phạm ngày đại kỵ — sách dạy sao tốt không cứu được (TT tr.9)"; }
    else if (daiHung) { bac = 0; ket = "Ngày sách ghi kiêng mọi việc / đại hung cho việc này"; }
    else if (quyTacKieng.length) { bac = 1; ket = "Phạm ngày kiêng của việc này"; }
    else if (kieng.length && saoXauCon.length > saoTot.length) { bac = 1; ket = "Sao xấu kỵ việc này nhiều hơn sao tốt hợp việc"; }
    else {
      let d = (than.hd ? 1 : 0) + (trucTot ? 1 : 0) + Math.min(saoTot.length, 2) + catTheoViec;
      if (saoXauNhe.length && !saoTot.length && !coTotNen) d -= 1;
      if (kieng.length) d -= 1;
      bac = d >= 4 ? 4 : d >= 2 ? 3 : 2;
      const co = [than.hd && "hoàng đạo", trucTot && "trực " + truc.t,
        saoTot.length && "sao hợp việc", catTheoViec && "quy tắc tốt"].filter(Boolean);
      ket = bac === 4 ? "Điều thuận gồm " + co.join(", ")
        : kieng.length ? (bac === 3 ? "Có sao xấu kỵ việc này, song điều tốt nhiều hơn" : "Có sao xấu kỵ việc này, ít điều tốt")
        : bac === 3 ? "Không phạm kiêng, có điều tốt cho việc này" : "Không phạm kiêng, ít điều tốt";
    }
    return ketQua({ bac, ket, khongCuu, kieng, tot, nhac, than, truc, tuoiThieu, thamKhao });
  }
  window.hangMucCua = id => [...(REGISTRY.scopeGroups[id] || [])];
  window.luanTheoSach = luanTheoSach;
  window.ngayDaiKy = ngayDaiKy;
  window.kyTuoi = kyTuoi;
})();
