// Single source of truth for tariffs. Rendered in three places:
// pricing cards, ProfessionalService JSON-LD offers, and the booking form <select>.

export interface Tariff {
  /** Card heading (visible) */
  title: string;
  /** Price text on the card; `oldPrice` is rendered struck-through before it */
  price: string;
  oldPrice?: string;
  /** Card badge, accent card only */
  badge?: string;
  format: string;
  /** Card description; `descItalic` wraps it in <em> */
  description: string;
  descItalic?: boolean;
  /** Accent card has a filled button, the rest are outlined */
  accent?: boolean;
  /** JSON-LD Offer.itemOffered */
  ld: { name: string; description: string; price: string };
  /** Text and value of the <option> in the booking form */
  formLabel: string;
}

export const tariffs: Tariff[] = [
  {
    title: 'Ознакомительная сессия',
    price: 'Бесплатно',
    badge: 'Рекомендую начать',
    format: 'Онлайн (аудио/видео/чат) • 20 мин',
    description: 'Знакомимся, проясняем запрос — и вы решаете, комфортно ли вам со мной.',
    accent: true,
    ld: {
      name: 'Ознакомительная сессия',
      description: 'Прояснение запроса, знакомство, оценка совместимости',
      price: '0',
    },
    formLabel: 'Ознакомительная сессия (бесплатно)',
  },
  {
    title: 'Индивидуальная онлайн-консультация',
    price: '2 700 ₽',
    oldPrice: '3 000 ₽',
    format: 'Онлайн (аудио/видео) • 55 мин',
    description: '(Специальная цена при записи через сайт — вместо базовых 3 000 ₽)',
    descItalic: true,
    ld: {
      name: 'Индивидуальная онлайн-консультация',
      description:
        'Онлайн-сессия с психологом (аудио/видео), 55 минут. Специальная цена при записи через сайт',
      price: '2700',
    },
    formLabel: 'Онлайн-консультация (2 700 руб. — цена с сайта)',
  },
  {
    title: 'Индивидуальный личный приём',
    price: '3 500 ₽',
    format: 'Очно (Воронеж) • 55 мин',
    description: 'Ул. Платонова 25 / ул. Ключникова 6. Безопасное пространство.',
    ld: {
      name: 'Индивидуальный личный приём',
      description: 'Очная сессия с психологом в Воронеже, 55 минут',
      price: '3500',
    },
    formLabel: 'Очный приём в Воронеже (3 500 руб.)',
  },
  {
    title: 'Парная консультация',
    price: '8 000 ₽',
    format: 'Онлайн (видео) • 70 мин',
    description: 'Работа с парами, находящимися в кризисе или конфликте.',
    ld: {
      name: 'Парная консультация',
      description: 'Работа с парами, находящимися в кризисе или конфликте, 70 минут',
      price: '8000',
    },
    formLabel: 'Парная консультация (8 000 руб.)',
  },
];
