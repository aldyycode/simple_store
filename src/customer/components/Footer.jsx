export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line dark:border-slate-800 bg-surface/40 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-xs font-bold text-white">
                S
              </div>
              <span className="text-sm font-bold text-ink dark:text-white">
                Simple<span className="text-accent">Store</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-muted dark:text-slate-400">
              Toko online sederhana dengan produk berkualitas.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink dark:text-white">
              Belanja
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted dark:text-slate-400">
              <li>
                <button className="hover:text-accent">Semua Produk</button>
              </li>
              <li>
                <button className="hover:text-accent">Promo</button>
              </li>
              <li>
                <button className="hover:text-accent">Terbaru</button>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink dark:text-white">
              Bantuan
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted dark:text-slate-400">
              <li>
                <button className="hover:text-accent">Cara Pesan</button>
              </li>
              <li>
                <button className="hover:text-accent">Pengiriman</button>
              </li>
              <li>
                <button className="hover:text-accent">Kontak</button>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink dark:text-white">
              Ikuti Kami
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted dark:text-slate-400">
              <li>
                <button className="hover:text-accent">Instagram</button>
              </li>
              <li>
                <button className="hover:text-accent">TikTok</button>
              </li>
              <li>
                <button className="hover:text-accent">WhatsApp</button>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-line dark:border-slate-800 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-muted dark:text-slate-500">
          <p>© {new Date().getFullYear()} Simple Store. All rights reserved.</p>
          <button
            onClick={() => (window.location.hash = "")}
            className="hover:text-accent"
          >
            Admin Panel →
          </button>
        </div>
      </div>
    </footer>
  );
}
