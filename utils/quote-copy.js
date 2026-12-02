// Texts and helpers of customer order requests: the customer's request page,
// their list of requests and the company's inbox. No imports: tests load this
// file directly.

const copy = {
  hy: {
    nav: {
      create: 'Նոր հայտ',
      requests: 'Իմ հայտերը',
      profile: 'Պրոֆիլ',
      logout: 'Ելք',
    },
    statuses: {
      draft: 'Սևագիր',
      submitted: 'Դիտարկվում է',
      quoted: 'Առաջարկ կա',
      accepted: 'Ընդունված',
      declined: 'Մերժել եք',
      rejected: 'Մերժված',
      cancelled: 'Չեղարկված',
    },
    staffStatuses: {
      all: 'Բոլորը',
      submitted: 'Նոր',
      quoted: 'Պատասխանված',
      accepted: 'Ընդունված',
      declined: 'Հաճախորդը մերժեց',
      rejected: 'Մերժված',
      cancelled: 'Չեղարկված',
    },
    services: {
      DXF: 'Լազերային կտրում (թիթեղ)',
      IQS: 'Խողովակի լազերային կտրում',
      DLD: 'Ծռում',
      POWDER: 'Փոշեներկում',
      WELD: 'Զոդում',
      ROLL: 'Վալցում',
    },
    reasons: {
      disabled: 'Ավտոմատ գնագոյացումն անջատված է։ Գինը կհաշվի մենեջերը։',
      drawing:
        'Ավտոմատ գինը հաշվվում է DXF գծագրով։ Այս ֆայլի գինը կհաշվի մենեջերը։',
      material: 'Ընտրեք նյութն ու հաստությունը ցանկից՝ գինը տեսնելու համար։',
      typed:
        'Ցանկում չեղած նյութի գինը կհաշվի մենեջերը։ Եթե նյութը ցանկում կա, ընտրեք այն՝ գինն անմիջապես տեսնելու համար։',
      service: 'Զոդումը, վալցումը և խողովակների կտրումը գնահատում է մենեջերը։',
      bends: 'Նշեք ծռումների քանակը։',
      open: 'Գծագրում կա չփակված եզրագիծ, ուստի ավտոմատ գին չի հաշվվում։ Ստուգեք գծագիրը, կամ գինը կհաշվի մենեջերը։',
    },
    create: {
      title: 'Նոր հայտ',
      lead: 'Վերբեռնեք գծագրերը, ընտրեք նյութը, հաստությունը և ծառայությունները։ Եթե ընտրված տարբերակի համար հասանելի է ավտոմատ հաշվարկ, կտեսնեք նախնական գինը։ Մյուս դեպքերում գինը կհաշվի մենեջերը։',
      drop: 'Քաշեք ֆայլերն այստեղ',
      or: 'կամ',
      browse: 'Ընտրել ֆայլեր',
      formats: (mb, max) =>
        `DXF, DWG, STEP, IGES, SolidWorks, PDF, նկար · մինչև ${mb} ՄԲ · մինչև ${max} ֆայլ`,
      privacy: 'Ձեր գծագրերը տեսնում են միայն ընկերության պատասխանատուները։',
      uploading: 'Վերբեռնվում է…',
      uploadFailed: (name) => `Չհաջողվեց վերբեռնել «${name}»-ը։`,
      tooMany: (max) =>
        `Մեկ հայտում կարելի է ավելացնել առավելագույնը ${max} ֆայլ։`,
      empty: 'Դեռ ֆայլ չկա։ Սկսեք գծագրերից։',
      material: 'Նյութ',
      otherMaterial: 'Այլ նյութ',
      materialPlaceholder: 'Օր.՝ Սև պողպատ St37',
      thickness: 'Հաստություն, մմ',
      chooseMaterial: 'Ընտրեք նյութը',
      chooseThickness: 'Ընտրեք հաստությունը',
      quantity: 'Քանակ',
      services: 'Ծառայություններ',
      bends: 'Ծռումներ մեկ մասում',
      bendsFound: (n) => `գծագրում՝ ${n}`,
      paint: 'RAL գույն',
      paintPlaceholder: 'Օր.՝ RAL 9005',
      primer: 'Գրունտ ներկելուց առաջ',
      note: 'Նշում',
      notePlaceholder: 'Լրացուցիչ պահանջներ',
      view: 'Դիտել',
      remove: 'Հեռացնել',
      size: 'Չափսեր',
      cut: 'Կտրում',
      pierces: 'Ծակումներ',
      openOutlines: 'Չփակված եզրագծեր',
      weight: 'Քաշ',
      notMeasured: 'Գծագիրը չհաջողվեց չափել։ Գինը կհաշվի մենեջերը։',
      unit: 'հատը',
      line: 'Ընդամենը',
      breaks: 'Գինը՝ ըստ քանակի',
      fromQty: (n) => `${n}+ հատ`,
      saving: 'Պահպանվում է…',
      saveFailed: 'Փոփոխությունը չպահպանվեց։ Կրկին փորձեք։',
      summary: 'Ամփոփում',
      parts: (n) => `${n} մաս`,
      pieces: (n) => `${n} հատ`,
      estimate: 'Նախնական գին',
      partial: 'Գինը մասնակի է. որոշ մասեր կգնահատի մենեջերը։',
      setupFee: 'Պատրաստման վճար',
      minimum: 'Կիրառվել է պատվերի նվազագույն գումարը։',
      vatIncluded: 'Ներառյալ ԱԱՀ',
      vatExcluded: 'Առանց ԱԱՀ',
      final: 'Վերջնական գինը և ժամկետը կհաստատի մենեջերը։',
      send: 'Ուղարկել հայտը',
      sendTitle: 'Ուղարկել հայտը',
      projectName: 'Նախագծի անվանում',
      comment: 'Մեկնաբանություն',
      desiredDate: 'Ցանկալի ժամկետ',
      phone: 'Հեռախոս',
      cancel: 'Չեղարկել',
      confirm: 'Ուղարկել',
      sending: 'Ուղարկվում է…',
      sent: 'Հայտն ուղարկված է։ Պատասխանը կտեսնեք «Իմ հայտերը» բաժնում և ծանուցումներում։',
      sendFailed: 'Հայտը չուղարկվեց։ Կրկին փորձեք։',
      loadFailed: 'Չհաջողվեց բեռնել էջը։',
      retry: 'Կրկին փորձել',
      close: 'Փակել',
    },
    list: {
      title: 'Իմ հայտերը',
      empty: 'Դեռ հայտ չեք ուղարկել։',
      create: 'Նոր հայտ',
      number: 'Հայտ',
      sentAt: 'Ուղարկված',
      parts: 'Մասեր',
      estimate: 'Նախնական գին',
      offer: 'Ընկերության առաջարկը',
      price: 'Արժեք',
      readyDate: 'Պատրաստ կլինի',
      reason: 'Պատճառը',
      waiting: 'Հայտը դիտարկվում է։ Առաջարկը կստանաք այստեղ։',
      accept: 'Ընդունել առաջարկը',
      decline: 'Մերժել',
      cancelRequest: 'Չեղարկել հայտը',
      accepted: 'Առաջարկն ընդունված է։ Մենեջերը կկապվի ձեզ հետ։',
      declined: 'Առաջարկը մերժված է։',
      cancelled: 'Հայտը չեղարկված է։',
      actionFailed: 'Գործողությունը չկատարվեց։ Թարմացրեք էջը։',
      choose: 'Ընտրեք հայտը՝ մանրամասները տեսնելու համար։',
    },
    inbox: {
      title: 'Պատվերի հայտեր',
      search: 'Որոնել համարով, անունով, էլ. փոստով',
      empty: 'Հայտեր չկան',
      choose: 'Ընտրեք հայտը',
      customer: 'Պատվիրատու',
      email: 'Էլ. փոստ',
      phone: 'Հեռախոս',
      desired: 'Ցանկալի ժամկետ',
      comment: 'Մեկնաբանություն',
      estimate: 'Ավտոմատ գնահատական',
      noEstimate: 'Ավտոմատ գնահատական չկա',
      breakdown: {
        material: 'Նյութ',
        cutting: 'Կտրում',
        bending: 'Ծռում',
        painting: 'Ներկում',
      },
      answer: 'Պատասխանել առաջարկով',
      price: 'Գին, ֏',
      useEstimate: 'Վերցնել գնահատականը',
      readyDate: 'Պատրաստման ամսաթիվ',
      responseNote: 'Նշում պատվիրատուին',
      sendAnswer: 'Ուղարկել առաջարկը',
      updateAnswer: 'Թարմացնել առաջարկը',
      reject: 'Մերժել հայտը',
      rejectReason: 'Մերժման պատճառը',
      confirmReject: 'Մերժել',
      download: 'Ներբեռնել',
      answered: 'Առաջարկն ուղարկված է պատվիրատուին։',
      rejected: 'Հայտը մերժված է։',
      failed: 'Չհաջողվեց պահպանել։',
      more: 'Ավելին',
      responder: 'Պատասխանել է',
    },
  },
  ru: {
    nav: {
      create: 'Новая заявка',
      requests: 'Мои заявки',
      profile: 'Профиль',
      logout: 'Выйти',
    },
    statuses: {
      draft: 'Черновик',
      submitted: 'На рассмотрении',
      quoted: 'Есть предложение',
      accepted: 'Принята',
      declined: 'Вы отказались',
      rejected: 'Отклонена',
      cancelled: 'Отменена',
    },
    staffStatuses: {
      all: 'Все',
      submitted: 'Новые',
      quoted: 'С ответом',
      accepted: 'Принятые',
      declined: 'Отказ клиента',
      rejected: 'Отклонённые',
      cancelled: 'Отменённые',
    },
    services: {
      DXF: 'Лазерная резка листа',
      IQS: 'Лазерная резка труб',
      DLD: 'Гибка',
      POWDER: 'Порошковая покраска',
      WELD: 'Сварка',
      ROLL: 'Вальцовка',
    },
    reasons: {
      disabled: 'Автоматический расчёт отключён. Цену рассчитает менеджер.',
      drawing:
        'Автоматическая цена считается по чертежу DXF. Цену этого файла рассчитает менеджер.',
      material: 'Выберите материал и толщину из списка, чтобы увидеть цену.',
      typed:
        'Цену материала не из списка рассчитает менеджер. Если материал есть в списке, выберите его, чтобы сразу увидеть цену.',
      service: 'Сварку, вальцовку и резку труб оценивает менеджер.',
      bends: 'Укажите количество гибов.',
      open: 'В чертеже есть незамкнутый контур, поэтому цена не считается автоматически. Проверьте чертёж или цену рассчитает менеджер.',
    },
    create: {
      title: 'Новая заявка',
      lead: 'Загрузите чертежи и выберите материал, толщину и услуги. Если для них доступен автоматический расчёт, вы увидите предварительную цену. В остальных случаях цену рассчитает менеджер.',
      drop: 'Перетащите файлы сюда',
      or: 'или',
      browse: 'Выбрать файлы',
      formats: (mb, max) =>
        `DXF, DWG, STEP, IGES, SolidWorks, PDF, изображения · до ${mb} МБ · до ${max} файлов`,
      privacy: 'Ваши чертежи видят только ответственные сотрудники компании.',
      uploading: 'Загрузка…',
      uploadFailed: (name) => `Не удалось загрузить «${name}».`,
      tooMany: (max) => `В одну заявку можно добавить не более ${max} файлов.`,
      empty: 'Файлов пока нет. Начните с чертежей.',
      material: 'Материал',
      otherMaterial: 'Другой материал',
      materialPlaceholder: 'Напр.: сталь St37',
      thickness: 'Толщина, мм',
      chooseMaterial: 'Выберите материал',
      chooseThickness: 'Выберите толщину',
      quantity: 'Количество',
      services: 'Услуги',
      bends: 'Гибов на деталь',
      bendsFound: (n) => `на чертеже: ${n}`,
      paint: 'Цвет RAL',
      paintPlaceholder: 'Напр.: RAL 9005',
      primer: 'Грунт перед покраской',
      note: 'Примечание',
      notePlaceholder: 'Дополнительные требования',
      view: 'Просмотр',
      remove: 'Удалить',
      size: 'Размеры',
      cut: 'Рез',
      pierces: 'Врезки',
      openOutlines: 'Незамкнутые контуры',
      weight: 'Вес',
      notMeasured: 'Чертёж не удалось измерить. Цену рассчитает менеджер.',
      unit: 'за шт.',
      line: 'Итого',
      breaks: 'Цена по количеству',
      fromQty: (n) => `от ${n} шт.`,
      saving: 'Сохранение…',
      saveFailed: 'Изменение не сохранилось. Повторите.',
      summary: 'Итог',
      parts: (n) => `деталей: ${n}`,
      pieces: (n) => `${n} шт.`,
      estimate: 'Предварительная цена',
      partial: 'Цена частичная: некоторые детали оценит менеджер.',
      setupFee: 'Подготовка производства',
      minimum: 'Применена минимальная сумма заказа.',
      vatIncluded: 'С НДС',
      vatExcluded: 'Без НДС',
      final: 'Окончательную цену и срок подтвердит менеджер.',
      send: 'Отправить заявку',
      sendTitle: 'Отправить заявку',
      projectName: 'Название проекта',
      comment: 'Комментарий',
      desiredDate: 'Желаемый срок',
      phone: 'Телефон',
      cancel: 'Отмена',
      confirm: 'Отправить',
      sending: 'Отправка…',
      sent: 'Заявка отправлена. Ответ появится в разделе «Мои заявки» и в уведомлениях.',
      sendFailed: 'Заявка не отправлена. Повторите.',
      loadFailed: 'Не удалось загрузить страницу.',
      retry: 'Повторить',
      close: 'Закрыть',
    },
    list: {
      title: 'Мои заявки',
      empty: 'Вы ещё не отправляли заявок.',
      create: 'Новая заявка',
      number: 'Заявка',
      sentAt: 'Отправлена',
      parts: 'Детали',
      estimate: 'Предварительная цена',
      offer: 'Предложение компании',
      price: 'Стоимость',
      readyDate: 'Будет готово',
      reason: 'Причина',
      waiting: 'Заявка на рассмотрении. Предложение появится здесь.',
      accept: 'Принять предложение',
      decline: 'Отказаться',
      cancelRequest: 'Отменить заявку',
      accepted: 'Предложение принято. Менеджер свяжется с вами.',
      declined: 'Вы отказались от предложения.',
      cancelled: 'Заявка отменена.',
      actionFailed: 'Действие не выполнено. Обновите страницу.',
      choose: 'Выберите заявку, чтобы увидеть подробности.',
    },
    inbox: {
      title: 'Заявки на заказ',
      search: 'Поиск по номеру, имени, почте',
      empty: 'Заявок нет',
      choose: 'Выберите заявку',
      customer: 'Заказчик',
      email: 'Почта',
      phone: 'Телефон',
      desired: 'Желаемый срок',
      comment: 'Комментарий',
      estimate: 'Автоматическая оценка',
      noEstimate: 'Автоматической оценки нет',
      breakdown: {
        material: 'Материал',
        cutting: 'Резка',
        bending: 'Гибка',
        painting: 'Покраска',
      },
      answer: 'Ответить предложением',
      price: 'Цена, ֏',
      useEstimate: 'Взять оценку',
      readyDate: 'Дата готовности',
      responseNote: 'Комментарий заказчику',
      sendAnswer: 'Отправить предложение',
      updateAnswer: 'Обновить предложение',
      reject: 'Отклонить заявку',
      rejectReason: 'Причина отказа',
      confirmReject: 'Отклонить',
      download: 'Скачать',
      answered: 'Предложение отправлено заказчику.',
      rejected: 'Заявка отклонена.',
      failed: 'Не удалось сохранить.',
      more: 'Подробнее',
      responder: 'Ответил',
    },
  },
  en: {
    nav: {
      create: 'New request',
      requests: 'My requests',
      profile: 'Profile',
      logout: 'Log out',
    },
    statuses: {
      draft: 'Draft',
      submitted: 'Under review',
      quoted: 'Offer received',
      accepted: 'Accepted',
      declined: 'You declined',
      rejected: 'Rejected',
      cancelled: 'Cancelled',
    },
    staffStatuses: {
      all: 'All',
      submitted: 'New',
      quoted: 'Answered',
      accepted: 'Accepted',
      declined: 'Declined by customer',
      rejected: 'Rejected',
      cancelled: 'Cancelled',
    },
    services: {
      DXF: 'Laser cutting (sheet)',
      IQS: 'Tube laser cutting',
      DLD: 'Bending',
      POWDER: 'Powder coating',
      WELD: 'Welding',
      ROLL: 'Rolling',
    },
    reasons: {
      disabled: 'Automatic pricing is turned off. A manager will price it.',
      drawing:
        'Instant prices come from DXF drawings. A manager will price this file.',
      material:
        'Pick the material and thickness from the list to see the price.',
      typed:
        'A manager will price a material that is not in the list. If it is in the list, pick it there to see the price straight away.',
      service: 'Welding, rolling and tube cutting are priced by a manager.',
      bends: 'Enter the number of bends.',
      open: 'The drawing has an outline that does not close, so it is not priced instantly. Check the drawing, or a manager will price it.',
    },
    create: {
      title: 'New request',
      lead: 'Upload your drawings and select the material, thickness and services. You’ll see an estimate if automatic pricing is available for your selection. Otherwise, a manager will price it.',
      drop: 'Drop files here',
      or: 'or',
      browse: 'Browse files',
      formats: (mb, max) =>
        `DXF, DWG, STEP, IGES, SolidWorks, PDF, images · up to ${mb} MB · up to ${max} files`,
      privacy: 'Only the company staff in charge see your drawings.',
      uploading: 'Uploading…',
      uploadFailed: (name) => `Could not upload “${name}”.`,
      tooMany: (max) => `A request can hold up to ${max} files.`,
      empty: 'No files yet. Start with your drawings.',
      material: 'Material',
      otherMaterial: 'Other material',
      materialPlaceholder: 'e.g. mild steel St37',
      thickness: 'Thickness, mm',
      chooseMaterial: 'Pick a material',
      chooseThickness: 'Pick a thickness',
      quantity: 'Quantity',
      services: 'Services',
      bends: 'Bends per part',
      bendsFound: (n) => `in the drawing: ${n}`,
      paint: 'RAL colour',
      paintPlaceholder: 'e.g. RAL 9005',
      primer: 'Primer before painting',
      note: 'Note',
      notePlaceholder: 'Extra requirements',
      view: 'View',
      remove: 'Remove',
      size: 'Size',
      cut: 'Cut',
      pierces: 'Pierces',
      openOutlines: 'Open outlines',
      weight: 'Weight',
      notMeasured:
        'The drawing could not be measured. A manager will price it.',
      unit: 'each',
      line: 'Total',
      breaks: 'Price by quantity',
      fromQty: (n) => `${n}+ pcs`,
      saving: 'Saving…',
      saveFailed: 'The change was not saved. Try again.',
      summary: 'Summary',
      parts: (n) => `${n} ${n === 1 ? 'part' : 'parts'}`,
      pieces: (n) => `${n} pcs`,
      estimate: 'Estimated price',
      partial: 'Partial price: a manager will price some parts.',
      setupFee: 'Setup',
      minimum: 'The minimum order amount applies.',
      vatIncluded: 'VAT included',
      vatExcluded: 'VAT excluded',
      final: 'A manager confirms the final price and date.',
      send: 'Send request',
      sendTitle: 'Send the request',
      projectName: 'Project name',
      comment: 'Comment',
      desiredDate: 'Wanted by',
      phone: 'Phone',
      cancel: 'Cancel',
      confirm: 'Send',
      sending: 'Sending…',
      sent: 'Request sent. The answer will appear in “My requests” and in your notifications.',
      sendFailed: 'The request was not sent. Try again.',
      loadFailed: 'Could not load the page.',
      retry: 'Try again',
      close: 'Close',
    },
    list: {
      title: 'My requests',
      empty: 'You have not sent any requests yet.',
      create: 'New request',
      number: 'Request',
      sentAt: 'Sent',
      parts: 'Parts',
      estimate: 'Estimated price',
      offer: 'The company’s offer',
      price: 'Price',
      readyDate: 'Ready by',
      reason: 'Reason',
      waiting: 'Your request is under review. The offer will appear here.',
      accept: 'Accept the offer',
      decline: 'Decline',
      cancelRequest: 'Cancel the request',
      accepted: 'Offer accepted. A manager will contact you.',
      declined: 'You declined the offer.',
      cancelled: 'The request was cancelled.',
      actionFailed: 'That did not work. Refresh the page.',
      choose: 'Pick a request to see its details.',
    },
    inbox: {
      title: 'Order requests',
      search: 'Search by number, name, email',
      empty: 'No requests',
      choose: 'Pick a request',
      customer: 'Customer',
      email: 'Email',
      phone: 'Phone',
      desired: 'Wanted by',
      comment: 'Comment',
      estimate: 'Instant estimate',
      noEstimate: 'No instant estimate',
      breakdown: {
        material: 'Material',
        cutting: 'Cutting',
        bending: 'Bending',
        painting: 'Painting',
      },
      answer: 'Answer with an offer',
      price: 'Price, ֏',
      useEstimate: 'Use the estimate',
      readyDate: 'Ready date',
      responseNote: 'Note to the customer',
      sendAnswer: 'Send the offer',
      updateAnswer: 'Update the offer',
      reject: 'Reject the request',
      rejectReason: 'Reason',
      confirmReject: 'Reject',
      download: 'Download',
      answered: 'The offer was sent to the customer.',
      rejected: 'The request was rejected.',
      failed: 'Could not save.',
      more: 'More',
      responder: 'Answered by',
    },
  },
}

export function quoteCopy(locale) {
  return copy[String(locale || 'hy').split('-')[0]] || copy.hy
}

// Whole drams with thin grouping: 18060 → "18 060 ֏".
export function formatMoney(value) {
  if (
    value === null ||
    value === undefined ||
    value === '' ||
    Number.isNaN(Number(value))
  )
    return '—'
  const rounded = String(Math.round(Number(value)))
  return `${rounded.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ֏`
}

export function serviceName(workshop, locale) {
  const value = String(workshop?.value || '')
    .trim()
    .toUpperCase()
  return quoteCopy(locale).services[value] || workshop?.name || ''
}

export function statusTone(status) {
  return (
    {
      draft: 'slate',
      submitted: 'amber',
      quoted: 'blue',
      accepted: 'emerald',
      declined: 'slate',
      rejected: 'rose',
      cancelled: 'slate',
    }[status] || 'slate'
  )
}

// One line per reason; a draft can be waiting on more than one thing.
// `typed`: the customer wrote in a material of their own rather than picking
// one from the price list, so a manager prices it.
export function reasonsText(reasons, locale, { typed = false } = {}) {
  const t = quoteCopy(locale).reasons
  const list = Array.isArray(reasons) ? reasons : []
  // An outline that does not close is the one thing the customer can fix in the
  // drawing, so it is said even when the manager prices everything. "disabled"
  // already says the manager prices everything, and a file without a flat
  // drawing is never priced instantly, so nothing else is worth asking for.
  if (list.includes('open')) return [t.open]
  if (list.includes('disabled')) return [t.disabled]
  if (list.includes('drawing')) return [t.drawing]
  return list
    .map((reason) => (reason === 'material' && typed ? t.typed : t[reason]))
    .filter(Boolean)
}

// Only the fields a customer edits; the server works out the rest.
export function itemPayload(item) {
  return {
    workshop_ids: (item.workshop_ids || []).map(Number),
    pricing_thickness_id: item.pricing_thickness_id
      ? Number(item.pricing_thickness_id)
      : null,
    material: item.pricing_thickness_id
      ? null
      : String(item.material || '').trim() || null,
    thickness:
      item.pricing_thickness_id ||
      item.thickness === '' ||
      item.thickness === null ||
      item.thickness === undefined
        ? null
        : Number(item.thickness),
    quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
    bends:
      item.bends === '' || item.bends === null || item.bends === undefined
        ? null
        : Math.max(0, Math.round(Number(item.bends))),
    paint_ral: String(item.paint_ral || '').trim() || null,
    primer_required: Boolean(item.primer_required),
    note: String(item.note || '').trim() || null,
  }
}

export function fileSize(bytes) {
  const size = Number(bytes) || 0
  if (size >= 1048576) return `${(size / 1048576).toFixed(1)} MB`
  return `${Math.max(1, Math.round(size / 1024))} KB`
}
