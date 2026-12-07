from pydantic import BaseModel, ConfigDict, Field

class KategoriRespon(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nama: str

class FilmInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    judul: str = Field(min_length=3, max_length=150)
    kategori_id: int = Field(gt=0)
    sutradara: str = Field(default="-", max_length=100)
    tahun_rilis: int = Field(ge=1888, le=2100)
    rating: int = Field(ge=1, le=10)

class FilmRespon(BaseModel):
    id: int
    judul: str
    kategori_id: int
    kategori: str
    sutradara: str
    tahun_rilis: int
    rating: int

class SaranFilmInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    judul: str = Field(default="", max_length=150)
    sinopsis: str = Field(min_length=30, max_length=3000)

class SaranFilmRespon(BaseModel):
    kategori_id: int
    kategori: str
    ringkasan: str = Field(min_length=10, max_length=500)
    