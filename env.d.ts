/// <reference types="vite/client" />
/// <reference types="react-router" />
/// <reference types="@shopify/oxygen-workers-types" />

import type {CacheInstance} from "@shopify/hydrogen";

declare module "react-router" {
  interface RouterContextProvider {
    cache: CacheInstance;
    waitUntil: ExecutionContext["waitUntil"];
  }
}

interface Env {
  PUBLIC_STORE_DOMAIN: string;
  PRIVATE_STOREFRONT_API_TOKEN: string;
  PUBLIC_STOREFRONT_ID?: string;
  PUBLIC_STOREFRONT_API_VERSION?: string;
  SESSION_SECRET?: string;
  SHOP_ID?: string;
}
