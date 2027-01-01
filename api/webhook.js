export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ ok: true, message: 'Telegram Webhook Relay is running' });
  }

  const GAS_URL =
    process.env.GAS_URL ||
    'https://script.google.com/macros/s/AKfycbynFN6DVtnOM7UEV_I1yQnCPH-ORQ_4s7iHZv3tMliOKV6PKEbMmwVN_Y6NS9O_takRMQ/exec';

  try {
    const response = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(req.body),
      redirect: 'follow'
    });

    const text = await response.text();
    return res.status(200).json({ ok: true, relayed: true, gasStatus: response.status, detail: text.slice(0, 200) });
  } catch (err) {
    // Vẫn trả 200 để Telegram không retry vô hạn nếu có lỗi mạng tạm thời
    return res.status(200).json({ ok: false, error: err.message });
  }
}
