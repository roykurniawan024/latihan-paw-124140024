INSERT INTO mahasiswa (nim, nama)
VALUES ('124140024', 'Roy Kurniawan');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
VALUES
  ((SELECT id FROM mahasiswa WHERE nim = '124140024'), 1, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '124140024'), 2, 3),
  ((SELECT id FROM mahasiswa WHERE nim = '124140024'), 3, 3);
