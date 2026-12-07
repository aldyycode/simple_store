export default function ProductCard({product, navigate}) {
  const formatRupiah = (n) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(Number(n) || 0);

  const stock = Number(product.stock) || 0;
  const habis = stock === 0;

  return (
    <button
      onClick={() => navigate(`#/shop/product/${product.id}`)}
      className="group text-left rounded-2xl border border-line dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-surface dark:bg-slate-800">
        <img
          src={product.image || product.image_url}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        {habis && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <span className="rounded-full bg-rose-500 px-3 py-1 text-xs font-bold text-white">
              HABIS
            </span>
          </div>
        )}
        {stock > 0 && stock < 10 && (
          <span className="absolute top-2 left-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
            Sisa {stock}
          </span>
        )}
      </div>
      <div className="p-3 md:p-4">
        <h3 className="text-sm font-medium text-ink dark:text-white line-clamp-2 leading-snug">
          {product.name}
        </h3>
        <p className="mt-2 text-sm md:text-base font-bold text-accent">
          {formatRupiah(product.price)}
        </p>
      </div>
    </button>
  );
}
