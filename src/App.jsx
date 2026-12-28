import React, { useEffect, useState } from "react";
import RoyalBackground from "./components/RoyalBackground";
import RoleSelect from "./components/RoleSelect";
import EmployeePortal from "./components/EmployeePortal";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import ThemeToggle from "./components/ThemeToggle";
import Icon from "./components/Icon";
import Footer from "./components/Footer";
import {
  seedEmployeesIfEmpty,
  seedConfigIfEmpty,
  ensurePasskeys,
  seedBreaksIfNeeded,
  ensureCycle,
} from "./utils/storage";

const PAGES = {
  ROLE: "role",
  EMPLOYEE: "employee",
  ADMIN_LOGIN: "adminLogin",
  ADMIN_DASH: "adminDash",
};

export default function App() {
  const [page, setPage] = useState(PAGES.ROLE);
  const [booting, setBooting] = useState(true);
  const [adminPassword, setAdminPassword] = useState("");

  useEffect(() => {
    (async () => {
      try {
        await seedEmployeesIfEmpty();
        await seedConfigIfEmpty();

        await ensurePasskeys();
        await seedBreaksIfNeeded();
        await ensureCycle();

        console.log("🎉 Boot complete");
      } catch (err) {
        console.error("❌ Boot failed:", err);
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  if (booting) {
    return (
      <RoyalBackground ornate>
        <div className="min-h-screen flex flex-col items-center justify-center" role="status">
          <Icon name="crown" className="w-16 h-16 text-gold animate-pulse" />
          <p className="text-muted font-semibold mt-4">Connecting...</p>
          <div className="goldbar w-40 mt-4 rounded-full" />
        </div>
      </RoyalBackground>
    );
  }

  const handleRoleSelect = (role) => {
    if (role === "employee") setPage(PAGES.EMPLOYEE);
    else if (role === "admin") setPage(PAGES.ADMIN_LOGIN);
  };

  const goHome = () => setPage(PAGES.ROLE);

  return (
    <RoyalBackground ornate={page !== PAGES.ADMIN_DASH}>
      <div className="min-h-screen flex flex-col">
        <ThemeToggle />
        {page === PAGES.ROLE && <RoleSelect onSelect={handleRoleSelect} />}
        {page === PAGES.EMPLOYEE && <EmployeePortal onBack={goHome} />}
        {page === PAGES.ADMIN_LOGIN && (
          <AdminLogin
            onSuccess={(pwd) => {
              setAdminPassword(pwd);
              setPage(PAGES.ADMIN_DASH);
            }}
            onBack={goHome}
          />
        )}
        {page === PAGES.ADMIN_DASH && <AdminDashboard onBack={goHome} password={adminPassword} />}
        <Footer />
      </div>
    </RoyalBackground>
  );
}