/** @type {import('next').NextConfig} */
const nextConfig = {
  // Phone/LAN HTTPS hits the machine IP, not localhost — allow turbopack/HMR.
  allowedDevOrigins: ["10.0.0.6", "10.212.134.203", "26.2.216.65"],
};

export default nextConfig;
