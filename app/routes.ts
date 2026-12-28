import { type RouteConfig, index, layout, prefix, route } from "@react-router/dev/routes";

export default [
  // The one public page. Everything about the household is under /my, which asks for a sign-in.
  index("routes/welcome.tsx"),
  layout("routes/house.tsx", [
    ...prefix("my", [
      index("routes/home.tsx"),
      route("new", "routes/record.tsx", { id: "new-record" }),
      route("records/:id", "routes/record.tsx"),
      route(":section", "routes/section.tsx"),
    ]),
  ]),
] satisfies RouteConfig;
