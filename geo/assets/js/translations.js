const pageTranslations = [
  ['.skip-link', 'Skip to content', 'Перейти к содержанию'],
  ['.brand@aria-label', 'SK Law — Home', 'SK Law — Главная'],
  ['.menu-toggle@aria-label', 'Menu', 'Меню'],
  ['#navbar@aria-label', 'Main navigation', 'Основная навигация'],
  ['#site-language@aria-label', 'Choose language', 'Выбрать язык'],
  ['nav a[href="#about"], #about .eyebrow', 'About us', 'О нас'],
  ['nav a[href="#events"], .hero-actions .secondary', 'Services', 'Услуги'],
  ['nav a[href="#contact"]', 'Contact', 'Контакты'],
  ['.hero .eyebrow', 'Law firm', 'Юридическая фирма'],
  ['.hero h2', 'Always one step ahead', 'Всегда на шаг впереди'],
  ['.hero-description', 'Legal advice and court representation for individuals and businesses in Tbilisi, Georgia.', 'Юридические консультации и представительство в суде для частных лиц и бизнеса в Тбилиси.'],
  ['.hero-actions .primary, .services-heading .button', 'Consultation', 'Консультация'],
  ['.hero-scroll@aria-label', 'About us', 'О нас'],
  ['#about h2', 'Sopio Kurtauli', 'Софио Куртаули'],
  ['.founder-role', 'Founding partner of SK Law', 'Партнёр-основатель SK Law'],
  ['.about-copy', 'SK Law provides results-oriented legal services to individuals and organisations in Georgia. Our team brings years of experience and an established professional reputation to protecting your interests. We build client relationships on trust, mutual respect and collaboration. We help you make informed decisions and stay one step ahead.', 'SK Law оказывает юридические услуги частным лицам и организациям в Грузии. Наша команда обладает многолетним опытом и деловой репутацией и защищает ваши интересы. Мы строим отношения с клиентами на доверии, взаимном уважении и сотрудничестве. Мы помогаем принимать взвешенные решения и оставаться на шаг впереди.'],
  ['.about-photo@alt', 'SK Law office', 'Офис SK Law'],
  ['.services-heading h2', 'Legal services', 'Юридические услуги'],
  ['#contact h2', 'Contact us', 'Свяжитесь с нами'],
  ['.contact-info dt:nth-of-type(1)', 'Address', 'Адрес'],
  ['.contact-info dd:nth-of-type(1)', '1 Luarsab Andronikashvili Street, Tbilisi', 'ул. Луарсаба Андроникашвили, 1, Тбилиси'],
  ['.contact-info dt:nth-of-type(2)', 'Office hours', 'Часы работы'],
  ['.contact-info dd:nth-of-type(2)', 'Monday–Friday, 11:00–19:00', 'Понедельник–пятница, 11:00–19:00'],
  ['.contact-info dt:nth-of-type(3)', 'Phone', 'Телефон'],
  ['.contact-info dt:nth-of-type(4), label:has([name="email"])', 'Email', 'Электронная почта'],
  ['label:has([name="username"])', 'Name', 'Имя'],
  ['label:has([name="subject"])', 'Subject', 'Тема'],
  ['label:has([name="contact_message"])', 'Message', 'Сообщение'],
  ['#contact-form button', 'Send', 'Отправить'],
  ['.map@title', 'SK Law office on the map', 'Офис SK Law на карте'],
  ['footer small', '© SK Law. All rights reserved.', '© SK Law. Все права защищены.'],
  ['.dialog-close@aria-label', 'Close', 'Закрыть']
];

const serviceTranslations = {
  en: [
    ['Practice areas', 'Contract, corporate, family and other areas of law.', 'Contract law, property law, family and inheritance law, corporate law, tax law, administrative law, employment law, personal data protection, copyright and intellectual property, maritime law and aviation law.'],
    ['Legal consultations', 'Advice in person, by phone, on video or by email.', 'Book a meeting at our office or consult by phone, video call or email. We can also prepare a written analysis, opinion or recommendations.'],
    ['Court and administrative representation', 'Case assessment and representation before courts and administrative authorities.', 'We assess the documents and prospects, present a strategy and represent clients before administrative authorities and courts throughout Georgia, including trial courts, the courts of appeal in Tbilisi and Kutaisi, and the Supreme Court. Fees are payable separately for each stage.'],
    ['Legal support for businesses', 'Advice, contracts and support for daily operations.', 'We provide oral and written advice, draft contracts and internal policies, manage employment matters, prepare registry filings, attend business meetings and represent companies before courts and administrative authorities.'],
    ['Personal lawyer', 'Ongoing support for individuals who manage assets.', 'We provide ongoing guidance for individuals who manage company shares, stocks and other tangible or intangible assets.'],
    ['Data protection officer', 'Data protection officer services for organisations.', 'We provide data protection officer services for organisations, including healthcare providers, airlines and airports, financial and insurance institutions, telecom providers and public bodies. Contact us to discuss your organisation’s needs.']
  ],
  ru: [
    ['Области практики', 'Договорное, корпоративное, семейное и другие отрасли права.', 'Договорное и вещное право, семейное и наследственное право, корпоративное, налоговое, административное и трудовое право, защита персональных данных, авторское право и интеллектуальная собственность, морское и авиационное право.'],
    ['Юридические консультации', 'Консультации в офисе, по телефону, видеосвязи или электронной почте.', 'Проводим консультации в офисе, по телефону, видеосвязи и электронной почте. Готовим письменные заключения, мнения и рекомендации.'],
    ['Представительство в судах и административных органах', 'Анализ дела и представительство в судах и административных органах.', 'Изучаем документы, оцениваем перспективы и предлагаем стратегию. Представляем клиентов по всей Грузии в административных органах, судах первой инстанции, апелляционных судах Тбилиси и Кутаиси и Верховном суде. Услуги оплачиваются отдельно за каждый этап.'],
    ['Юридическая поддержка бизнеса', 'Консультации, договоры и сопровождение текущей деятельности.', 'Консультируем устно и письменно, готовим договоры и внутренние документы, сопровождаем трудовые отношения, подаём документы в реестр, участвуем в деловых встречах и представляем компании в судах и административных органах.'],
    ['Персональный юрист', 'Постоянная поддержка частных лиц при управлении активами.', 'Оказываем постоянную юридическую поддержку частным лицам, управляющим долями компаний, акциями и другими материальными и нематериальными активами.'],
    ['Специалист по защите данных', 'Услуги специалиста по защите персональных данных для организаций.', 'Оказываем услуги специалиста по защите данных для организаций, включая медицинские учреждения, авиакомпании, аэропорты, финансовые, страховые и телекоммуникационные компании и государственные учреждения. Свяжитесь с нами, чтобы обсудить потребности вашей организации.']
  ]
};

const interfaceTranslations = {
  ka: ['SK Law — იურიდიული ფირმა', 'ვრცლად', 'იგზავნება…', 'თქვენი შეტყობინება გაიგზავნა.', 'შეტყობინების გაგზავნა ვერ მოხერხდა. მოგვწერეთ info@sklaw.ge-ზე.'],
  en: ['SK Law — Law firm', 'Details', 'Sending…', 'Your message was sent.', 'Could not send your message. Please email info@sklaw.ge.'],
  ru: ['SK Law — Юридическая фирма', 'Подробнее', 'Отправка…', 'Ваше сообщение отправлено.', 'Не удалось отправить сообщение. Напишите нам на info@sklaw.ge.']
};
