const boxes = [
  {
    modalHeader: 'პრაქტიკის სფეროები',
    modalContent: "სახელშეკრულებო სამართალი <br> სანივთო სამართალი <br> საოჯახო და მემკვიდრეობითი სამართალი <br> საკორპორაციო სამართალი <br> საგადასახადო სამართალი <br> ადმინისტრაციული სამართალი <br> შრომითი სამართალი <br> პერსონალურ მონაცემთა დაცვის სამართალი <br> საავტორო და ინტელექტუალური საკუთრების სამართალი <br> საზღვაო სამართალი <br> საავიაციო სამართალი"
  },
  {
    modalHeader: 'საკონსულტაციო მომსახურება', modalContent: 'საკონსულტაციო მომსახურების მიღება შესაძლებელია შემდეგი ფორმით <br> 1. საკონსულტაციო შეხვედრის ორგანიზება ოფისში <br> 2. სატელეფონო კონსულტაცია <br> 3. კონსულტაცია ვიდეო შეხვედრის ფორმატში (whatsapp, viber, zoom და სხვა) <br> 4. კონსულტაცია ელექტრონულ ფოსტაზე კითხვა–პასუხის ფორმით.<br>5. საკითხზე წერილობითი დასკვნის, მოსაზრების ან/და რეკომენდაციებისმომზადება.'
  },
  {
    modalHeader: 'სასამართლო/ადმინისტრაციულ ორგანოებში წარმომადგენლობა',
    modalContent: 'იურიდიული კომპანია გთავაზობთ ყველა ინსტაციის სასამართლოსა და ადმინისტრაციულ ორგანოში წარმომადგენლობას საქართველოს მთელ ტერიტორიაზე. კომპანიაში დანერგილი პრაქტიკით მომსახურების მიწოდება ხდება რამდენიმე ეტაპად: <br> 1) დოკუმენტაციის შესწავლა/ანალიზის საფუძველზე საქმის პერსპექტივის განსაზღვრა. სამოქმედო სტრატეგიის წარდგენა კლიენტისათვის. <br> 2) საქალაქო/რაიონულ სასამართლოში და ადმინისტრაციულ ორგანოებში წარმომადგენლობა. <br> 3) სააპელაციო სასამართლოებში (თბილისი, ქუთაისი) წარმომადგენლობა. <br> 4) უზენაეს სასამართლოში წარმომადგენლობა. კლიენტი იხდის ადვოკატის ჰონორარს შესაბამისი ეტაპისთვის ცალ–ცალკე, რაც ზრდის კლიენტის ფინანსურ ხელმისაწვდომობას ხარისხიან იურიდიულ მომსახურებაზე და არის მეტად ხარჯთეფექტური'
  },
  {
    modalHeader: 'იურიდიული პირების სამართლებრივი მხარდაჭერა',
    modalContent: 'იურიდიული პირების მომსახურება მოიცავს: <br> 1) ზეპირი/წერილობითი ფორმით სამართლებრივი კონსულტაციების გაწევას <br> 2) ხელშეკრულებების მომზადებას <br> 3) დასაქმებული პირების შრომითი ურთიერთობების მართვას <br> 4) ბრძანებების, შინაგანაწესის მომზადებას <br> 5) ბიზნესის რეესტრისათვის საჭირო დოკუმენტაციის მომზადებას/წარდგენას <br> 6) საქმიან შეხვედრებში მონაწილეობას <br> 7) წარმომადგენლობას ადმინისტრაციულ ორგანოებში <br> 8) წარმომადგენლობას სასამართლოებში <br> 9) სხვა სპეციფიკური სამართლებრივი დახმარება, რომლის საჭიროებაც შეიძლება წარმოიშვას კომპანიის საქმიანობიდან გამომდინარე.'
  },
  {
    modalHeader: 'პერსონალური იურისტი',
    modalContent: 'ფიზიკურ პირებს, რომელებიც ჩართულნი არიან კომპანიის წილების, აქციების, სხვა მატერიალური თუ არამატერიალური აქტივების მართვაში და ამ პროცესში საჭიროებენ მუდმივ სამართლებრივ მხარდაჭერას, გთავაზობთ პერსონალური იურისტის მომსახურებას, რაც არის შესაძლებლობა რეალურ დროში მიიღოთ დროული და ეფექტური სამართლებრივი მხარდაჭერა.'
  },
  {
    modalHeader: 'მონაცემთა დაცვის ოფიცერი',
    modalContent: 'გთავაზობთ პერსონალურ მონაცემთა დაცვის ოფიცრის მომსახურებას. პერსონალურ მონაცემთა დაცვის ოფიცრის დანიშვნა/განსაზღვრა კანონით სავალდებულო გახდა შემდეგი ორგანიზაციებისათვის: <br>1) სამედიცინო დაწესებულება: <br> ა) ამბულატორიული დაწესებულებები; (სტომატოლოგიური კლინიკები, პოლიკლინიკები, დიაგნოსტიკის ცენტრები, სარეაბილიტაციო–გამაჯანსაღებელი ცენტრები და სხვა) <br> ბ) სტაციონარული დაწესებულებები;<br> გ) ხანგრძლივი მოვლის დაწესებულებები;<br> დ) შინმოვლის დაწესებულებები/ბინაზე სამედიცინო სერვისის მიმწოდებელი სუბიექტები;<br> ე) ჰოსპისი;<br> ვ) სასწრაფო გადაუდებელი დახმარებისა და სამედიცინო ტრანსპორტირების (რეფერალის) სამსახურები;<br> ზ) დამხმარე სერვისების მიმწოდებელი დაწესებულებები;<br> თ) საზოგადოებრივი ჯანდაცვის ლაბორატორიები.<br> 2) ავიაკომპანიები და აეროპორტები<br> 3) კომერციული ბანკები, მიკროსაფინანსო ორგანიზაციები და საკრედიტო ბიუროები<br> 4) სადაზღვევო ორგანიზაციები<br> 5) ელექტრონული კომუნიკაციის კომპანიები<br> 6) საჯარო დაწესებულებები<br> 7) დამუშავებისთვის პასუხისმგებელი პირი/დამუშავებაზე უფლებამოსილი პირი, რომელიც ამუშავებს დიდი რაოდენობით მონაცემთა სუბიექტების მონაცემებს ან ახორციელებს მათი ქცევის სისტემატურ და მასშტაბურ მონიტორინგს. რას გულისხმობს მონაცემთა სუბიექტების ქცევის სისტემური და მასშტაბური მონიტორინგი:<br> • ინტერნეტ აქტივობის თვალთვალი (ე.წ. „თრექინგი“, სადაც ხდება მონაცემთა სუბიექტის წინასწარი რეგისტრაცია (მომხმარებლის შექმნა/აქტივაცია));<br> • პროფაილინგი ან ქულების მინიჭება რისკების შეფასების მიზნით;<br> • ადრეული აღზრდისა და განათლების ან/და სკოლამდელი აღზრდისა და განათლების დაწესებულების, ზოგადსაგანმანათლებლო დაწესებულების, პროფესიული საგანმანათლებლო დაწესებულების, პროფესიული მომზადების/პროფესიული გადამზადების პროგრამის განხორციელების უფლებამოსილების მქონე იურიდიული პირის, უმაღლესი საგანმანათლებლო დაწესებულების მიერ ბავშვების, მოსწავლეების, პროფესიული სტუდენტების/მსმენელებისა და სტუდენტების ქცევის მონიტორინგი;<br> • პერსონალურ მონაცემებზე დაფუძნებული ქცევითი რეკლამირება;<br> • სხვა აქტივობა, რომელიც შეიძლება შეფასდეს ქცევის სისტემურ და მასშტაბურ მონიტორინგად.'
  },
];


const summaries = [
  'სახელშეკრულებო, საკორპორაციო, საოჯახო და სამართლის სხვა მიმართულებები.',
  'კონსულტაცია ოფისში, ტელეფონით, ვიდეოშეხვედრით ან ელ-ფოსტით.',
  'საქმის ანალიზი და წარმომადგენლობა სასამართლოსა და ადმინისტრაციულ ორგანოებში.',
  'სამართლებრივი კონსულტაცია, ხელშეკრულებები და დახმარება ბიზნესის ყოველდღიურ საქმიანობაში.',
  'მუდმივი სამართლებრივი მხარდაჭერა ფიზიკური პირებისთვის აქტივების მართვისას.',
  'პერსონალურ მონაცემთა დაცვის ოფიცრის მომსახურება ორგანიზაციებისთვის.'
];
const icons = ['briefcase', 'chat-square-text', 'columns', 'building', 'person-check', 'shield-check'];
const dialog = document.querySelector('#service-dialog');
const services = document.querySelector('#box-container');
const languagePicker = document.querySelector('.language-picker');
const languageTrigger = languagePicker.querySelector('summary');
const language = document.documentElement.lang;

function serviceText(index) {
  return serviceTranslations[language]?.[index] ??
    [boxes[index].modalHeader, summaries[index], boxes[index].modalContent];
}

Array.from(services.children).forEach((card, index) => {
  card.style.setProperty('--reveal-delay', `${index % 3 * 65}ms`);
  card.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--light-x', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--light-y', `${event.clientY - bounds.top}px`);
  });
  card.querySelector('button').addEventListener('click', () => {
    const [title, , details] = serviceText(index);
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('.service-detail').innerHTML = details;
    dialog.showModal();
  });
});

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navbar');
const header = nav.closest('.site-header');
const sectionLinks = Array.from(nav.querySelectorAll('a[href^="#"]'), link => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
})).filter(({ section }) => section);

function updateActiveSection() {
  const marker = header.getBoundingClientRect().bottom + 20;
  let activeLink;
  let activeTop = -Infinity;
  for (const { link, section } of sectionLinks) {
    const top = section.getBoundingClientRect().top;
    if (top <= marker && top > activeTop) {
      activeLink = link;
      activeTop = top;
    }
  }
  for (const { link } of sectionLinks) {
    if (link === activeLink) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

let activeSectionFrame = 0;
function scheduleActiveSection() {
  if (activeSectionFrame) return;
  activeSectionFrame = requestAnimationFrame(() => {
    activeSectionFrame = 0;
    updateActiveSection();
  });
}

updateActiveSection();
window.addEventListener('scroll', scheduleActiveSection, { passive: true });
window.addEventListener('resize', scheduleActiveSection);
window.addEventListener('hashchange', scheduleActiveSection);
window.addEventListener('pageshow', scheduleActiveSection);
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});

const contact = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
const submit = contact.querySelector('button[type="submit"]');
contact.addEventListener('submit', async event => {
  event.preventDefault();
  submit.disabled = true;
  status.dataset.state = '';
  setFormState(2);
  try {
    if (location.protocol === 'file:') throw new Error('PHP server required');
    const response = await fetch(contact.action, {
      method: 'POST',
      body: new FormData(contact),
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    });
    const result = await response.text();
    const message = new DOMParser().parseFromString(result, 'text/html').querySelector('.success');
    if (!response.ok || (result.trim() !== 'OK' && !message)) throw new Error('Delivery failed');
    status.dataset.state = 'success';
    setFormState(3);
    contact.reset();
  } catch {
    status.dataset.state = 'error';
    setFormState(4);
  } finally {
    submit.disabled = false;
  }
});

function setFormState(state) {
  status.textContent = state ? interfaceTranslations[language][state] : '';
}

languagePicker.querySelectorAll('[hreflang]').forEach(link => {
  if (location.protocol === 'file:') link.href = link.dataset.localHref;
  link.addEventListener('click', () => {
    link.hash = location.hash;
  });
});
document.addEventListener('click', event => {
  if (!languagePicker.contains(event.target)) languagePicker.open = false;
});
languagePicker.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languagePicker.open) {
    event.stopPropagation();
    languagePicker.open = false;
    languageTrigger.focus();
  }
});

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('section-entered');
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('.about-layout > *, .services-heading, .service-card, .contact > .wrap > h2, .contact-layout > *, .contact .map').forEach(element => {
    observer.observe(element);
  });
}

const hero = document.querySelector('.hero');
const heroMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
hero.addEventListener('pointermove', event => {
  if (!heroMotion.matches || event.pointerType !== 'mouse') return;
  const bounds = hero.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  hero.style.setProperty('--hero-x', `${x * -12}px`);
  hero.style.setProperty('--hero-y', `${y * -10}px`);
});
hero.addEventListener('pointerleave', () => {
  hero.style.removeProperty('--hero-x');
  hero.style.removeProperty('--hero-y');
});

const homepageNews = document.querySelector('#homepage-news-items');
if (homepageNews) {
  const endpoint = new URL('/news/', location.protocol === 'file:' ? 'https://sklaw.ge' : location.origin);
  endpoint.search = new URLSearchParams({ lang: language, view: 'inline' });
  if (location.protocol === 'file:') {
    homepageNews.textContent = homepageNews.dataset.newsError;
  } else {
    fetch(endpoint).then(response => {
      if (!response.ok) throw new Error('News is unavailable');
      return response.text();
    }).then(html => {
      homepageNews.innerHTML = html;
      scheduleActiveSection();
    }).catch(() => {
      homepageNews.textContent = homepageNews.dataset.newsError;
    });
  }
}
