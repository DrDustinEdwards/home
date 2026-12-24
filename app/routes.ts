import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("new", "routes/record.tsx", { id: "new-record" }),
  route("records/:id", "routes/record.tsx"),
  route(":section", "routes/section.tsx"),
] satisfies RouteConfig;
