import {Link} from "react-router";
import {envContext} from "../lib/env";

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
      collections(first: 12) { nodes { id title handle description } }
      products(first: 8) { nodes { id title handle featuredImage { url altText } priceRange { minVariantPrice { amount currencyCode } } compareAtPriceRange { minVariantPrice { amount currencyCode } } } }
    }`})
  });
  if (!response.ok) throw new Response("Unable to connect to the Shopify Storefront API.", {status: 502});
  const result = await response.json() as any;
  if (result.errors?.length || !result.data?.shop) throw new Response("Shopify responded, but the Storefront API query failed.", {status: 502});
  return {shopName: result.data.shop.name || "Harbor & Stride", products: result.data.products?.nodes || [], collections: (result.data.collections?.nodes || []).filter((c:any)=>c.handle !== "frontpage")};
}

export default function Home({loaderData}: {loaderData: Awaited<ReturnType<typeof loader>>}) {
  const collections = loaderData.collections;
  return <main className="storefront">
    <div className="announcement">A BETTER EVERYDAY STARTS WITH A GOOD FIND <span>✦</span> WORLDWIDE DISCOVERY</div>
    <header className="header">
      <Link className="brand" to="/" aria-label="Harbor and Stride home">HARBOR <span>&amp;</span> STRIDE</Link>
      <nav aria-label="Main navigation"><Link to="/#collections">Collections</Link><Link to="/#featured">New &amp; noteworthy</Link><Link to="/#story">Our story</Link><Link to="/search">Search</Link></nav>
      <Link className="cart" to="/cart"><svg className="cart-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 8H6" /><circle cx="10" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></svg> My Cart <span className="cart-arrow">↗</span></Link>
    </header>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">THE HARBOR &amp; STRIDE EDIT</p><h1>Good things.<br/><em>Well found.</em></h1><p className="intro">A considered mix of everyday style, useful technology and pieces worth keeping. Explore the details, find your favourites and make more of every day.</p><Link className="primary" to={collections[0] ? `/collections/${collections[0].handle}` : "#featured"}>Discover the collection <span>↗</span></Link><div className="hero-proof"><span>CURATED FINDS</span><i/> <span>EVERYDAY VALUE</span><i/> <span>MADE TO DISCOVER</span></div></div>
      <div className="hero-art" role="img" aria-label="Harbor and Stride editorial brand artwork"><div className="hero-art-top"><span>H&amp;S — THE EDIT</span><span>NO. 001 / 2026</span></div><div className="hero-art-orbit orbit-one"/><div className="hero-art-orbit orbit-two"/><div className="hero-art-disc"/><div className="hero-art-block"/><div className="hero-art-bottom"><strong>DISCOVER<br/>YOUR EVERYDAY.</strong><span>STYLE · OBJECTS · TECH</span></div></div>
    </section>
    <section id="collections" className="collections"><div className="section-heading"><div><p className="eyebrow">SHOP BY INTEREST</p><h2>Explore the collections</h2></div><p>Find your way to the pieces that fit your life. Every collection is connected to the live products in our store.</p></div>
      {collections.length ? <div className="category-grid">{collections.map((c:any,i:number)=><Link className="category" to={`/collections/${c.handle}`} key={c.id}><span className="category-number">{String(i+1).padStart(2,"0")}</span><div><h3>{c.title}</h3><p>{c.description?.replace(/<[^>]*>/g," ").slice(0,100) || "Explore the latest finds in this collection."}</p></div><span className="arrow">↗</span></Link>)}</div> : <div className="collection-empty"><p>Our collections are being prepared. Browse the latest products below.</p><a href="#featured">View products ↘</a></div>}
    </section>
    <section id="featured" className="featured-section"><div className="section-heading"><div><p className="eyebrow">SELECTED FOR YOU</p><h2>Worth a closer look</h2></div><p>Fresh finds and favourites, pulled directly from our Shopify store.</p></div>
      {loaderData.products.length ? <div className="home-product-grid">{loaderData.products.map((product:any)=><Link className="home-product-card" to={`/products/${product.handle}`} key={product.id}><div className="home-product-image">{product.featuredImage?.url?<img src={product.featuredImage.url} alt={product.featuredImage.altText||product.title}/>:<div className="product-placeholder">H&amp;S</div>}<span className="quick-view">View details <b>↗</b></span></div><div className="home-product-meta"><h3>{product.title}</h3><p className="home-prices"><strong>{product.priceRange?.minVariantPrice?.amount} {product.priceRange?.minVariantPrice?.currencyCode}</strong>{product.compareAtPriceRange?.minVariantPrice?.amount && Number(product.compareAtPriceRange.minVariantPrice.amount)>Number(product.priceRange?.minVariantPrice?.amount)?<><del>{product.compareAtPriceRange.minVariantPrice.amount} {product.compareAtPriceRange.minVariantPrice.currencyCode}</del><span className="sale-tag">SALE</span></>:null}</p></div></Link>)}</div> : <p className="collection-empty">Products will appear here once published to your online store.</p>}
      <div className="featured-note">LIVE SHOPIFY PRODUCTS · CURRENT STORE PRICING</div>
    </section>
    <section id="story" className="story"><div className="story-mark">H&amp;S</div><p className="eyebrow">A LITTLE ABOUT US</p><h2>Thoughtful finds.<br/><em>Everyday living.</em></h2><p>Harbor &amp; Stride brings together style, useful essentials and modern technology. Our aim is simple: make discovering something you love feel easy, clear and enjoyable.</p><Link className="story-link" to={collections[0] ? `/collections/${collections[0].handle}` : "/#featured"}>Explore what’s new <span>↗</span></Link></section>
    <footer id="footer"><div className="footer-main"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><p>Discover more. Live well. Move confidently.</p></div><div className="footer-links"><Link to="/#collections">Collections</Link><Link to="/#featured">Featured</Link><Link to="/cart">My Cart</Link></div><small>© {new Date().getFullYear()} Harbor &amp; Stride. All rights reserved.</small></footer>
  </main>;
}
