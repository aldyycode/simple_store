import imageCompression from "browser-image-compression";

/**
 * Kompres gambar sebelum upload.
 * @param {File} file - file asli
 * @param {Object} opts - opsi kompresi
 * @returns {Promise<File>} file terkompresi
 */
export async function compressImage(file, opts = {}) {
  if (!file) return file;

  // Hanya kompres file gambar
  if (!file.type.startsWith("image/")) return file;

  // Skip jika sudah kecil (< 200KB) — tidak perlu kompres
  const SKIP_THRESHOLD = 200 * 1024;
  if (file.size <= SKIP_THRESHOLD) return file;

  const options = {
    maxSizeMB: 0.5, // target maksimal 500KB
    maxWidthOrHeight: 1600, // resize sisi terpanjang ke 1600px
    useWebWorker: true, // pakai worker agar UI tidak freeze
    fileType: file.type, // pertahankan format asli
    initialQuality: 0.8, // kualitas awal 80%
    ...opts,
  };

  try {
    const compressed = await imageCompression(file, options);

    // Jika hasil kompresi lebih besar dari asli, kembalikan asli
    if (compressed.size >= file.size) return file;

    // Kembalikan sebagai File (bukan Blob) agar nama file tetap
    return new File([compressed], file.name, {
      type: compressed.type,
      lastModified: Date.now(),
    });
  } catch (err) {
    console.warn("[compressImage] gagal kompres, pakai file asli:", err);
    return file;
  }
}

/**
 * Format ukuran file ke string yang mudah dibaca.
 */
export function formatFileSize(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}
