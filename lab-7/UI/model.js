(function (global) {
  'use strict';

  const ORDERS_STORAGE_KEY = 'ais_post_orders_v3';
  const USERS_STORAGE_KEY = 'ais_post_users_v3';

  const DEFAULT_ORDERS = [
    {
      id: '1',
      description: 'Посылка с книгами для Петровой',
      createdAt: new Date('2026-08-03T09:10:00'),
      author: 'Ясинский Кирилл',
      photoLink: 'https://picsum.photos/seed/parcel1/200/150',
      trackNumber: 'RB100000001BY',
      type: 'Посылка',
      status: 'Доставлено',
      weight: 2.4,
      dimensions: '40 × 30 × 20',
      declaredValue: 150,
      cost: 12.5,
      senderName: 'Иванов Иван Иванович',
      senderPhone: '+375 29 123-45-67',
      senderAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      senderIndex: '220000',
      senderEmail: 'ivanov@example.by',
      recipientName: 'Петрова Анна Сергеевна',
      recipientPhone: '+375 29 765-43-21',
      recipientAddress: 'г. Гомель, ул. Советская, 25, кв. 8',
      recipientIndex: '246000',
      recipientEmail: 'petrova@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Гомельское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: true,
      smsNotified: true,
      deliveredAt: new Date('2026-08-05T14:20:00'),
      history: [
        { status: 'Заявка создана', at: new Date('2026-08-03T09:10:00'), actor: 'Иванов Иван Иванович', note: 'Онлайн-оплата подтверждена' },
        { status: 'В пути', at: new Date('2026-08-03T16:40:00'), actor: 'Ясинский Кирилл', note: 'Отправлено из Минского ОПС' },
        { status: 'Готов к выдаче', at: new Date('2026-08-05T09:05:00'), actor: 'Система уведомлений', note: 'Отправлено SMS-уведомление получателю' },
        { status: 'Доставлено', at: new Date('2026-08-05T14:20:00'), actor: 'Новиков Алексей Викторович', note: 'Предварительный звонок выполнен, вручено адресату' }
      ]
    },
    {
      id: '2',
      description: 'Экспресс-доставка документов в Брест',
      createdAt: new Date('2026-08-07T12:40:00'),
      author: 'Соколовский Ян',
      photoLink: 'https://picsum.photos/seed/parcel2/200/150',
      trackNumber: 'RB100000002BY',
      type: 'Экспресс-отправление',
      status: 'В пути',
      weight: 0.4,
      dimensions: '30 × 20 × 5',
      declaredValue: 50,
      cost: 18,
      senderName: 'Сидоров Павел Петрович',
      senderPhone: '+375 33 222-11-00',
      senderAddress: 'г. Минск, пр-т Независимости, 12',
      senderIndex: '220030',
      senderEmail: 'sidorov@example.by',
      recipientName: 'Кузнецова Мария Викторовна',
      recipientPhone: '+375 29 555-33-22',
      recipientAddress: 'г. Брест, ул. Гоголя, 7, кв. 3',
      recipientIndex: '224000',
      recipientEmail: 'kuznetsova@example.by',
      handoverMethod: 'Вызвать курьера',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Брестское отделение',
      courierCalled: false,
      smsNotified: false,
      history: [
        { status: 'Заявка создана', at: new Date('2026-08-07T12:40:00'), actor: 'Сидоров Павел Петрович', note: 'Ожидает забора или доставки' },
        { status: 'В пути', at: new Date('2026-08-08T10:15:00'), actor: 'Ясинский Кирилл', note: 'Направлено в Брестское отделение' }
      ]
    },
    {
      id: '3',
      description: 'Бандероль с документами для отдела кадров',
      createdAt: new Date('2026-08-12T15:25:00'),
      author: 'Смирнова Ольга',
      trackNumber: 'RB100000003BY',
      type: 'Бандероль',
      status: 'Готов к выдаче',
      weight: 0.7,
      dimensions: '35 × 25 × 10',
      declaredValue: 20,
      cost: 7.2,
      senderName: 'ООО «Ромашка»',
      senderPhone: '+375 17 200-10-10',
      senderAddress: 'г. Минск, ул. Кальварийская, 24',
      senderIndex: '220004',
      senderEmail: 'office@romashka.by',
      recipientName: 'Орлова Елена Дмитриевна',
      recipientPhone: '+375 44 777-88-99',
      recipientAddress: 'г. Витебск, ул. Ленина, 18, кв. 42',
      recipientIndex: '210000',
      recipientEmail: 'orlova@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Витебское отделение',
      smsNotified: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-08-12T15:25:00'), actor: 'Смирнова Ольга', note: 'Зарегистрировано и оплачено онлайн' },
        { status: 'В пути', at: new Date('2026-08-13T08:00:00'), actor: 'Ясинский Кирилл', note: 'Отправлено в Витебск' },
        { status: 'Готов к выдаче', at: new Date('2026-08-14T11:30:00'), actor: 'Ясинский Кирилл', note: 'Прибыло в ОПС, отправлено SMS' }
      ]
    },
    {
      id: '4',
      description: 'Письмо с уведомлением о вручении',
      createdAt: new Date('2026-08-18T11:05:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000004BY',
      type: 'Письмо',
      status: 'Заявка создана',
      weight: 0.1,
      dimensions: '22 × 11 × 1',
      declaredValue: 5,
      cost: 3.1,
      senderName: 'Смирнов Алексей Николаевич',
      senderPhone: '+375 25 111-22-33',
      senderAddress: 'г. Могилёв, ул. Первомайская, 5',
      senderIndex: '212000',
      senderEmail: 'smirnov@example.by',
      recipientName: 'Волкова Ирина Олеговна',
      recipientPhone: '+375 29 444-55-66',
      recipientAddress: 'г. Гродно, ул. Советская, 9, кв. 11',
      recipientIndex: '230000',
      recipientEmail: 'volkova@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Гродненское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-08-18T11:05:00'), actor: 'Ясинский Кирилл', note: 'Оформлена электронная заявка' }
      ]
    },
    {
      id: '5',
      description: 'Возврат посылки отправителю после хранения',
      createdAt: new Date('2026-08-21T16:30:00'),
      author: 'Соколовский Ян',
      trackNumber: 'RB100000005BY',
      type: 'Посылка',
      status: 'Возврат отправителю',
      weight: 3.2,
      dimensions: '45 × 35 × 25',
      declaredValue: 200,
      cost: 15.4,
      senderName: 'Морозов Дмитрий Сергеевич',
      senderPhone: '+375 29 321-45-67',
      senderAddress: 'г. Минск, ул. Притыцкого, 44, кв. 15',
      senderIndex: '220017',
      senderEmail: 'morozov@example.by',
      recipientName: 'Фёдоров Кирилл Андреевич',
      recipientPhone: '+375 33 987-65-43',
      recipientAddress: 'г. Барановичи, ул. Комсомольская, 3, кв. 7',
      recipientIndex: '225320',
      recipientEmail: 'fedorov@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Картой через кассу курьера',
      paymentStatus: 'Не оплачено',
      branch: 'Брестское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: true,
      smsNotified: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-08-21T16:30:00'), actor: 'Морозов Дмитрий Сергеевич', note: 'Заявка зарегистрирована' },
        { status: 'Готов к выдаче', at: new Date('2026-08-23T10:00:00'), actor: 'Ясинский Кирилл', note: 'Прибыло в ОПС Барановичи' },
        { status: 'Возврат отправителю', at: new Date('2026-09-23T15:00:00'), actor: 'Новиков Алексей Викторович', note: 'Адресат не принял отправление, оформлен возврат' }
      ]
    },
    {
      id: '6',
      description: 'Посылка с одеждой для магазина',
      createdAt: new Date('2026-08-26T10:00:00'),
      author: 'Смирнова Ольга',
      photoLink: 'https://picsum.photos/seed/parcel6/200/150',
      trackNumber: 'RB100000006BY',
      type: 'Посылка',
      status: 'Доставлено',
      weight: 5.8,
      dimensions: '50 × 40 × 30',
      declaredValue: 300,
      cost: 24.9,
      senderName: 'ИП Ковалёва',
      senderPhone: '+375 29 600-70-80',
      senderAddress: 'г. Минск, ул. Немига, 8',
      senderIndex: '220004',
      senderEmail: 'kovaleva@example.by',
      recipientName: 'ООО «Стиль»',
      recipientPhone: '+375 17 300-20-10',
      recipientAddress: 'г. Гомель, пр-т Ленина, 45',
      recipientIndex: '246000',
      recipientEmail: 'shop@stil.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Гомельское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: true,
      smsNotified: true,
      deliveredAt: new Date('2026-08-28T13:10:00'),
      history: [
        { status: 'Заявка создана', at: new Date('2026-08-26T10:00:00'), actor: 'Смирнова Ольга', note: 'Оплачено онлайн' },
        { status: 'Доставлено', at: new Date('2026-08-28T13:10:00'), actor: 'Новиков Алексей Викторович', note: 'Вручено представителю ООО «Стиль»' }
      ]
    },
    {
      id: '7',
      description: 'Бандероль с образцами продукции',
      createdAt: new Date('2026-09-01T13:20:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000007BY',
      type: 'Бандероль',
      status: 'В пути',
      weight: 1.1,
      dimensions: '38 × 28 × 12',
      declaredValue: 80,
      cost: 8.6,
      senderName: 'ООО «БелТорг»',
      senderPhone: '+375 17 250-30-40',
      senderAddress: 'г. Минск, ул. Тимирязева, 65',
      senderIndex: '220089',
      senderEmail: 'info@beltorg.by',
      recipientName: 'Григорьев Антон Игоревич',
      recipientPhone: '+375 44 123-00-99',
      recipientAddress: 'г. Пинск, ул. Днепровской флотилии, 14',
      recipientIndex: '225710',
      recipientEmail: 'grigoriev@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Брестское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-09-01T13:20:00'), actor: 'Ясинский Кирилл', note: 'Принято в ОПС' },
        { status: 'В пути', at: new Date('2026-09-02T09:00:00'), actor: 'Ясинский Кирилл', note: 'Отправлено в Пинск' }
      ]
    },
    {
      id: '8',
      description: 'Экспресс-отправление с подарком',
      createdAt: new Date('2026-09-05T09:45:00'),
      author: 'Соколовский Ян',
      photoLink: 'https://picsum.photos/seed/parcel8/200/150',
      trackNumber: 'RB100000008BY',
      type: 'Экспресс-отправление',
      status: 'Готов к выдаче',
      weight: 1.3,
      dimensions: '30 × 30 × 20',
      declaredValue: 120,
      cost: 19.5,
      senderName: 'Лебедева Ольга Ивановна',
      senderPhone: '+375 29 888-77-66',
      senderAddress: 'г. Минск, ул. Богдановича, 21, кв. 4',
      senderIndex: '220029',
      senderEmail: 'lebedeva@example.by',
      recipientName: 'Никитин Сергей Павлович',
      recipientPhone: '+375 33 444-22-11',
      recipientAddress: 'г. Молодечно, ул. Вокзальная, 6, кв. 2',
      recipientIndex: '222310',
      recipientEmail: 'nikitin@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Минское отделение',
      smsNotified: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-09-05T09:45:00'), actor: 'Соколовский Ян', note: 'Создана заявка' },
        { status: 'Готов к выдаче', at: new Date('2026-09-06T12:15:00'), actor: 'Ясинский Кирилл', note: 'Ожидает получателя в ОПС Молодечно, SMS отправлено' }
      ]
    },
    {
      id: '9',
      description: 'Письмо в государственное учреждение',
      createdAt: new Date('2026-09-09T17:10:00'),
      author: 'Смирнова Ольга',
      trackNumber: 'RB100000009BY',
      type: 'Письмо',
      status: 'Заявка создана',
      weight: 0.1,
      dimensions: '22 × 11 × 1',
      declaredValue: 5,
      cost: 3.1,
      senderName: 'Андреев Виктор Михайлович',
      senderPhone: '+375 25 555-44-33',
      senderAddress: 'г. Полоцк, ул. Нижне-Покровская, 10',
      senderIndex: '211400',
      senderEmail: 'andreev@example.by',
      recipientName: 'Городской исполнительный комитет',
      recipientPhone: '+375 214 42-00-00',
      recipientAddress: 'г. Полоцк, ул. Толстого, 6',
      recipientIndex: '211400',
      recipientEmail: 'polotsk@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Витебское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-09-09T17:10:00'), actor: 'Смирнова Ольга', note: 'Оформлена электронная заявка' }
      ]
    },
    {
      id: '10',
      description: 'Посылка с бытовой техникой',
      createdAt: new Date('2026-09-14T08:55:00'),
      author: 'Ясинский Кирилл',
      photoLink: 'https://picsum.photos/seed/parcel10/200/150',
      trackNumber: 'RB100000010BY',
      type: 'Посылка',
      status: 'Доставлено',
      weight: 8.5,
      dimensions: '60 × 50 × 40',
      declaredValue: 750,
      cost: 38.7,
      senderName: 'ООО «ТехноМир»',
      senderPhone: '+375 17 400-50-60',
      senderAddress: 'г. Минск, ул. Кульман, 22',
      senderIndex: '220013',
      senderEmail: 'sales@technomir.by',
      recipientName: 'Белов Артём Сергеевич',
      recipientPhone: '+375 29 123-98-76',
      recipientAddress: 'г. Слуцк, ул. Ленина, 33, кв. 18',
      recipientIndex: '223610',
      recipientEmail: 'belov@example.by',
      handoverMethod: 'Вызвать курьера',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Картой через кассу курьера',
      paymentStatus: 'Оплачено',
      fiscalReceiptNo: 'mPOS-2026-0010',
      branch: 'Минское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: true,
      smsNotified: true,
      deliveredAt: new Date('2026-09-16T17:30:00'),
      history: [
        { status: 'Заявка создана', at: new Date('2026-09-14T08:55:00'), actor: 'Ясинский Кирилл', note: 'Заявка оформлена' },
        { status: 'Доставлено', at: new Date('2026-09-16T17:30:00'), actor: 'Новиков Алексей Викторович', note: 'Оплата принята через mPOS, посылка вручена' }
      ]
    },
    {
      id: '11',
      description: 'Возврат бандероли из-за неверного адреса',
      createdAt: new Date('2026-09-19T12:15:00'),
      author: 'Соколовский Ян',
      trackNumber: 'RB100000011BY',
      type: 'Бандероль',
      status: 'Возврат отправителю',
      weight: 0.9,
      dimensions: '35 × 25 × 10',
      declaredValue: 40,
      cost: 7.8,
      senderName: 'ООО «Книжный мир»',
      senderPhone: '+375 17 270-80-90',
      senderAddress: 'г. Минск, пр-т Победителей, 18',
      senderIndex: '220020',
      senderEmail: 'shop@bookworld.by',
      recipientName: 'Захаров Илья Владимирович',
      recipientPhone: '+375 44 654-32-10',
      recipientAddress: 'г. Лида, ул. Советская, 12, кв. 5',
      recipientIndex: '231300',
      recipientEmail: 'zaharov@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Гродненское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-09-19T12:15:00'), actor: 'Соколовский Ян', note: 'Заявка оформлена' },
        { status: 'Возврат отправителю', at: new Date('2026-09-25T10:00:00'), actor: 'Ясинский Кирилл', note: 'Возврат: неверный адрес получателя' }
      ]
    },
    {
      id: '12',
      description: 'Экспресс-доставка договора в офис',
      createdAt: new Date('2026-09-23T14:35:00'),
      author: 'Смирнова Ольга',
      trackNumber: 'RB100000012BY',
      type: 'Экспресс-отправление',
      status: 'В пути',
      weight: 0.3,
      dimensions: '30 × 22 × 3',
      declaredValue: 10,
      cost: 16.2,
      senderName: 'ООО «Право и бизнес»',
      senderPhone: '+375 17 290-11-12',
      senderAddress: 'г. Минск, ул. Мясникова, 4',
      senderIndex: '220030',
      senderEmail: 'office@lawbusiness.by',
      recipientName: 'ООО «Гомельстрой»',
      recipientPhone: '+375 232 55-66-77',
      recipientAddress: 'г. Гомель, ул. Кирова, 50',
      recipientIndex: '246000',
      recipientEmail: 'info@gomelstroy.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Гомельское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-09-23T14:35:00'), actor: 'Смирнова Ольга', note: 'Оплачено онлайн' },
        { status: 'В пути', at: new Date('2026-09-24T09:10:00'), actor: 'Ясинский Кирилл', note: 'Передано в сортировочный центр Гомеля' }
      ]
    },
    {
      id: '13',
      description: 'Посылка с лекарствами',
      createdAt: new Date('2026-09-28T10:50:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000013BY',
      type: 'Посылка',
      status: 'Готов к выдаче',
      weight: 1.7,
      dimensions: '30 × 25 × 15',
      declaredValue: 90,
      cost: 11.3,
      senderName: 'Романова Светлана Петровна',
      senderPhone: '+375 29 333-22-11',
      senderAddress: 'г. Минск, ул. Одоевского, 7, кв. 31',
      senderIndex: '220015',
      senderEmail: 'romanova@example.by',
      recipientName: 'Тихонова Наталья Ивановна',
      recipientPhone: '+375 33 222-99-88',
      recipientAddress: 'г. Бобруйск, ул. Пушкина, 16, кв. 9',
      recipientIndex: '213800',
      recipientEmail: 'tihonova@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Могилёвское отделение',
      smsNotified: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-09-28T10:50:00'), actor: 'Ясинский Кирилл', note: 'Принято в ОПС' },
        { status: 'Готов к выдаче', at: new Date('2026-09-30T09:30:00'), actor: 'Ясинский Кирилл', note: 'Прибыло в Бобруйск, отправлено SMS' }
      ]
    },
    {
      id: '14',
      description: 'Письмо с приглашением на конференцию',
      createdAt: new Date('2026-10-02T16:05:00'),
      author: 'Соколовский Ян',
      trackNumber: 'RB100000014BY',
      type: 'Письмо',
      status: 'Заявка создана',
      weight: 0.1,
      dimensions: '22 × 11 × 1',
      declaredValue: 5,
      cost: 3.1,
      senderName: 'БГУ, факультет прикладной математики',
      senderPhone: '+375 17 209-50-00',
      senderAddress: 'г. Минск, пр-т Независимости, 4',
      senderIndex: '220030',
      senderEmail: 'fpmi@bsu.by',
      recipientName: 'Институт математики НАН Беларуси',
      recipientPhone: '+375 17 284-17-00',
      recipientAddress: 'г. Минск, ул. Сурганова, 11',
      recipientIndex: '220072',
      recipientEmail: 'im@bas-net.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Минское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-10-02T16:05:00'), actor: 'Соколовский Ян', note: 'Зарегистрировано' }
      ]
    },
    {
      id: '15',
      description: 'Посылка с детскими игрушками',
      createdAt: new Date('2026-10-07T09:30:00'),
      author: 'Смирнова Ольга',
      photoLink: 'https://picsum.photos/seed/parcel15/200/150',
      trackNumber: 'RB100000015BY',
      type: 'Посылка',
      status: 'Доставлено',
      weight: 3.6,
      dimensions: '50 × 35 × 30',
      declaredValue: 180,
      cost: 17.4,
      senderName: 'ООО «Детский мир»',
      senderPhone: '+375 17 222-33-44',
      senderAddress: 'г. Минск, ул. Веры Хоружей, 8',
      senderIndex: '220123',
      senderEmail: 'shop@childworld.by',
      recipientName: 'Климова Дарья Алексеевна',
      recipientPhone: '+375 29 777-11-22',
      recipientAddress: 'г. Жлобин, ул. Первомайская, 20, кв. 6',
      recipientIndex: '247210',
      recipientEmail: 'klimova@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Гомельское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: true,
      smsNotified: true,
      deliveredAt: new Date('2026-10-09T15:10:00'),
      history: [
        { status: 'Заявка создана', at: new Date('2026-10-07T09:30:00'), actor: 'Смирнова Ольга', note: 'Оплачено онлайн' },
        { status: 'Доставлено', at: new Date('2026-10-09T15:10:00'), actor: 'Новиков Алексей Викторович', note: 'Вручено получателю' }
      ]
    },
    {
      id: '16',
      description: 'Бандероль с фотографиями',
      createdAt: new Date('2026-10-12T11:45:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000016BY',
      type: 'Бандероль',
      status: 'В пути',
      weight: 0.5,
      dimensions: '35 × 25 × 8',
      declaredValue: 25,
      cost: 6.9,
      senderName: 'Васильев Олег Дмитриевич',
      senderPhone: '+375 44 321-00-11',
      senderAddress: 'г. Минск, ул. Якуба Коласа, 15, кв. 20',
      senderIndex: '220013',
      senderEmail: 'vasiliev@example.by',
      recipientName: 'Мельникова Юлия Сергеевна',
      recipientPhone: '+375 33 600-50-40',
      recipientAddress: 'г. Орша, ул. Мира, 11, кв. 4',
      recipientIndex: '211030',
      recipientEmail: 'melnikova@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Витебское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-10-12T11:45:00'), actor: 'Ясинский Кирилл', note: 'Принято в ОПС' },
        { status: 'В пути', at: new Date('2026-10-13T08:20:00'), actor: 'Ясинский Кирилл', note: 'В пути в Оршу' }
      ]
    },
    {
      id: '17',
      description: 'Экспресс-отправление с ключами',
      createdAt: new Date('2026-10-17T15:20:00'),
      author: 'Соколовский Ян',
      photoLink: 'https://picsum.photos/seed/parcel17/200/150',
      trackNumber: 'RB100000017BY',
      type: 'Экспресс-отправление',
      status: 'Готов к выдаче',
      weight: 0.2,
      dimensions: '25 × 20 × 5',
      declaredValue: 15,
      cost: 14.8,
      senderName: 'Павлов Роман Игоревич',
      senderPhone: '+375 29 456-78-90',
      senderAddress: 'г. Минск, ул. Зыбицкая, 3, кв. 12',
      senderIndex: '220030',
      senderEmail: 'pavlov@example.by',
      recipientName: 'Семёнова Алина Викторовна',
      recipientPhone: '+375 44 987-12-34',
      recipientAddress: 'г. Гомель, ул. Барыкина, 40, кв. 9',
      recipientIndex: '246000',
      recipientEmail: 'semenova@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Картой через кассу курьера',
      paymentStatus: 'Не оплачено',
      branch: 'Гомельское отделение',
      smsNotified: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-10-17T15:20:00'), actor: 'Павлов Роман Игоревич', note: 'Оформлена экспресс-заявка' },
        { status: 'Готов к выдаче', at: new Date('2026-10-18T10:15:00'), actor: 'Ясинский Кирилл', note: 'Доступно для взятия в доставку курьером' }
      ]
    },
    {
      id: '18',
      description: 'Письмо с бухгалтерской документацией',
      createdAt: new Date('2026-10-22T08:40:00'),
      author: 'Смирнова Ольга',
      trackNumber: 'RB100000018BY',
      type: 'Письмо',
      status: 'Заявка создана',
      weight: 0.1,
      dimensions: '22 × 11 × 1',
      declaredValue: 5,
      cost: 3.1,
      senderName: 'ООО «Аудит Плюс»',
      senderPhone: '+375 17 211-22-33',
      senderAddress: 'г. Минск, ул. Комсомольская, 7',
      senderIndex: '220029',
      senderEmail: 'office@auditplus.by',
      recipientName: 'ООО «Логистик Групп»',
      recipientPhone: '+375 17 244-55-66',
      recipientAddress: 'г. Минск, ул. Толстого, 10',
      recipientIndex: '220004',
      recipientEmail: 'info@logistic.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Минское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-10-22T08:40:00'), actor: 'Смирнова Ольга', note: 'Зарегистрировано' }
      ]
    },
    {
      id: '19',
      description: 'Возврат посылки с повреждённой упаковкой',
      createdAt: new Date('2026-10-27T13:55:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000019BY',
      type: 'Посылка',
      status: 'Возврат отправителю',
      weight: 2.2,
      dimensions: '40 × 30 × 20',
      declaredValue: 130,
      cost: 13.6,
      senderName: 'ООО «Домовой»',
      senderPhone: '+375 17 333-44-55',
      senderAddress: 'г. Минск, ул. Ульяновская, 6',
      senderIndex: '220030',
      senderEmail: 'shop@domovoi.by',
      recipientName: 'Егоров Максим Олегович',
      recipientPhone: '+375 29 246-80-13',
      recipientAddress: 'г. Речица, ул. Советская, 28, кв. 3',
      recipientIndex: '247500',
      recipientEmail: 'egorov@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Гомельское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-10-27T13:55:00'), actor: 'Ясинский Кирилл', note: 'Оформлено в Минске' },
        { status: 'Возврат отправителю', at: new Date('2026-10-30T11:20:00'), actor: 'Новиков Алексей Викторович', note: 'Отказ получателя: повреждена упаковка' }
      ]
    },
    {
      id: '20',
      description: 'Посылка с канцелярскими товарами',
      createdAt: new Date('2026-11-01T10:10:00'),
      author: 'Соколовский Ян',
      photoLink: 'https://picsum.photos/seed/parcel20/200/150',
      trackNumber: 'RB100000020BY',
      type: 'Посылка',
      status: 'В пути',
      weight: 4.1,
      dimensions: '50 × 40 × 25',
      declaredValue: 220,
      cost: 20.5,
      senderName: 'ООО «ОфисСнаб»',
      senderPhone: '+375 17 500-60-70',
      senderAddress: 'г. Минск, ул. Ботаническая, 14',
      senderIndex: '220089',
      senderEmail: 'sales@officesnab.by',
      recipientName: 'ООО «Школа будущего»',
      recipientPhone: '+375 232 40-50-60',
      recipientAddress: 'г. Гомель, ул. Интернациональная, 15',
      recipientIndex: '246000',
      recipientEmail: 'school@future.by',
      handoverMethod: 'Вызвать курьера',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Гомельское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: false,
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-01T10:10:00'), actor: 'Соколовский Ян', note: 'Оплачено онлайн' },
        { status: 'В пути', at: new Date('2026-11-02T09:00:00'), actor: 'Новиков Алексей Викторович', note: 'Заказ принят курьером на доставку' }
      ]
    },
    {
      id: '21',
      description: 'Посылка с электроникой и зарядным устройством',
      createdAt: new Date('2026-11-04T14:15:00'),
      author: 'Иванов Иван Иванович',
      trackNumber: 'RB100000021BY',
      type: 'Посылка',
      status: 'Заявка создана',
      weight: 1.4,
      dimensions: '30 × 20 × 15',
      declaredValue: 320,
      cost: 14.2,
      senderName: 'Иванов Иван Иванович',
      senderPhone: '+375 29 123-45-67',
      senderAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      senderIndex: '220000',
      senderEmail: 'ivanov@example.by',
      recipientName: 'Ковалёв Сергей Олегович',
      recipientPhone: '+375 29 312-45-89',
      recipientAddress: 'г. Брест, ул. Московская, 210, кв. 14',
      recipientIndex: '224000',
      recipientEmail: 'kovalev@example.by',
      handoverMethod: 'Вызвать курьера',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Не оплачено',
      branch: 'Брестское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-04T14:15:00'), actor: 'Иванов Иван Иванович', note: 'Ожидает онлайн-оплаты и передачи курьеру' }
      ]
    },
    {
      id: '22',
      description: 'Бандероль с учебниками по алгоритмам',
      createdAt: new Date('2026-11-06T09:40:00'),
      author: 'Иванов Иван Иванович',
      trackNumber: 'RB100000022BY',
      type: 'Бандероль',
      status: 'Готов к выдаче',
      weight: 1.8,
      dimensions: '32 × 24 × 10',
      declaredValue: 75,
      cost: 9.4,
      senderName: 'Иванов Иван Иванович',
      senderPhone: '+375 29 123-45-67',
      senderAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      senderIndex: '220000',
      senderEmail: 'ivanov@example.by',
      recipientName: 'Лазарев Виктор Петрович',
      recipientPhone: '+375 44 801-22-33',
      recipientAddress: 'г. Минск, ул. Академическая, 12, кв. 7',
      recipientIndex: '220072',
      recipientEmail: 'lazarev@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Картой через кассу курьера',
      paymentStatus: 'Не оплачено',
      branch: 'Минское отделение',
      smsNotified: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-06T09:40:00'), actor: 'Иванов Иван Иванович', note: 'Заявка зарегистрирована' },
        { status: 'Готов к выдаче', at: new Date('2026-11-07T11:20:00'), actor: 'Ясинский Кирилл', note: 'Поступило в курьерский узел Минска, отправлено SMS' }
      ]
    },
    {
      id: '23',
      description: 'Экспресс-доставка спортивного инвентаря',
      createdAt: new Date('2026-11-09T11:00:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000023BY',
      type: 'Экспресс-отправление',
      status: 'В пути',
      weight: 3.1,
      dimensions: '55 × 30 × 20',
      declaredValue: 260,
      cost: 22.8,
      senderName: 'ООО «СпортЛайн»',
      senderPhone: '+375 17 280-90-10',
      senderAddress: 'г. Минск, пр-т Дзержинского, 104',
      senderIndex: '220116',
      senderEmail: 'shop@sportline.by',
      recipientName: 'Иванов Иван Иванович',
      recipientPhone: '+375 29 123-45-67',
      recipientAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      recipientIndex: '220000',
      recipientEmail: 'ivanov@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Картой через кассу курьера',
      paymentStatus: 'Не оплачено',
      branch: 'Минское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-09T11:00:00'), actor: 'Ясинский Кирилл', note: 'Отправление принято в ОПС' },
        { status: 'В пути', at: new Date('2026-11-10T09:15:00'), actor: 'Новиков Алексей Викторович', note: 'Включено в маршрутный лист, звонок выполнен' }
      ]
    },
    {
      id: '24',
      description: 'Письмо с договором аренды',
      createdAt: new Date('2026-11-12T13:30:00'),
      author: 'Иванов Иван Иванович',
      trackNumber: 'RB100000024BY',
      type: 'Письмо',
      status: 'Заявка создана',
      weight: 0.2,
      dimensions: '22 × 11 × 1',
      declaredValue: 10,
      cost: 5.5,
      senderName: 'Иванов Иван Иванович',
      senderPhone: '+375 29 123-45-67',
      senderAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      senderIndex: '220000',
      senderEmail: 'ivanov@example.by',
      recipientName: 'Бобров Дмитрий Николаевич',
      recipientPhone: '+375 33 741-85-20',
      recipientAddress: 'г. Минск, ул. Сурганова, 47, кв. 30',
      recipientIndex: '220100',
      recipientEmail: 'bobrov@example.by',
      handoverMethod: 'Вызвать курьера',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Минское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-12T13:30:00'), actor: 'Иванов Иван Иванович', note: 'Требуется забор курьером' }
      ]
    },
    {
      id: '25',
      description: 'Посылка с фотооборудованием',
      createdAt: new Date('2026-11-15T16:20:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000025BY',
      type: 'Посылка',
      status: 'Готов к выдаче',
      weight: 2.9,
      dimensions: '42 × 32 × 22',
      declaredValue: 490,
      cost: 21.6,
      senderName: 'Иванов Иван Иванович',
      senderPhone: '+375 29 123-45-67',
      senderAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      senderIndex: '220000',
      senderEmail: 'ivanov@example.by',
      recipientName: 'Козлова Татьяна Ивановна',
      recipientPhone: '+375 29 612-34-56',
      recipientAddress: 'г. Гомель, ул. Мазурова, 14, кв. 88',
      recipientIndex: '246000',
      recipientEmail: 'kozlova@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Гомельское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: false,
      smsNotified: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-15T16:20:00'), actor: 'Ясинский Кирилл', note: 'Оформлено в ОПС' },
        { status: 'Готов к выдаче', at: new Date('2026-11-17T08:50:00'), actor: 'Новиков Алексей Викторович', note: 'Взято курьером в доставку на текущую смену' }
      ]
    },
    {
      id: '26',
      description: 'Бандероль с печатной продукцией',
      createdAt: new Date('2026-11-18T10:05:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000026BY',
      type: 'Бандероль',
      status: 'Доставлено',
      weight: 0.8,
      dimensions: '34 × 24 × 8',
      declaredValue: 35,
      cost: 7.4,
      senderName: 'ООО «ПолиграфЦентр»',
      senderPhone: '+375 17 265-43-21',
      senderAddress: 'г. Минск, ул. Корженевского, 18',
      senderIndex: '220024',
      senderEmail: 'print@polygraph.by',
      recipientName: 'Иванов Иван Иванович',
      recipientPhone: '+375 29 123-45-67',
      recipientAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      recipientIndex: '220000',
      recipientEmail: 'ivanov@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Минское отделение',
      smsNotified: true,
      deliveredAt: new Date('2026-11-20T16:45:00'),
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-18T10:05:00'), actor: 'Ясинский Кирилл', note: 'Оплачено онлайн' },
        { status: 'Готов к выдаче', at: new Date('2026-11-19T12:00:00'), actor: 'Ясинский Кирилл', note: 'Прибыло в ОПС, отправлено SMS' },
        { status: 'Доставлено', at: new Date('2026-11-20T16:45:00'), actor: 'Ясинский Кирилл', note: 'Выдано получателю в отделении' }
      ]
    },
    {
      id: '27',
      description: 'Посылка с кофе и чаем из магазина',
      createdAt: new Date('2026-11-21T15:10:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000027BY',
      type: 'Посылка',
      status: 'Готов к выдаче',
      weight: 1.5,
      dimensions: '30 × 22 × 18',
      declaredValue: 95,
      cost: 12.1,
      senderName: 'Чайный дом «Аромат»',
      senderPhone: '+375 29 501-02-03',
      senderAddress: 'г. Минск, ул. Немига, 12',
      senderIndex: '220004',
      senderEmail: 'order@aromat.by',
      recipientName: 'Иванов Иван Иванович',
      recipientPhone: '+375 29 123-45-67',
      recipientAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      recipientIndex: '220000',
      recipientEmail: 'ivanov@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Картой через кассу курьера',
      paymentStatus: 'Не оплачено',
      branch: 'Минское отделение',
      smsNotified: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-21T15:10:00'), actor: 'Ясинский Кирилл', note: 'Оформлено' },
        { status: 'Готов к выдаче', at: new Date('2026-11-22T09:40:00'), actor: 'Ясинский Кирилл', note: 'Ожидает курьера для доставки по Минску' }
      ]
    },
    {
      id: '28',
      description: 'Экспресс-доставка документов на подпись',
      createdAt: new Date('2026-11-24T12:00:00'),
      author: 'Иванов Иван Иванович',
      trackNumber: 'RB100000028BY',
      type: 'Экспресс-отправление',
      status: 'В пути',
      weight: 0.3,
      dimensions: '30 × 21 × 3',
      declaredValue: 20,
      cost: 15.8,
      senderName: 'Иванов Иван Иванович',
      senderPhone: '+375 29 123-45-67',
      senderAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      senderIndex: '220000',
      senderEmail: 'ivanov@example.by',
      recipientName: 'ООО «БрестЛогистик»',
      recipientPhone: '+375 162 50-60-70',
      recipientAddress: 'г. Брест, ул. Янки Купалы, 19',
      recipientIndex: '224000',
      recipientEmail: 'office@brestlog.by',
      handoverMethod: 'Вызвать курьера',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Брестское отделение',
      courierName: 'Новиков Алексей Викторович',
      courierCalled: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-24T12:00:00'), actor: 'Иванов Иван Иванович', note: 'Онлайн-оплата подтверждена' },
        { status: 'В пути', at: new Date('2026-11-25T10:15:00'), actor: 'Новиков Алексей Викторович', note: 'Забрано курьером у отправителя' }
      ]
    },
    {
      id: '29',
      description: 'Посылка с новогодним набором посуды',
      createdAt: new Date('2026-11-26T17:45:00'),
      author: 'Иванов Иван Иванович',
      trackNumber: 'RB100000029BY',
      type: 'Посылка',
      status: 'Заявка создана',
      weight: 4.5,
      dimensions: '45 × 40 × 30',
      declaredValue: 180,
      cost: 19.2,
      senderName: 'Иванов Иван Иванович',
      senderPhone: '+375 29 123-45-67',
      senderAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      senderIndex: '220000',
      senderEmail: 'ivanov@example.by',
      recipientName: 'Иванова Мария Сергеевна',
      recipientPhone: '+375 29 888-11-22',
      recipientAddress: 'г. Гомель, ул. Речицкая, 33, кв. 12',
      recipientIndex: '246000',
      recipientEmail: 'ivanova.m@example.by',
      handoverMethod: 'Вызвать курьера',
      deliveryMethod: 'Курьером до двери',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Не оплачено',
      branch: 'Гомельское отделение',
      history: [
        { status: 'Заявка создана', at: new Date('2026-11-26T17:45:00'), actor: 'Иванов Иван Иванович', note: 'Заявка создана, ожидает курьера' }
      ]
    },
    {
      id: '30',
      description: 'Возврат невостребованного заказа из ОПС',
      createdAt: new Date('2026-10-15T11:20:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000030BY',
      type: 'Посылка',
      status: 'Возврат отправителю',
      weight: 2.0,
      dimensions: '38 × 28 × 18',
      declaredValue: 110,
      cost: 13.0,
      senderName: 'Иванов Иван Иванович',
      senderPhone: '+375 29 123-45-67',
      senderAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      senderIndex: '220000',
      senderEmail: 'ivanov@example.by',
      recipientName: 'Титов Павел Сергеевич',
      recipientPhone: '+375 44 510-20-30',
      recipientAddress: 'г. Минск, ул. Притыцкого, 80, кв. 101',
      recipientIndex: '220017',
      recipientEmail: 'titov@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Банковский перевод онлайн',
      paymentStatus: 'Оплачено',
      branch: 'Минское отделение',
      smsNotified: true,
      history: [
        { status: 'Заявка создана', at: new Date('2026-10-15T11:20:00'), actor: 'Ясинский Кирилл', note: 'Оформлено' },
        { status: 'Готов к выдаче', at: new Date('2026-10-16T09:00:00'), actor: 'Ясинский Кирилл', note: 'Прибыло в ОПС, отправлено SMS' },
        { status: 'Возврат отправителю', at: new Date('2026-11-16T18:00:00'), actor: 'Ясинский Кирилл', note: 'Истёк 30-дневный срок хранения' }
      ]
    },
    {
      id: '31',
      description: 'Архивная посылка с печатными материалами (2015)',
      createdAt: new Date('2015-05-10T10:00:00'),
      author: 'Ясинский Кирилл',
      trackNumber: 'RB100000031BY',
      type: 'Посылка',
      status: 'Доставлено',
      weight: 1.9,
      dimensions: '35 × 25 × 15',
      declaredValue: 60,
      cost: 9.0,
      senderName: 'Иванов Иван Иванович',
      senderPhone: '+375 29 123-45-67',
      senderAddress: 'г. Минск, ул. Ленина, 10, кв. 5',
      senderIndex: '220000',
      senderEmail: 'ivanov@example.by',
      recipientName: 'Архивный получатель',
      recipientPhone: '+375 29 100-00-01',
      recipientAddress: 'г. Минск, ул. Кирова, 3',
      recipientIndex: '220030',
      recipientEmail: 'archive@example.by',
      handoverMethod: 'В отделении связи',
      deliveryMethod: 'В отделении связи',
      paymentMethod: 'Наличными при передаче',
      paymentStatus: 'Оплачено',
      branch: 'Минское отделение',
      deliveredAt: new Date('2015-05-12T12:00:00'),
      history: [
        { status: 'Заявка создана', at: new Date('2015-05-10T10:00:00'), actor: 'Ясинский Кирилл', note: 'Архивная запись' },
        { status: 'Доставлено', at: new Date('2015-05-12T12:00:00'), actor: 'Ясинский Кирилл', note: 'Выдано получателю, подлежит очистке через 10 лет' }
      ]
    }
  ];

  const DEFAULT_USERS = [
    {
      id: 'u1',
      name: 'Иванов Иван Иванович',
      email: 'ivanov@example.by',
      phone: '+375 29 123-45-67',
      role: 'Клиент',
      password: 'client123',
      status: 'Активен'
    },
    {
      id: 'u2',
      name: 'Новиков Алексей Викторович',
      email: 'novikov@proton.by',
      phone: '+375 29 222-33-44',
      role: 'Курьер',
      password: 'courier123',
      status: 'Активен'
    },
    {
      id: 'u3',
      name: 'Ясинский Кирилл',
      email: 'yasinsky@proton.by',
      phone: '+375 29 333-44-55',
      role: 'Оператор отделения',
      password: 'operator123',
      status: 'Активен'
    },
    {
      id: 'u4',
      name: 'Соколовский Ян',
      email: 'sokolovsky@proton.by',
      phone: '+375 29 444-55-66',
      role: 'Руководитель',
      password: 'manager123',
      status: 'Активен'
    },
    {
      id: 'u5',
      name: 'Чарльз Миллз Мэнсон',
      email: 'charlie@haha.com',
      phone: '+375 29 999-00-00',
      role: 'Клиент',
      password: 'blocked123',
      status: 'Заблокирован'
    }
  ];

  function cloneHistory(history) {
    if (!Array.isArray(history)) {
      return [];
    }
    return history.map(entry => ({
      status: entry.status,
      at: entry.at instanceof Date ? new Date(entry.at.getTime()) : new Date(entry.at),
      actor: entry.actor || '—',
      note: entry.note || ''
    }));
  }

  function cloneOrder(obj) {
    const copy = { ...obj };
    if (obj.createdAt instanceof Date) {
      copy.createdAt = new Date(obj.createdAt.getTime());
    }
    if (obj.deliveredAt instanceof Date) {
      copy.deliveredAt = new Date(obj.deliveredAt.getTime());
    }
    if (obj.archivedAt instanceof Date) {
      copy.archivedAt = new Date(obj.archivedAt.getTime());
    }
    if (Array.isArray(obj.history)) {
      copy.history = cloneHistory(obj.history);
    }
    return copy;
  }

  function normalizePhone(value) {
    return String(value || '').replace(/[^\d+]/g, '');
  }

  class ObjCollection {
    constructor(objs = [], storageKey = ORDERS_STORAGE_KEY) {
      this._storageKey = storageKey;
      this._seedObjs = Array.isArray(objs) && objs.length > 0 ? objs : DEFAULT_ORDERS;
      this._objs = [];
      if (Array.isArray(objs) && objs.length > 0) {
        objs.forEach(obj => {
          if (this._validateObj(obj) && !this._objs.some(item => item.id === obj.id)) {
            this._objs.push(cloneOrder(obj));
          }
        });
      }
    }

    save() {
      try {
        if (typeof localStorage === 'undefined') {
          return false;
        }
        localStorage.setItem(this._storageKey, JSON.stringify(this._objs));
        return true;
      } catch (err) {
        return false;
      }
    }

    restore() {
      try {
        if (typeof localStorage === 'undefined') {
          this._objs = this._seedObjs.map(cloneOrder);
          return false;
        }
        const raw = localStorage.getItem(this._storageKey);
        if (raw === null) {
          this._objs = [];
          this._seedObjs.forEach(obj => {
            if (this._validateObj(obj) && !this._objs.some(item => item.id === obj.id)) {
              this._objs.push(cloneOrder(obj));
            }
          });
          this.save();
          return true;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
          throw new Error('Invalid orders payload');
        }
        const revived = [];
        parsed.forEach(item => {
          const restored = this._reviveOrder(item);
          if (this._validateObj(restored) && !revived.some(existing => existing.id === restored.id)) {
            revived.push(restored);
          }
        });
        this._objs = revived;
        return true;
      } catch (err) {
        this._objs = this._seedObjs.map(cloneOrder);
        this.save();
        return false;
      }
    }

    getObjs(skip = 0, top = 10, filterConfig = {}) {
      const safeSkip = Number.isInteger(skip) && skip >= 0 ? skip : 0;
      const safeTop = Number.isInteger(top) && top >= 0 ? top : 10;
      const filters = filterConfig && typeof filterConfig === 'object' && !Array.isArray(filterConfig)
        ? filterConfig
        : {};
      const sortField = typeof filters.sortField === 'string' ? filters.sortField : 'createdAt';
      const sortDirection = filters.sortDirection === 'asc' ? 'asc' : 'desc';
      return this._sort(this._filter(this._objs, filters), sortField, sortDirection)
        .slice(safeSkip, safeSkip + safeTop)
        .map(cloneOrder);
    }

    countObjs(filterConfig = {}) {
      const filters = filterConfig && typeof filterConfig === 'object' && !Array.isArray(filterConfig)
        ? filterConfig
        : {};
      return this._filter(this._objs, filters).length;
    }

    getAllRaw() {
      return this._objs.map(cloneOrder);
    }

    getObj(id) {
      if (typeof id !== 'string') {
        return null;
      }
      const obj = this._objs.find(item => item.id === id);
      return obj ? cloneOrder(obj) : null;
    }

    validateObj(obj) {
      return this._validateObj(obj);
    }

    addObj(obj) {
      if (!this._validateObj(obj) || this._objs.some(item => item.id === obj.id)) {
        return false;
      }
      if (obj.trackNumber && this._objs.some(item => item.trackNumber === obj.trackNumber)) {
        return false;
      }
      this._objs.push(cloneOrder(obj));
      this.save();
      return true;
    }

    editObj(id, obj) {
      if (typeof id !== 'string' || !obj || typeof obj !== 'object' || Array.isArray(obj)) {
        return false;
      }
      const index = this._objs.findIndex(item => item.id === id);
      if (index === -1 || ['id', 'author', 'createdAt'].some(field => field in obj)) {
        return false;
      }
      const updated = cloneOrder({ ...this._objs[index], ...obj });
      if (!this._validateObj(updated)) {
        return false;
      }
      this._objs[index] = updated;
      this.save();
      return true;
    }

    removeObj(id) {
      if (typeof id !== 'string') {
        return false;
      }
      const index = this._objs.findIndex(item => item.id === id);
      if (index === -1) {
        return false;
      }
      this._objs.splice(index, 1);
      this.save();
      return true;
    }

    addAll(objs) {
      if (!Array.isArray(objs)) {
        return [];
      }
      const added = [];
      objs.forEach(obj => {
        if (this._validateObj(obj) && !this._objs.some(item => item.id === obj.id)) {
          const cloned = cloneOrder(obj);
          this._objs.push(cloned);
          added.push(cloneOrder(cloned));
        }
      });
      if (added.length > 0) {
        this.save();
      }
      return added;
    }

    clear() {
      this._objs = [];
      this.save();
    }

    size() {
      return this._objs.length;
    }

    generateNextId() {
      const maxId = this._objs.reduce((max, item) => {
        const num = Number.parseInt(item.id, 10);
        return Number.isFinite(num) && num > max ? num : max;
      }, 0);
      return String(maxId + 1);
    }

    generateTrackNumber() {
      let maxNum = 31;
      this._objs.forEach(item => {
        const match = String(item.trackNumber || '').match(/^RB(\d+)BY$/);
        if (match) {
          const num = Number.parseInt(match[1], 10);
          if (Number.isFinite(num) && num > maxNum) {
            maxNum = num;
          }
        }
      });
      let candidateNum = maxNum + 1;
      while (true) {
        const candidate = `RB${String(candidateNum).padStart(9, '0')}BY`;
        if (!this._objs.some(item => item.trackNumber === candidate)) {
          return candidate;
        }
        candidateNum += 1;
      }
    }

    getAnalytics(filterConfig = {}) {
      const { dateFrom, dateTo, branch } = filterConfig || {};
      const list = this._filter(this._objs, {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        branch: branch && branch !== 'Вся организация' ? branch : undefined
      });
      const arrived = list.length;
      const sent = list.filter(o => o.status === 'Доставлено').length;
      const returned = list.filter(o => o.status === 'Возврат отправителю').length;
      const unclaimed = list.filter(o => o.status === 'Готов к выдаче').length;
      const totalCost = list.reduce((sum, o) => sum + (Number.isFinite(o.cost) ? o.cost : 0), 0);

      const monthNames = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
      const bucket = new Map();
      list.forEach(item => {
        if (!(item.createdAt instanceof Date)) {
          return;
        }
        const key = `${item.createdAt.getFullYear()}-${String(item.createdAt.getMonth() + 1).padStart(2, '0')}`;
        const label = `${monthNames[item.createdAt.getMonth()]} ${String(item.createdAt.getFullYear()).slice(-2)}`;
        const prev = bucket.get(key) || { key, label, count: 0 };
        prev.count += 1;
        bucket.set(key, prev);
      });
      const sortedMonths = [...bucket.values()].sort((a, b) => a.key.localeCompare(b.key)).slice(-6);
      const maxCount = Math.max(1, ...sortedMonths.map(m => m.count));
      const months = sortedMonths.map(m => ({
        label: m.label,
        count: m.count,
        percent: Math.max(8, Math.round((m.count / maxCount) * 100))
      }));

      return { arrived, sent, returned, unclaimed, totalCost, months, items: list };
    }

    getExpiredOrders(years = 10, now = new Date()) {
      const cutoff = new Date(now.getTime());
      cutoff.setFullYear(cutoff.getFullYear() - years);
      return this._objs
        .filter(obj => {
          const finished = obj.status === 'Доставлено' || obj.status === 'Возврат отправителю';
          return finished && obj.createdAt instanceof Date && obj.createdAt < cutoff;
        })
        .map(cloneOrder);
    }

    purgeExpired(years = 10, now = new Date()) {
      const cutoff = new Date(now.getTime());
      cutoff.setFullYear(cutoff.getFullYear() - years);
      const before = this._objs.length;
      this._objs = this._objs.filter(obj => {
        const finished = obj.status === 'Доставлено' || obj.status === 'Возврат отправителю';
        return !(finished && obj.createdAt instanceof Date && obj.createdAt < cutoff);
      });
      const removed = before - this._objs.length;
      if (removed > 0) {
        this.save();
      }
      return removed;
    }

    _reviveOrder(raw) {
      if (!raw || typeof raw !== 'object') {
        return null;
      }
      const copy = { ...raw };
      copy.createdAt = raw.createdAt ? new Date(raw.createdAt) : new Date('invalid');
      if (raw.deliveredAt) {
        const d = new Date(raw.deliveredAt);
        if (!Number.isNaN(d.getTime())) {
          copy.deliveredAt = d;
        } else {
          delete copy.deliveredAt;
        }
      }
      if (raw.archivedAt) {
        const a = new Date(raw.archivedAt);
        if (!Number.isNaN(a.getTime())) {
          copy.archivedAt = a;
        } else {
          delete copy.archivedAt;
        }
      }
      if (Array.isArray(raw.history)) {
        copy.history = raw.history.map(entry => ({
          status: String(entry.status || ''),
          at: entry.at ? new Date(entry.at) : new Date(copy.createdAt.getTime()),
          actor: String(entry.actor || '—'),
          note: String(entry.note || '')
        }));
      }
      return copy;
    }

    _validateObj(obj) {
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
        return false;
      }
      if (typeof obj.id !== 'string' || obj.id.trim() === '') {
        return false;
      }
      if (typeof obj.description !== 'string' || obj.description.trim() === '' || obj.description.length >= 200) {
        return false;
      }
      if (Object.prototype.toString.call(obj.createdAt) !== '[object Date]' || Number.isNaN(obj.createdAt.getTime())) {
        return false;
      }
      if (typeof obj.author !== 'string' || obj.author.trim() === '') {
        return false;
      }
      if (obj.photoLink !== undefined && typeof obj.photoLink !== 'string') {
        return false;
      }
      const requiredIfPresentNonEmpty = [
        'trackNumber',
        'type',
        'status',
        'senderName',
        'senderPhone',
        'senderAddress',
        'senderIndex',
        'senderEmail',
        'recipientName',
        'recipientPhone',
        'recipientAddress',
        'recipientIndex',
        'recipientEmail',
        'dimensions',
        'deliveryMethod',
        'handoverMethod',
        'paymentMethod',
        'paymentStatus',
        'branch'
      ];
      for (const field of requiredIfPresentNonEmpty) {
        if (obj[field] !== undefined && (typeof obj[field] !== 'string' || obj[field].trim() === '')) {
          return false;
        }
      }
      const optionalStrings = ['courierName', 'fiscalReceiptNo', 'courierComment'];
      for (const field of optionalStrings) {
        if (obj[field] !== undefined && obj[field] !== null && typeof obj[field] !== 'string') {
          return false;
        }
      }
      const numberFields = ['weight', 'declaredValue', 'cost'];
      for (const field of numberFields) {
        if (obj[field] !== undefined && (!Number.isFinite(obj[field]) || obj[field] < 0)) {
          return false;
        }
      }
      return true;
    }

    _filter(objs, filters) {
      const ignored = [
        'sortField',
        'sortDirection',
        'dateFrom',
        'dateTo',
        'clientUser',
        'courierScope',
        'courierNameFilter'
      ];
      const entries = Object.entries(filters).filter(([field, value]) => {
        return !ignored.includes(field) && value !== undefined && value !== null && value !== '';
      });

      return objs.filter(obj => {
        if (filters.dateFrom) {
          const key = this._dateKey(obj.createdAt);
          if (key < String(filters.dateFrom).slice(0, 10)) {
            return false;
          }
        }
        if (filters.dateTo) {
          const key = this._dateKey(obj.createdAt);
          if (key > String(filters.dateTo).slice(0, 10)) {
            return false;
          }
        }
        if (filters.clientUser) {
          const u = filters.clientUser;
          const uName = String(u.name || '').trim().toLowerCase();
          const uEmail = String(u.email || '').trim().toLowerCase();
          const matchesClient =
            String(obj.author || '').trim().toLowerCase() === uName ||
            String(obj.senderName || '').trim().toLowerCase() === uName ||
            String(obj.recipientName || '').trim().toLowerCase() === uName ||
            (uEmail && (
              String(obj.senderEmail || '').trim().toLowerCase() === uEmail ||
              String(obj.recipientEmail || '').trim().toLowerCase() === uEmail
            ));
          if (!matchesClient) {
            return false;
          }
        }
        if (filters.courierScope) {
          const isCourierOrder =
            obj.deliveryMethod === 'Курьером до двери' ||
            obj.handoverMethod === 'Вызвать курьера';
          if (!isCourierOrder) {
            return false;
          }
          const cName = String(filters.courierNameFilter || '').trim();
          const activeStatuses = ['Заявка создана', 'В пути', 'Готов к выдаче'];
          const isAvailableForCourier =
            !obj.courierName &&
            (
              (obj.handoverMethod === 'Вызвать курьера' && obj.status === 'Заявка создана') ||
              (obj.deliveryMethod === 'Курьером до двери' && (obj.status === 'В пути' || obj.status === 'Готов к выдаче'))
            );
          if (filters.courierScope === 'available') {
            if (!isAvailableForCourier) {
              return false;
            }
          } else if (filters.courierScope === 'mine') {
            if (obj.courierName !== cName || !activeStatuses.includes(obj.status)) {
              return false;
            }
          } else if (filters.courierScope === 'completed') {
            if (obj.courierName !== cName || (obj.status !== 'Доставлено' && obj.status !== 'Возврат отправителю')) {
              return false;
            }
          } else if (filters.courierScope === 'all_courier') {
            if (!isAvailableForCourier && obj.courierName !== cName) {
              return false;
            }
          }
        }
        return entries.every(([field, value]) => {
          const objValue = obj[field];
          if (objValue === undefined) {
            return false;
          }
          if (objValue instanceof Date) {
            return this._dateKey(objValue) === this._filterDateKey(value);
          }
          if (typeof objValue === 'number') {
            return objValue === Number(value);
          }
          return String(objValue).toLowerCase().includes(String(value).toLowerCase());
        });
      });
    }

    _sort(objs, field, direction) {
      const factor = direction === 'asc' ? 1 : -1;
      return objs.slice().sort((a, b) => {
        const aValue = a[field] instanceof Date ? a[field].getTime() : a[field];
        const bValue = b[field] instanceof Date ? b[field].getTime() : b[field];
        if (aValue === undefined && bValue === undefined) {
          return 0;
        }
        if (aValue === undefined) {
          return 1;
        }
        if (bValue === undefined) {
          return -1;
        }
        if (aValue < bValue) {
          return -1 * factor;
        }
        if (aValue > bValue) {
          return 1 * factor;
        }
        return 0;
      });
    }

    _dateKey(date) {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      return `${date.getFullYear()}-${month}-${day}`;
    }

    _filterDateKey(value) {
      if (value instanceof Date) {
        return this._dateKey(value);
      }
      const text = String(value);
      const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return match ? text : this._dateKey(new Date(text));
    }
  }

  class UserCollection {
    constructor(users = DEFAULT_USERS, storageKey = USERS_STORAGE_KEY) {
      this._storageKey = storageKey;
      this._seedUsers = Array.isArray(users) && users.length > 0 ? users : DEFAULT_USERS;
      this._users = [];
    }

    save() {
      try {
        if (typeof localStorage === 'undefined') {
          return false;
        }
        localStorage.setItem(this._storageKey, JSON.stringify(this._users));
        return true;
      } catch (err) {
        return false;
      }
    }

    restore() {
      try {
        if (typeof localStorage === 'undefined') {
          this._users = this._seedUsers.map(u => ({ ...u }));
          return false;
        }
        const raw = localStorage.getItem(this._storageKey);
        if (raw === null) {
          this._users = this._seedUsers.map(u => ({ ...u }));
          this.save();
          return true;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
          throw new Error('Invalid users payload');
        }
        this._users = parsed.filter(u => this._validateUser(u)).map(u => ({ ...u }));
        return true;
      } catch (err) {
        this._users = this._seedUsers.map(u => ({ ...u }));
        this.save();
        return false;
      }
    }

    getUsers() {
      return this._users.map(u => ({ ...u }));
    }

    getUserById(id) {
      const found = this._users.find(u => u.id === id);
      return found ? { ...found } : null;
    }

    authenticate(login, password) {
      const cleanLogin = String(login || '').trim().toLowerCase();
      const cleanPhone = normalizePhone(login);
      const user = this._users.find(u => {
        const emailMatch = String(u.email || '').trim().toLowerCase() === cleanLogin;
        const phoneMatch = cleanPhone.length >= 7 && normalizePhone(u.phone) === cleanPhone;
        return emailMatch || phoneMatch;
      });
      if (!user || user.password !== String(password || '')) {
        return { ok: false, error: 'Неверный логин (e-mail/телефон) или пароль.' };
      }
      if (user.status === 'Заблокирован') {
        return { ok: false, error: 'Учётная запись заблокирована. Обратитесь к руководителю.' };
      }
      return { ok: true, user: { ...user } };
    }

    addUser(data) {
      if (!data || typeof data !== 'object') {
        return { ok: false, error: 'Некорректные данные пользователя.' };
      }
      const nextId = `u${this._users.reduce((max, u) => {
        const n = Number.parseInt(String(u.id).replace(/\D/g, ''), 10);
        return Number.isFinite(n) && n > max ? n : max;
      }, 0) + 1}`;
      const candidate = {
        id: nextId,
        name: String(data.name || '').trim(),
        email: String(data.email || '').trim().toLowerCase(),
        phone: String(data.phone || '').trim(),
        role: String(data.role || 'Клиент'),
        password: String(data.password || ''),
        status: data.status === 'Заблокирован' ? 'Заблокирован' : 'Активен'
      };
      if (!this._validateUser(candidate)) {
        return { ok: false, error: 'Заполните ФИО, корректный e-mail, роль и пароль (минимум 8 символов).' };
      }
      if (this._users.some(u => u.email.toLowerCase() === candidate.email)) {
        return { ok: false, error: 'Пользователь с таким e-mail уже существует.' };
      }
      this._users.push(candidate);
      this.save();
      return { ok: true, user: { ...candidate } };
    }

    editUser(id, data) {
      const idx = this._users.findIndex(u => u.id === id);
      if (idx === -1 || !data || typeof data !== 'object') {
        return { ok: false, error: 'Пользователь не найден.' };
      }
      const prev = this._users[idx];
      const nextEmail = String(data.email !== undefined ? data.email : prev.email).trim().toLowerCase();
      if (this._users.some(u => u.id !== id && u.email.toLowerCase() === nextEmail)) {
        return { ok: false, error: 'Другой пользователь уже использует этот e-mail.' };
      }
      const updated = {
        ...prev,
        name: String(data.name !== undefined ? data.name : prev.name).trim(),
        email: nextEmail,
        phone: String(data.phone !== undefined ? data.phone : prev.phone || '').trim(),
        role: String(data.role !== undefined ? data.role : prev.role),
        password: data.password ? String(data.password) : prev.password,
        status: data.status !== undefined ? data.status : prev.status
      };
      if (!this._validateUser(updated)) {
        return { ok: false, error: 'Проверьте ФИО, e-mail и пароль (минимум 8 символов).' };
      }
      this._users[idx] = updated;
      this.save();
      return { ok: true, user: { ...updated } };
    }

    toggleStatus(id) {
      const idx = this._users.findIndex(u => u.id === id);
      if (idx === -1) {
        return false;
      }
      this._users[idx].status = this._users[idx].status === 'Активен' ? 'Заблокирован' : 'Активен';
      this.save();
      return true;
    }

    removeUser(id) {
      const idx = this._users.findIndex(u => u.id === id);
      if (idx === -1) {
        return false;
      }
      this._users.splice(idx, 1);
      this.save();
      return true;
    }

    _validateUser(u) {
      const allowedRoles = ['Клиент', 'Оператор отделения', 'Курьер', 'Руководитель'];
      const allowedStatuses = ['Активен', 'Заблокирован'];
      if (!u || typeof u !== 'object') {
        return false;
      }
      if (typeof u.id !== 'string' || u.id.trim() === '') {
        return false;
      }
      if (typeof u.name !== 'string' || u.name.trim().length < 2) {
        return false;
      }
      if (typeof u.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.email.trim())) {
        return false;
      }
      if (!allowedRoles.includes(u.role)) {
        return false;
      }
      if (typeof u.password !== 'string' || u.password.length < 8) {
        return false;
      }
      if (!allowedStatuses.includes(u.status)) {
        return false;
      }
      return true;
    }
  }

  global.ObjCollection = ObjCollection;
  global.UserCollection = UserCollection;
})(typeof window !== 'undefined' ? window : globalThis);
