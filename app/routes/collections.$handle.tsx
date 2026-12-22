import {Link, useLoaderData} from "react-router";
import {envContext} from "../lib/env";

export async function loader({context, params}: {context:any; params:{handle?:string}}) {
  const env=context.get(envContext);
  if (!env?.PUBLIC_STORE_DOMAIN || !env?.PRIVATE_STOREFRONT_API_TOKEN) throw new Response("Shopify connection settings are missing.",{status:503});
  const handle=params.handle || "";
  const version=env.PUBLIC_STOREFRONT_API_VERSION || "2026-10";
  const query=`query CollectionPage($handle:String!) {
    collection(handle:$handle) {
      title description
      products(first:48) { nodes { id title handle featuredImage { url altText } priceRange { minVariantPrice { amount currencyCode } } compareAtPriceRange { minVariantPrice { amount currencyCode } } } }
    }
  }`;
  const response=await fetch(`https://${env.PUBLIC_STORE_DOMAIN}/api/${version}/graphql.json`,{method:"POST",headers:{"Content-Type":"application/json","Shopify-Storefront-Private-Token":env.PRIVATE_STOREFRONT_API_TOKEN},body:JSON.stringify({query,variables:{handle}})});
  if(!response.ok) throw new Response("Could not load this collection.",{status:502});
  const result=await response.json() as any;
  if(result.errors?.length) throw new Response("Shopify could not load this collection.",{status:502});
  if(!result.data?.collection) throw new Response("Collection not found.",{status:404});
  return {collection:result.data.collection};
}
export default function CollectionPage(){
  const {collection}=useLoaderData<typeof loader>();
  return <main className="catalog-page"><header className="catalog-header"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><nav className="catalog-nav"><Link to="/#collections">Collections</Link><Link to="/#featured">Featured</Link></nav><Link className="cart" to="/cart">Your bag ↗</Link></header><section className="catalog-intro"><p className="eyebrow">HARBOR &amp; STRIDE COLLECTION</p><h1>{collection.title}</h1>{collection.description?<p>{collection.description}</p>:null}<span>{collection.products.nodes.length} products</span></section><section className="product-grid collection-product-grid">{collection.products.nodes.map((p:any)=><Link className="product-card" to={`/products/${p.handle}`} key={p.id}>{p.featuredImage?<img src={p.featuredImage.url} alt={p.featuredImage.altText||p.title}/>:<div className="product-placeholder">H&amp;S</div>}<h2>{p.title}</h2><p className="collection-prices"><strong>{p.priceRange?.minVariantPrice?.amount} {p.priceRange?.minVariantPrice?.currencyCode}</strong>{p.compareAtPriceRange?.minVariantPrice?.amount && Number(p.compareAtPriceRange.minVariantPrice.amount)>Number(p.priceRange?.minVariantPrice?.amount)?<><del>{p.compareAtPriceRange.minVariantPrice.amount} {p.compareAtPriceRange.minVariantPrice.currencyCode}</del><span className="sale-tag">SALE</span></>:null}</p></Link>)}</section></main>;
}
