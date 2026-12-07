from sqlalchemy import CheckConstraint, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    daftar_film: Mapped[list["Film"]] = relationship(back_populates="kategori")

class Film(Base):
    __tablename__ = "film"
    __table_args__ = (
        CheckConstraint("length(trim(judul)) >= 3", name="film_judul_check"),
        CheckConstraint("tahun_rilis BETWEEN 1888 AND 2100", name="film_tahun_check"),
        CheckConstraint("rating BETWEEN 1 AND 10", name="film_rating_check"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    judul: Mapped[str] = mapped_column(String(150), nullable=False)
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"),
        nullable=False,
    )
    sutradara: Mapped[str] = mapped_column(String(100), nullable=False, server_default="-")
    tahun_rilis: Mapped[int] = mapped_column(Integer, nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    kategori: Mapped["Kategori"] = relationship(back_populates="daftar_film")
    