import {Form, Link, useLoaderData} from "react-router";
import {envContext} from "../lib/env";

export async function loader({context, request}: {context: any; request: Request}) {
  const url = new URL(request.url);
  const term = (url.searchParams.get("q") || "").trim();
  if (!term) return {term: "", products: []};

  const env = context.get(envContext);
  if (!env?.PUBLIC_STORE_DOMAIN || !env?.PRIVATE_STOREFRONT_API_TOKEN) {
    throw new Response("Shopify connection settings are missing.", {status: 503});
  }

  const version = env.PUBLIC_STOREFRONT_API_VERSION || "2026-10";
  const query = `query HarborProductSearch($term: String!) {
    search(query: $term, first: 24, types: [PRODUCT]) {
      nodes {
        ... on Product {
          id
          title
          handle
          featuredImage { url altText }
          priceRange { minVariantPrice { amount currencyCode } }
          compareAtPriceRange { minVariantPrice { amount currencyCode } }
        }
      }
    }
  }`;
  const response = await fetch(`https://${env.PUBLIC_STORE_DOMAIN}/api/${version}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Shopify-Storefront-Private-Token": env.PRIVATE_STOREFRONT_API_TOKEN
    },
    body: JSON.stringify({query, variables: {term}})
  });
  if (!response.ok) throw new Response("Shopify search is temporarily unavailable.", {status: 502});
  const result = await response.json() as any;
  if (result.errors?.length) throw new Response("Shopify could not complete this search.", {status: 502});
  return {term, products: result.data?.search?.nodes || []};
}

export default function SearchPage() {
  const {term, products} = useLoaderData<typeof loader>();
  return <main className="catalog-page search-page">
    <header className="catalog-header">
      <Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link>
      <nav className="catalog-nav"><Link to="/#collections">Collections</Link><Link to="/#featured">Featured</Link></nav>
      <Link className="cart" to="/cart">My Cart ↗</Link>
    </header>
    <section className="catalog-intro search-intro">
      <p className="eyebrow">FIND YOUR NEXT FAVOURITE</p>
      <h1>Search the store</h1>
      <p>Search products currently published in Harbor &amp; Stride.</p>
      <Form method="get" role="search" className="store-search-form">
        <label className="visually-hidden" htmlFor="store-search">Search products</label>
        <input id="store-search" name="q" type="search" placeholder="Try shoes, bags, watches or technology…" defaultValue={term}/>
        <button type="submit">Search <span aria-hidden="true">↗</span></button>
      </Form>
      {term ? <p className="search-count">{products.length} {products.length === 1 ? "result" : "results"} for “{term}”</p> : null}
    </section>
    {term ? products.length ? <section className="product-grid search-results-grid">
      {products.map((product: any) => <Link className="product-card" to={`/products/${product.handle}`} key={product.id}>
        {product.featuredImage?.url ? <img src={product.featuredImage.url} alt={product.featuredImage.altText || product.title}/> : <div className="product-placeholder">H&amp;S</div>}
        <h2>{product.title}</h2>
        <p className="collection-prices">
          <strong>{product.priceRange?.minVariantPrice?.amount} {product.priceRange?.minVariantPrice?.currencyCode}</strong>
          {product.compareAtPriceRange?.minVariantPrice?.amount && Number(product.compareAtPriceRange.minVariantPrice.amount) > Number(product.priceRange?.minVariantPrice?.amount) ? <><del>{product.compareAtPriceRange.minVariantPrice.amount} {product.compareAtPriceRange.minVariantPrice.currencyCode}</del><span className="sale-tag">SALE</span></> : null}
        </p>
      </Link>)}
    </section> : <section className="search-empty"><h2>No products found</h2><p>Try a different word or browse our collections.</p><Link className="primary" to="/#collections">Explore collections ↗</Link></section> : <section className="search-empty"><h2>What are you looking for?</h2><p>Search by product name or type to find matching items.</p></section>}
  </main>;
}
