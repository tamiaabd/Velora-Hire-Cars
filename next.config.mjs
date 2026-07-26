import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {},
  images: {
    unoptimized: true,
  },
  webpack(config, { dev, webpack }) {
    if (!dev) {
      const showcaseStub = path.resolve(
        process.cwd(),
        "src/design-system/showcase-production-stub.tsx",
      );
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /^@\/design-system\/showcase$/,
          showcaseStub,
        ),
      );
    }
    return config;
  },
};

export default nextConfig;
