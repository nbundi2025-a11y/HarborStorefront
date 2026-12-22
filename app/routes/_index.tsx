import {Link} from "react-router";
import {envContext} from "../lib/env";

const categories = [
  {name:"Clothing",description:"Everyday essentials and statement pieces",href:"/collections/clothing"},
  {name:"Shoes",description:"Step into comfort and confidence",href:"/collections/shoes"},
  {name:"Bags & Accessories",description:"The finishing touches",href:"/collections/accessories"},
  {name:"Watches",description:"Timepieces with character",href:"/collections/watches"},
  {name:"Technology",description:"Useful tech for modern living",href:"/collections/technology"}
];

export async function loader({context}: {context: any}) {
  const env = context.get(envContext);
  if (!env?.PUBLIC_STORE_DOMAIN || !env?.PRIVATE_STOREFRONT_API_TOKEN) {
    throw new Response("Shopify connection settings are missing. Check the Oxygen environment variables.", {status: 503});
  }

  const version = env.PUBLIC_STOREFRONT_API_VERSION || "2026-10";
  const response = await fetch(`https://${env.PUBLIC_STORE_DOMAIN}/api/${version}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Shopify-Storefront-Private-Token": env.PRIVATE_STOREFRONT_API_TOKEN
    },
    body: JSON.stringify({
      query: `query HarborStorefrontConnection {
        shop { name }
        products(first: 4) {
          nodes {
            id
            title
            handle
            featuredImage { url altText }
            priceRange { minVariantPrice { amount currencyCode } }
          }
        }
      }`
    })
  });

  if (!response.ok) {
    console.error("Storefront API request failed:", response.status);
    throw new Response("Unable to connect to the Shopify Storefront API.", {status: 502});
  }

  const result = await response.json() as {
    data?: {shop?: {name?: string}; products?: {nodes?: Array<{
      id: string; title: string; handle: string;
      featuredImage?: {url: string; altText?: string | null} | null;
      priceRange?: {minVariantPrice?: {amount: string; currencyCode: string}} | null;
    }>}};
    errors?: Array<{message: string}>;
  };

  if (result.errors?.length || !result.data?.shop) {
    console.error("Storefront API GraphQL error:", result.errors);
    throw new Response("Shopify responded, but the Storefront API query failed. Check the Storefront API access settings.", {status: 502});
  }

  return {
    shopName: result.data.shop.name || "Harbor & Stride",
    products: result.data.products?.nodes || []
  };
}

export default function Home({loaderData}: {loaderData: Awaited<ReturnType<typeof loader>>}) {
  return <main>
    <div className="announcement">Worldwide style, delivered to your door · <strong>{loaderData.shopName} connected</strong></div>
    <header className="header"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><nav><a href="#collections">Shop</a><a href="#story">Our story</a><a href="#footer">Contact</a></nav><Link className="cart" to="/cart">Cart <span>↗</span></Link></header>
    <section className="hero"><div className="hero-copy"><p className="eyebrow">A WORLD OF EVERYDAY DISCOVERY</p><h1>Find your<br/><em>next favourite.</em></h1><p className="intro">Thoughtful finds for how you live, move and express yourself. Explore fashion, accessories and technology in one place.</p><a className="primary" href="#collections">Explore the collection <span>→</span></a><p className="hero-note">STYLE • FUNCTION • EVERYDAY VALUE</p></div><div className="hero-art"><div className="sun"></div><div className="art-label">H&amp;S / EST. 2026</div><div className="art-caption">THE EVERYDAY<br/>EDIT — 01</div></div></section>
    <section id="collections" className="collections"><div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Explore our world</h2></div><p>Good finds. Clear choices. A little something for every day.</p></div><div className="category-grid">{categories.map((c,i)=><a className="category" href={c.href} key={c.name}><span className="category-number">0{i+1}</span><div><h3>{c.name}</h3><p>{c.description}</p></div><span className="arrow">↗</span></a>)}</div></section>
    <section className="collections"><div className="section-heading"><div><p className="eyebrow">FROM OUR SHOPIFY CATALOGUE</p><h2>Featured finds</h2></div><p>Live products loaded directly from our Shopify store.</p></div><div className="category-grid">{loaderData.products.map(product=><a className="category" href={`https://${"harborstride.myshopify.com"}/products/${product.handle}`} key={product.id}>{product.featuredImage?.url ? <img src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} style={{width:"100%",maxWidth:"120px",objectFit:"contain"}}/> : null}<div><h3>{product.title}</h3><p>{product.priceRange?.minVariantPrice?.amount} {product.priceRange?.minVariantPrice?.currencyCode}</p></div><span className="arrow">↗</span></a>)}</div></section>
    <section id="story" className="story"><p className="eyebrow">THE HARBOR &amp; STRIDE APPROACH</p><h2>Made for the rhythm<br/>of <em>real life.</em></h2><p>From everyday style to practical technology, we bring together products chosen to make daily life feel a little more considered.</p></section>
    <footer id="footer"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><p>Discover more. Live well. Move confidently.</p><small>© {new Date().getFullYear()} Harbor &amp; Stride. All rights reserved.</small></footer>
  </main>;
}
