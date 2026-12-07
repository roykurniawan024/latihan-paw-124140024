import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'

export default function Detail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items, daftarKategori, loading, ubah, hapus } = useKoleksi()
  const item = items.find((i) => String(i.id) === id)

  const [modeUbah, setModeUbah] = useState(false)
  const [judul, setJudul] = useState('')
  const [kategoriId, setKategoriId] = useState('')
  const [sutradara, setSutradara] = useState('')
  const [tahunRilis, setTahunRilis] = useState('')
  const [rating, setRating] = useState('')
  const [pesanGalat, setPesanGalat] = useState(null)
  const [sedangProses, setSedangProses] = useState(false)

  if (loading) return <p>Memuat data...</p>
  if (!item) {
    return (
      <section>
        <h1>Item tidak ditemukan</h1>
        <Link to="/koleksi">Kembali ke koleksi</Link>
      </section>
    )
  }

  const mulaiUbah = () => {
    setJudul(item.judul)
    setKategoriId(String(item.kategoriId))
    setSutradara(item.sutradara)
    setTahunRilis(String(item.tahunRilis))
    setRating(String(item.rating))
    setPesanGalat(null)
    setModeUbah(true)
  }

  const simpanPerubahan = async (e) => {
    e.preventDefault()
    setPesanGalat(null)
    const judulBersih = judul.trim()
    const angkaTahun = Number(tahunRilis)
    const angkaRating = Number(rating)

    if (judulBersih.length < 3) {
      setPesanGalat('Judul film minimal 3 karakter.')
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

    setSedangProses(true)
    try {
      await ubah(item.id, {
        judul: judulBersih,
        kategoriId: Number(kategoriId),
        sutradara,
        tahunRilis: angkaTahun,
        rating: angkaRating,
      })
      setModeUbah(false)
    } catch (err) {
      setPesanGalat(err.message)
    } finally {
      setSedangProses(false)
    }
  }

  const konfirmasiHapus = async () => {
    if (!window.confirm(`Hapus "${item.judul}"?`)) return
    setPesanGalat(null)
    setSedangProses(true)
    try {
      await hapus(item.id)
      navigate('/koleksi')
    } catch (err) {
      setPesanGalat(err.message)
      setSedangProses(false)
    }
  }

  if (modeUbah) {
    return (
      <section>
        <h1>Ubah Film</h1>
        {pesanGalat && <p role="alert">{pesanGalat}</p>}
        <form onSubmit={simpanPerubahan}>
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
              value={kategoriId}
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

          <div className="aksi">
            <button type="submit" disabled={sedangProses}>
              {sedangProses ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
            <button type="button" onClick={() => setModeUbah(false)} disabled={sedangProses}>
              Batal
            </button>
          </div>
        </form>
      </section>
    )
  }

  return (
    <section>
      <h1>{item.judul}</h1>
      {pesanGalat && <p role="alert">{pesanGalat}</p>}
      <dl>
        <dt>Kategori</dt>
        <dd>{item.kategori}</dd>
        <dt>Sutradara</dt>
        <dd>{item.sutradara}</dd>
        <dt>Tahun Rilis</dt>
        <dd>{item.tahunRilis}</dd>
        <dt>Rating</dt>
        <dd>{item.rating}</dd>
      </dl>
      <div className="aksi">
        <button type="button" onClick={mulaiUbah} disabled={sedangProses}>
          Ubah
        </button>
        <button type="button" onClick={konfirmasiHapus} disabled={sedangProses}>
          {sedangProses ? 'Menghapus...' : 'Hapus'}
        </button>
        <Link to="/koleksi">Kembali</Link>
      </div>
    </section>
  )
}