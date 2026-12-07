from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    matkul_lama = db.scalar(select(Matkul).where(Matkul.kode == "IF25-22018"))
    if matkul_lama is None:
        matkul_baru = Matkul(kode="IF25-22018", nama="Sistem Informasi", sks=3)
        db.add(matkul_baru)
        db.commit()
        print("Matkul baru berhasil ditambahkan.")
    else:
        print("Matkul sudah ada di basis data.")

with Session(engine) as db:
    query = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    daftar_matkul = db.scalars(query).all()
    for matkul in daftar_matkul:
        print(f"{matkul.kode} - {matkul.nama} ({matkul.sks} SKS)")
        