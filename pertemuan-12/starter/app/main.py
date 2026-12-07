from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul
from app.schemas import MatkulBuat, MatkulRespon, MatkulUbah

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/matkul", response_model=list[MatkulRespon])
def daftar_matkul(db: Session = Depends(get_db)):
    query = select(Matkul).order_by(Matkul.kode)
    return db.scalars(query).all()

@app.post("/matkul", response_model=MatkulRespon, status_code=status.HTTP_201_CREATED)
def tambah_matkul(data: MatkulBuat, db: Session = Depends(get_db)):
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == data.kode))
    if sudah_ada is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Mata kuliah dengan kode {data.kode} sudah ada.",
        )
    matkul_baru = Matkul(
        kode=data.kode,
        nama=data.nama,
        sks=data.sks,
        deskripsi=data.deskripsi,
    )
    db.add(matkul_baru)
    db.commit()
    db.refresh(matkul_baru)
    return matkul_baru

@app.put("/matkul/{kode}", response_model=MatkulRespon)
def ubah_matkul(kode: str, data: MatkulUbah, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if matkul is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mata kuliah dengan kode {kode} tidak ditemukan.",
        )
    matkul.nama = data.nama
    matkul.sks = data.sks
    matkul.deskripsi = data.deskripsi
    db.commit()
    db.refresh(matkul)
    return matkul

@app.delete("/matkul/{kode}")
def hapus_matkul(kode: str, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if matkul is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mata kuliah dengan kode {kode} tidak ditemukan.",
        )
    try:
        db.delete(matkul)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Mata kuliah {kode} tidak bisa dihapus karena masih digunakan di tabel KRS.",
        )
    return {"pesan": f"Mata kuliah {kode} berhasil dihapus."}
