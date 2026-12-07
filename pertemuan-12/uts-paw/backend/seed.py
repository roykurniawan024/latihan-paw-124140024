from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Film, Kategori

DAFTAR_KATEGORI = [
    "Aksi",
    "Animasi",
    "Drama",
    "Dokumenter",
    "Horror",
    "Komedi",
]

DAFTAR_FILM = [
    ("Agak Laen", "Komedi", "Muhadkly Acho", 2024, 9),
    ("Gadis Kretek", "Drama", "Kamila Andini", 2023, 8),
    ("Mencuri Raden Saleh", "Aksi", "Angga Dwimas Sasongko", 2022, 9),
    ("Jumbo", "Animasi", "Ryan Adriandhy", 2025, 9),
    ("Keluarga Cemara", "Drama", "Yandy Laurens", 2019, 8),
    ("Avengers Doomsday", "Aksi", "Anthony dan Joe Russo", 2026, 9),
    ("Spider-Man Brand New Day", "Aksi", "Destin Daniel Cretton", 2026, 9),
    ("KKN di Desa Penari", "Horror", "Awi Suryadi", 2022, 8),
    ("Ice Cold Jessica Wongso", "Dokumenter", "Rob Sixsmith", 2023, 8),
    ("Inside Out 2", "Animasi", "Kelsey Mann", 2024, 9),
]

with Session(engine) as db:
    peta_kategori = {}
    for nama in DAFTAR_KATEGORI:
        kategori = db.scalar(select(Kategori).where(Kategori.nama == nama))
        if kategori is None:
            kategori = Kategori(nama=nama)
            db.add(kategori)
            db.flush()
        peta_kategori[nama] = kategori.id

    for judul, nama_kategori, sutradara, tahun_rilis, rating in DAFTAR_FILM:
        sudah_ada = db.scalar(select(Film).where(Film.judul == judul))
        if sudah_ada is None:
            db.add(
                Film(
                    judul=judul,
                    kategori_id=peta_kategori[nama_kategori],
                    sutradara=sutradara,
                    tahun_rilis=tahun_rilis,
                    rating=rating,
                )
            )

    db.commit()
    print("Seed selesai.")
    