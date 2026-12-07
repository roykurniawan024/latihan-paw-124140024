from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import Film, Kategori
from app.schemas import FilmInput, FilmRespon, KategoriRespon

app = FastAPI(title="API LAYARKACA24")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def ke_respon_film(film: Film) -> FilmRespon:
    return FilmRespon(
        id=film.id,
        judul=film.judul,
        kategori_id=film.kategori_id,
        kategori=film.kategori.nama,
        sutradara=film.sutradara,
        tahun_rilis=film.tahun_rilis,
        rating=film.rating,
    )

@app.get("/kategori", response_model=list[KategoriRespon])
def daftar_kategori(db: Session = Depends(get_db)):
    return db.scalars(select(Kategori).order_by(Kategori.nama)).all()

@app.get("/film", response_model=list[FilmRespon])
def daftar_film(db: Session = Depends(get_db)):
    hasil = db.scalars(
        select(Film).options(joinedload(Film.kategori)).order_by(Film.id)
    ).all()
    return [ke_respon_film(f) for f in hasil]

@app.get("/film/{film_id}", response_model=FilmRespon)
def detail_film(film_id: int, db: Session = Depends(get_db)):
    film = db.scalar(
        select(Film).options(joinedload(Film.kategori)).where(Film.id == film_id)
    )
    if film is None:
        raise HTTPException(status_code=404, detail="Film tidak ditemukan")
    return ke_respon_film(film)

@app.post("/film", response_model=FilmRespon, status_code=status.HTTP_201_CREATED)
def tambah_film(data: FilmInput, db: Session = Depends(get_db)):
    if db.get(Kategori, data.kategori_id) is None:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    film = Film(
        judul=data.judul,
        kategori_id=data.kategori_id,
        sutradara=data.sutradara or "-",
        tahun_rilis=data.tahun_rilis,
        rating=data.rating,
    )
    db.add(film)
    db.commit()
    db.refresh(film)
    return ke_respon_film(film)

@app.put("/film/{film_id}", response_model=FilmRespon)
def ubah_film(film_id: int, data: FilmInput, db: Session = Depends(get_db)):
    film = db.get(Film, film_id)
    if film is None:
        raise HTTPException(status_code=404, detail="Film tidak ditemukan")

    if db.get(Kategori, data.kategori_id) is None:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    film.judul = data.judul
    film.kategori_id = data.kategori_id
    film.sutradara = data.sutradara or "-"
    film.tahun_rilis = data.tahun_rilis
    film.rating = data.rating
    db.commit()
    db.refresh(film)
    return ke_respon_film(film)

@app.delete("/film/{film_id}")
def hapus_film(film_id: int, db: Session = Depends(get_db)):
    film = db.get(Film, film_id)
    if film is None:
        raise HTTPException(status_code=404, detail="Film tidak ditemukan")
    db.delete(film)
    db.commit()
    return {"pesan": "Film berhasil dihapus"}
