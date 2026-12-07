from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    query = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    daftar_matkul = db.scalars(query).all()
    for matkul in daftar_matkul:
        print(f"{matkul.kode} - {matkul.nama} ({matkul.sks} SKS)")
        