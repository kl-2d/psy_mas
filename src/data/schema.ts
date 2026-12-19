// JSON-LD builders. Offers and FAQ are generated from the shared data modules
// so prices/answers can never drift between visible text and structured data.
import { tariffs, type Tariff } from './pricing';
import { faq } from './faq';

const offer = (t: Tariff) => ({
  '@type': 'Offer',
  itemOffered: {
    '@type': 'Service',
    name: t.ld.name,
    description: t.ld.description,
  },
  price: t.ld.price,
  priceCurrency: 'RUB',
});

export const professionalServiceLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": "https://matsulskaya.ru/#practice",
  "name": "Психолог Анастасия Мацульская",
  "description": "Практикующий психолог, гештальт-терапевт. Индивидуальная и парная терапия онлайн для русскоязычных клиентов из любой страны и очно в Воронеже. Работа с тревожностью, самооценкой, выгоранием, отношениями, пищевым поведением (эмоциональное и компульсивное переедание).",
  // Online clients come from anywhere; in-person sessions only in Voronezh.
  "areaServed": ["Воронеж", "Весь мир (онлайн, на русском языке)"],
  "employee": { "@id": "https://matsulskaya.ru/#person" },
  "url": "https://matsulskaya.ru/",
  "image": "https://matsulskaya.ru/src/main.jpeg",
  "priceRange": "₽₽",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Воронеж",
    "addressRegion": "Воронежская область",
    "addressCountry": "RU",
    "streetAddress": "ул. Платонова 25"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": "51.6754966",
    "longitude": "39.2088823"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Услуги психолога",
    "itemListElement": tariffs.map(offer)
  }
};

export const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://matsulskaya.ru/#person",
  "name": "Анастасия Мацульская",
  "jobTitle": "Психолог, гештальт-терапевт",
  "worksFor": { "@id": "https://matsulskaya.ru/#practice" },
  "knowsLanguage": "ru",
  // Topics assistants/search can match a query against (mirrors the site's sections).
  "knowsAbout": [
    "Гештальт-терапия",
    "Психология пищевого поведения",
    "Эмоциональное и компульсивное переедание",
    "Тревожность",
    "Эмоциональное выгорание",
    "Самооценка",
    "Отношения и личные границы",
    "Работа с парами",
    "Метафорические ассоциативные карты"
  ],
  "alumniOf": { "@type": "EducationalOrganization", "name": "Московский Гештальт Институт" },
  "hasCredential": [
    { "@type": "EducationalOccupationalCredential", "credentialCategory": "Диплом о профессиональной переподготовке", "name": "Консультативная психология, 1610 часов" },
    { "@type": "EducationalOccupationalCredential", "credentialCategory": "Диплом о профессиональной переподготовке", "name": "Психология, 504 часа" },
    { "@type": "EducationalOccupationalCredential", "credentialCategory": "Сертификат", "name": "Гештальт-терапия, 1-я ступень МГИ, 180 часов" },
    { "@type": "EducationalOccupationalCredential", "credentialCategory": "Сертификат", "name": "Психология пищевого поведения, 140 часов" },
    { "@type": "EducationalOccupationalCredential", "credentialCategory": "Сертификат", "name": "Психоанализ в работе гештальт-терапевта, 140 часов" },
    { "@type": "EducationalOccupationalCredential", "credentialCategory": "Удостоверение о повышении квалификации", "name": "Сексология в психологическом консультировании, 144 часа" }
  ],
  "url": "https://matsulskaya.ru/",
  "image": "https://matsulskaya.ru/src/main.jpeg",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Воронеж",
    "addressCountry": "RU"
  },
  "sameAs": [
    "https://t.me/Nastypsy",
    "https://vk.com/avadimovna",
    "https://www.b17.ru/maculskaya/",
    "https://psy-chat.ru/therapist/anastasija-maculskaja",
    "https://profi.ru/profile/MatsulskayaAV2/",
    "https://uslugi.yandex.ru/profile/AnastasiyaMaculskaya-2335362"
  ]
};

export const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({
    '@type': 'Question',
    name: f.ldQuestion,
    acceptedAnswer: { '@type': 'Answer', text: f.ldAnswer },
  })),
};
