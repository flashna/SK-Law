const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const write = (file, content) => fs.writeFileSync(path.join(root, file), content);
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
  ka: ['/', 'index.html', 'ka_GE', 'იურიდიული ფირმა თბილისში | SK Law', 'SK Law — იურიდიული ფირმა თბილისში. იურიდიული კონსულტაცია, სასამართლოში წარმომადგენლობა და ბიზნესის სამართლებრივი მხარდაჭერა.'],
  en: ['/eng/', 'eng/index.html', 'en_US', 'Law Firm in Tbilisi, Georgia | SK Law', 'SK Law is a Tbilisi law firm providing legal consultations, court representation and business legal support for individuals and companies in Georgia.'],
  ru: ['/rus/', 'rus/index.html', 'ru_RU', 'Юридическая фирма в Тбилиси, Грузия | SK Law', 'SK Law — юридическая фирма в Тбилиси. Консультации, представительство в судах и юридическое сопровождение частных лиц и бизнеса в Грузии.']
};
const languages = { ka: 'ქართული', en: 'English', ru: 'Русский' };
const alternateLinks = Object.entries(pages).map(([lang, [url]]) =>
  `  <link rel="alternate" hreflang="${lang}" href="${origin + url}">`
).concat(`  <link rel="alternate" hreflang="x-default" href="${origin}/">`).join('\n');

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
    return `<article class="service-card">
            <i class="bi bi-${icons[index]}" aria-hidden="true"></i>
            <h3>${escape(name)}</h3>
            <p>${escape(description)}</p>
            <button type="button" aria-label="${escape(name + ' — ' + details)}">${details} <i class="bi bi-arrow-up-right" aria-hidden="true"></i></button>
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

for (const [lang, [, file]] of Object.entries(pages)) {
  write(file, render(lang, lang === 'ka' ? 'geo/' : '../geo/', lang === 'ka' ? '' : '../'));
}
write('geo/index.html', render('ka', '', '../'));
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\nSitemap: ${origin}/news/sitemap.php\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.values(pages).map(([route]) => `  <url><loc>${origin + route}</loc></url>`).join('\n')}
</urlset>
`);
