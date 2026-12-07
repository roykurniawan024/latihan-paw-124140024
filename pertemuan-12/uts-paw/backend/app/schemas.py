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
    