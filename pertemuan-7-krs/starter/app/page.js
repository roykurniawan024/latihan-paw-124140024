// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)
"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API_URL = "http://127.0.0.1:8000";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("3");

  async function muatMatkul() {
    setMemuat(true);
    setGalat("");
    try {
      const res = await fetch(`${API_URL}/matkul`);
      if (!res.ok) throw new Error(`Gagal memuat data (${res.status})`);
      const data = await res.json();
      setMatkul(data);
    } catch (err) {
      setGalat(err.message);
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muatMatkul();
  }, []);

  async function tambahMatkul(e) {
    e.preventDefault();
    setGalat("");
    try {
      const res = await fetch(`${API_URL}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode, nama, sks: Number(sks) }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          typeof body.detail === "string"
            ? body.detail
            : `Gagal menambah data (${res.status})`
        );
      }
      setKode("");
      setNama("");
      setSks("3");
      await muatMatkul();
    } catch (err) {
      setGalat(err.message);
    }
  }

  async function hapusMatkul(kodeHapus) {
    setGalat("");
    try {
      const res = await fetch(`${API_URL}/matkul/${kodeHapus}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Gagal menghapus (${res.status})`);
      setMatkul((prev) => prev.filter((m) => m.kode !== kodeHapus));
    } catch (err) {
      setGalat(err.message);
    }
  }

  return (
    <main style={{ maxWidth: 640, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Mata Kuliah (KRS)</h1>

      <form onSubmit={tambahMatkul} noValidate style={{ marginBottom: "1.5rem" }}>
        <div style={{ marginBottom: 8 }}>
          <label>Kode: </label>
          <input
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            placeholder="IF25-22101"
          />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Nama: </label>
          <input
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama mata kuliah"
          />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>SKS: </label>
          <input
            type="number"
            value={sks}
            onChange={(e) => setSks(e.target.value)}
          />
        </div>
        <button type="submit">Tambah Mata Kuliah</button>
      </form>

      {galat && <p style={{ color: "crimson" }}>{galat}</p>}
      {memuat ? (
        <p>Memuat daftar mata kuliah...</p>
      ) : (
        matkul.map((m) => (
          <KartuMatkul
            key={m.kode}
            kode={m.kode}
            nama={m.nama}
            sks={m.sks}
            onHapus={hapusMatkul}
          />
        ))
      )}
    </main>
  );
}
