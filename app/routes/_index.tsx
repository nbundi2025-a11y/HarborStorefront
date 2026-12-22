import {Link} from "react-router";
import {envContext} from "../lib/env";

const categories = [
  {name:"Clothing",description:"Everyday essentials and statement pieces",href:"/collections/clothing",number:"01"},
  {name:"Shoes",description:"Step into comfort and confidence",href:"/collections/shoes",number:"02"},
  {name:"Bags & Accessories",description:"The finishing touches",href:"/collections/accessories",number:"03"},
  {name:"Watches",description:"Timepieces with character",href:"/collections/watches",number:"04"},
  {name:"Technology",description:"Useful tech for modern living",href:"/collections/technology",number:"05"}
];

export async function loader({context}: {context: any}) {
  const env = context.get(envContext);
  if (!env?.PUBLIC_STORE_DOMAIN || !env?.PRIVATE_STOREFRONT_API_TOKEN) {
    throw new Response("Shopify connection settings are missing. Check the Oxygen environment variables.", {status: 503});
  }
  const version = env.PUBLIC_STOREFRONT_API_VERSION || "2026-10";
  const response = await fetch(`https://${env.PUBLIC_STORE_DOMAIN}/api/${version}/graphql.json`, {
    method: "POST",
    headers: {"Content-Type": "application/json","Shopify-Storefront-Private-Token": env.PRIVATE_STOREFRONT_API_TOKEN},
    body: JSON.stringify({query: `query HarborStorefrontConnection {
      shop { name }
      products(first: 8) { nodes { id title handle featuredImage { url altText } priceRange { minVariantPrice { amount currencyCode } } compareAtPriceRange { minVariantPrice { amount currencyCode } } } }
    }`})
  });
  if (!response.ok) throw new Response("Unable to connect to the Shopify Storefront API.", {status: 502});
  const result = await response.json() as any;
  if (result.errors?.length || !result.data?.shop) throw new Response("Shopify responded, but the Storefront API query failed.", {status: 502});
  return {shopName: result.data.shop.name || "Harbor & Stride",products: result.data.products?.nodes || []};
}

export default function Home({loaderData}: {loaderData: Awaited<ReturnType<typeof loader>>}) {
  return <main>
    <div className="announcement">COMPLIMENTARY DISCOVERY · THOUGHTFUL FINDS FOR EVERYDAY LIVING <span>✦</span></div>
    <header className="header"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><nav><a href="#collections">Shop</a><a href="#featured">Featured</a><a href="#story">Our story</a><a href="#footer">Contact</a></nav><Link className="cart" to="/cart">Your bag <span>↗</span></Link></header>
    <section className="hero"><div className="hero-copy"><p className="eyebrow">THE EVERYDAY EDIT · 2026</p><h1>Find your<br/><em>next favourite.</em></h1><p className="intro">A considered collection of style, useful technology and everyday essentials. Discover pieces that bring a little more character to the way you live.</p><a className="primary" href="#collections">Explore the collection <span>→</span></a><p className="hero-note">CURATED FINDS &nbsp;·&nbsp; EVERYDAY VALUE &nbsp;·&nbsp; WORLDWIDE</p></div><div className="hero-art"><div className="sun"></div><div className="art-label">H&amp;S / EST. 2026</div><div className="art-caption">DISCOVER<br/>YOUR EVERYDAY</div><div className="hero-stamp">THE<br/>H&amp;S EDIT</div></div></section>
    <section id="collections" className="collections"><div className="section-heading"><div><p className="eyebrow">A PLACE FOR GOOD FINDS</p><h2>Explore our world</h2></div><p>From the pieces you wear to the things you use, find something that feels just right.</p></div><div className="category-grid">{categories.map(c=><Link className="category" to={c.href} key={c.name}><span className="category-number">{c.number}</span><div><h3>{c.name}</h3><p>{c.description}</p></div><span className="arrow">↗</span></Link>)}</div></section>
    <section id="featured" className="featured-section"><div className="section-heading"><div><p className="eyebrow">HANDPICKED FROM OUR STORE</p><h2>Worth a closer look</h2></div><p>Explore a few favourites from our live Shopify collection.</p></div><div className="home-product-grid">{loaderData.products.map((product:any)=><Link className="home-product-card" to={`/products/${product.handle}`} key={product.id}><div className="home-product-image">{product.featuredImage?.url?<img src={product.featuredImage.url} alt={product.featuredImage.altText||product.title}/>:<div className="product-placeholder">H&amp;S</div>}<span className="quick-view">Discover ↗</span></div><div className="home-product-meta"><h3>{product.title}</h3><p className="home-prices">{product.priceRange?.minVariantPrice?.amount} {product.priceRange?.minVariantPrice?.currencyCode}{product.compareAtPriceRange?.minVariantPrice?.amount && Number(product.compareAtPriceRange.minVariantPrice.amount)>Number(product.priceRange?.minVariantPrice?.amount)?<><del>{product.compareAtPriceRange.minVariantPrice.amount} {product.compareAtPriceRange.minVariantPrice.currencyCode}</del><span className="sale-tag">SALE</span></>:null}</p></div></Link>)}</div><div className="featured-note">LIVE PRODUCTS · PRICES DISPLAYED FROM SHOPIFY</div></section>
    <section id="story" className="story"><p className="eyebrow">THE HARBOR &amp; STRIDE APPROACH</p><h2>Made for the rhythm<br/>of <em>real life.</em></h2><p>We believe the best everyday discoveries combine thoughtful design, practical function and lasting value. Welcome to Harbor &amp; Stride.</p><a className="story-link" href="#collections">Find your next favourite ↗</a></section>
    <footer id="footer"><div><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><p>Discover more. Live well. Move confidently.</p></div><small>© {new Date().getFullYear()} Harbor &amp; Stride. All rights reserved.</small></footer>
  </main>;
}
