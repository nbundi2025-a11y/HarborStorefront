import {Form, Link, useLoaderData} from "react-router";
import {envContext} from "../lib/env";

export async function loader({context,params}:{context:any;params:{handle?:string}}){
 const env=context.get(envContext);
 if(!env?.PUBLIC_STORE_DOMAIN||!env?.PRIVATE_STOREFRONT_API_TOKEN) throw new Response("Shopify connection settings are missing.",{status:503});
 const version=env.PUBLIC_STOREFRONT_API_VERSION||"2026-10";
 const query=`query ProductPage($handle:String!){product(handle:$handle){id title descriptionHtml featuredImage{url altText} images(first:8){nodes{url altText}} variants(first:50){nodes{id title availableForSale price{amount currencyCode} compareAtPrice{amount currencyCode} selectedOptions{name value}}}}}`;
 const response=await fetch(`https://${env.PUBLIC_STORE_DOMAIN}/api/${version}/graphql.json`,{method:"POST",headers:{"Content-Type":"application/json","Shopify-Storefront-Private-Token":env.PRIVATE_STOREFRONT_API_TOKEN},body:JSON.stringify({query,variables:{handle:params.handle||""}})});
 if(!response.ok) throw new Response("Could not load this product.",{status:502});
 const result=await response.json() as any;
 if(result.errors?.length) throw new Response("Shopify could not load this product.",{status:502});
 if(!result.data?.product) throw new Response("Product not found.",{status:404});
 return {product:result.data.product};
}
export default function ProductPage(){
 const {product}=useLoaderData<typeof loader>();
 const variants=product.variants.nodes;
 const variant=variants.find((v:any)=>v.availableForSale)||variants[0];
 return <main className="catalog-page"><header className="catalog-header"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><Link className="cart" to="/cart">Your bag ↗</Link></header><section className="product-detail"><div className="product-gallery">{product.images.nodes.length?product.images.nodes.map((im:any,i:number)=><img key={i} src={im.url} alt={im.altText||product.title}/>):product.featuredImage?<img src={product.featuredImage.url} alt={product.featuredImage.altText||product.title}/>:<div className="product-placeholder">H&amp;S</div>}</div><div className="product-info"><p className="eyebrow">HARBOR &amp; STRIDE</p><h1>{product.title}</h1><div className="product-pricing"><p className="product-price">{variant?.price.amount} {variant?.price.currencyCode}</p>{variant?.compareAtPrice?.amount && Number(variant.compareAtPrice.amount)>Number(variant.price.amount)?<><del className="compare-price">{variant.compareAtPrice.amount} {variant.compareAtPrice.currencyCode}</del><span className="sale-tag">SAVE {Math.round((1-Number(variant.price.amount)/Number(variant.compareAtPrice.amount))*100)}%</span></>:null}</div>
 <Form method="post" action="/cart" className="add-to-cart-form"><label htmlFor="variantId">Choose an option</label><select id="variantId" name="variantId" defaultValue={variant?.id}>{variants.map((v:any)=><option key={v.id} value={v.id} disabled={!v.availableForSale}>{v.title==="Default Title"?"Standard option":v.title} · {v.price.amount} {v.price.currencyCode}{!v.availableForSale?" · Sold out":""}</option>)}</select><label htmlFor="quantity">Quantity</label><input id="quantity" type="number" name="quantity" min="1" max="99" defaultValue="1"/><button className="primary add-cart-button" type="submit" disabled={!variants.some((v:any)=>v.availableForSale)}>Add to bag <span>→</span></button></Form>
 <section className="product-description-block"><h2>Product details</h2><div className="product-description" dangerouslySetInnerHTML={{__html:product.descriptionHtml||"A thoughtfully selected piece from Harbor & Stride. Product specifications and details are provided by the supplier."}}/></section><p className="availability">{variant?.availableForSale?"Available":"Currently unavailable"}</p><div className="product-assurance"><p><strong>Secure checkout</strong><span>Payments are processed securely by Shopify.</span></p><p><strong>Shipping information</strong><span>Available delivery options and rates are shown at checkout.</span></p><p><strong>Need help?</strong><span>Contact our team before placing your order if you need product details.</span></p></div></div></section></main>;
}
