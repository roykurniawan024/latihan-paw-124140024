// TODO 1.1: komponen KartuMatkul({ kode, nama, sks }) berupa <article> bergaya kartu.module.css
import styles from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks, onHapus }) {
  return (
    <article className={styles.kartu}>
      <div>
        <strong>{kode}</strong> — {nama} ({sks} SKS)
      </div>
      {onHapus && (
        <button type="button" onClick={() => onHapus(kode)}>
          Hapus
        </button>
      )}
    </article>
  );
}
