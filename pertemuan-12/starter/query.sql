INSERT INTO mahasiswa (nim, nama)
VALUES ('124140024', 'Roy Kurniawan');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
VALUES
  ((SELECT id FROM mahasiswa WHERE nim = '124140024'), 1, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '124140024'), 2, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '124140024'), 3, 3);

SELECT
  m.nim,
  m.nama AS nama_mahasiswa,
  mk.kode,
  mk.nama AS nama_matkul,
  mk.sks,
  k.semester
FROM krs k
JOIN mahasiswa m ON m.id = k.mahasiswa_id
JOIN matkul mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;
