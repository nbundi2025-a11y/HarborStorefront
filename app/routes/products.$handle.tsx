import {Form, Link, useLoaderData} from "react-router";
import {useState} from "react";
import {envContext} from "../lib/env";

export async function loader({context,params}:{context:any;params:{handle?:string}}){
 const env=context.get(envContext);
 if(!env?.PUBLIC_STORE_DOMAIN||!env?.PRIVATE_STOREFRONT_API_TOKEN) throw new Response("Shopify connection settings are missing.",{status:503});
 const version=env.PUBLIC_STOREFRONT_API_VERSION||"2026-10";
 const query=`query ProductPage($handle:String!){product(handle:$handle){id title descriptionHtml featuredImage{url altText} images(first:8){nodes{url altText}} options{name values} variants(first:100){nodes{id title availableForSale image{url altText} price{amount currencyCode} compareAtPrice{amount currencyCode} selectedOptions{name value}}}}}`;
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
 const initial=variants.find((v:any)=>v.availableForSale)||variants[0];
 const [selected,setSelected]=useState<Record<string,string>>(()=>Object.fromEntries((initial?.selectedOptions||[]).map((o:any)=>[o.name,o.value])));
 const variant=variants.find((v:any)=>(v.selectedOptions||[]).every((o:any)=>selected[o.name]===o.value));
 const optionGroups=product.options.filter((o:any)=>o.name!=="Title"&&o.values.length>1);
 const showVariantPicker=optionGroups.length>0||variants.length>1;
 const galleryImages=[variant?.image,...(product.images.nodes||[])].filter((image:any,index:number,all:any[])=>image?.url&&all.findIndex((candidate:any)=>candidate?.url===image.url)===index);
 return <main className="catalog-page"><header className="catalog-header"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><Link className="cart" to="/cart"><svg className="cart-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 8H6" /><circle cx="10" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></svg> My Cart ↗</Link></header><section className="product-detail"><div className="product-gallery">{galleryImages.length?galleryImages.map((im:any,i:number)=><img key={`${im.url}-${i}`} src={im.url} alt={im.altText||product.title}/>):product.featuredImage?<img src={product.featuredImage.url} alt={product.featuredImage.altText||product.title}/>:<div className="product-placeholder">H&amp;S</div>}</div><div className="product-info"><p className="eyebrow">HARBOR &amp; STRIDE</p><h1>{product.title}</h1><div className="product-pricing"><p className="product-price">{variant?.price.amount} {variant?.price.currencyCode}</p>{variant?.compareAtPrice?.amount && Number(variant.compareAtPrice.amount)>Number(variant.price.amount)?<><del className="compare-price">{variant.compareAtPrice.amount} {variant.compareAtPrice.currencyCode}</del><span className="sale-tag">SAVE {Math.round((1-Number(variant.price.amount)/Number(variant.compareAtPrice.amount))*100)}%</span></>:null}</div>
 <Form method="post" action="/cart" className="add-to-cart-form">
 {showVariantPicker?(optionGroups.length?optionGroups.map((option:any)=><div className="variant-option" key={option.name}><label htmlFor={`option-${option.name}`}>{option.name}</label><select id={`option-${option.name}`} value={selected[option.name]||""} onChange={(e)=>setSelected((old)=>({...old,[option.name]:e.target.value}))}>{option.values.map((value:string)=><option key={value} value={value}>{value}</option>)}</select></div>):<div className="variant-option"><label htmlFor="variant-default">Available option</label><select id="variant-default" value={variant?.id||""} onChange={(e)=>{const next=variants.find((v:any)=>v.id===e.target.value);if(next)setSelected(Object.fromEntries((next.selectedOptions||[]).map((o:any)=>[o.name,o.value])));}}>{variants.map((v:any)=><option key={v.id} value={v.id} disabled={!v.availableForSale}>{v.title==="Default Title"?"Standard option":v.title}</option>)}</select></div>):null}
 <input type="hidden" name="variantId" value={variant?.id||""}/>
 <div className="quantity-option"><label htmlFor="quantity">Quantity</label><input id="quantity" type="number" name="quantity" min="1" max="99" defaultValue="1"/></div>
 <div className="variant-feedback" aria-live="polite">{variant?.availableForSale?"Selected option is available":variant?"This option is currently sold out":"This combination is unavailable. Please choose another option."}</div>
 <button className="primary add-cart-button" type="submit" disabled={!variant?.availableForSale}><span aria-hidden="true">＋</span> Add to Cart <span>→</span></button></Form>
 <section className="product-description-block"><h2>Product details</h2><div className="product-description" dangerouslySetInnerHTML={{__html:product.descriptionHtml||"A thoughtfully selected piece from Harbor & Stride. Product specifications and details are provided by the supplier."}}/></section><div className="product-assurance"><p><strong>Secure checkout</strong><span>Payments are completed securely through Shopify checkout.</span></p><p><strong>Delivery options</strong><span>Available shipping rates and delivery options are shown at checkout.</span></p><p><strong>Need help?</strong><span>Contact our team before placing your order if you need product details.</span></p></div></div></section></main>;
}
