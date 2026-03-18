/* ===== e-Katalog Bot — State Machines for All 3 Flows ===== */

let currentFlow = null;
let flowState = {};

function startFlow(flow) {
  currentFlow = flow;
  flowState = {};

  // Highlight active card
  document.querySelectorAll('.flow-card').forEach(c => c.classList.remove('active'));
  const card = document.querySelector('[data-flow="' + flow + '"]');
  if (card) card.classList.add('active');

  // Show chat
  const chatSection = document.getElementById('chatSection');
  chatSection.classList.add('visible');
  clearChat();
  showInput();
  setInputEnabled(true);

  chatSection.scrollIntoView({ behavior: 'smooth' });

  if (flow === 'dokumen') startDokumenFlow();
  else if (flow === 'profil') startProfilFlow();
  else if (flow === 'produk') startProdukFlow();
}

function resetChat() {
  currentFlow = null;
  flowState = {};
  document.getElementById('chatSection').classList.remove('visible');
  document.querySelectorAll('.flow-card').forEach(c => c.classList.remove('active'));
  clearChat();
}

function handleSend() {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = '';
  addUserMessage(text);

  if (currentFlow === 'profil') handleProfilInput(text);
  else if (currentFlow === 'produk') handleProdukInput(text);
}

/* ========================================
   FLOW 1: Cek Kesiapan Dokumen
   ======================================== */

const DOCUMENTS = [
  {
    id: 'nib',
    name: 'NIB (Nomor Induk Berusaha)',
    desc: 'Diterbitkan melalui OSS (Online Single Submission) di oss.go.id. Gratis dan bisa didapatkan dalam 1 hari kerja.',
    time: '1 hari'
  },
  {
    id: 'npwp',
    name: 'NPWP Perusahaan',
    desc: 'Daftar di kantor pajak terdekat atau online via ereg.pajak.go.id. Diperlukan KTP pemilik dan akta pendirian.',
    time: '3–5 hari'
  },
  {
    id: 'akta',
    name: 'Akta Pendirian Perusahaan',
    desc: 'Dibuat oleh notaris. Untuk PT minimal 2 pendiri. Untuk CV/UD bisa lebih sederhana. Harus disahkan Kemenkumham.',
    time: '7–14 hari'
  },
  {
    id: 'siup',
    name: 'SIUP/IUMK/Izin Usaha',
    desc: 'Sekarang terintegrasi dalam NIB melalui OSS. Jika sudah punya NIB berbasis risiko, izin usaha sudah termasuk.',
    time: 'Termasuk NIB'
  },
  {
    id: 'tkdn',
    name: 'Sertifikat TKDN (jika produk manufaktur)',
    desc: 'Diajukan melalui tkdn.kemenperin.go.id. Diperlukan untuk produk manufaktur. Jasa/perdagangan bisa dikecualikan.',
    time: '14–30 hari'
  },
  {
    id: 'sni',
    name: 'Sertifikat SNI (jika diwajibkan)',
    desc: 'Periksa di bsn.go.id apakah produk Anda wajib SNI. Jika ya, ajukan ke lembaga sertifikasi terakreditasi.',
    time: '30–60 hari'
  },
  {
    id: 'rekening',
    name: 'Rekening Bank Perusahaan',
    desc: 'Buka rekening giro atas nama perusahaan di bank umum. Diperlukan NIB, NPWP, dan akta pendirian.',
    time: '1–3 hari'
  }
];

async function startDokumenFlow() {
  flowState = { step: 0, results: {} };
  hideInput();

  await addBotMessage('Halo! 👋 Saya akan bantu cek kesiapan dokumen Anda untuk mendaftar *e-Katalog LKPP*.');
  await addBotMessage('Saya akan tanya satu per satu. Jawab Ya atau Tidak ya!', 400);
  askDokumenQuestion();
}

async function askDokumenQuestion() {
  const step = flowState.step;
  if (step >= DOCUMENTS.length) {
    showDokumenSummary();
    return;
  }

  const doc = DOCUMENTS[step];
  await addBotMessage('Apakah Anda sudah punya *' + doc.name + '*?', 500);

  showQuickReplies([
    {
      label: '✅ Sudah',
      value: true,
      action: (val) => handleDokumenAnswer(doc, val)
    },
    {
      label: '❌ Belum',
      value: false,
      action: (val) => handleDokumenAnswer(doc, val)
    }
  ]);
}

async function handleDokumenAnswer(doc, hasIt) {
  flowState.results[doc.id] = hasIt;

  if (!hasIt) {
    await addBotMessage('💡 *Cara mendapatkan ' + doc.name + ':*\n' + doc.desc + '\n⏱ Estimasi waktu: ' + doc.time, 400);
  } else {
    await addBotMessage('Bagus! ✅', 300);
  }

  flowState.step++;
  askDokumenQuestion();
}

async function showDokumenSummary() {
  const results = flowState.results;
  const ready = Object.values(results).filter(v => v).length;
  const total = DOCUMENTS.length;

  let html = '<h4>📋 Hasil Cek Dokumen</h4>';
  DOCUMENTS.forEach(doc => {
    const has = results[doc.id];
    const icon = has ? '✅' : '❌';
    html += '<div class="check-item"><span class="status-icon">' + icon + '</span><span>' + doc.name + '</span></div>';
  });

  html += '<hr class="divider">';

  if (ready === total) {
    html += '<div class="summary-footer">🎉 <strong>Semua dokumen lengkap!</strong> Anda siap mendaftar e-Katalog LKPP.</div>';
  } else {
    const missing = DOCUMENTS.filter(d => !results[d.id]);
    const maxTime = missing.reduce((max, d) => {
      const days = parseInt(d.time) || 0;
      return days > max ? days : max;
    }, 0);
    html += '<div class="summary-footer">📊 Kelengkapan: <strong>' + ready + '/' + total + '</strong><br>';
    html += 'Dokumen yang belum lengkap: ' + missing.length + '<br>';
    if (maxTime > 0) html += '⏱ Estimasi waktu terlama: ~' + maxTime + ' hari';
    html += '</div>';
  }

  await addBotMessage('Berikut ringkasan kesiapan dokumen Anda:', 400);
  addSummaryCard(html);

  await addBotMessage('Butuh bantuan lebih lanjut? Hubungi kami via WhatsApp!', 600);
  showQuickReplies([
    {
      label: '💬 Chat WhatsApp',
      action: () => {
        window.open('https://wa.me/628131102445?text=Halo%2C%20saya%20sudah%20cek%20dokumen%20e-Katalog%20dan%20butuh%20bantuan%20lanjutan', '_blank');
      }
    },
    {
      label: '🔄 Cek Ulang',
      action: () => startFlow('dokumen')
    },
    {
      label: '🏢 Buat Profil',
      action: () => startFlow('profil')
    }
  ]);

  // Store results for thank you page
  sessionStorage.setItem('ekatalog_dokumen', JSON.stringify(results));
}


/* ========================================
   FLOW 2: Buat Profil Perusahaan
   ======================================== */

const PROFILE_FIELDS = [
  { id: 'nama', label: 'Nama Perusahaan', question: 'Apa *nama lengkap perusahaan* Anda? (contoh: PT Maju Bersama Sentosa)', type: 'text' },
  { id: 'bentukUsaha', label: 'Bentuk Usaha', question: 'Apa *bentuk usaha* Anda?', type: 'choice', options: ['PT', 'CV', 'UD', 'Koperasi', 'Lainnya'] },
  { id: 'alamat', label: 'Alamat', question: 'Apa *alamat lengkap* perusahaan Anda?', type: 'text' },
  { id: 'npwp', label: 'NPWP', question: 'Berapa *nomor NPWP* perusahaan Anda?', type: 'text' },
  { id: 'nib', label: 'NIB', question: 'Berapa *nomor NIB* perusahaan Anda?', type: 'text' },
  { id: 'telepon', label: 'Telepon', question: 'Berapa *nomor telepon* perusahaan Anda?', type: 'text' },
  { id: 'email', label: 'Email', question: 'Apa *alamat email* perusahaan Anda?', type: 'text' },
  { id: 'direktur', label: 'Direktur/Pemilik', question: 'Siapa *nama direktur/pemilik* perusahaan?', type: 'text' },
  { id: 'kbli', label: 'KBLI', question: 'Apa *kode KBLI* usaha Anda? (contoh: 46510 - Perdagangan Besar Komputer)', type: 'text' },
  { id: 'deskripsi', label: 'Deskripsi', question: 'Ceritakan *tentang usaha Anda* dengan bahasa sehari-hari. Nanti saya bantu buat versi profesionalnya.\n\n(Contoh: "Kami jual peralatan kantor seperti printer, laptop, dan proyektor. Sudah 5 tahun melayani instansi pemerintah di Jabodetabek.")', type: 'ai_text' }
];

async function startProfilFlow() {
  flowState = { step: 0, profile: {}, mode: 'ask_method' };
  showInput();
  setInputEnabled(false);

  await addBotMessage('Halo! 👋 Saya akan bantu Anda membuat *profil perusahaan* untuk e-Katalog LKPP.');
  await addBotMessage('Anda bisa upload dokumen (NIB/NPWP) untuk saya baca otomatis, atau ketik manual satu per satu.', 500);

  showQuickReplies([
    {
      label: '📎 Upload Dokumen',
      action: () => startProfilUpload()
    },
    {
      label: '⌨️ Ketik Manual',
      action: () => startProfilManual()
    }
  ]);
}

async function startProfilUpload() {
  flowState.mode = 'uploading';
  await addBotMessage('Silakan upload dokumen Anda (NIB, NPWP, atau SIUP). Saya akan coba membaca datanya otomatis.', 400);

  showUploadButton('Upload NIB/NPWP/SIUP', async (result) => {
    await addBotMessage('📄 Dokumen diterima: *' + result.originalFilename + '*\nSedang membaca...', 300);

    try {
      const response = await fetch('/api/extract-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentUrl: result.url,
          documentType: 'company_document',
          mimeType: result.mimeType
        })
      });

      if (!response.ok) throw new Error('OCR failed');
      const data = await response.json();

      if (data.extractedData) {
        // Merge extracted data into profile
        Object.keys(data.extractedData).forEach(key => {
          if (data.extractedData[key]) {
            flowState.profile[key] = data.extractedData[key];
          }
        });

        let found = [];
        Object.keys(data.extractedData).forEach(key => {
          if (data.extractedData[key]) {
            const field = PROFILE_FIELDS.find(f => f.id === key);
            if (field) found.push(field.label + ': ' + data.extractedData[key]);
          }
        });

        if (found.length > 0) {
          await addBotMessage('✅ Saya berhasil membaca:\n' + found.join('\n'), 500);
          await addBotMessage('Saya akan lanjutkan dengan data yang belum terisi.', 400);
        } else {
          await addBotMessage('Maaf, saya tidak bisa membaca dokumen ini dengan jelas. Mari kita isi manual.', 500);
        }
      }
    } catch (err) {
      console.error('OCR error:', err);
      await addBotMessage('Maaf, terjadi kesalahan saat membaca dokumen. Mari kita isi manual.', 500);
    }

    flowState.mode = 'filling';
    flowState.step = 0;
    askNextProfilField();
  });

  // Also offer manual option
  showQuickReplies([
    {
      label: '⌨️ Lewati, ketik manual saja',
      action: () => startProfilManual()
    }
  ]);
}

async function startProfilManual() {
  flowState.mode = 'filling';
  flowState.step = 0;
  await addBotMessage('Baik, saya akan tanya satu per satu. 📝', 300);
  askNextProfilField();
}

async function askNextProfilField() {
  // Find next field that hasn't been filled
  while (flowState.step < PROFILE_FIELDS.length) {
    const field = PROFILE_FIELDS[flowState.step];
    if (flowState.profile[field.id]) {
      flowState.step++;
      continue;
    }
    break;
  }

  if (flowState.step >= PROFILE_FIELDS.length) {
    showProfilResult();
    return;
  }

  const field = PROFILE_FIELDS[flowState.step];
  await addBotMessage(field.question, 400);

  if (field.type === 'choice') {
    showQuickReplies(field.options.map(opt => ({
      label: opt,
      action: (val) => {
        flowState.profile[field.id] = val;
        flowState.step++;
        askNextProfilField();
      }
    })));
    setInputEnabled(false);
  } else {
    setInputEnabled(true);
    setInputPlaceholder(field.label + '...');
  }
}

async function handleProfilInput(text) {
  if (flowState.mode !== 'filling') return;
  if (flowState.step >= PROFILE_FIELDS.length) return;

  const field = PROFILE_FIELDS[flowState.step];

  if (field.type === 'ai_text') {
    // Send to AI for professional rewrite
    setInputEnabled(false);
    await addBotMessage('Sedang membuat deskripsi profesional... ✍️', 300);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flow: 'profil',
          step: 'deskripsi',
          userInput: text,
          context: {
            nama: flowState.profile.nama,
            bentukUsaha: flowState.profile.bentukUsaha,
            kbli: flowState.profile.kbli
          }
        })
      });

      if (!response.ok) throw new Error('AI failed');
      const data = await response.json();

      flowState.profile[field.id] = data.botMessage || text;
      await addBotMessage('Ini deskripsi profesional yang saya buat:\n\n"' + flowState.profile[field.id] + '"', 500);

      showQuickReplies([
        {
          label: '✅ Pakai ini',
          action: () => {
            flowState.step++;
            askNextProfilField();
          }
        },
        {
          label: '✏️ Tulis ulang sendiri',
          action: () => {
            flowState.profile[field.id] = null;
            setInputEnabled(true);
            addBotMessage('Silakan tulis deskripsi yang Anda inginkan:', 300);
            flowState.mode = 'filling_manual_desc';
          }
        }
      ]);
    } catch (err) {
      console.error('AI error:', err);
      flowState.profile[field.id] = text;
      await addBotMessage('Maaf, AI sedang bermasalah. Saya simpan deskripsi Anda apa adanya.', 400);
      flowState.step++;
      askNextProfilField();
    }
  } else if (flowState.mode === 'filling_manual_desc') {
    flowState.profile['deskripsi'] = text;
    flowState.mode = 'filling';
    flowState.step++;
    askNextProfilField();
  } else {
    flowState.profile[field.id] = text;
    flowState.step++;
    askNextProfilField();
  }
}

async function showProfilResult() {
  setInputEnabled(false);
  const p = flowState.profile;

  await addBotMessage('🎉 Profil perusahaan Anda sudah lengkap! Berikut hasilnya:', 400);

  let html = '<h4>🏢 Profil Perusahaan</h4>';
  PROFILE_FIELDS.forEach(field => {
    const val = p[field.id] || '-';
    const escapedVal = val.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    html += '<div class="profile-field">' +
      '<span class="label">' + field.label + '</span>' +
      '<span class="value">' + val + '</span>' +
      '<button class="copy-btn" onclick="copyToClipboard(\'' + escapedVal.replace(/\n/g, '\\n') + '\', this)">Salin</button>' +
      '</div>';
  });
  addProfileCard(html);

  await addBotMessage('Anda bisa salin setiap field untuk di-paste ke halaman e-Katalog.', 500);

  showQuickReplies([
    {
      label: '📥 Download XLSX',
      action: () => exportProfile(p)
    },
    {
      label: '📋 Salin Semua',
      action: () => {
        copyToClipboard(profileToText(p), event.target);
      }
    },
    {
      label: '💬 Chat WhatsApp',
      action: () => {
        window.open('https://wa.me/628131102445?text=Halo%2C%20saya%20sudah%20buat%20profil%20perusahaan%20e-Katalog%20dan%20butuh%20bantuan', '_blank');
      }
    },
    {
      label: '📦 Buat Produk',
      action: () => startFlow('produk')
    }
  ]);

  sessionStorage.setItem('ekatalog_profil', JSON.stringify(p));
}


/* ========================================
   FLOW 3: Buat Halaman Produk
   ======================================== */

async function startProdukFlow() {
  flowState = { step: 'input', products: [], currentProduct: null };
  showInput();
  setInputEnabled(true);
  setInputPlaceholder('Deskripsikan produk Anda...');

  await addBotMessage('Halo! 👋 Saya akan bantu Anda membuat *halaman produk* sesuai format e-Katalog LKPP.');
  await addBotMessage('Ceritakan produk Anda dalam bahasa sehari-hari. Saya akan format sesuai standar LKPP.\n\n(Contoh: "Laptop Lenovo ThinkPad E14, Intel i5, RAM 8GB, SSD 256GB, layar 14 inch. Harga 8.5 juta, sudah termasuk tas.")', 600);
}

async function handleProdukInput(text) {
  if (flowState.step === 'input') {
    setInputEnabled(false);
    await addBotMessage('Sedang memformat produk sesuai standar LKPP... 📝', 300);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flow: 'produk',
          step: 'format',
          userInput: text,
          context: {}
        })
      });

      if (!response.ok) throw new Error('AI failed');
      const data = await response.json();
      const product = data.extractedData || {};

      flowState.currentProduct = product;

      // Show product card
      let html = '<h4>📦 Produk #' + (flowState.products.length + 1) + '</h4>';
      const fields = [
        ['Nama Produk', product.nama],
        ['Kategori', product.kategori],
        ['Spesifikasi', product.spesifikasi],
        ['TKDN', (product.tkdn || '-') + '%'],
        ['Harga', 'Rp ' + (product.harga || '-')],
        ['Satuan', product.satuan],
        ['Merek', product.merek]
      ];
      fields.forEach(([label, value]) => {
        html += '<div class="field-row"><span class="label">' + label + ':</span><span>' + (value || '-') + '</span></div>';
      });
      addProductCard(html);

      await addBotMessage('Apakah data produk di atas sudah benar?', 400);
      showQuickReplies([
        {
          label: '✅ Benar, simpan',
          action: () => saveProduct()
        },
        {
          label: '✏️ Edit',
          action: () => editProduct()
        },
        {
          label: '🗑️ Buang',
          action: () => discardProduct()
        }
      ]);
    } catch (err) {
      console.error('AI error:', err);
      await addBotMessage('Maaf, terjadi kesalahan. Coba deskripsikan produk Anda lagi.', 400);
      setInputEnabled(true);
    }
  } else if (flowState.step === 'editing') {
    // Free text edit — re-send to AI
    flowState.step = 'input';
    await handleProdukInput(text);
  }
}

async function saveProduct() {
  flowState.products.push(flowState.currentProduct);
  flowState.currentProduct = null;

  await addBotMessage('✅ Produk disimpan! Total: *' + flowState.products.length + ' produk*.', 300);
  await addBotMessage('Mau tambah produk lain?', 400);

  showQuickReplies([
    {
      label: '➕ Tambah Produk',
      action: () => {
        flowState.step = 'input';
        setInputEnabled(true);
        setInputPlaceholder('Deskripsikan produk berikutnya...');
        addBotMessage('Silakan deskripsikan produk berikutnya:', 300);
      }
    },
    {
      label: '✅ Selesai',
      action: () => showProdukResult()
    }
  ]);
}

async function editProduct() {
  flowState.step = 'editing';
  setInputEnabled(true);
  setInputPlaceholder('Deskripsikan ulang produk...');
  await addBotMessage('Silakan deskripsikan ulang produk Anda, atau sebutkan apa yang mau diubah:', 300);
}

async function discardProduct() {
  flowState.currentProduct = null;
  flowState.step = 'input';
  setInputEnabled(true);
  await addBotMessage('Produk dibuang. Silakan deskripsikan produk baru:', 300);
}

async function showProdukResult() {
  setInputEnabled(false);
  hideInput();
  const products = flowState.products;

  await addBotMessage('🎉 Anda sudah membuat *' + products.length + ' produk*! Berikut ringkasannya:', 400);

  products.forEach((p, i) => {
    let html = '<h4>📦 Produk #' + (i + 1) + ': ' + (p.nama || '-') + '</h4>';
    const fields = [
      ['Kategori', p.kategori],
      ['Harga', 'Rp ' + (p.harga || '-')],
      ['Satuan', p.satuan],
      ['Merek', p.merek]
    ];
    fields.forEach(([label, value]) => {
      html += '<div class="field-row"><span class="label">' + label + ':</span><span>' + (value || '-') + '</span></div>';
    });
    addProductCard(html);
  });

  await addBotMessage('Download atau salin data produk Anda:', 500);

  showQuickReplies([
    {
      label: '📥 Download XLSX',
      action: () => exportProducts(products, 'xlsx')
    },
    {
      label: '📥 Download CSV',
      action: () => exportProducts(products, 'csv')
    },
    {
      label: '📋 Salin Teks',
      action: () => {
        copyToClipboard(productsToText(products), event.target);
      }
    },
    {
      label: '💬 Chat WhatsApp',
      action: () => {
        window.open('https://wa.me/628131102445?text=Halo%2C%20saya%20sudah%20buat%20' + products.length + '%20produk%20e-Katalog%20dan%20butuh%20bantuan', '_blank');
      }
    }
  ]);

  sessionStorage.setItem('ekatalog_products', JSON.stringify(products));
}
