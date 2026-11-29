import {useState} from "react";
import {useAuth} from "../context/AuthContext";
import supabase from "../config/supabaseClient";
import AvatarUploader from "../components/AvatarUploader";
import AdminAvatar from "../components/AdminAvatar";
import Swal from "sweetalert2";
import {ArrowLeftIcon, CloudArrowUpIcon} from "@heroicons/react/24/outline";

const BUCKET = "admin photo";
const COLUMN = "photo";

export default function Profile({onBack}) {
  const {admin, refreshAdmin} = useAuth();
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(admin?.photo || "");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isDark = () => document.documentElement.classList.contains("dark");
  const swalTheme = {
    background: isDark() ? "#0f172a" : "#ffffff",
    color: isDark() ? "#E5E7EB" : "#0F172A",
    customClass: {popup: "rounded-2xl"},
  };

  const handlePhotoSelect = (file) => {
    setPhotoFile(file);
    if (file) setPhotoPreview(URL.createObjectURL(file));
    else setPhotoPreview(admin?.photo || "");
  };

  const uploadAvatar = async (file, username, id) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop().toLowerCase();
      const safeName =
        username
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || "admin";

      // ✅ Nama file unik agar browser tidak pakai cache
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
    if (!photoFile) {
      Swal.fire({
        icon: "warning",
        title: "Belum ada perubahan",
        text: "Pilih foto baru terlebih dahulu.",
        ...swalTheme,
      });
      return;
    }

    const confirm = await Swal.fire({
      title: "Simpan foto profil?",
      text: "Foto profil admin akan diperbarui.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, simpan",
      cancelButtonText: "Batal",
      confirmButtonColor: "#0F172A",
      cancelButtonColor: isDark() ? "#334155" : "#E2E8F0",
      ...swalTheme,
    });
    if (!confirm.isConfirmed) return;

    setSubmitting(true);
    try {
      // 1. Upload file baru (nama unik)
      const photoUrl = await uploadAvatar(photoFile, admin.username, admin.id);

      // 2. Update kolom photo di tabel admin
      const {error: updateError} = await supabase
        .from("admin")
        .update({[COLUMN]: photoUrl})
        .eq("id", admin.id);

      if (updateError) throw updateError;

      // 3. Hapus file lama di Storage (best-effort)
      if (admin?.photo) await removeOldFile(admin.photo);

      // 4. Refresh session di context + localStorage
      await refreshAdmin();

      // 5. Update preview lokal juga (agar halaman profil langsung berubah)
      setPhotoPreview(photoUrl);
      setPhotoFile(null);

      await Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Foto profil telah diperbarui.",
        timer: 1400,
        showConfirmButton: false,
        ...swalTheme,
      });
      // JANGAN onBack() — biarkan user lihat perubahan di halaman profil
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal menyimpan",
        text: err.message,
        ...swalTheme,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="rounded-md p-2 text-muted hover:bg-line hover:text-ink
            dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-xl font-semibold text-ink dark:text-white">
            Profil Admin
          </h2>
          <p className="text-sm text-muted dark:text-slate-400">
            Perbarui foto profil akun Anda.
          </p>
        </div>
      </div>

      {/* Kartu info admin */}
      <div
        className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5
        dark:bg-slate-900 dark:border-slate-800"
      >
        <AdminAvatar admin={admin} size="xl" />
        <div className="min-w-0">
          <p className="text-base font-semibold text-ink dark:text-white truncate">
            {admin?.username || "Admin"}
          </p>
          <p className="text-sm text-muted dark:text-slate-400 truncate">
            {admin?.email || "-"}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-line bg-white p-6
          dark:bg-slate-900 dark:border-slate-800"
      >
        <div>
          <label className="mb-2 block text-sm font-medium text-ink dark:text-white">
            Foto Profil
          </label>
          <AvatarUploader
            value={photoPreview}
            uploading={uploading}
            onChange={handlePhotoSelect}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-line px-4 py-2 text-sm text-muted
              hover:bg-surface dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white
              hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed
              dark:bg-accent dark:text-white dark:hover:brightness-90"
          >
            <CloudArrowUpIcon className="h-4 w-4" />
            {submitting ? "Menyimpan…" : "Simpan Foto"}
          </button>
        </div>
      </form>
    </section>
  );
}
