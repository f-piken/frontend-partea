const image = {
  coffee: "https://lh3.googleusercontent.com/aida/ALJJyrANApvvqThnwq9BwFW43EkbhD0zuu6SyBLEPGDMF8aoFHu0SA-7O3N-NgulO9IJdLmv-PWBxgUW3sHp-Te893d_hDQiKBTRTm21wv8f9GvgCKK9iV0Y1IuGrTKAZ_QTnBdivfjcwOEhEp_oGrTWFWHMQCku4dCucIqaEqJxB_CIY7anhG5xojxH8mVrM9JfoV0yDfe40XJ5WnFCW3a3Ck-j8_RwCyLVv5BUtydDrGj7YAKHH3xCLwbyVw",
  croissant: "https://lh3.googleusercontent.com/aida/ALJJyrC5lYHEDPE_86QWexE-Xyye3mf8T9K19JS4xlXPRLw5mCKjCHMQpZejJL2Z_daNlFK-BiDcfD-pEUwz6ZZxzRksD4TOSQx74gLGtoXrqOfoXpC_P9P6gup5qIdWNVLA2lq4-pmav-uMx1CQQXTMFVTDWqIRjBwJGIyqQlzCl43jVBxwiguEWggVIr9zoDkQogM33jhkI-TkHL5heTPV4Ed354ry6TFVYeWkiUjCwbDntJZvBXDVTBqdHmZP",
  matcha: "https://lh3.googleusercontent.com/aida/ALJJyrBOttAu_G6x7UVvNcitzAVBL28oy7FeDaBuNjEW5DEFys_ahrZ3_uGIeN07BvBqSNVMXEsBdZMRejD19eaExMCiFM0H_4zmnX-m4n1VRIsVki8LMyCnZ7apPduPD5atxO44KfQy32cvkCwUmleTFzk7I_UWjltdBUr0ko_JlmxfHLbHEpp_Z9kPObyCmHgAvanSZygWOWusJicwAyoc61XvXliCPguJYKTnl_7LN6h9z9oPwvrZQg",
  rice: "https://lh3.googleusercontent.com/aida/ALJJyrDna3peB6vceJo_Mpq4nG-I4U8H052M88vmC6DwP8VX7KkrGRSc0fivSn48VeoK_DZ7jWmWjg3uipqhOTnrn0W4CJvCfRCnaeSU2UJHMw2GvwWXVPeA7Wl6qT-6kfs3DyfxxN2zPBl76yGIwFw8LyocjXB3S6xVjpRG_Ww7UEapSF15edfMYYL_u7rBSA5VrwIIs2BMOkIqSBh0RVt7Vb-OoRXb2R6LySPrpecIuHEclktYovSUlN5gJgjHjCk",
};

const topMenus = {
  hari: [
    { name: "Es Kopi Susu Sore", qty: "34 cup", total: "Rp 884.000", img: image.coffee },
    { name: "Butter Croissant", qty: "22 pcs", total: "Rp 528.000", img: image.croissant },
    { name: "Matcha Latte Dingin", qty: "18 cup", total: "Rp 576.000", img: image.matcha },
    { name: "Rice Bowl Ayam Teriyaki", qty: "11 porsi", total: "Rp 462.000", img: image.rice },
  ],
  minggu: [
    { name: "Es Kopi Susu Sore", qty: "218 cup", total: "Rp 5.668.000", img: image.coffee },
    { name: "Butter Croissant", qty: "146 pcs", total: "Rp 3.504.000", img: image.croissant },
    { name: "Matcha Latte Dingin", qty: "112 cup", total: "Rp 3.584.000", img: image.matcha },
    { name: "Rice Bowl Ayam Teriyaki", qty: "74 porsi", total: "Rp 3.108.000", img: image.rice },
  ],
  bulan: [
    { name: "Es Kopi Susu Sore", qty: "912 cup", total: "Rp 23.712.000", img: image.coffee },
    { name: "Butter Croissant", qty: "580 pcs", total: "Rp 13.920.000", img: image.croissant },
    { name: "Matcha Latte Dingin", qty: "465 cup", total: "Rp 14.880.000", img: image.matcha },
    { name: "Rice Bowl Ayam Teriyaki", qty: "310 porsi", total: "Rp 13.020.000", img: image.rice },
  ],
};

export const dashboardData = {
  hari: {
    metrics: {
      revenue: "Rp 3.480.000", expenses: "Rp 1.125.000", expensesValue: 1125000, revenueSub: "+14% dibanding kemarin",
      orders: "42 Struk", ordersSub: "28 Dine-in · 14 Takeaway",
      average: "Rp 82.857", averageSub: "3,1 item per pesanan",
      profit: "Rp 2.157.600", profitSub: "Margin rata-rata 62%",
    },
    chart: {
      subtitle: "Distribusi omzet per blok waktu hari ini (WIB)",
      peak: "Puncak: 15:00 – 18:00",
      bars: [
        { label: "08:00", pct: 35, value: "Rp 320rb" },
        { label: "10:00", pct: 55, value: "Rp 510rb" },
        { label: "12:00", pct: 75, value: "Rp 740rb" },
        { label: "14:00", pct: 60, value: "Rp 580rb" },
        { label: "16:00", pct: 95, value: "Rp 910rb" },
        { label: "18:00", pct: 45, value: "Rp 420rb" },
      ],
    },
    payments: [
      { name: "Tunai", percent: 28, amount: "Rp 974.400" },
      { name: "QRIS", percent: 42, amount: "Rp 1.461.600" },
      { name: "ShopeePay", percent: 12, amount: "Rp 417.600" },
      { name: "GoPay", percent: 10, amount: "Rp 348.000" },
      { name: "OVO", percent: 8, amount: "Rp 278.400" },
    ],
    topMenus: topMenus.hari,
  },
  minggu: {
    metrics: {
      revenue: "Rp 22.840.000", expenses: "Rp 7.450.000", expensesValue: 7450000, revenueSub: "+9% dibanding minggu lalu",
      orders: "284 Struk", ordersSub: "180 Dine-in · 104 Takeaway",
      average: "Rp 80.422", averageSub: "3,0 item per pesanan",
      profit: "Rp 14.160.800", profitSub: "Margin rata-rata 62%",
    },
    chart: {
      subtitle: "Omzet harian selama 6 hari terakhir",
      peak: "Puncak: Sabtu",
      bars: [
        { label: "Sen", pct: 58, value: "Rp 2,9jt" },
        { label: "Sel", pct: 64, value: "Rp 3,2jt" },
        { label: "Rab", pct: 60, value: "Rp 3,0jt" },
        { label: "Kam", pct: 72, value: "Rp 3,6jt" },
        { label: "Jum", pct: 86, value: "Rp 4,5jt" },
        { label: "Sab", pct: 98, value: "Rp 5,6jt" },
      ],
    },
    payments: [
      { name: "Tunai", percent: 28, amount: "Rp 6.395.200" },
      { name: "QRIS", percent: 42, amount: "Rp 9.592.800" },
      { name: "ShopeePay", percent: 12, amount: "Rp 2.740.800" },
      { name: "GoPay", percent: 10, amount: "Rp 2.284.000" },
      { name: "OVO", percent: 8, amount: "Rp 1.827.200" },
    ],
    topMenus: topMenus.minggu,
  },
  bulan: {
    metrics: {
      revenue: "Rp 94.620.000", expenses: "Rp 31.280.000", expensesValue: 31280000, revenueSub: "+18% dibanding bulan lalu",
      orders: "1.168 Struk", ordersSub: "740 Dine-in · 428 Takeaway",
      average: "Rp 81.010", averageSub: "3,1 item per pesanan",
      profit: "Rp 58.664.400", profitSub: "Margin rata-rata 62%",
    },
    chart: {
      subtitle: "Ringkasan omzet per minggu bulan Desember",
      peak: "Puncak: Minggu ke-2",
      bars: [
        { label: "Jul", pct: 62, value: "Rp 18jt" },
        { label: "Agu", pct: 68, value: "Rp 20jt" },
        { label: "Sep", pct: 74, value: "Rp 22jt" },
        { label: "Okt", pct: 80, value: "Rp 24jt" },
        { label: "Nov", pct: 88, value: "Rp 26jt" },
        { label: "Des", pct: 96, value: "Rp 29jt" },
      ],
    },
    payments: [
      { name: "Tunai", percent: 28, amount: "Rp 26.493.600" },
      { name: "QRIS", percent: 42, amount: "Rp 39.740.400" },
      { name: "ShopeePay", percent: 12, amount: "Rp 11.354.400" },
      { name: "GoPay", percent: 10, amount: "Rp 9.462.000" },
      { name: "OVO", percent: 8, amount: "Rp 7.569.600" },
    ],
    topMenus: topMenus.bulan,
  },
};

export const dashboardDataExtras = true;

dashboardData.lowStock = [
  { name: "Susu UHT Full Cream", quantity: "6 / 10 liter" },
  { name: "Gula Aren Cair", quantity: "1.2 / 2 liter" },
];

dashboardData.recentTransactions = [
  { id: "KS-1042", type: "Dine-in", time: "17:42", items: 4, payment: "Tunai", total: "Rp 118.800" },
  { id: "KS-1041", type: "Takeaway", time: "17:28", items: 2, payment: "QRIS", total: "Rp 63.800" },
  { id: "KS-1040", type: "Dine-in", time: "17:10", items: 3, payment: "GoPay", total: "Rp 96.800" },
];
