// Ruang main berdua: hanya menyimpan data sambungan sementara (10 menit) di bawah kode ruangan.
// Tidak ada nama, akun, atau data pribadi pemain yang disimpan.
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const ABC = 'ABCDEFGHJKLMNPRSTUVWXYZ';
const okCode = c => typeof c === 'string' && /^[A-Z]{4}$/.test(c);
// Jawaban teman juga ditulis di kunci per 3 detik, supaya HP pembuat ruangan cepat melihatnya
// walau dua HP memakai jaringan berbeda (bacaan kunci lama bisa tertahan sampai 60 detik).
const slot = () => Math.floor(Date.now() / 3000);
const okSdp = s => typeof s === 'string' && s.length > 20 && s.length < 20000;
export async function onRequest({ request, env }) {
  const KV = env.ROOMS;
  if (!KV) return J({ error: 'no-storage' }, 503);
  const url = new URL(request.url);
  try {
    if (request.method === 'GET') {
      const code = (url.searchParams.get('code') || '').toUpperCase();
      if (!okCode(code)) return J({ error: 'bad-code' }, 400);
      if (url.searchParams.get('w')) {
        const a = await KV.get('a:' + code + ':' + slot());
        if (a) return J({ answer: a });
      }
      const v = await KV.get('r:' + code, 'json');
      return v ? J(v) : J({ error: 'not-found' }, 404);
    }
    if (request.method === 'POST') {
      const b = await request.json();
      if (!okSdp(b.offer)) return J({ error: 'bad-offer' }, 400);
      for (let i = 0; i < 6; i++) {
        const r = crypto.getRandomValues(new Uint8Array(4));
        const code = [...r].map(x => ABC[x % ABC.length]).join('');
        if (await KV.get('r:' + code)) continue;
        await KV.put('r:' + code, JSON.stringify({ offer: b.offer }), { expirationTtl: 600 });
        return J({ code });
      }
      return J({ error: 'busy' }, 503);
    }
    if (request.method === 'PUT') {
      const b = await request.json();
      const code = (b.code || '').toUpperCase();
      if (!okCode(code) || !okSdp(b.answer)) return J({ error: 'bad-answer' }, 400);
      const v = await KV.get('r:' + code, 'json');
      if (!v) return J({ error: 'not-found' }, 404);
      if (v.answer) return J({ error: 'full' }, 409);
      await KV.put('r:' + code, JSON.stringify({ offer: v.offer, answer: b.answer }), { expirationTtl: 300 });
      const s0 = slot(), w = [];
      for (let i = 1; i <= 10; i++) w.push(KV.put('a:' + code + ':' + (s0 + i), b.answer, { expirationTtl: 60 }));
      await Promise.all(w);
      return J({ ok: true });
    }
    return J({ error: 'method' }, 405);
  } catch (e) {
    return J({ error: 'server' }, 500);
  }
}
