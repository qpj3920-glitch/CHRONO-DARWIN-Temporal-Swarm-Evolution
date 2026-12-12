/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets the ML AI Code preview address load dev scripts (otherwise pages never become interactive).
  allowedDevOrigins: ["127.0.0.1", "*.vercel.run"],
};

export default nextConfig;
