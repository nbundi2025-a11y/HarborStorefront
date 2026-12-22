import {Link} from "react-router";

const categories = [
  {name:"Clothing",description:"Everyday essentials and statement pieces",href:"/collections/clothing"},
  {name:"Shoes",description:"Step into comfort and confidence",href:"/collections/shoes"},
  {name:"Bags & Accessories",description:"The finishing touches",href:"/collections/accessories"},
  {name:"Watches",description:"Timepieces with character",href:"/collections/watches"},
  {name:"Technology",description:"Useful tech for modern living",href:"/collections/technology"}
];

export default function Home(){
  return <main>
    <div className="announcement">Worldwide style, delivered to your door</div>
    <header className="header"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><nav><a href="#collections">Shop</a><a href="#story">Our story</a><a href="#footer">Contact</a></nav><Link className="cart" to="/cart">Cart <span>↗</span></Link></header>
    <section className="hero"><div className="hero-copy"><p className="eyebrow">A WORLD OF EVERYDAY DISCOVERY</p><h1>Find your<br/><em>next favourite.</em></h1><p className="intro">Thoughtful finds for how you live, move and express yourself. Explore fashion, accessories and technology in one place.</p><a className="primary" href="#collections">Explore the collection <span>→</span></a><p className="hero-note">STYLE • FUNCTION • EVERYDAY VALUE</p></div><div className="hero-art"><div className="sun"></div><div className="art-label">H&amp;S / EST. 2026</div><div className="art-caption">THE EVERYDAY<br/>EDIT — 01</div></div></section>
    <section id="collections" className="collections"><div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Explore our world</h2></div><p>Good finds. Clear choices. A little something for every day.</p></div><div className="category-grid">{categories.map((c,i)=><a className="category" href={c.href} key={c.name}><span className="category-number">0{i+1}</span><div><h3>{c.name}</h3><p>{c.description}</p></div><span className="arrow">↗</span></a>)}</div></section>
    <section id="story" className="story"><p className="eyebrow">THE HARBOR &amp; STRIDE APPROACH</p><h2>Made for the rhythm<br/>of <em>real life.</em></h2><p>From everyday style to practical technology, we bring together products chosen to make daily life feel a little more considered.</p></section>
    <footer id="footer"><Link className="brand" to="/">HARBOR <span>&amp;</span> STRIDE</Link><p>Discover more. Live well. Move confidently.</p><small>© {new Date().getFullYear()} Harbor &amp; Stride. All rights reserved.</small></footer>
  </main>;
}
