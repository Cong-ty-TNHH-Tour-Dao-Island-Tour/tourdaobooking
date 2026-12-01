// SINH bởi scripts/huong-dan-xem-lai.mjs, không sửa tay. Mỗi bài: dấu vân lúc xem lại gần nhất, kèm bản và ngày.
export interface DauVanBai { readonly neo: string; readonly chu: string; readonly ban: string; readonly ngay: string }
export const DAU_VAN: Readonly<Record<string, DauVanBai>> = {
  "kho-ve": {"neo":"d16f3719db318e0c","chu":"56110eb7bdca2d3b","ban":"3.59","ngay":"2026-12-01"},
  "quet-ve": {"neo":"005472c6ff7776c7","chu":"a44eef5edc87a346","ban":"3.56","ngay":"2026-11-30"},
  "doi-chieu-ve": {"neo":"67f8106667edec3c","chu":"3cf704deb6141c10","ban":"3.59","ngay":"2026-12-01"},
  "cai-dat-ve": {"neo":"6b10e333080611e0","chu":"93fdf8fe442c5d94","ban":"3.53","ngay":"2026-11-30"},
  "dich-vu-can-kiem-ve": {"neo":"54e26deafe08382e","chu":"b41fe0afa23fe41f","ban":"3.55","ngay":"2026-11-30"},
  "gioi-han-nhap-hoa-hong": {"neo":"9e56bee20378a347","chu":"f2fe829bae2aff80","ban":"3.46","ngay":"2026-11-25"},
  "han-muc-tra-sau": {"neo":"bc84892ade82cd08","chu":"e1ce3060c41a683e","ban":"3.46","ngay":"2026-11-25"},
  "xem-no-tra-sau": {"neo":"e2d1bf42302398af","chu":"87acc817cf3c3645","ban":"3.46","ngay":"2026-11-25"},
  "giao-dien": {"neo":"efd83d0bffbcc516","chu":"8d315591cb3389c0","ban":"3.51","ngay":"2026-11-27"},
  "phi-don": {"neo":"2e07e994476cdde4","chu":"19bd88ff8bec3e67","ban":"3.53","ngay":"2026-11-30"},
};
