/// <reference types="vite/client" />
/// <reference types="@shopify/oxygen-workers-types" />

interface Env {
  PUBLIC_STORE_DOMAIN: string;
  PRIVATE_STOREFRONT_API_TOKEN: string;
  PUBLIC_STOREFRONT_ID?: string;
  PUBLIC_STOREFRONT_API_VERSION?: string;
  SESSION_SECRET?: string;
  SHOP_ID?: string;
}
