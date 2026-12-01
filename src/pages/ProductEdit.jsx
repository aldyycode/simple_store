import {useState, useEffect} from "react";
import {ArrowLeftIcon} from "@heroicons/react/24/outline";
import Swal from "sweetalert2";
import ImageUploader from "../components/ImageUploader";
import supabase from "../config/supabaseClient";
import {useSettings} from "../context/SettingsContext";
import {playNotificationSound} from "../utils/notifySound";

const BUCKET = "product image";

const getSwalTheme = () => {
  const isDark = document.documentElement.classList.contains("dark");
  return {
    background: isDark ? "#0f172a" : "#ffffff",
    color: isDark ? "#E5E7EB" : "#0F172A",
    customClass: {popup: "rounded-2xl"},
  };
};

export default function ProductEdit({productId, onBack}) {
  const {settings} = useSettings();
  const [form, setForm] = useState({name: "", price: "", stock: ""});
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [original, setOriginal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    const fetchProduct = async () => {
      setLoading(true);
      const {data, error} = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

      if (!alive) return;

      if (error) {
        Swal.fire({
          icon: "error",
          title: "Gagal memuat produk",
          text: error.message,
          ...getSwalTheme(),
        });
        onBack?.();
      } else {
        setOriginal(data);
        setForm({
          name: data.name ?? "",
          price: data.price ?? "",
          stock: data.stock ?? "",
        });
        setImageUrl(data.image || data.image_url || "");
      }
      setLoading(false);
    };

    if (productId != null) fetchProduct();
    return () => {
      alive = false;
    };
  }, [productId, onBack]);

  const handleFileSelect = (file) => {
    setImageFile(file);
    if (file) setImageUrl(URL.createObjectURL(file));
    else setImageUrl(original?.image || original?.image_url || "");
  };

  const uploadToSupabase = async (file, productName, id) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop().toLowerCase();
      const safeName = productName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const fileName = `${safeName}-${id}-${Date.now()}.${ext}`;
      const {error: upErr} = await supabase.storage
        .from(BUCKET)
        .upload(fileName, file, {cacheControl: "3600", upsert: true});
      if (upErr) throw upErr;
      const {data} = supabase.storage.from(BUCKET).getPublicUrl(fileName);
      return data.publicUrl;
    } finally {
      setUploading(false);
    }
  };

  const removeOldFile = async (oldUrl) => {
    if (!oldUrl) return;
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const idx = oldUrl.indexOf(marker);
    if (idx === -1) return;
    const oldPath = decodeURIComponent(oldUrl.slice(idx + marker.length));
    try {
      await supabase.storage.from(BUCKET).remove([oldPath]);
    } catch (_) {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || form.price === "" || form.stock === "") {
      return Swal.fire({
        icon: "warning",
        title: "Lengkapi data",
        text: "Nama, harga, dan stok wajib diisi.",
        ...getSwalTheme(),
      });
    }
    const confirm = await Swal.fire({
      title: "Simpan perubahan?",
      text: "Data produk akan diperbarui.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, simpan",
      cancelButtonText: "Batal",
      confirmButtonColor: "#0F172A",
      cancelButtonColor: document.documentElement.classList.contains("dark")
        ? "#334155"
        : "#E2E8F0",
      ...getSwalTheme(),
    });
    if (!confirm.isConfirmed) return;

    setSubmitting(true);
    try {
      let finalImage = original?.image || original?.image_url || "";
      if (imageFile)
        finalImage = await uploadToSupabase(imageFile, form.name, productId);

      const {error: updateError} = await supabase
        .from("products")
        .update({
          name: form.name,
          price: Number(form.price),
          stock: Number(form.stock),
          image: finalImage,
        })
        .eq("id", productId);

      if (updateError) throw updateError;

      if (imageFile && (original?.image || original?.image_url)) {
        await removeOldFile(original?.image || original?.image_url);
      }

      if (settings.soundNotifications) playNotificationSound();

      await Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Perubahan produk telah disimpan.",
        timer: 1400,
        showConfirmButton: false,
        ...getSwalTheme(),
      });
      onBack?.();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal menyimpan",
        text: err.message,
        ...getSwalTheme(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="max-w-2xl">
        <div className="rounded-2xl border border-line bg-white p-10 text-center dark:bg-slate-900 dark:border-slate-800">
          <p className="text-sm text-muted dark:text-slate-400">
            Memuat data produk…
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="rounded-md p-2 text-muted hover:bg-line hover:text-ink dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-xl font-semibold text-ink dark:text-white">
            Edit Produk
          </h2>
          <p className="text-sm text-muted dark:text-slate-400">
            Perbarui detail produk #{productId}.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-line bg-white p-6 dark:bg-slate-900 dark:border-slate-800"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-ink dark:text-white">
            Nama Produk
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({...form, name: e.target.value})}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent dark:bg-slate-800 dark:border-slate-700 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink dark:text-white">
              Harga (Rp)
            </label>
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm({...form, price: e.target.value})}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent dark:bg-slate-800 dark:border-slate-700 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink dark:text-white">
              Stock
            </label>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({...form, stock: e.target.value})}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent dark:bg-slate-800 dark:border-slate-700 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-ink dark:text-white">
            Gambar Produk
          </label>
          <ImageUploader
            value={imageUrl}
            uploading={uploading}
            onChange={handleFileSelect}
          />
          {original?.image && (
            <p className="mt-2 text-xs text-muted dark:text-slate-400">
              Kosongkan pilihan gambar untuk mempertahankan gambar lama.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-line px-4 py-2 text-sm text-muted hover:bg-surface dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {submitting ? "Menyimpan…" : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </section>
  );
}
