import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";
import { AuthProvider } from "../contexts/AuthContext";
import { TenantProvider } from "../contexts/TenantContext";
import { runDataMigrations } from "../services/dataMigrationService";

runDataMigrations();

export default function App() {
  useEffect(() => {
    const darkMode = localStorage.getItem("condofacil-theme") === "dark";
    document.documentElement.classList.toggle("dark", darkMode);
  }, []);

  return (
    <AuthProvider>
      <TenantProvider>
        <RouterProvider router={router} />
      </TenantProvider>
    </AuthProvider>
  );
}
