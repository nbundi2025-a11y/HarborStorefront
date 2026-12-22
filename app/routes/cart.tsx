import {Form, Link, redirect, useLoaderData} from "react-router";
import {envContext} from "../lib/env";

function getCartId(request: Request) {
  const cookie=request.headers.get("Cookie")||"";
  const match=cookie.match(/(?:^|;\s*)hs_cart=([^;]+)/);
  return match?decodeURIComponent(match[1]):null;
}
function cartCookie(id: string) {
  return `hs_cart=${encodeURIComponent(id)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`;
}
async function shopify(env:any, query:string, variables:any) {
  const version=env.PUBLIC_STOREFRONT_API_VERSION||"2026-10";
  const response=await fetch(`https://${env.PUBLIC_STORE_DOMAIN}/api/${version}/graphql.json`,{
    method:"POST",
    headers:{"Content-Type":"application/json","Shopify-Storefront-Private-Token":env.PRIVATE_STOREFRONT_API_TOKEN},
    body:JSON.stringify({query,variables})
  });
  if(!response.ok) throw new Response("Shopify cart service is unavailable. Please try again.",{status:502});
  const result=await response.json() as any;
  if(result.errors?.length) throw new Response("Shopify could not process this cart request.",{status:502});
  return result.data;
}
const CART_FIELDS=`id checkoutUrl totalQuantity cost{subtotalAmount{amount currencyCode}totalAmount{amount currencyCode}} lines(first:50){nodes{id quantity cost{totalAmount{amount currencyCode}} merchandise{... on ProductVariant{id title image{url altText}product{title handle}}}}}`;

export async function loader({context,request}:{context:any;request:Request}) {
  const env=context.get(envContext);
  if(!env?.PUBLIC_STORE_DOMAIN||!env?.PRIVATE_STOREFRONT_API_TOKEN) throw new Response("Shopify connection settings are missing.",{status:503});
  const cartId=getCartId(request);
  if(!cartId) return {cart:null};
  const data=await shopify(env,`query HarborCart($id:ID!){cart(id:$id){${CART_FIELDS}}}`,{id:cartId});
  return {cart:data.cart||null};
}
export async function action({context,request}:{context:any;request:Request}) {
  const env=context.get(envContext);
  if(!env?.PUBLIC_STORE_DOMAIN||!env?.PRIVATE_STOREFRONT_API_TOKEN) throw new Response("Shopify connection settings are missing.",{status:503});
  const form=await request.formData();
  const intent=String(form.get("intent")||"add");
  let cartId=getCartId(request);
  let data:any;
  if(intent==="add") {
    const merchandiseId=String(form.get("variantId")||"");
    const quantity=Math.max(1,Math.min(99,Number(form.get("quantity")||1)));
    if(!merchandiseId.startsWith("gid://shopify/ProductVariant/")) throw new Response("Please select a valid product option.",{status:400});
    if(cartId) {
      data=await shopify(env,`mutation HarborAdd($cartId:ID!,$lines:[CartLineInput!]!){cartLinesAdd(cartId:$cartId,lines:$lines){cart{${CART_FIELDS}}userErrors{message}}}`,{cartId,lines:[{merchandiseId,quantity}]});
      if(data.cartLinesAdd.userErrors?.length) throw new Response(data.cartLinesAdd.userErrors[0].message,{status:400});
    } else {
      data=await shopify(env,`mutation HarborCreate($input:CartInput!){cartCreate(input:$input){cart{${CART_FIELDS}}userErrors{message}}}`,{input:{lines:[{merchandiseId,quantity}]}});
      if(data.cartCreate.userErrors?.length||!data.cartCreate.cart) throw new Response(data.cartCreate.userErrors?.[0]?.message||"Could not create your cart.",{status:400});
      cartId=data.cartCreate.cart.id;
    }
  } else {
    if(!cartId) return redirect("/cart");
    if(intent==="update") {
      const lineId=String(form.get("lineId")||"");
      const quantity=Math.max(0,Math.min(99,Number(form.get("quantity")||0)));
      if(!lineId.startsWith("gid://shopify/CartLine/")) throw new Response("Invalid cart line.",{status:400});
      data=await shopify(env,`mutation HarborUpdate($cartId:ID!,$lines:[CartLineUpdateInput!]!){cartLinesUpdate(cartId:$cartId,lines:$lines){cart{${CART_FIELDS}}userErrors{message}}}`,{cartId,lines:[{id:lineId,quantity}]});
      if(data.cartLinesUpdate.userErrors?.length) throw new Response(data.cartLinesUpdate.userErrors[0].message,{status:400});
    } else if(intent==="remove") {
      const lineId=String(form.get("lineId")||"");
      data=await shopify(env,`mutation HarborRemove($cartId:ID!,$lineIds:[ID!]!){cartLinesRemove(cartId:$cartId,lineIds:$lineIds){cart{${CART_FIELDS}}userErrors{message}}}`,{cartId,lineIds:[lineId]});
      if(data.cartLinesRemove.userErrors?.length) throw new Response(data.cartLinesRemove.userErrors[0].message,{status:400});
    } else {
      throw new Response("Unknown cart action.",{status:400});
    }
  }
  const headers=new Headers();
  if(cartId) headers.append("Set-Cookie",cartCookie(cartId));
  return redirect("/cart",{headers});
}
export default function CartPage() {
  const {cart}=useLoaderData<typeof loader>();
  return <main className="catalog-page cart-page">
    <header className="catalog-header"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><Link className="cart" to="/">← Continue shopping</Link></header>
    <section className="cart-intro"><p className="eyebrow">YOUR HARBOR &amp; STRIDE CART</p><h1>My Cart</h1><p>Review your finds before heading to secure checkout.</p></section>
    {!cart||!cart.lines.nodes.length?<section className="empty-cart"><h2>Your cart is waiting for something good.</h2><p>Explore our latest finds and add your favourites here.</p><Link className="primary" to="/">Explore the store ↗</Link></section>:<section className="cart-layout">
      <div className="cart-lines">{cart.lines.nodes.map((line:any)=><article className="cart-line" key={line.id}>
        {line.merchandise.image?.url?<img src={line.merchandise.image.url} alt={line.merchandise.image.altText||line.merchandise.product.title}/>:<div className="product-placeholder">H&amp;S</div>}
        <div className="cart-line-info"><Link to={`/products/${line.merchandise.product.handle}`}>{line.merchandise.product.title}</Link><p>{line.merchandise.title!=="Default Title"?line.merchandise.title:"Standard option"}</p><strong>{line.cost.totalAmount.amount} {line.cost.totalAmount.currencyCode}</strong>
          <div className="cart-line-actions"><span className="quantity-stepper" aria-label="Change quantity"><Form method="post"><input type="hidden" name="intent" value="update"/><input type="hidden" name="lineId" value={line.id}/><input type="hidden" name="quantity" value={Math.max(0,line.quantity-1)}/><button className="stepper-button" type="submit" aria-label="Decrease quantity">−</button></Form><strong>{line.quantity}</strong><Form method="post"><input type="hidden" name="intent" value="update"/><input type="hidden" name="lineId" value={line.id}/><input type="hidden" name="quantity" value={Math.min(99,line.quantity+1)}/><button className="stepper-button" type="submit" aria-label="Increase quantity">＋</button></Form></span><Form method="post"><input type="hidden" name="intent" value="remove"/><input type="hidden" name="lineId" value={line.id}/><button className="remove-line" type="submit" aria-label="Remove product from cart">Remove from cart ×</button></Form></div>
        </div>
      </article>)}</div>
      <aside className="cart-summary"><p className="eyebrow">ORDER SUMMARY</p><div><span>Subtotal</span><strong>{cart.cost.subtotalAmount.amount} {cart.cost.subtotalAmount.currencyCode}</strong></div><p>Shipping, taxes and available payment methods are confirmed securely at Shopify checkout.</p><a className="primary checkout-button" href={cart.checkoutUrl}>Proceed to secure checkout ↗</a><Link className="continue-link" to="/">Continue shopping</Link></aside>
    </section>}
  </main>;
}
