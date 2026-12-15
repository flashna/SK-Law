const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const servicePages = require('./service-pages.cjs');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const write = (file, content) => {
  const destination = path.join(root, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content);
};
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const source = read('geo/index.html');
const services = read('geo/assets/js/home.js').split('const dialog =')[0];
const { pageTranslations, serviceTranslations, interfaceTranslations, boxes, summaries, icons } = vm.runInNewContext(
  read('geo/assets/js/translations.js') + services +
  ';({ pageTranslations, serviceTranslations, interfaceTranslations, boxes, summaries, icons })'
);

const origin = 'https://sklaw.ge';
const image = origin + '/geo/assets/img/office-about.jpg';
const pages = {
  ka: ['/', 'index.html', 'ka_GE', 'იურიდიული ფირმა თბილისში | SK Law', 'ეძებთ ადვოკატს თბილისში? SK Law გთავაზობთ იურიდიულ კონსულტაციას, სასამართლოში წარმომადგენლობას და ბიზნესის სამართლებრივ მხარდაჭერას.'],
  en: ['/eng/', 'eng/index.html', 'en_US', 'Law Firm in Tbilisi, Georgia | SK Law', 'Looking for a lawyer in Tbilisi, Georgia? SK Law provides legal consultations, court representation and ongoing legal support for businesses.'],
  ru: ['/rus/', 'rus/index.html', 'ru_RU', 'Юридическая фирма в Тбилиси, Грузия | SK Law', 'Ищете адвоката в Тбилиси? SK Law проводит юридические консультации, представляет клиентов в судах Грузии и сопровождает бизнес.']
};
const languages = { ka: 'ქართული', en: 'English', ru: 'Русский' };
const alternateLinks = Object.entries(pages).map(([lang, [url]]) =>
  `  <link rel="alternate" hreflang="${lang}" href="${origin + url}">`
).concat(`  <link rel="alternate" hreflang="x-default" href="${origin}/">`).join('\n');

const serviceRoute = (lang, slug) => pages[lang][0] + 'services/' + slug + '/';
const serviceLinkLabel = { ka: 'მომსახურების დეტალები', en: 'Service details', ru: 'Подробнее об услуге' };

function render(lang, assetPrefix, linkPrefix) {
  const [route, , locale, title, description] = pages[lang];
  const url = origin + route;
  const column = lang === 'en' ? 1 : 2;
  const copy = index => escape(pageTranslations[index][column]);
  const [newsTitle, newsLoading, newsError] = {
    ka: ['სიახლეები', 'სიახლეები იტვირთება…', 'სიახლეები დროებით მიუწვდომელია.'],
    en: ['News', 'Loading news…', 'News is temporarily unavailable.'],
    ru: ['Новости', 'Новости загружаются…', 'Новости временно недоступны.']
  }[lang];
  const catalogue = serviceTranslations[lang] ?? boxes.map((box, i) => [box.modalHeader, summaries[i], box.modalContent]);
  const legalService = {
    '@type': 'LegalService',
    '@id': origin + '/#firm',
    name: 'SK Law',
    url: origin + '/',
    image,
    telephone: '+995577111464',
    email: 'info@sklaw.ge',
    address: {
      '@type': 'PostalAddress',
      streetAddress: lang === 'ka' ? 'ლუარსაბ ანდრონიკაშვილის №1' : '1 Luarsab Andronikashvili Street',
      addressLocality: lang === 'ka' ? 'თბილისი' : 'Tbilisi',
      addressCountry: 'GE'
    },
    sameAs: ['https://www.facebook.com/SKlawfirmgeorgia', 'https://www.instagram.com/sklaw_firm/', 'https://www.linkedin.com/company/sklawfirmgeorgia/']
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [legalService, { '@type': 'WebPage', '@id': url + '#page', url, name: title, description, inLanguage: lang, about: { '@id': legalService['@id'] } }]
  };
  const meta = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    `<link rel="canonical" href="${url}">`,
    alternateLinks.trimStart(),
    ...Object.entries({
      type: 'website', site_name: 'SK Law', locale, url, title, description, image,
      'image:alt': lang === 'ka' ? 'SK Law-ის ოფისი' : pageTranslations[16][column]
    }).map(([key, value]) => `<meta property="og:${key}" content="${escape(value)}">`),
    ...Object.entries({ card: 'summary_large_image', title, description, image }).map(([key, value]) =>
      `<meta name="twitter:${key}" content="${escape(value)}">`),
    `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`
  ].join('\n  ');
  const cards = catalogue.map(([name, description], index) => {
    const details = interfaceTranslations[lang][1];
    const service = Object.entries(servicePages).find(([, item]) => item.card === index);
    const serviceLink = service ? `<a class="service-page-link" href="${serviceRoute(lang, service[0])}">${serviceLinkLabel[lang]}</a>` : '';
    return `<article class="service-card">
            <i class="bi bi-${icons[index]}" aria-hidden="true"></i>
            <h3>${escape(name)}</h3>
            <p>${escape(description)}</p>
            <button type="button" aria-label="${escape(name + ' — ' + details)}">${details} <i class="bi bi-arrow-up-right" aria-hidden="true"></i></button>${serviceLink}
          </article>`;
  }).join('\n          ');

  return source
    .replace('<html lang="ka">', `<html lang="${lang}">`)
    .replace(/<!-- news-link -->[\s\S]*?<!-- end-news-link -->/, () =>
      `<!-- news-link --><a href="#news">${newsTitle}</a><!-- end-news-link -->`)
    .replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, () => `<!-- seo:start -->\n  ${meta}\n  <!-- seo:end -->`)
    .replace(/(<[^>]+) data-copy-attr="(\d+):([\w-]+)"([^>]*>)/g, (_, before, index, name, end) => {
      const tag = before + ` data-copy-attr="${index}:${name}"` + end;
      return lang === 'ka' ? tag : tag.replace(new RegExp(` ${name}="[^"]*"`), ` ${name}="${copy(index)}"`);
    })
    .replace(/<!-- copy:(\d+) -->([\s\S]*?)<!-- endcopy -->/g, (_, index, original) =>
      lang === 'ka' ? `<!-- copy:${index} -->${original}<!-- endcopy -->` : copy(index))
    .replace(/<!-- languages:start -->[\s\S]*?<!-- languages:end -->/, () => `<!-- languages:start -->
          ${Object.entries(pages).map(([key, [url, file]]) => `<a href="${url}" data-local-href="${linkPrefix}${file}" hreflang="${key}" lang="${key}"${key === lang ? ' aria-current="page"' : ''}>${languages[key]}</a>`).join('\n          ')}
          <!-- languages:end -->`)
    .replace(/<span class="language-current"[^>]*>[^<]*<\/span>/, `<span class="language-current" lang="${lang}">${languages[lang]}</span>`)
    .replace(/<!-- news-section:start -->[\s\S]*?<!-- news-section:end -->/, () => `<!-- news-section:start -->
    <section id="news" class="section homepage-news" aria-labelledby="news-title">
      <div class="wrap">
        <h2 id="news-title">${newsTitle}</h2>
        <div id="homepage-news-items" data-news-error="${newsError}" aria-live="polite">
          <p>${newsLoading}</p>
        </div>
      </div>
    </section>
    <!-- news-section:end -->`)
    .replace(/<!-- services:start -->[\s\S]*?<!-- services:end -->/, () => `<!-- services:start -->\n          ${cards}\n          <!-- services:end -->`)
    .replace(/(href|src|action)="(assets\/|forms\/)/g, `$1="${assetPrefix}$2`);
}

function renderService(lang, slug, service) {
  const [heading, description, ...paragraphs] = service[lang];
  const url = origin + serviceRoute(lang, slug);
  const home = pages[lang][0];
  const title = heading + ' | SK Law';
  const labels = {
    ka: ['ყველა მომსახურება', 'კონსულტაციის დაგეგმვა', 'სხვა მომსახურება'],
    en: ['All services', 'Arrange a consultation', 'Other services'],
    ru: ['Все услуги', 'Записаться на консультацию', 'Другие услуги']
  }[lang];
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${url}">
  ${Object.keys(pages).map(key => `<link rel="alternate" hreflang="${key}" href="${origin + serviceRoute(key, slug)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${origin + serviceRoute('ka', slug)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="SK Law">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <link rel="icon" href="/geo/assets/img/sklaw-favicon.png">
  <link rel="stylesheet" href="/geo/assets/css/home.css">
</head>
<body>
  <header class="site-header">
    <div class="wrap header-layout">
      <a class="brand" href="${home}" aria-label="SK Law"><img src="/geo/assets/img/brand-mark.png" alt="" width="58" height="32"></a>
      <div class="service-language-links">
        ${Object.entries(languages).map(([key, label]) => `<a href="${serviceRoute(key, slug)}" lang="${key}" hreflang="${key}"${key === lang ? ' aria-current="page"' : ''}>${label}</a>`).join('\n        ')}
      </div>
    </div>
  </header>
  <main class="wrap section service-article">
    <a href="${home}#events">← ${labels[0]}</a>
    <h1>${heading}</h1>
    <p class="service-intro">${description}</p>
    ${paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('\n    ')}
    <a class="button primary" href="${home}#contact">${labels[1]}</a>
    <h2>${labels[2]}</h2>
    <ul>
      ${Object.entries(servicePages).filter(([key]) => key !== slug).map(([key, related]) => `<li><a href="${serviceRoute(lang, key)}">${related[lang][0]}</a></li>`).join('\n      ')}
    </ul>
  </main>
</body>
</html>
`;
}

for (const [lang, [, file]] of Object.entries(pages)) {
  write(file, render(lang, lang === 'ka' ? 'geo/' : '../geo/', lang === 'ka' ? '' : '../'));
  for (const [slug, service] of Object.entries(servicePages)) {
    write(serviceRoute(lang, slug).slice(1) + 'index.html', renderService(lang, slug, service));
  }
}
write('geo/index.html', render('ka', '', '../'));
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\nSitemap: ${origin}/news/sitemap.php\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages).flatMap(lang => [pages[lang][0], ...Object.keys(servicePages).map(slug => serviceRoute(lang, slug))]).map(route => `  <url><loc>${origin + route}</loc></url>`).join('\n')}
</urlset>
`);
