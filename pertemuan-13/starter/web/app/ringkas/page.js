"use client";
// TODO 3: textarea, tombol Ringkas (mati saat memuat), teks status dengan perkiraan waktu,
//         tombol Batalkan (AbortController), hasil berlabel "Dibuat AI" yang bisa diedit, pesan galat untuk 502
import { useRef, useState } from "react";

const ALAMAT_API = "http://127.0.0.1:8000/ringkas";
const PILIHAN_KATEGORI = ["akademik", "kegiatan", "administrasi", "umum"];

export default function Ringkas() {
  const [teksMasukan, setTeksMasukan] = useState("");
  const [sedangMemuat, setSedangMemuat] = useState(false);
  const [hasilPoin, setHasilPoin] = useState("");
  const [hasilKategori, setHasilKategori] = useState("akademik");
  const [adaHasil, setAdaHasil] = useState(false);
  const [pesanGalat, setPesanGalat] = useState("");
  const pengendaliBatal = useRef(null);

  async function tanganiRingkas(acara) {
    acara.preventDefault();
    setPesanGalat("");
    setSedangMemuat(true);
    const pengendali = new AbortController();
    pengendaliBatal.current = pengendali;
    try {
      const respons = await fetch(ALAMAT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks: teksMasukan }),
        signal: pengendali.signal,
      });
      if (!respons.ok) {
        if (respons.status === 502 || respons.status === 503) {
          throw new Error("Layanan AI sedang bermasalah atau sibuk (502/503). Coba beberapa saat lagi.");
        }
        if (respons.status === 422) {
          throw new Error("Teks pengumuman harus antara 50 sampai 4400 karakter.");
        }
        throw new Error(`Permintaan gagal dengan status ${respons.status}.`);
      }
      const data = await respons.json();
      setHasilPoin(Array.isArray(data.poin) ? data.poin.join("\n") : "");
      setHasilKategori(data.kategori || "umum");
      setAdaHasil(true);
    } catch (galat) {
      if (galat.name === "AbortError") {
        return;
      }
      if (galat instanceof TypeError) {
        setPesanGalat("Gagal terhubung ke server API. Pastikan server FastAPI sedang berjalan.");
      } else {
        setPesanGalat(galat.message || "Terjadi kesalahan saat meringkas teks.");
      }
    } finally {
      pengendaliBatal.current = null;
      setSedangMemuat(false);
    }
  }

  function tanganiBatal() {
    if (pengendaliBatal.current) {
      pengendaliBatal.current.abort();
    }
  }

  return (
    <main style={{ maxWidth: 680, margin: "40px auto", padding: "0 16px", fontFamily: "sans-serif" }}>
      <h1>Ringkas pengumuman</h1>
      <form onSubmit={tanganiRingkas}>
        <label htmlFor="teks-pengumuman" style={{ display: "block", marginBottom: 6 }}>
          Teks pengumuman (50 - 4400 karakter)
        </label>
        <textarea
          id="teks-pengumuman"
          rows={6}
          value={teksMasukan}
          onChange={(e) => setTeksMasukan(e.target.value)}
          disabled={sedangMemuat}
          placeholder="Tempel isi pengumuman di sini..."
          style={{ width: "100%", padding: 10, boxSizing: "border-box" }}
        />
        <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
          Karakter: {teksMasukan.length} / 4400
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button type="submit" disabled={sedangMemuat}>
            {sedangMemuat ? "Meringkas..." : "Ringkas"}
          </button>
          {sedangMemuat && (
            <button type="button" onClick={tanganiBatal}>
              Batalkan
            </button>
          )}
        </div>
      </form>
      {sedangMemuat && (
        <p style={{ marginTop: 12 }}>
          Sedang meringkas pengumuman... perkiraan waktu sekitar 3-5 detik.
        </p>
      )}
      {pesanGalat && (
        <div role="alert" style={{ marginTop: 16, padding: 12, border: "1px solid #c62828", color: "#c62828" }}>
          {pesanGalat}
        </div>
      )}
      {adaHasil && (
        <section style={{ marginTop: 24, padding: 16, border: "1px solid #ccc" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Hasil Ringkasan</h2>
            <span style={{ fontSize: 12, padding: "2px 8px", background: "#eee", borderRadius: 4 }}>
              Dibuat AI
            </span>
          </div>
          <label htmlFor="hasil-kategori" style={{ display: "block", marginBottom: 4 }}>
            Kategori
          </label>
          <select
            id="hasil-kategori"
            value={hasilKategori}
            onChange={(e) => setHasilKategori(e.target.value)}
            style={{ marginBottom: 12, padding: 6 }}
          >
            {PILIHAN_KATEGORI.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <label htmlFor="hasil-poin" style={{ display: "block", marginBottom: 4 }}>
            Poin ringkasan (bisa diedit)
          </label>
          <textarea
            id="hasil-poin"
            rows={4}
            value={hasilPoin}
            onChange={(e) => setHasilPoin(e.target.value)}
            style={{ width: "100%", padding: 10, boxSizing: "border-box" }}
          />
        </section>
      )}
    </main>
  );
}
