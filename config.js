// Все данные барбершопа — в одном месте. Учебный проект: адрес, мастера и цены условные.
window.BARBER = {
  name: "Устат",
  city: "Ош",
  address: "Ош, ул. Ленина, 1",           // пример адреса
  mapQuery: "Osh, Kyrgyzstan",
  hours: "Каждый день · 10:00–21:00",
  open: 10, close: 21,                      // часы работы для записи
  slotMinutes: 30,
  whatsapp: "",                             // для настоящего барбершопа: 996XXXXXXXXX
  currency: "сом",
  services: [
    { id: "classic", group: "Стрижки", name: "Мужская стрижка", time: 60, price: 600, note: "Ножницы и машинка, мытьё головы, укладка" },
    { id: "fade", group: "Стрижки", name: "Фейд", time: 60, price: 700, note: "Плавный переход от кожи, чёткий контур" },
    { id: "buzz", group: "Стрижки", name: "Стрижка машинкой", time: 30, price: 350, note: "Одна или две насадки" },
    { id: "kids", group: "Стрижки", name: "Детская стрижка", time: 45, price: 450, note: "Для мальчиков до 12 лет" },
    { id: "beard", group: "Борода", name: "Оформление бороды", time: 30, price: 400, note: "Форма, контур, горячее полотенце" },
    { id: "shave", group: "Борода", name: "Королевское бритьё", time: 45, price: 600, note: "Опасная бритва, распаривание, уход" },
    { id: "combo", group: "Комплексы", name: "Стрижка + борода", time: 90, price: 1000, note: "Любая стрижка и оформление бороды" },
    { id: "family", group: "Комплексы", name: "Отец + сын", time: 90, price: 950, note: "Две стрижки подряд у одного мастера" }
  ],
  masters: [
    { id: "bakyt", name: "Бакыт", role: "Фейды и короткие стрижки", photo: "assets/img/master-1.webp" },
    { id: "nurlan", name: "Нурлан", role: "Классика и работа ножницами", photo: "assets/img/master-2.webp" },
    { id: "azamat", name: "Азамат", role: "Борода и бритьё", photo: "assets/img/master-3.webp" }
  ],
  works: [
    { photo: "assets/img/work-1.webp", title: "Фейд с пробором" },
    { photo: "assets/img/work-2.webp", title: "Машинка, переход" },
    { photo: "assets/img/work-3.webp", title: "Работа ножницами" },
    { photo: "assets/img/work-4.webp", title: "Оформление бороды" },
    { photo: "assets/img/work-5.webp", title: "Классика" },
    { photo: "assets/img/work-6.webp", title: "Укладка и борода" }
  ]
};
