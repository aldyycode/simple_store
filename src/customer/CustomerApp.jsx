import {useState, useEffect} from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import ProductDetail from "./pages/ProductDetail";

export default function CustomerApp() {
  const [page, setPage] = useState("home"); // home | catalog | detail
  const [selectedId, setSelectedId] = useState(null);

  // Sync ke hash: #/shop, #/shop/catalog, #/shop/product/5
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#/shop/product/")) {
      const id = hash.split("/").pop();
      setSelectedId(id);
      setPage("detail");
    } else if (hash.startsWith("#/shop/catalog")) {
      setPage("catalog");
    } else {
      setPage("home");
    }
  }, []);

  const navigate = (path) => {
    window.location.hash = path;
    // trigger manual (jika hash sama, hashchange tidak fire)
    if (path === "#/shop") setPage("home");
    else if (path === "#/shop/catalog") setPage("catalog");
    else if (path.startsWith("#/shop/product/")) {
      setSelectedId(path.split("/").pop());
      setPage("detail");
    }
    window.scrollTo({top: 0, behavior: "smooth"});
  };

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#/shop/product/")) {
        setSelectedId(hash.split("/").pop());
        setPage("detail");
      } else if (hash.startsWith("#/shop/catalog")) {
        setPage("catalog");
      } else {
        setPage("home");
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-ink dark:text-white">
      <Navbar navigate={navigate} currentPage={page} />

      <main>
        {page === "home" && <Home navigate={navigate} />}
        {page === "catalog" && <Catalog navigate={navigate} />}
        {page === "detail" && (
          <ProductDetail productId={selectedId} navigate={navigate} />
        )}
      </main>

      <Footer />
    </div>
  );
}
