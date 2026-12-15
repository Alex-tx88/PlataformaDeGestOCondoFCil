import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";

export default function App() {
  useEffect(() => {
    const darkMode = localStorage.getItem("condofacil-theme") === "dark";
    document.documentElement.classList.toggle("dark", darkMode);
  }, []);

  return <RouterProvider router={router} />;
}
