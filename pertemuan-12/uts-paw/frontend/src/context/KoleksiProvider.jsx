import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

function petakanFilm(film) {
  return {
    id: film.id,
    judul: film.judul,
    kategoriId: film.kategori_id,
    kategori: film.kategori,
    sutradara: film.sutradara,
    tahunRilis: film.tahun_rilis,
    rating: film.rating,
  }
}

async function ambilPesanGalat(res, pesanBawaan) {
  try {
    const isi = await res.json()
    if (typeof isi.detail === 'string') return isi.detail
    if (Array.isArray(isi.detail) && isi.detail.length > 0) {
      return isi.detail[0].msg
    }
  } catch {
    
  }
  return `${pesanBawaan} (status ${res.status})`
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [daftarKategori, setDaftarKategori] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let aktif = true
    async function muatData() {
      try {
        const [resFilm, resKategori] = await Promise.all([
          fetch(`${API_URL}/film`),
          fetch(`${API_URL}/kategori`),
        ])
        if (!resFilm.ok) throw new Error(await ambilPesanGalat(resFilm, 'Gagal memuat film'))
        if (!resKategori.ok) throw new Error(await ambilPesanGalat(resKategori, 'Gagal memuat kategori'))
        const [dataFilm, dataKategori] = await Promise.all([resFilm.json(), resKategori.json()])
        if (!aktif) return
        setItems(dataFilm.map(petakanFilm))
        setDaftarKategori(dataKategori)
      } catch (err) {
        if (aktif) setError(err.message)
      } finally {
        if (aktif) setLoading(false)
      }
    }
    muatData()
    return () => {
      aktif = false
    }
  }, [])

  const tambah = async (data) => {
    const res = await fetch(`${API_URL}/film`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        judul: data.judul.trim(),
        kategori_id: Number(data.kategoriId),
        sutradara: data.sutradara.trim() || '-',
        tahun_rilis: Number(data.tahunRilis),
        rating: Number(data.rating),
      }),
    })
    if (!res.ok) throw new Error(await ambilPesanGalat(res, 'Gagal menambah film'))
    const filmBaru = petakanFilm(await res.json())
    setItems((lama) => [...lama, filmBaru])
    return filmBaru
  }

  const ubah = async (id, data) => {
    const res = await fetch(`${API_URL}/film/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        judul: data.judul.trim(),
        kategori_id: Number(data.kategoriId),
        sutradara: data.sutradara.trim() || '-',
        tahun_rilis: Number(data.tahunRilis),
        rating: Number(data.rating),
      }),
    })
    if (!res.ok) throw new Error(await ambilPesanGalat(res, 'Gagal mengubah film'))
    const filmTerbaru = petakanFilm(await res.json())
    setItems((lama) => lama.map((item) => (item.id === id ? filmTerbaru : item)))
    return filmTerbaru
  }

  const hapus = async (id) => {
    const res = await fetch(`${API_URL}/film/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(await ambilPesanGalat(res, 'Gagal menghapus film'))
    setItems((lama) => lama.filter((item) => item.id !== id))
  }

  return (
    <KoleksiContext.Provider value={{ items, daftarKategori, loading, error, tambah, ubah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  )
}
