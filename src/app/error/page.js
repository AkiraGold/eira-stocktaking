"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Legacy path — send users to the login page. */
export default function ErrorRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/login");
  }, [router]);
  return null;
}
