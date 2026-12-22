import {index, route, type RouteConfig} from "@react-router/dev/routes";
export default [
  index("routes/_index.tsx"),
  route("collections/:handle", "routes/collections.$handle.tsx"),
  route("products/:handle", "routes/products.$handle.tsx"),
  route("cart", "routes/cart.tsx"),
  route("search", "routes/search.tsx"),
] satisfies RouteConfig;
