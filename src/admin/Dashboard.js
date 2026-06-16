import React, { useState, useEffect } from "react";
import { useNavigate }    from "react-router-dom";
import Sidebar            from "./components/Sidebar";
import OrdersSection      from "./sections/OrdersSection";
import ProductsSection    from "./sections/ProductsSection";
import CollectionsSection from "./sections/CollectionsSection";
import BrandsSection      from "./sections/BrandsSection";
import AdminsSection      from "./sections/AdminsSection";
import ReferralsSection   from "./sections/ReferralsSection";
import CustomersSection   from "./sections/CustomersSection";
import DeliverySection    from "./sections/DeliverySection";
import StoreSettings      from "./sections/StoreSettings";
import { useAuth }        from "../context/AuthContext";
import "../styles/dashboard.css";

const SECTIONS = {
  orders:      <OrdersSection />,
  products:    <ProductsSection />,
  collections: <CollectionsSection />,
  brands:      <BrandsSection />,
  admins:      <AdminsSection />,
  referrals:   <ReferralsSection />,
  customers:   <CustomersSection />,
  delivery:    <DeliverySection />,
  settings:    <StoreSettings />,
};

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState("orders");
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAdmin) navigate("/");
  }, [loading, isAdmin, navigate]);

  if (loading || !isAdmin) return null;

  return (
    <div className="dashboard">
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />
      <main className="dash-main">
        <div className="dash-topbar">
          <button className="dash-topbar__store-btn" onClick={() => navigate("/")}>
            ← View Store
          </button>
        </div>
        {SECTIONS[activeSection]}
      </main>
    </div>
  );
}
