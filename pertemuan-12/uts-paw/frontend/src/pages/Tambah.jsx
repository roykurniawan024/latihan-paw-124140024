import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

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

  const [sinopsis, setSinopsis] = useState('')
  const [ringkasanAi, setRingkasanAi] = useState('')
  const [saranDariAi, setSaranDariAi] = useState(false)
  const [sedangMintaAi, setSedangMintaAi] = useState(false)
  const [galatAi, setGalatAi] = useState(null)
  const pengontrolBatal = useRef(null)

  const kategoriTerpilih =
    kategoriId || (daftarKategori.length > 0 ? String(daftarKategori[0].id) : '')

  const handleMintaSaranAi = async () => {
    setGalatAi(null)
    if (sinopsis.trim().length < 30) {
      setGalatAi('Sinopsis minimal 30 karakter agar AI bisa memberi saran.')
      return
    }

    const controller = new AbortController()
    pengontrolBatal.current = controller
    setSedangMintaAi(true)

    try {
      const respons = await fetch(`${API_URL}/ai/saran-film`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judul: judul.trim(),
          sinopsis: sinopsis.trim(),
        }),
        signal: controller.signal,
      })

      if (!respons.ok) {
        if (respons.status === 422) {
          throw new Error('Panjang sinopsis belum sesuai ketentuan (30 - 3000 karakter).')
        }
        if (respons.status === 502 || respons.status === 503) {
          throw new Error('Layanan AI sedang bermasalah atau keluarannya tidak valid. Silakan isi manual.')
        }
        throw new Error(`Permintaan AI gagal (kode ${respons.status}).`)
      }

      const data = await respons.json()
      setKategoriId(String(data.kategori_id))
      setRingkasanAi(data.ringkasan)
      setSaranDariAi(true)
    } catch (err) {
      if (err.name === 'AbortError') {
        return
      }
      if (err instanceof TypeError) {
        setGalatAi('Gagal terhubung ke server API. Pastikan server FastAPI sedang berjalan.')
      } else {
        setGalatAi(err.message)
      }
    } finally {
      setSedangMintaAi(false)
      pengontrolBatal.current = null
    }
  }

  const handleBatalAi = () => {
    if (pengontrolBatal.current) {
      pengontrolBatal.current.abort()
    }
  }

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
          <label htmlFor="sinopsis">Sinopsis (opsional, untuk saran AI)</label>
          <textarea
            id="sinopsis"
            rows={4}
            value={sinopsis}
            onChange={(e) => setSinopsis(e.target.value)}
            placeholder="Tempel sinopsis film minimal 30 karakter untuk saran kategori dan ringkasan otomatis..."
            maxLength={3000}
          />
          <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              type="button"
              onClick={handleMintaSaranAi}
              disabled={sedangMintaAi || daftarKategori.length === 0}
            >
              {sedangMintaAi ? 'Meminta saran AI...' : 'Minta Saran AI'}
            </button>
            {sedangMintaAi && (
              <>
                <button type="button" onClick={handleBatalAi}>
                  Batalkan
                </button>
                <small>Perkiraan 2 - 5 detik...</small>
              </>
            )}
          </div>
          {galatAi && (
            <p role="alert" style={{ color: '#b91c1c', marginTop: '0.5rem' }}>
              {galatAi}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="kategori">
            Kategori{' '}
            {saranDariAi && (
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  backgroundColor: '#e5e7eb',
                  color: '#111827',
                  marginLeft: '0.4rem',
                }}
              >
                Dibuat AI
              </span>
            )}
          </label>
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

        {saranDariAi && (
          <div>
            <label htmlFor="ringkasanAi">
              Ringkasan Sinopsis (bisa diedit){' '}
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  backgroundColor: '#e5e7eb',
                  color: '#111827',
                  marginLeft: '0.4rem',
                }}
              >
                Dibuat AI
              </span>
            </label>
            <textarea
              id="ringkasanAi"
              rows={3}
              value={ringkasanAi}
              onChange={(e) => setRingkasanAi(e.target.value)}
            />
          </div>
        )}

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