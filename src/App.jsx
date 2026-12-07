import {useState, useEffect} from "react";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Product from "./pages/Product";
import ProductForm from "./pages/ProductForm";
import ProductEdit from "./pages/ProductEdit";
import Users from "./pages/Users";
import UserForm from "./pages/UserForm";
import UserEdit from "./pages/UserEdit";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import CustomerApp from "./customer/CustomerApp";

export default function App() {
  // ✅ SEMUA useState dipanggil di atas, sebelum early return apa pun
  const [route, setRoute] = useState(() =>
    window.location.hash.startsWith("#/shop") ? "customer" : "admin",
  );
  const [productView, setProductView] = useState({name: "list", id: null});
  const [userView, setUserView] = useState({name: "list", id: null});
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const onHash = () => {
      setRoute(
        window.location.hash.startsWith("#/shop") ? "customer" : "admin",
      );
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const resetProduct = () => setProductView({name: "list", id: null});
  const resetUser = () => setUserView({name: "list", id: null});

  // ================= CUSTOMER =================
  if (route === "customer") {
    return <CustomerApp />;
  }

  // ================= ADMIN =================
  return (
    <ProtectedRoute>
      <Layout
        onShowProfile={() => {
          setShowProfile(true);
          setShowSettings(false);
        }}
        onShowSettings={() => {
          setShowSettings(true);
          setShowProfile(false);
        }}
      >
        {(pageTitle, navigate) => {
          if (showProfile)
            return <Profile onBack={() => setShowProfile(false)} />;
          if (showSettings)
            return <Settings onBack={() => setShowSettings(false)} />;

          if (pageTitle === "Product") {
            if (productView.name === "add")
              return <ProductForm onBack={resetProduct} />;
            if (productView.name === "edit")
              return (
                <ProductEdit productId={productView.id} onBack={resetProduct} />
              );
            return (
              <Product
                onAdd={() => setProductView({name: "add", id: null})}
                onEdit={(p) => setProductView({name: "edit", id: p.id})}
              />
            );
          }

          if (pageTitle === "Users") {
            if (userView.name === "add") return <UserForm onBack={resetUser} />;
            if (userView.name === "edit")
              return <UserEdit userId={userView.id} onBack={resetUser} />;
            return (
              <Users
                onAdd={() => setUserView({name: "add", id: null})}
                onEdit={(u) => setUserView({name: "edit", id: u.id})}
              />
            );
          }

          return (
            <Dashboard
              title={pageTitle}
              onNavigate={(target) => {
                navigate(target);
                resetProduct();
                resetUser();
                setShowProfile(false);
                setShowSettings(false);
              }}
            />
          );
        }}
      </Layout>
    </ProtectedRoute>
  );
}
