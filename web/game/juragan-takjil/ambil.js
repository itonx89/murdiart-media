// Pengunjung lewat link publik tidak menerima berkas .glb dan .bin, jadi isinya dibungkus sebagai JSON (gzip lalu base64).
export async function ambilBiner(u) {
  const asli = async () => { const r = await fetch(u); if (!r.ok) throw Error(u); return r.arrayBuffer(); };
  if (typeof DecompressionStream === 'undefined') return asli();
  try {
    const r = await fetch(u.replace('aset/', 'aset/paket/') + '.json'); if (!r.ok) throw Error(u); const d = (await r.json()).d; let b;
    if (Uint8Array.fromBase64) b = Uint8Array.fromBase64(d); else { const s = atob(d); b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); }
    return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  } catch (e) { return asli(); }
}
