import {useEffect, useState} from "react";
import supabase from "../../config/supabaseClient";
import {
  ArrowRightIcon,
  SparklesIcon,
  TruckIcon,
  ShieldCheckIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import ProductCard from "../components/ProductCard";

export default function Home({navigate}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const {data} = await supabase
        .from("products")
        .select("*")
        .order("id", {ascending: false})
        .limit(4);
      setProducts(data || []);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  return (
    <div>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
        {/* Dekorasi gradient */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-accent/20 blur-[100px]" />
          <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-purple-500/10 blur-[80px]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Kiri — copy */}
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
                <SparklesIcon className="h-3.5 w-3.5" />
                Belanja Lebih Mudah
              </div>
              <h1 className="mt-4 text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] tracking-tight text-ink dark:text-white">
                Produk Pilihan,
                <br />
                <span className="text-accent">Harga Bersahabat.</span>
              </h1>
              <p className="mt-4 max-w-lg text-base md:text-lg text-muted dark:text-slate-400">
                Temukan produk berkualitas dengan harga terbaik. Simple Store
                hadir untuk pengalaman belanja yang simpel dan menyenangkan.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate("#/shop/catalog")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold transition shadow-lg shadow-accent/20 hover:shadow-accent/30 hover:-translate-y-0.5"
                >
                  Belanja Sekarang
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate("#/shop/catalog")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white/80 dark:bg-slate-900/80 px-6 py-3 text-sm font-semibold text-ink dark:text-white hover:bg-surface dark:hover:bg-slate-800 transition"
                >
                  Lihat Semua Produk
                </button>
              </div>

              {/* Stats */}
              <div className="mt-10 grid grid-cols-3 gap-4 max-w-md">
                {[
                  {value: "500+", label: "Produk"},
                  {value: "1K+", label: "Pelanggan"},
                  {value: "4.9★", label: "Rating"},
                ].map((s) => (
                  <div key={s.label}>
                    <p className="text-xl md:text-2xl font-bold text-ink dark:text-white">
                      {s.value}
                    </p>
                    <p className="text-xs text-muted dark:text-slate-400">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Kanan — visual */}
            <div className="relative">
              <div className="relative aspect-square max-w-md mx-auto">
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-accent/20 to-accent/5 animate-pulse-slow" />
                <div className="absolute inset-4 rounded-2xl bg-white dark:bg-slate-900 shadow-2xl overflow-hidden border border-line dark:border-slate-800">
                  {products[0] ? (
                    <img
                      src={products[0].image || products[0].image_url}
                      alt={products[0].name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted">
                      Loading…
                    </div>
                  )}
                </div>
                {/* Card floating */}
                <div className="absolute -bottom-4 -left-4 rounded-xl bg-white dark:bg-slate-800 border border-line dark:border-slate-700 shadow-lg p-3 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-500/20">
                    <TruckIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-ink dark:text-white">
                      Gratis Ongkir
                    </p>
                    <p className="text-[10px] text-muted dark:text-slate-400">
                      Min. belanja Rp100rb
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FITUR ============ */}
      <section className="py-12 border-y border-line dark:border-slate-800 bg-surface/40 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                icon: TruckIcon,
                title: "Pengiriman Cepat",
                desc: "Dikirim di hari yang sama",
              },
              {
                icon: ShieldCheckIcon,
                title: "Pembayaran Aman",
                desc: "Transaksi terenkripsi",
              },
              {
                icon: ClockIcon,
                title: "Layanan 24/7",
                desc: "Selalu siap membantu",
              },
            ].map((f, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <f.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink dark:text-white">
                    {f.title}
                  </h3>
                  <p className="text-xs text-muted dark:text-slate-400">
                    {f.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PRODUK TERBARU ============ */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-ink dark:text-white">
                Produk Terbaru
              </h2>
              <p className="mt-1 text-sm text-muted dark:text-slate-400">
                Rekomendasi pilihan untuk Anda
              </p>
            </div>
            <button
              onClick={() => navigate("#/shop/catalog")}
              className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-accent hover:gap-2 transition-all"
            >
              Lihat semua <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-2xl bg-surface dark:bg-slate-900 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} navigate={navigate} />
              ))}
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <button
              onClick={() => navigate("#/shop/catalog")}
              className="inline-flex items-center gap-1 text-sm font-medium text-accent"
            >
              Lihat semua <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
