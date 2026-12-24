import { reactRouter } from "@react-router/dev/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// remoteBindings: false, so `npm run dev` needs no Cloudflare sign-in.
export default defineConfig({
  plugins: [cloudflare({ viteEnvironment: { name: "ssr" }, remoteBindings: false }), reactRouter()],
  environments: { ssr: { build: { minify: true, sourcemap: true } } },
  resolve: { tsconfigPaths: true },
});
