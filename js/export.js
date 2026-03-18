/* ===== Client-Side CSV/XLSX Export via SheetJS ===== */

function exportProducts(products, format) {
  if (!products || products.length === 0) return;

  const headers = [
    'No', 'Nama Produk', 'Kategori', 'Spesifikasi',
    'TKDN (%)', 'Harga (Rp)', 'Satuan', 'Merek'
  ];

  const rows = products.map((p, i) => [
    i + 1,
    p.nama || '',
    p.kategori || '',
    p.spesifikasi || '',
    p.tkdn || '',
    p.harga || '',
    p.satuan || '',
    p.merek || ''
  ]);

  const data = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(data);

  // Column widths
  ws['!cols'] = [
    { wch: 4 },   // No
    { wch: 30 },  // Nama
    { wch: 20 },  // Kategori
    { wch: 40 },  // Spesifikasi
    { wch: 10 },  // TKDN
    { wch: 15 },  // Harga
    { wch: 10 },  // Satuan
    { wch: 20 }   // Merek
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Produk e-Katalog');

  if (format === 'csv') {
    XLSX.writeFile(wb, 'produk-ekatalog.csv', { bookType: 'csv' });
  } else {
    XLSX.writeFile(wb, 'produk-ekatalog.xlsx');
  }
}

function exportProfile(profile) {
  if (!profile) return;

  const data = [
    ['Field', 'Value'],
    ['Nama Perusahaan', profile.nama || ''],
    ['Bentuk Usaha', profile.bentukUsaha || ''],
    ['Alamat', profile.alamat || ''],
    ['NPWP', profile.npwp || ''],
    ['NIB', profile.nib || ''],
    ['Telepon', profile.telepon || ''],
    ['Email', profile.email || ''],
    ['Direktur/Pemilik', profile.direktur || ''],
    ['KBLI', profile.kbli || ''],
    ['Deskripsi', profile.deskripsi || '']
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [{ wch: 20 }, { wch: 50 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Profil Perusahaan');
  XLSX.writeFile(wb, 'profil-perusahaan.xlsx');
}

function productsToText(products) {
  return products.map((p, i) => {
    return [
      (i + 1) + '. ' + (p.nama || '-'),
      '   Kategori: ' + (p.kategori || '-'),
      '   Spesifikasi: ' + (p.spesifikasi || '-'),
      '   TKDN: ' + (p.tkdn || '-') + '%',
      '   Harga: Rp ' + (p.harga || '-'),
      '   Satuan: ' + (p.satuan || '-'),
      '   Merek: ' + (p.merek || '-')
    ].join('\n');
  }).join('\n\n');
}

function profileToText(profile) {
  return [
    'Nama Perusahaan: ' + (profile.nama || '-'),
    'Bentuk Usaha: ' + (profile.bentukUsaha || '-'),
    'Alamat: ' + (profile.alamat || '-'),
    'NPWP: ' + (profile.npwp || '-'),
    'NIB: ' + (profile.nib || '-'),
    'Telepon: ' + (profile.telepon || '-'),
    'Email: ' + (profile.email || '-'),
    'Direktur/Pemilik: ' + (profile.direktur || '-'),
    'KBLI: ' + (profile.kbli || '-'),
    'Deskripsi: ' + (profile.deskripsi || '-')
  ].join('\n');
}
