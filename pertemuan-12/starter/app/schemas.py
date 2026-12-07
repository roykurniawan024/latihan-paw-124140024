from pydantic import BaseModel, ConfigDict, Field

class MatkulBuat(BaseModel):
    kode: str = Field(..., min_length=2, max_length=12)
    nama: str = Field(..., min_length=2)
    sks: int = Field(..., ge=1, le=6)
    deskripsi: str | None = None

class MatkulUbah(BaseModel):
    nama: str = Field(..., min_length=2)
    sks: int = Field(..., ge=1, le=6)
    deskripsi: str | None = None

class MatkulRespon(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    kode: str
    nama: str
    sks: int
    deskripsi: str | None = None
