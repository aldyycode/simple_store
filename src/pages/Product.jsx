import {useState, useEffect, useMemo, useCallback} from "react";
import supabase from "../config/supabaseClient";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import Swal from "sweetalert2";
import ProductFilter from "../components/ProductFilter";
import ProductDetailDrawer from "../components/ProductDetailDrawer";
import {useSettings} from "../context/SettingsContext";
import {playNotificationSound} from "../utils/notifySound";

const DEFAULT_FILTERS = {
  stock: "all",
  minPrice: "",
  maxPrice: "",
  sort: "default",
};

const getSwalTheme = () => {
  const isDark = document.documentElement.classList.contains("dark");
  return {
    background: isDark ? "#0f172a" : "#ffffff",
    color: isDark ? "#E5E7EB" : "#0F172A",
    customClass: {popup: "rounded-2xl"},
  };
};

export default function Product({onAdd, onEdit}) {
  const {settings} = useSettings();
  const PAGE_SIZE = settings.itemsPerPage;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const {data, error} = await supabase
      .from("products")
      .select("*")
      .order("id", {ascending: true});
    if (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal memuat data",
        text: error.message,
        ...getSwalTheme(),
      });
      setProducts([]);
    } else setProducts(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const formatRupiah = (n) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(Number(n) || 0);

  const stockBadge = (stock) => {
    const s = Number(stock) || 0;
    if (s === 0)
      return "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400";
    if (s < 10)
      return "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400";
    return "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400";
  };

  const filtered = useMemo(() => {
    let result = [...products];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((p) => (p.name || "").toLowerCase().includes(q));
    }
    if (filters.stock !== "all") {
      result = result.filter((p) => {
        const s = Number(p.stock) || 0;
        if (filters.stock === "out") return s === 0;
        if (filters.stock === "low") return s > 0 && s < 10;
        if (filters.stock === "available") return s >= 10;
        return true;
      });
    }
    const min = filters.minPrice !== "" ? Number(filters.minPrice) : null;
    const max = filters.maxPrice !== "" ? Number(filters.maxPrice) : null;
    if (min !== null) result = result.filter((p) => Number(p.price) >= min);
    if (max !== null) result = result.filter((p) => Number(p.price) <= max);
    if (filters.sort === "price-asc")
      result.sort((a, b) => Number(a.price) - Number(b.price));
    else if (filters.sort === "price-desc")
      result.sort((a, b) => Number(b.price) - Number(a.price));
    return result;
  }, [products, search, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, filters]);

  const handleAdd = () => {
    if (onAdd) onAdd();
    else
      Swal.fire({
        icon: "info",
        title: "Tambah Produk",
        text: "Navigasi ke halaman tambah produk.",
        ...getSwalTheme(),
      });
  };

  const handleDetail = (p) => {
    setSelected(p);
    setDetailOpen(true);
  };
  const closeDetail = () => {
    setDetailOpen(false);
    setTimeout(() => setSelected(null), 300);
  };

  const handleEdit = (p) => {
    closeDetail();
    if (onEdit) onEdit(p);
    else
      Swal.fire({
        icon: "info",
        title: "Edit Produk",
        text: `Edit: ${p.name}`,
        confirmButtonColor: "#0F172A",
        ...getSwalTheme(),
      });
  };

  const handleDelete = async (p) => {
    closeDetail();
    const res = await Swal.fire({
      title: "Hapus produk?",
      text: `"${p.name}" akan dihapus permanen.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#DC2626",
      cancelButtonColor: document.documentElement.classList.contains("dark")
        ? "#334155"
        : "#E2E8F0",
      ...getSwalTheme(),
    });
    if (!res.isConfirmed) return;
    const {error} = await supabase.from("products").delete().eq("id", p.id);
    if (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal menghapus",
        text: error.message,
        ...getSwalTheme(),
      });
      return;
    }
    setProducts((prev) => prev.filter((x) => x.id !== p.id));
    if (settings.soundNotifications) playNotificationSound();
    Swal.fire({
      icon: "success",
      title: "Terhapus",
      timer: 1200,
      showConfirmButton: false,
      ...getSwalTheme(),
    });
  };

  const handleZoom = (p) => {
    Swal.fire({
      imageUrl: p.image || p.image_url,
      imageAlt: p.name,
      title: p.name,
      width: "min(92vw, 820px)",
      showConfirmButton: false,
      showCloseButton: true,
      padding: 0,
      backdrop: "rgba(0,0,0,.75)",
      ...getSwalTheme(),
    });
  };

  return (
    <section className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-ink dark:text-white">
            Product
          </h2>
          <p className="text-xs md:text-sm text-muted dark:text-slate-400">
            Kelola data produk: {filtered.length} item
          </p>
        </div>
        <button
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-3 md:px-4 py-2 md:py-2.5 text-xs md:text-sm font-medium transition w-full sm:w-auto"
        >
          <PlusIcon className="h-4 w-4" />
          Tambah Produk
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            className="w-full rounded-lg border border-line bg-white pl-9 pr-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent dark:bg-slate-900 dark:border-slate-800 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>
        <ProductFilter filters={filters} onChange={setFilters} />
      </div>

      {/* Tabel — scroll horizontal di mobile */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white dark:bg-slate-900 dark:border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-xs md:text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-line bg-surface/60 text-left dark:bg-slate-900/60 dark:border-slate-800">
                <th className="px-3 md:px-4 py-2 md:py-3 font-medium text-muted dark:text-slate-400">
                  Product
                </th>
                <th className="px-3 md:px-4 py-2 md:py-3 font-medium text-muted dark:text-slate-400">
                  Price
                </th>
                <th className="px-3 md:px-4 py-2 md:py-3 font-medium text-muted dark:text-slate-400">
                  Stock
                </th>
                <th className="px-3 md:px-4 py-2 md:py-3 font-medium text-muted dark:text-slate-400 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-slate-800">
              {loading && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 md:py-12 text-center text-muted dark:text-slate-400"
                  >
                    Memuat data...
                  </td>
                </tr>
              )}
              {!loading && paginated.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 md:py-12 text-center text-muted dark:text-slate-400"
                  >
                    Tidak ada produk ditemukan.
                  </td>
                </tr>
              )}
              {!loading &&
                paginated.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-surface/50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-3 md:px-4 py-2 md:py-3">
                      <div className="flex items-center gap-2 md:gap-3">
                        <button
                          type="button"
                          onClick={() => handleZoom(p)}
                          className="group relative h-10 w-10 md:h-12 md:w-12 shrink-0 overflow-hidden rounded-lg border border-line dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-accent"
                        >
                          <img
                            src={p.image || p.image_url}
                            alt={p.name}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                            <EyeIcon className="h-3.5 w-3.5 md:h-4 md:w-4" />
                          </span>
                        </button>
                        <div className="min-w-0">
                          <p className="font-medium text-ink dark:text-white truncate max-w-[110px] md:max-w-none">
                            {p.name}
                          </p>
                          <p className="text-[10px] md:text-xs text-muted dark:text-slate-400">
                            ID: #{p.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3 text-ink dark:text-white whitespace-nowrap">
                      {formatRupiah(p.price)}
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3">
                      <span
                        className={`inline-flex rounded-full px-2 md:px-2.5 py-0.5 text-[10px] md:text-xs font-medium ${stockBadge(p.stock)}`}
                      >
                        {Number(p.stock) === 0 ? "Habis" : `${p.stock} pcs`}
                      </span>
                    </td>
                    <td className="px-3 md:px-4 py-2 md:py-3">
                      <div className="flex items-center justify-end gap-0.5 md:gap-1">
                        <button
                          onClick={() => handleDetail(p)}
                          title="Detail"
                          className="rounded-md p-1.5 md:p-2 text-muted hover:bg-surface hover:text-ink dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          <EyeIcon className="h-3.5 w-3.5 md:h-4 md:w-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(p)}
                          title="Edit"
                          className="rounded-md p-1.5 md:p-2 text-muted hover:bg-sky-50 hover:text-sky-600 dark:text-slate-400 dark:hover:bg-sky-500/10 dark:hover:text-sky-400"
                        >
                          <PencilSquareIcon className="h-3.5 w-3.5 md:h-4 md:w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          title="Delete"
                          className="rounded-md p-1.5 md:p-2 text-muted hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        >
                          <TrashIcon className="h-3.5 w-3.5 md:h-4 md:w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-line px-3 md:px-4 py-2 md:py-3 text-[10px] md:text-xs text-muted dark:border-slate-800 dark:text-slate-400">
          <span className="text-center sm:text-left">
            Menampilkan{" "}
            <b className="text-ink dark:text-white">
              {filtered.length === 0 ? 0 : startIdx + 1}–
              {Math.min(startIdx + PAGE_SIZE, filtered.length)}
            </b>{" "}
            dari <b className="text-ink dark:text-white">{filtered.length}</b>{" "}
            produk
          </span>
          <div className="flex items-center justify-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1 || loading}
              className="inline-flex items-center gap-1 rounded-md border border-line px-2 md:px-2.5 py-1 hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:hover:bg-slate-800"
            >
              <ChevronLeftIcon className="h-3 w-3 md:h-3.5 md:w-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            {Array.from({length: totalPages}).map((_, i) => {
              const n = i + 1;
              const visible =
                totalPages <= 3 ||
                n === 1 ||
                n === totalPages ||
                Math.abs(n - safePage) <= 1;
              if (!visible) {
                if (n === 2 && safePage > 3)
                  return (
                    <span key={`l-${n}`} className="px-1">
                      …
                    </span>
                  );
                if (n === totalPages - 1 && safePage < totalPages - 2)
                  return (
                    <span key={`r-${n}`} className="px-1">
                      …
                    </span>
                  );
                return null;
              }
              return (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={`rounded-md border px-2 md:px-2.5 py-1 transition ${n === safePage ? "border-accent bg-surface text-ink dark:border-slate-700 dark:bg-slate-800 dark:text-white" : "border-line hover:bg-surface dark:border-slate-800 dark:hover:bg-slate-800"}`}
                >
                  {n}
                </button>
              );
            })}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages || loading}
              className="inline-flex items-center gap-1 rounded-md border border-line px-2 md:px-2.5 py-1 hover:bg-surface disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:hover:bg-slate-800"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRightIcon className="h-3 w-3 md:h-3.5 md:w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <ProductDetailDrawer
        open={detailOpen}
        product={selected}
        onClose={closeDetail}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onZoom={handleZoom}
        formatRupiah={formatRupiah}
        stockBadge={stockBadge}
      />
    </section>
  );
}
