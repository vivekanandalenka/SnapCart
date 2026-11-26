import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images:{
    remotePatterns:[
      {protocol:"https",hostname:"lh3.googleusercontent.com"},
      {protocol:"https",hostname:"plus.unplush.com"},
      {protocol:"https",hostname:"images.unplash.com"},
      {protocol:"https",hostname:"media.istockphoto.com"},
      {hostname:"images.unsplash.com"},
      {hostname:"res.cloudinary.com"}
    ]
  }
};

export default nextConfig;
