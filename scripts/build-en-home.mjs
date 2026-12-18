// Build a real, crawlable English homepage at /en/index.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCT_EN, JOURNAL_EN } from '../src/i18n.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://blingjew.com';
const year = new Date().getFullYear();

const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/products.json'), 'utf8'))
  .filter(p => p.active !== false);

// 评价数据与 src/App.jsx 共用同一份 src/data/reviews.json
const reviewsData = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/reviews.json'), 'utf8'));

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const formatDateEn = (iso = '') => {
  const [y, m, d] = String(iso).split('-');
  return y && m && d ? `${MONTHS_EN[Number(m) - 1]} ${Number(d)}, ${y}` : iso;
};

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const journal = [
  { slug: 'caishen-kaiguang-cultural-reading', date: '2026.12.18' },
  { slug: 'lingnan-new-year-wealth-symbols', date: '2026.12.17' },
  { slug: 'zaoshen-kitchen-god-abundance', date: '2026.12.16' },
];

const style = `
:root{--ink:#2B2020;--red:#8C2C2C;--red2:#7A2525;--gold:#C9A961;--cream:#FDFBF7;--muted:#6B5D52;--line:#EAE3D8;--deep:#5E1B1B}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth}
body{font-family:'Inter','Noto Sans TC',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:var(--cream);color:var(--ink);line-height:1.7;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}
img{max-width:100%;display:block}
.wrap{max-width:1200px;margin:0 auto;padding:0 24px}
.serif{font-family:'Playfair Display','Noto Serif TC',Georgia,serif}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:15px 26px;border-radius:12px;font-size:14px;font-weight:700;transition:.2s}
.btn-red{background:var(--red);color:#fff;border:1px solid var(--red)}
.btn-red:hover{background:var(--red2);transform:translateY(-1px)}
.btn-outline{border:1px solid var(--gold);color:var(--red);background:transparent}
.btn-outline:hover{background:#F5EFE3}
.eyebrow{font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:var(--gold);font-weight:600}
section{padding:76px 0}
section.alt{background:#fff;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
h2{font-size:34px;line-height:1.35;font-weight:600;margin:14px 0 18px}
h3{font-size:19px;font-weight:600;line-height:1.45}
p{color:var(--muted)}
.center{text-align:center}
.grid{display:grid;gap:22px}
.g2{grid-template-columns:repeat(2,1fr)}
.g3{grid-template-columns:repeat(3,1fr)}
.g4{grid-template-columns:repeat(4,1fr)}
header{position:sticky;top:0;z-index:50;background:rgba(253,251,247,.94);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.hd{height:72px;display:flex;align-items:center;justify-content:space-between;gap:20px}
.brand{display:flex;align-items:center;gap:10px}
.seal{width:40px;height:40px;border-radius:10px;background:var(--red);border:1px solid var(--gold);color:#fff;display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:700}
.brand b{font-size:18px;display:block;line-height:1.15}
.brand small{display:block;font-size:9px;letter-spacing:.22em;color:var(--gold);text-transform:uppercase}
nav{display:flex;align-items:center;gap:24px;font-size:13px;font-weight:600;color:var(--muted)}
nav a:hover{color:var(--red)}
.langtoggle{display:inline-flex;align-items:center;height:36px;border:1px solid rgba(201,169,97,.65);border-radius:10px;overflow:hidden;background:#fff}
.langtoggle span{padding:0 9px;font-size:11px;font-weight:700;color:var(--muted)}
.langtoggle span.on{background:var(--red);color:#fff}
.langtoggle i{width:1px;height:14px;background:var(--gold)}
.hero{position:relative;overflow:hidden;padding:96px 0 88px;background:radial-gradient(circle at 78% 32%,rgba(201,169,97,.20),transparent 42%),radial-gradient(circle at 12% 82%,rgba(140,44,44,.09),transparent 45%),var(--cream)}
.hero:after{content:'';position:absolute;inset:0;pointer-events:none;opacity:.5;background-image:radial-gradient(circle,rgba(201,169,97,.35) 1px,transparent 1px);background-size:60px 60px}
.hero .wrap{position:relative;z-index:1}
.hero h1{font-size:58px;line-height:1.15;letter-spacing:-.02em;margin:18px 0 16px;max-width:760px}
.hero h1 em{font-style:normal;color:var(--red)}
.hero .lede{font-size:17px;max-width:690px;line-height:1.85}
.badges{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0 32px}
.badge{font-size:11px;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--gold);color:var(--red);border-radius:999px;padding:8px 14px;background:rgba(255,255,255,.7);font-weight:700}
.actions{display:flex;flex-wrap:wrap;gap:12px}
.hero-figure{margin-top:44px;border-radius:22px;overflow:hidden;border:1px solid var(--line);box-shadow:0 18px 50px rgba(94,27,27,.12);max-width:760px}
.strip{background:var(--deep);color:#fff}
.strip .grid{gap:0}
.strip-item{padding:22px 26px;border-right:1px solid rgba(255,255,255,.14)}
.strip-item:last-child{border-right:0}
.strip-item b{display:block;font-size:15px;color:#fff}
.strip-item span{font-size:12px;color:rgba(255,255,255,.65)}
.stats{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--line);border-radius:16px;overflow:hidden;margin:36px 0}
.stat{background:#FDFBF7;padding:28px 20px;text-align:center}
.stat b{display:block;font-size:42px;color:var(--red);line-height:1.1}
.stat span{display:block;font-size:12px;color:var(--gold);letter-spacing:.12em;text-transform:uppercase;margin-top:7px}
.stat small{display:block;font-size:12px;color:var(--muted);margin-top:6px}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:26px;transition:.2s}
.card:hover{border-color:var(--gold);transform:translateY(-2px);box-shadow:0 10px 28px rgba(140,44,44,.08)}
.tag{display:inline-block;font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:var(--gold);font-weight:700;margin-bottom:10px}
.card p{font-size:14px;margin-top:12px}
.source{font-size:12px;color:var(--gold);margin-top:18px}
.journalcard{display:block;background:#FDFBF7;border:1px solid var(--line);border-radius:14px;padding:22px;transition:.2s}
.journalcard:hover{border-color:var(--gold);box-shadow:0 8px 24px rgba(201,169,97,.15)}
.journalcard h4{font-size:16px;font-family:'Playfair Display','Noto Serif TC',serif;line-height:1.5;margin:10px 0 14px}
.journalcard .date{font-size:11px;color:#9A8B7E;display:flex;justify-content:space-between;align-items:center}
.product{background:#fff;border:1px solid var(--line);border-radius:16px;overflow:hidden;transition:.2s}
.product:hover{border-color:var(--gold);transform:translateY(-3px);box-shadow:0 12px 30px rgba(140,44,44,.09)}
.product img{aspect-ratio:1;object-fit:cover;width:100%;background:var(--cream)}
.product .body{padding:18px}
.product .body h3{font-size:16px;margin-bottom:10px}
.price{font-weight:800;color:var(--red);font-size:19px}
.price s{color:var(--muted);font-size:13px;font-weight:400;margin-left:8px}
.feature{display:flex;gap:14px;align-items:flex-start}
.feature .ic{width:42px;height:42px;border-radius:12px;background:#F5EFE3;color:var(--red);display:flex;align-items:center;justify-content:center;flex:none;font-weight:800}
.feature b{display:block;font-size:15px}
.feature span{font-size:13px;color:var(--muted)}
.review{background:#fff;border:1px solid var(--line);border-radius:16px;padding:24px}
.product .rating{font-size:12px;color:var(--muted);margin:4px 0 10px}
.product .rating .stars{font-size:12px;letter-spacing:0;display:inline}
.product .rating .rc{color:#A99A8C}
.stars{color:var(--gold);letter-spacing:2px;font-size:14px}
.review p{font-size:14px;margin:12px 0 18px}
.review b{font-size:13px}
.review small{color:var(--gold);display:block;font-size:11px}
.cta-block{background:var(--deep);color:#fff;text-align:center}
.cta-block h2{color:#fff}
.cta-block p{color:rgba(255,255,255,.7);max-width:620px;margin:0 auto 28px}
.cta-block .btn-outline{color:#fff;border-color:var(--gold)}
.cta-block .btn-outline:hover{background:rgba(255,255,255,.1)}
footer{background:#3D1414;color:rgba(255,255,255,.65);padding:64px 0 30px;font-size:13px}
footer .fg{display:grid;grid-template-columns:1.6fr 1fr 1fr 1fr;gap:36px;margin-bottom:44px}
footer h4{color:#fff;font-size:14px;margin-bottom:18px}
footer a{display:block;margin-bottom:10px}
footer a:hover{color:var(--gold)}
footer .legal{border-top:1px solid rgba(255,255,255,.12);padding-top:22px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font-size:11px;color:rgba(255,255,255,.45)}
@media(max-width:900px){.g4,.g3{grid-template-columns:repeat(2,1fr)}footer .fg{grid-template-columns:repeat(2,1fr)}.desktop-only{display:none}nav{gap:12px}}
@media(max-width:640px){section{padding:56px 0}.hero{padding:64px 0 56px}.hero h1{font-size:40px}.g2,.g3,.g4{grid-template-columns:1fr}.stats{grid-template-columns:1fr}.stat{border-bottom:1px solid var(--line)}footer .fg{grid-template-columns:1fr}.hd{height:64px}.brand small{font-size:8px}.brand b{font-size:16px}.seal{width:36px;height:36px}.wrap{padding:0 16px}.btn{padding:11px 14px;font-size:12px}nav{gap:8px}}
`;

const productCards = products.map(p => {
  const en = PRODUCT_EN[p.id] || {};
  return `<a class="product" href="/?lang=en#shop">
<img src="${esc(p.image)}" alt="${esc(p.nameEn || p.name)}" loading="lazy" />
<div class="body">
<span class="tag">${esc(en.tag || p.badge || 'CaiShen AI')}</span>
<h3>${esc(p.nameEn || p.name)}</h3>
<div class="rating"><span class="stars">★</span> ${p.rating} <span class="rc">(${p.reviews} reviews)</span></div>
<div class="price">$${p.price}<s>$${p.originalPrice}</s></div>
</div></a>`;
}).join('');

const journalCards = journal.map(a => {
  const j = JOURNAL_EN[a.slug] || {};
  return `<a class="journalcard" href="/en/blog/${a.slug}.html">
<span class="tag">${esc(j.cat || 'Heritage Culture')}</span>
<h4>${esc(j.title || a.slug)}</h4>
<div class="date"><span>${a.date}</span><span>→</span></div>
</a>`;
}).join('');

const reviews = reviewsData.map(r => {
  const p = products.find(x => x.id === r.productId);
  const label = p ? (p.nameEn || p.name) : '';
  const stars = '★'.repeat(Math.max(0, Math.min(5, Number(r.rating) || 0))) + '☆'.repeat(Math.max(0, 5 - (Number(r.rating) || 0)));
  return `<div class="review"><div class="stars">${stars}</div><p>${esc(r.text)}</p><b>${esc(r.name)}</b><small>${esc(r.location)} · ${esc(formatDateEn(r.date))}</small><small>${esc(label)}</small></div>`;
}).join('');

// Google merchant-listing 必要欄位：shippingDetails / hasMerchantReturnPolicy / description
const SHIP_COUNTRIES = ['US', 'GB', 'CA', 'AU', 'HK', 'SG', 'NZ', 'DE', 'FR'];
const priceValidUntil = `${new Date().getFullYear() + 1}-12-31`;
// 报价生效日 = 构建当天，保证 validFrom <= 今天 < priceValidUntil
const validFrom = new Date().toISOString().slice(0, 10);

const shippingDetailsFor = (price) => ({
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: price >= 39 ? 0 : 5.99, currency: 'USD' },
  shippingDestination: SHIP_COUNTRIES.map(country => ({ '@type': 'DefinedRegion', addressCountry: country })),
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 2, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: 5, maxValue: 14, unitCode: 'DAY' },
  },
});

const merchantReturnPolicy = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: SHIP_COUNTRIES,
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 30,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/FreeReturn',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'CaiDouDou',
      legalName: 'HK WENWIN MOMENTUM LIMITED',
      url: `${SITE}/en/`,
      email: 'hello@blingjew.com',
      logo: `${SITE}/images/hero-caishen.png`,
      address: { '@type': 'PostalAddress', addressLocality: 'Hong Kong' },
    },
    {
      '@type': 'WebSite',
      name: 'CaiDouDou — AI CaiShen × Hong Kong Heritage',
      url: `${SITE}/en/`,
      inLanguage: 'en',
      publisher: { '@type': 'Organization', name: 'CaiDouDou' },
    },
    {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Product',
          name: p.nameEn || p.name,
          description: (PRODUCT_EN[p.id] || {}).description || p.description,
          image: `${SITE}${p.image}`,
          brand: { '@type': 'Brand', name: 'CaiDouDou' },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: p.rating,
            reviewCount: p.reviews,
            bestRating: 5,
            worstRating: 1,
          },
          review: reviewsData
            .filter(r => r.productId === p.id)
            .map(r => ({
              '@type': 'Review',
              author: { '@type': 'Person', name: r.name },
              datePublished: r.date,
              reviewBody: r.text,
              reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
              itemReviewed: { '@type': 'Product', name: p.nameEn || p.name, image: `${SITE}${p.image}` },
            })),
          offers: {
            '@type': 'Offer',
            url: `${SITE}/?lang=en#shop`,
            itemCondition: 'https://schema.org/NewCondition',
            availability: 'https://schema.org/InStock',
            price: p.price,
            priceCurrency: 'USD',
            priceValidUntil,
            validFrom,
            shippingDetails: shippingDetailsFor(p.price),
            hasMerchantReturnPolicy: merchantReturnPolicy,
          },
        },
      })),
    },
  ],
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>CaiDouDou | AI CaiShen × Hong Kong Intangible Cultural Heritage</title>
<meta name="description" content="CaiDouDou turns living Hong Kong intangible heritage into AI-powered CaiShen companions. EN71 / IEC 62115 tested, designed in Hong Kong, shipped worldwide." />
<link rel="canonical" href="${SITE}/en/" />
<link rel="alternate" hreflang="en" href="${SITE}/en/" />
<link rel="alternate" hreflang="zh-HK" href="${SITE}/" />
<link rel="alternate" hreflang="x-default" href="${SITE}/en/" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="CaiDouDou" />
<meta property="og:title" content="CaiDouDou | AI CaiShen × Hong Kong Heritage" />
<meta property="og:description" content="AI-powered CaiShen companions rooted in living Hong Kong traditions. EN71 certified, shipped worldwide." />
<meta property="og:url" content="${SITE}/en/" />
<meta property="og:image" content="${SITE}/images/hero-caishen.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="theme-color" content="#FDFBF7" />
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='18' fill='%238C2C2C'/><text x='50' y='54' font-size='58' fill='%23FDFBF7' text-anchor='middle' dominant-baseline='central' font-family='serif' font-weight='700'>C</text></svg>" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>${style}</style>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header><div class="wrap hd">
<a class="brand" href="/en/"><div class="seal">財</div><div><b>CaiDouDou</b><small>AI × Hong Kong heritage</small></div></a>
<nav>
<a class="desktop-only" href="/en/">Home</a>
<a class="desktop-only" href="/?lang=en#shop">Shop</a>
<a class="desktop-only" href="/?lang=en#story">Our Story</a>
<a class="desktop-only" href="/en/blog/">Journal</a>
<a class="langtoggle" href="/" aria-label="切換為繁體中文" title="切換為繁體中文"><span>繁</span><i></i><span class="on">EN</span></a>
<a class="btn btn-red" href="/?lang=en#shop">Get yours</a>
</nav>
</div></header>

<main>
<section class="hero"><div class="wrap">
<div class="eyebrow">Hong Kong ICH · Our Inspiration · Since 2024</div>
<h1 class="serif">Fortune, <em>carried</em> with you</h1>
<p class="lede">Hong Kong intangible heritage × AI × emotional companionship — a talking CaiShen plush rooted in living local traditions.</p>
<div class="badges"><span class="badge">EN71 Certified</span><span class="badge">Made in Hong Kong</span><span class="badge">AI Divination · Companion</span></div>
<div class="actions"><a class="btn btn-red" href="/?lang=en#shop">Explore Collection →</a><a class="btn btn-outline" href="/?lang=en#story">Our Story</a></div>
<div class="hero-figure"><img src="/images/hero-caishen.png" alt="CaiDouDou AI CaiShen plush companion" width="760" height="760" /></div>
</div></section>

<div class="strip"><div class="wrap grid g3">
<div class="strip-item"><b>EN71 / IEC 62115 tested</b><span>Bureau Veritas · all items passed</span></div>
<div class="strip-item"><b>Hong Kong registered trademark</b><span>No. 307339168 · Class 28</span></div>
<div class="strip-item"><b>Worldwide shipping</b><span>Free on orders over $39</span></div>
</div></div>

<section><div class="wrap">
<div class="center"><div class="eyebrow">Hong Kong ICH</div><h2 class="serif">Rooted in Living Hong Kong Traditions</h2>
<p style="max-width:760px;margin:0 auto">CaiDouDou carries more than the symbol of a wealth god — it draws on living beliefs still practised in Hong Kong temples and listed by the government.</p>
<p class="source">Source: Intangible Cultural Heritage Office, Leisure and Cultural Services Department</p></div>
<div class="stats">
<div class="stat"><b>507</b><span>Listed Items</span><small>Items on Hong Kong ICH List</small></div>
<div class="stat"><b>310</b><span>Rituals &amp; Festivals</span><small>Social practices, rituals &amp; festivals</small></div>
<div class="stat"><b>2024</b><span>List Updated</span><small>Announced December 2024</small></div>
</div>
<div class="grid g3">
<div class="card"><span class="tag">National List of Representative ICH</span><h3>Tai Hang Fire Dragon</h3><p>Inscribed on the national list in 2011. Every Mid-Autumn Festival the dragon winds through Tai Hang, carrying a century of community wishes in incense and flame.</p></div>
<div class="card"><span class="tag">Representative ICH List</span><h3>Wong Tai Sin Belief</h3><p>A folk belief of “answering every prayer”; fortune-drawing is woven into daily life and is a living example of temple culture.</p></div>
<div class="card"><span class="tag">UNESCO Representative List</span><h3>Cantonese Opera</h3><p>Inscribed by UNESCO in 2009. Singing, speech, movement and combat on stage preserve the soundscape of Lingnan culture.</p></div>
</div>
<p class="center" style="font-size:13px;margin-top:28px">Recognised by Man Mo Temple, Fung Ying Seen Koon, Wong Tai Sin Temple and other religious sites in Hong Kong · Supported by faculty and students of The Education University of Hong Kong</p>
</div></section>

<section class="alt"><div class="wrap">
<div style="display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap;margin-bottom:26px">
<div><div class="eyebrow">From the journal</div><h2 class="serif">Heritage Journal</h2></div>
<a href="/en/blog/" style="color:var(--red);font-weight:700;font-size:14px">All Articles →</a>
</div>
<div class="grid g3">${journalCards}</div>
</div></section>

<section><div class="wrap">
<div class="center"><div class="eyebrow">The Collection</div><h2 class="serif">The CaiDouDou Collection</h2><p style="max-width:680px;margin:0 auto">Eastern aesthetics shaped by AI and Hong Kong heritage patterns — fortune made small enough to carry.</p></div>
<div class="grid g2" style="margin-top:36px">${productCards}</div>
<div class="center" style="margin-top:32px"><a class="btn btn-outline" href="/?lang=en#shop">View all products →</a></div>
</div></section>

<section class="alt"><div class="wrap">
<div class="center"><div class="eyebrow">Why CaiDouDou</div><h2 class="serif">Made with Care, Backed by Proof</h2></div>
<div class="grid g4" style="margin-top:30px">
<div class="feature"><div class="ic">®</div><div><b>HK registered trademark</b><span>No. 307339168, Class 28 (Toys). Officially registered with the HK Intellectual Property Department.</span></div></div>
<div class="feature"><div class="ic">✓</div><div><b>Independent safety testing</b><span>Tested by Bureau Veritas: EN 71-1/-2/-3, EN IEC 62115, REACH 7P and AZO dyes. All items passed.</span></div></div>
<div class="feature"><div class="ic">✈</div><div><b>Worldwide shipping</b><span>Free shipping on orders over $39, with tracked delivery to the US, UK, Canada, Australia and more.</span></div></div>
<div class="feature"><div class="ic">↩</div><div><b>30-day returns</b><span>Changed your mind? Return your item within 30 days, no questions asked.</span></div></div>
</div>
<p style="font-size:12px;margin-top:30px;max-width:900px;margin-left:auto;margin-right:auto;text-align:center">AI ethics: fortune texts are generated by AI trained on Daoist corpora with human review. This product is for emotional companionship and cultural expression — it makes no predictions, promises, or decisions.</p>
</div></section>

<section><div class="wrap">
<div class="center"><div class="eyebrow">Testimonials</div><h2 class="serif">Fortune, Carried Around the World</h2></div>
<div class="grid g4" style="margin-top:30px">${reviews}</div>
</div></section>

<section class="cta-block"><div class="wrap">
<div class="eyebrow">Stay Connected</div><h2 class="serif">Join the Fortune Circle</h2>
<p>New collections, limited offers and little notes on fortune — delivered straight to your inbox.</p>
<a class="btn btn-outline" href="mailto:hello@blingjew.com?subject=Join%20the%20Fortune%20Circle">Join by email →</a>
</div></section>
</main>

<footer><div class="wrap">
<div class="fg">
<div><div class="brand" style="margin-bottom:16px"><div class="seal">財</div><div><b style="color:#fff">CaiDouDou</b><small>AI × Hong Kong heritage</small></div></div><p style="color:rgba(255,255,255,.6);font-size:13px;max-width:320px">Rooted in Hong Kong intangible cultural heritage — AI-powered fortune companions, shipped worldwide.</p><a href="mailto:hello@blingjew.com" style="color:var(--gold)">hello@blingjew.com</a></div>
<div><h4>Shop</h4><a href="/?lang=en#shop">All Products</a><a href="/?lang=en#story">Our Story</a><a href="/?lang=en#contact">Contact Us</a><a href="/en/blog/" style="color:var(--gold)">Heritage Journal →</a></div>
<div><h4>Learn</h4><a href="/en/blog/">Heritage Culture</a><a href="/en/blog/ai-divination-explained.html">What Is AI Divination?</a><a href="/en/blog/en71-safety-explained.html">EN71 Safety Explained</a></div>
<div><h4>Company</h4><p style="color:rgba(255,255,255,.6);font-size:12px">HK WENWIN MOMENTUM LIMITED<br />Hong Kong</p></div>
</div>
<div class="legal"><span>© ${year} HK WENWIN MOMENTUM LIMITED · blingjew.com · All rights reserved.</span><span>CaiDouDou™ Registered Trademark No. 307339168 · EN71 / IEC 62115 / REACH tested by Bureau Veritas</span></div>
</div></footer>
</body>
</html>`;

const outDir = path.join(DIST, 'en');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
console.log(`[en-home] ${path.join(outDir, 'index.html')} written (${products.length} products)`);
