import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'

export default function Tambah() {
  const navigate = useNavigate()
  const { daftarKategori, tambah } = useKoleksi()

  const [judul, setJudul] = useState('')
  const [kategoriId, setKategoriId] = useState('')
  const [sutradara, setSutradara] = useState('')
  const [tahunRilis, setTahunRilis] = useState('2025')
  const [rating, setRating] = useState('8')
  const [pesanGalat, setPesanGalat] = useState(null)
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false)

  const kategoriTerpilih =
    kategoriId || (daftarKategori.length > 0 ? String(daftarKategori[0].id) : '')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setPesanGalat(null)

    const judulBersih = judul.trim()
    const angkaTahun = Number(tahunRilis)
    const angkaRating = Number(rating)

    if (judulBersih.length < 3) {
      setPesanGalat('Judul film minimal 3 karakter.')
      return
    }
    if (!kategoriTerpilih) {
      setPesanGalat('Kategori belum tersedia. Pastikan server backend aktif.')
      return
    }
    if (angkaTahun < 1888 || angkaTahun > 2100) {
      setPesanGalat('Tahun rilis harus di antara 1888 sampai 2100.')
      return
    }
    if (angkaRating < 1 || angkaRating > 10) {
      setPesanGalat('Rating harus di antara 1 sampai 10.')
      return
    }

    setSedangMenyimpan(true)
    try {
      await tambah({
        judul: judulBersih,
        kategoriId: Number(kategoriTerpilih),
        sutradara,
        tahunRilis: angkaTahun,
        rating: angkaRating,
      })
      navigate('/koleksi')
    } catch (err) {
      setPesanGalat(err.message)
    } finally {
      setSedangMenyimpan(false)
    }
  }

  return (
    <section>
      <h1>Tambah Film</h1>
      {pesanGalat && <p role="alert">{pesanGalat}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="judul">Judul</label>
          <input
            id="judul"
            type="text"
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            minLength={3}
            maxLength={150}
            required
          />
        </div>

        <div>
          <label htmlFor="kategori">Kategori</label>
          <select
            id="kategori"
            value={kategoriTerpilih}
            onChange={(e) => setKategoriId(e.target.value)}
            required
          >
            {daftarKategori.map((kat) => (
              <option key={kat.id} value={kat.id}>
                {kat.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sutradara">Sutradara</label>
          <input
            id="sutradara"
            type="text"
            value={sutradara}
            onChange={(e) => setSutradara(e.target.value)}
            placeholder="-"
            maxLength={100}
          />
        </div>

        <div>
          <label htmlFor="tahunRilis">Tahun Rilis</label>
          <input
            id="tahunRilis"
            type="number"
            value={tahunRilis}
            onChange={(e) => setTahunRilis(e.target.value)}
            min={1888}
            max={2100}
            required
          />
        </div>

        <div>
          <label htmlFor="rating">Rating (1-10)</label>
          <input
            id="rating"
            type="number"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            min={1}
            max={10}
            required
          />
        </div>

        <button type="submit" disabled={sedangMenyimpan || daftarKategori.length === 0}>
          {sedangMenyimpan ? 'Menyimpan...' : 'Simpan'}
        </button>
      </form>
    </section>
  )
}