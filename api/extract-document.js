const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const EXTRACTION_PROMPT = `Kamu adalah asisten OCR yang mengekstrak data dari dokumen perusahaan Indonesia (NIB, NPWP, SIUP, akta pendirian, dll).

Dari gambar/dokumen yang diberikan, ekstrak informasi berikut jika tersedia:
- nama: Nama perusahaan
- bentukUsaha: Bentuk usaha (PT, CV, UD, dll)
- alamat: Alamat lengkap
- npwp: Nomor NPWP
- nib: Nomor NIB
- telepon: Nomor telepon
- email: Email
- direktur: Nama direktur/pemilik
- kbli: Kode KBLI

Aturan:
- Hanya ekstrak data yang benar-benar terlihat di dokumen
- Jika suatu field tidak terlihat, jangan isi (biarkan null)
- Nomor harus dalam format yang benar
- Nama harus menggunakan huruf kapital yang tepat

PENTING: Respond dalam format JSON saja, tanpa markdown code blocks.
Format: {"extractedData": {"nama": "...", "nib": "...", ...}, "confidence": 0.0-1.0}`;

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { documentUrl, documentType, mimeType } = req.body;

  if (!documentUrl) {
    return res.status(400).json({ error: 'Missing documentUrl' });
  }

  if (!OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OpenAI API key not configured' });
  }

  try {
    // Determine content type for Vision API
    const imageUrl = documentUrl;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + OPENAI_API_KEY
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: EXTRACTION_PROMPT },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl,
                  detail: 'high'
                }
              }
            ]
          }
        ],
        temperature: 0.1,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('OpenAI Vision error:', err);
      throw new Error('OpenAI Vision API error');
    }

    const data = await response.json();
    const content = data.choices[0].message.content.trim();

    try {
      const parsed = JSON.parse(content);
      return res.json(parsed);
    } catch (e) {
      console.error('Failed to parse OCR response:', content);
      return res.json({ extractedData: {}, confidence: 0 });
    }

  } catch (err) {
    console.error('Extract document error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
