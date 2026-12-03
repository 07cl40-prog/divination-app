/**
 * 静态文章构建器
 * 读取 content/articles/{zh,en}/*.md，生成带完整 SEO 的静态 HTML
 * 输出到 dist/{zh,en}/blog/ 与 dist/sitemap.xml、dist/robots.txt
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content', 'articles');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://blingjew.com';

const LANGS = {
  zh: {
    code: 'zh-HK',
    htmlLang: 'zh-Hant-HK',
    siteName: '財兜兜 CaiDouDou',
    blogTitle: '非遺文化誌',
    blogDesc: '從香港非遺、財神信俗到 AI 求籤——財兜兜的文化筆記。',
    readMore: '閱讀全文',
    backBlog: '返回文化誌',
    backHome: '回到商店',
    published: '發佈日期',
    category: '分類',
    related: '延伸閱讀',
    otherLang: 'English version',
    otherLangUrl: '/en/blog/',
    tocTitle: '本文目錄',
    disclaimer: '財兜兜 AI 財神為文化創意與情緒陪伴產品，不提供投資、醫療或重大決策建議。',
  },
  en: {
    code: 'en',
    htmlLang: 'en',
    siteName: 'CaiDouDou',
    blogTitle: 'Heritage Journal',
    blogDesc: 'From Hong Kong intangible heritage and Cai Shen belief to AI divination — notes from CaiDouDou.',
    readMore: 'Read article',
    backBlog: 'Back to journal',
    backHome: 'Back to shop',
    published: 'Published',
    category: 'Category',
    related: 'Read next',
    otherLang: '繁體中文版本',
    otherLangUrl: '/zh/blog/',
    tocTitle: 'In this article',
    disclaimer: 'CaiDouDou AI Fortune Companions are cultural-creative and emotional-companionship products, not intended for investment, medical, or major life decisions.',
  },
};

function parseFrontmatter(raw) {
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (!m) throw new Error('Missing frontmatter');
  const meta = {};
  m[1].split('\n').forEach((line) => {
    const idx = line.indexOf(':');
    if (idx > 0) meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  });
  return { meta, body: m[2] };
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function slugify(s) {
  return s.toLowerCase().replace(/[^\w\u4e00-\u9fff]+/g, '-').replace(/^-|-$/g, '');
}

/** 极简 Markdown → HTML：标题、段落、列表、粗体、链接、引用、分隔线 */
function markdownToHtml(md) {
  const lines = md.split('\n');
  const out = [];
  let inList = false;
  let inQuote = false;

  const inline = (t) => t
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  const closeList = () => { if (inList) { out.push('</ul>'); inList = false; } };
  const closeQuote = () => { if (inQuote) { out.push('</blockquote>'); inQuote = false; } };

  for (let line of lines) {
    const t = line.trim();
    if (!t) { closeList(); closeQuote(); continue; }
    if (/^---+$/.test(t)) { closeList(); closeQuote(); out.push('<hr/>'); continue; }
    const h = t.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      closeList(); closeQuote();
      const level = h[1].length;
      const id = slugify(h[2].replace(/[^\w\u4e00-\u9fff ]/g, ''));
      out.push(`<h${level} id="${id}">${inline(h[2])}</h${level}>`);
      continue;
    }
    if (/^[-*]\s+/.test(t)) {
      closeQuote();
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(t.replace(/^[-*]\s+/, ''))}</li>`);
      continue;
    }
    if (/^>\s?/.test(t)) {
      closeList();
      if (!inQuote) { out.push('<blockquote>'); inQuote = true; }
      out.push(`<p>${inline(t.replace(/^>\s?/, ''))}</p>`);
      continue;
    }
    closeList(); closeQuote();
    out.push(`<p>${inline(t)}</p>`);
  }
  closeList(); closeQuote();
  return out.join('\n');
}

function extractHeadings(html) {
  const out = [];
  const re = /<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g;
  let m;
  while ((m = re.exec(html))) out.push({ level: +m[1], id: m[2], text: m[3].replace(/<[^>]+>/g, '') });
  return out;
}

const sharedStyle = `
:root{--ink:#2B2020;--red:#8C2C2C;--gold:#C9A961;--cream:#FDFBF7;--muted:#6B5D52;--line:#EAE3D8}
*{margin:0;padding:0;box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;scroll-behavior:smooth}
body{font-family:'Inter','Noto Sans TC','Noto Sans SC',-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;background:var(--cream);color:var(--ink);line-height:1.8;-webkit-font-smoothing:antialiased}
a{color:var(--red);text-decoration:none}
a:hover{color:#7A2525}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
header{background:var(--cream);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:50;backdrop-filter:blur(8px)}
.hd{display:flex;align-items:center;justify-content:space-between;height:70px}
.brand{display:flex;align-items:center;gap:10px;color:var(--ink);font-weight:600}
.seal{width:38px;height:38px;border-radius:9px;background:var(--red);border:1px solid var(--gold);display:flex;align-items:center;justify-content:center;color:var(--cream);font-family:'Noto Serif TC',serif;font-size:20px;font-weight:700}
.brand b{font-family:'Noto Serif TC',serif;font-size:17px}
.brand span{display:block;font-size:9px;letter-spacing:.22em;color:var(--gold);text-transform:uppercase;font-weight:400;margin-top:2px}
.navlinks{display:flex;gap:22px;align-items:center;font-size:13px;color:var(--muted)}
.navlinks a{color:var(--muted)}
.navlinks a:hover{color:var(--red)}
.navlinks .cta{background:var(--red);color:var(--cream);padding:9px 16px;border-radius:10px}
.navlinks .cta:hover{color:var(--cream);background:#7A2525}
.langtoggle{display:inline-flex;align-items:center;height:36px;border:1px solid rgba(201,169,97,.65);border-radius:10px;overflow:hidden;background:#fff}
.langtoggle span{padding:0 9px;font-size:11px;font-weight:700;letter-spacing:.04em;color:var(--muted)}
.langtoggle span.on{background:var(--red);color:var(--cream)}
.langtoggle i{width:1px;height:14px;background:var(--gold);display:block}
.hero{padding:64px 0 46px;border-bottom:1px solid var(--line)}
.eyebrow{font-size:11px;letter-spacing:.25em;color:var(--gold);text-transform:uppercase;margin-bottom:14px}
h1{font-family:'Noto Serif TC','Playfair Display',serif;font-size:34px;line-height:1.35;font-weight:500;margin-bottom:14px;color:var(--ink)}
.lede{font-size:15px;color:var(--muted);max-width:640px}
.layout{display:grid;grid-template-columns:1fr 250px;gap:56px;padding:46px 0 80px;align-items:start}
article{font-size:15px;line-height:1.95;max-width:720px}
article h2{font-family:'Noto Serif TC',serif;font-size:23px;font-weight:500;margin:44px 0 16px;padding-top:10px;color:var(--red)}
article h3{font-size:18px;font-weight:600;margin:30px 0 12px;color:var(--ink)}
article p{margin:0 0 18px;color:#3B3030}
article ul{margin:0 0 20px;padding-left:22px}
article li{margin-bottom:8px}
article strong{color:var(--red);font-weight:600}
article hr{border:0;border-top:1px solid var(--line);margin:36px 0}
article blockquote{border-left:3px solid var(--gold);padding:10px 18px;background:#F7F1E7;margin:22px 0;color:var(--muted)}
article a{border-bottom:1px solid var(--gold)}
.meta{display:flex;gap:18px;font-size:12px;color:#9A8B7E;margin-bottom:34px;padding-bottom:18px;border-bottom:1px solid var(--line)}
.tag{display:inline-block;border:1px solid var(--gold);color:var(--gold);border-radius:20px;padding:2px 12px;font-size:11px;letter-spacing:.08em}
.toc{position:sticky;top:96px;border-left:2px solid var(--line);padding-left:18px;font-size:13px}
.toc h4{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin-bottom:14px;font-weight:500}
.toc a{display:block;color:var(--muted);padding:5px 0;line-height:1.5}
.toc a:hover{color:var(--red)}
.toc .sub{padding-left:12px;font-size:12px}
.related{margin-top:48px;padding:26px;border:1px solid var(--line);border-radius:14px;background:#FBF7F0}
.related h4{font-size:14px;color:var(--gold);margin-bottom:14px;font-weight:500;letter-spacing:.08em}
.related a{display:block;padding:8px 0;color:var(--red);border-bottom:1px dashed var(--line)}
.related a:last-child{border:0}
.disclaimer{font-size:12px;color:#9A8B7E;margin-top:26px;font-style:italic}
.langbar{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:20px;padding:5px 14px;font-size:12px;color:var(--muted)}
.langbar a{color:var(--red)}
footer{border-top:1px solid var(--line);padding:34px 0;background:#F7F1E7;font-size:12px;color:var(--muted)}
.foot{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px;padding:44px 0 80px}
.card{display:block;border:1px solid var(--line);border-radius:14px;padding:26px;background:#fff;color:var(--ink);transition:.2s}
.card:hover{border-color:var(--gold);transform:translateY(-2px);color:var(--ink)}
.card .cat{font-size:11px;letter-spacing:.15em;color:var(--gold);text-transform:uppercase}
.card h3{font-family:'Noto Serif TC',serif;font-size:19px;font-weight:500;margin:12px 0 10px;line-height:1.5}
.card p{font-size:13px;color:var(--muted);line-height:1.7}
.card .date{font-size:11px;color:#A99A8C;margin-top:16px}
@media(max-width:820px){.layout{grid-template-columns:1fr;gap:30px}.toc{display:none}.navlinks a:not(.cta):not(.langtoggle){display:none}h1{font-size:27px}.hero{padding:44px 0 32px}}
`;

function pageHead({ title, description, lang, canonical, ogType = 'article', jsonLd, slug }) {
  const l = LANGS[lang];
  const alt = lang === 'zh' ? 'en' : 'zh';
  const altUrl = slug ? `${SITE}/${alt}/blog/${slug}.html` : `${SITE}/${alt}/blog/`;
  return `<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}"/>
<link rel="canonical" href="${canonical}"/>
<link rel="alternate" hreflang="${l.code}" href="${canonical}"/>
<link rel="alternate" hreflang="${LANGS[alt].code}" href="${altUrl}"/>
<link rel="alternate" hreflang="x-default" href="${canonical}"/>
<meta property="og:type" content="${ogType}"/>
<meta property="og:title" content="${escapeHtml(title)}"/>
<meta property="og:description" content="${escapeHtml(description)}"/>
<meta property="og:url" content="${canonical}"/>
<meta property="og:site_name" content="${l.siteName}"/>
<meta name="twitter:card" content="summary_large_image"/>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='18' fill='%238C2C2C'/><text x='50' y='54' font-size='58' fill='%23FDFBF7' text-anchor='middle' dominant-baseline='central' font-family='serif' font-weight='700'>${
  lang === 'zh' ? '財' : 'C'
}</text></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Noto+Serif+TC:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${sharedStyle}</style>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`;
}

function header(lang, active, altUrl) {
  const l = LANGS[lang];
  const home = SITE + '/';
  const blog = `${SITE}/${lang}/blog/`;
  const shop = `${SITE}/#shop`;
  const switchUrl = altUrl || `${SITE}/${lang === 'zh' ? 'en' : 'zh'}/blog/`;
  const toggle = `<a class="langtoggle" href="${switchUrl}" aria-label="${lang === 'zh' ? 'Switch to English' : '切換為繁體中文'}" title="${lang === 'zh' ? 'Switch to English' : '切換為繁體中文'}"><span class="${lang === 'zh' ? 'on' : ''}">繁</span><i></i><span class="${lang === 'en' ? 'on' : ''}">EN</span></a>`;
  return `<header><div class="wrap hd">
<a class="brand" href="${home}"><div class="seal">財</div><div><b>${l.siteName}</b><span>AI × Hong Kong heritage</span></div></a>
<nav class="navlinks">
<a href="${home}">${lang === 'zh' ? '首頁' : 'Home'}</a>
<a href="${shop}">${lang === 'zh' ? '全部商品' : 'Shop'}</a>
<a href="${blog}"${active === 'blog' ? ' style="color:var(--red)"' : ''}>${l.blogTitle}</a>
${toggle}
<a class="cta" href="${shop}">${lang === 'zh' ? '選購財神' : 'Get yours'}</a>
</nav></div></header>`;
}

function footer(lang) {
  const l = LANGS[lang];
  return `<footer><div class="wrap foot">
<div>© ${new Date().getFullYear()} HK WENWIN MOMENTUM LIMITED · ${l.siteName} · blingjew.com</div>
<div><a href="${l.otherLangUrl}">${l.otherLang}</a> · hello@blingjew.com</div>
</div></footer>`;
}

function buildArticle(lang, article, all) {
  const l = LANGS[lang];
  const slug = article.slug;
  const altLang = lang === 'zh' ? 'en' : 'zh';
  const canonical = `${SITE}/${lang}/blog/${slug}.html`;
  const html = markdownToHtml(article.body);
  const headings = extractHeadings(html);
  const toc = headings.filter(h => h.level === 2).map(h =>
    `<a href="#${h.id}">${h.text}</a>`).join('');

  const related = all.filter(a => a.slug !== slug).slice(0, 3).map(a =>
    `<a href="./${a.slug}.html">${escapeHtml(a.meta.title)}</a>`).join('');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.meta.title,
    description: article.meta.description,
    datePublished: article.meta.date,
    dateModified: article.meta.date,
    inLanguage: l.htmlLang,
    author: { '@type': 'Organization', name: 'HK WENWIN MOMENTUM LIMITED' },
    publisher: { '@type': 'Organization', name: l.siteName },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
  };

  return `<!DOCTYPE html>
<html lang="${l.htmlLang}">
<head>
${pageHead({ title: `${article.meta.title} | ${l.siteName}`, description: article.meta.description, lang, canonical, jsonLd, slug })}
</head>
<body>
${header(lang, 'blog', `${SITE}/${altLang}/blog/${slug}.html`)}
<section class="hero"><div class="wrap">
<div class="eyebrow">${escapeHtml(article.meta.category)} · ${l.blogTitle}</div>
<h1>${escapeHtml(article.meta.title)}</h1>
<p class="lede">${escapeHtml(article.meta.description)}</p>
</div></section>
<div class="wrap layout">
<article>
<div class="meta"><span class="tag">${escapeHtml(article.meta.category)}</span><span>${l.published}: ${article.meta.date}</span><a href="./">${l.backBlog} →</a></div>
${html}
<p class="disclaimer">${l.disclaimer}</p>
<div class="related"><h4>${l.related}</h4>${related}</div>
</article>
<aside class="toc"><h4>${l.tocTitle}</h4>${toc}</aside>
</div>
${footer(lang)}
</body>
</html>`;
}

function buildIndex(lang, all) {
  const l = LANGS[lang];
  const canonical = `${SITE}/${lang}/blog/`;
  const cards = all.map(a => `<a class="card" href="./${a.slug}.html">
<div class="cat">${escapeHtml(a.meta.category)}</div>
<h3>${escapeHtml(a.meta.title)}</h3>
<p>${escapeHtml(a.meta.description)}</p>
<div class="date">${a.meta.date}</div>
</a>`).join('');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: l.blogTitle,
    description: l.blogDesc,
    inLanguage: l.htmlLang,
    url: canonical,
    publisher: { '@type': 'Organization', name: l.siteName },
  };

  return `<!DOCTYPE html>
<html lang="${l.htmlLang}">
<head>
${pageHead({ title: `${l.blogTitle} | ${l.siteName}`, description: l.blogDesc, lang, canonical, ogType: 'website', jsonLd, slug: '' })}
</head>
<body>
${header(lang, 'blog', `${SITE}/${lang === 'zh' ? 'en' : 'zh'}/blog/`)}
<section class="hero"><div class="wrap">
<div class="eyebrow">${l.siteName} · Journal</div>
<h1>${l.blogTitle}</h1>
<p class="lede">${l.blogDesc}</p>
</div></section>
<div class="wrap"><div class="cards">${cards}</div></div>
${footer(lang)}
</body>
</html>`;
}

function loadArticles(lang) {
  const dir = path.join(CONTENT, lang);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    return { slug: f.replace(/\.md$/, ''), meta, body };
  }).sort((a, b) => b.meta.date.localeCompare(a.meta.date));
}

function main() {
  const articles = {};
  for (const lang of Object.keys(LANGS)) {
    articles[lang] = loadArticles(lang);
    const outDir = path.join(DIST, lang, 'blog');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), buildIndex(lang, articles[lang]), 'utf8');
    for (const a of articles[lang]) {
      fs.writeFileSync(path.join(outDir, `${a.slug}.html`), buildArticle(lang, a, articles[lang]), 'utf8');
    }
    console.log(`[articles] ${lang}: ${articles[lang].length} posts -> ${outDir}`);
  }

  const entries = [
    {
      loc: `${SITE}/`,
      alt: [['zh-HK', `${SITE}/`], ['en', `${SITE}/en/`], ['x-default', `${SITE}/en/`]],
    },
    {
      loc: `${SITE}/en/`,
      alt: [['en', `${SITE}/en/`], ['zh-HK', `${SITE}/`], ['x-default', `${SITE}/en/`]],
    },
  ];
  for (const lang of Object.keys(LANGS)) {
    const other = lang === 'zh' ? 'en' : 'zh';
    const blogUrl = `${SITE}/${lang}/blog/`;
    const otherBlog = `${SITE}/${other}/blog/`;
    entries.push({
      loc: blogUrl,
      alt: [[LANGS[lang].code, blogUrl], [LANGS[other].code, otherBlog], ['x-default', blogUrl]],
    });
    articles[lang].forEach(a => {
      const loc = `${blogUrl}${a.slug}.html`;
      const altLoc = `${otherBlog}${a.slug}.html`;
      entries.push({
        loc,
        alt: [[LANGS[lang].code, loc], [LANGS[other].code, altLoc], ['x-default', loc]],
      });
    });
  }
  const urls = entries.map(e => e.loc);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.map(e => `  <url>\n    <loc>${e.loc}</loc>\n${e.alt.map(([h, href]) => `    <xhtml:link rel="alternate" hreflang="${h}" href="${href}"/>`).join('\n')}\n  </url>`).join('\n')}
</urlset>`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap, 'utf8');

  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;
  fs.writeFileSync(path.join(DIST, 'robots.txt'), robots, 'utf8');
  console.log(`[articles] sitemap.xml (${urls.length} urls) + robots.txt written`);
}

main();
