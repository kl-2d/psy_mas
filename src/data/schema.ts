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
  "name": "Психолог Анастасия Мацульская",
  "description": "Практикующий психолог, гештальт-терапевт. Индивидуальная и парная терапия онлайн и очно в Воронеже. Работа с тревожностью, самооценкой, выгоранием, токсичными отношениями.",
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
  "name": "Анастасия Мацульская",
  "jobTitle": "Психолог, гештальт-терапевт",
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
    "https://profi.ru/profile/MatsulskayaAV2/"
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
