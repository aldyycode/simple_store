import {useState, useEffect} from "react";
import supabase from "../../config/supabaseClient";
import {
  ArrowLeftIcon,
  ShoppingBagIcon,
  MinusIcon,
  PlusIcon,
  TruckIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import Swal from "sweetalert2";

export default function ProductDetail({productId, navigate}) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  // ✅ activeImage & setActiveImage dihapus karena tidak dipakai

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      const {data} = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();
      setProduct(data || null);
      setLoading(false);
    };
    if (productId) fetchProduct();
  }, [productId]);

  const formatRupiah = (n) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(Number(n) || 0);

  const handleAddToCart = () => {
    if (!product || Number(product.stock) === 0) return;
    Swal.fire({
      icon: "success",
      title: "Ditambahkan ke keranjang",
      text: `${qty}× ${product.name}`,
      timer: 1500,
      showConfirmButton: false,
      background: document.documentElement.classList.contains("dark")
        ? "#0f172a"
        : "#fff",
      color: document.documentElement.classList.contains("dark")
        ? "#E5E7EB"
        : "#0F172A",
      customClass: {popup: "rounded-2xl"},
    });
  };

  if (loading) {
    return (
      <div className="pt-24 pb-16 min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-line border-t-accent" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pt-24 pb-16 min-h-screen text-center">
        <p className="text-muted dark:text-slate-400">
          Produk tidak ditemukan.
        </p>
        <button
          onClick={() => navigate("#/shop/catalog")}
          className="mt-4 text-accent font-medium"
        >
          ← Kembali ke katalog
        </button>
      </div>
    );
  }

  const stock = Number(product.stock) || 0;
  const habis = stock === 0;
  const image = product.image || product.image_url;

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate("#/shop/catalog")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-accent dark:text-slate-400"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Kembali ke katalog
        </button>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Gambar */}
          <div>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface dark:bg-slate-800 border border-line dark:border-slate-800">
              <img
                src={image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              {habis && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <span className="rounded-full bg-rose-500 px-4 py-2 text-sm font-bold text-white">
                    STOK HABIS
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-ink dark:text-white">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <p className="text-2xl md:text-3xl font-bold text-accent">
                {formatRupiah(product.price)}
              </p>
            </div>

            <div className="mt-2 flex items-center gap-2 text-sm">
              <span className="text-muted dark:text-slate-400">Stok:</span>
              <span
                className={`font-medium ${
                  habis
                    ? "text-rose-600"
                    : stock < 10
                      ? "text-amber-600"
                      : "text-emerald-600"
                }`}
              >
                {habis ? "Habis" : `${stock} tersedia`}
              </span>
            </div>

            {/* Quantity */}
            <div className="mt-8">
              <label className="block text-sm font-medium text-ink dark:text-white mb-2">
                Jumlah
              </label>
              <div className="inline-flex items-center rounded-xl border border-line dark:border-slate-800">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  className="p-3 text-muted hover:text-ink disabled:opacity-30 dark:text-slate-400 dark:hover:text-white"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold text-ink dark:text-white">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => Math.min(stock, q + 1))}
                  disabled={qty >= stock}
                  className="p-3 text-muted hover:text-ink disabled:opacity-30 dark:text-slate-400 dark:hover:text-white"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                disabled={habis}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold transition shadow-lg shadow-accent/20 hover:shadow-accent/30 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <ShoppingBagIcon className="h-5 w-5" />
                {habis ? "Stok Habis" : "Tambah ke Keranjang"}
              </button>
            </div>

            {/* Info tambahan */}
            <div className="mt-8 pt-8 border-t border-line dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-3 text-sm text-muted dark:text-slate-400">
                <TruckIcon className="h-5 w-5 text-accent" />
                <span>Gratis ongkir min. Rp100.000</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted dark:text-slate-400">
                <ShieldCheckIcon className="h-5 w-5 text-accent" />
                <span>Garansi produk original 100%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
