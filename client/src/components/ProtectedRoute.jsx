"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";

const ProtectedRoute = ({ children }) => {
  const { userData, checked } = useSelector((state) => state.user);
  const router = useRouter();

  // Login check finished and nobody is logged in: go to the login page
  useEffect(() => {
    if (checked && !userData) router.replace("/auth");
  }, [checked, userData, router]);

  if (!checked || !userData) return <div style={{ padding: 20 }}>Loading...</div>;

  return children;
};

export default ProtectedRoute;
