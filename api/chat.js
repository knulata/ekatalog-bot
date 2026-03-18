const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const SYSTEM_PROMPTS = {
  profil: {
    deskripsi: `Kamu adalah asisten yang membantu UMKM Indonesia membuat profil perusahaan untuk e-Katalog LKPP.

Tugas: Tulis ulang deskripsi perusahaan yang diberikan user menjadi versi profesional untuk e-Katalog.

Aturan:
- Bahasa Indonesia formal tapi mudah dibaca
- Maksimal 3 paragraf pendek
- Sebutkan bidang usaha, pengalaman, dan keunggulan
- Jangan mengarang fakta yang tidak disebutkan user
- Jangan gunakan bahasa marketing berlebihan
- Format yang cocok untuk halaman profil e-Katalog LKPP

Konteks perusahaan akan diberikan dalam pesan user.`
  },

  produk: {
    format: `Kamu adalah asisten yang membantu UMKM Indonesia membuat halaman produk untuk e-Katalog LKPP.

Tugas: Dari deskripsi produk yang diberikan user, ekstrak dan format data sesuai standar e-Katalog LKPP.

Field yang harus diisi:
- nama: Nama produk lengkap dan resmi
- kategori: Kategori sesuai e-Katalog (contoh: Perangkat Komputer, Alat Tulis Kantor, Furniture, dll)
- spesifikasi: Spesifikasi teknis dalam format bullet points
- tkdn: Persentase TKDN jika disebutkan (kosongkan jika tidak ada)
- harga: Harga dalam angka (tanpa "Rp" atau titik)
- satuan: Unit/satuan (unit, buah, set, paket, rim, dll)
- merek: Merek produk

Aturan:
- Jika user tidak menyebutkan suatu field, isi dengan nilai yang masuk akal atau kosongkan
- Nama produk harus profesional dan deskriptif
- Spesifikasi harus detail dan terstruktur
- Harga dalam Rupiah, angka saja

PENTING: Respond dalam format JSON saja, tanpa markdown code blocks.
Format response:
{"botMessage": "ringkasan singkat", "extractedData": {"nama": "...", "kategori": "...", "spesifikasi": "...", "tkdn": "...", "harga": "...", "satuan": "...", "merek": "..."}}`
  }
};

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { flow, step, userInput, context } = req.body;

  if (!flow || !step || !userInput) {
    return res.status(400).json({ error: 'Missing required fields: flow, step, userInput' });
  }

  if (!OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OpenAI API key not configured' });
  }

  try {
    const promptConfig = SYSTEM_PROMPTS[flow];
    if (!promptConfig || !promptConfig[step]) {
      return res.status(400).json({ error: 'Unknown flow/step: ' + flow + '/' + step });
    }

    const systemPrompt = promptConfig[step];

    let userMessage = userInput;
    if (context && Object.keys(context).length > 0) {
      userMessage += '\n\nKonteks perusahaan: ' + JSON.stringify(context);
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + OPENAI_API_KEY
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('OpenAI error:', err);
      throw new Error('OpenAI API error');
    }

    const data = await response.json();
    const content = data.choices[0].message.content.trim();

    // For product flow, parse JSON response
    if (flow === 'produk' && step === 'format') {
      try {
        const parsed = JSON.parse(content);
        return res.json(parsed);
      } catch (e) {
        // If not valid JSON, return as message
        return res.json({ botMessage: content, extractedData: null });
      }
    }

    // For profile description, return the text
    return res.json({ botMessage: content });

  } catch (err) {
    console.error('Chat API error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
