const PREMIUM_PRODUCTS = {
   'premium_30d': {
    title: 'Premium статус на 30 дней',
    price: '10.00', //490
    votesPrice: 15,
    durationDays: 30
  },
  'premium_6m': {
    title: 'Premium статус на 6 месяцев',
    price: '15.00',
    votesPrice: 60,
    durationDays: 180 //1990
  },
  'premium_1y': {
    title: 'Premium статус на 1 год',
    price: '20.00', //3490
    votesPrice: 100,
    durationDays: 365
  }
}

const COURSE_PRODUCTS = {
  pitch_master: {
    title: 'Интенсив: Питч на миллион',
    price: '11.00',//990
  },
  self_pitch_pro: {
    title: 'Интенсив: Личный бренд: самопрезентация на миллион',
    price: '11.00',
  },
  hr_storm: {
    title: 'Интенсив: HR-штурм: искусство собеседований',
    price: '11.00',
  },
  party_charisma: {
    title: 'Интенсив: Харизма нетворкинга: свой в любой компании',
    price: '11.00',
  },
  social_shield: {
    title:
      'Интенсив: Психологический щит: ответ на агрессию и манипуляции',
    price: '11.00',
  },
  media_speaker: {
    title: 'Интенсив: Оратор в кадре: магия публичных выступлений',
    price: '11.00',
  },
  toast_master: {
    title:
      'Интенсив: Король застолья: искусство тостов и ярких речей',
    price: '11.00',
  },
  story_master: {
    title:
      'Интенсив: Магия истории: искусство увлекательного рассказа',
    price: '11.00',
  },
  compliment_pro: {
    title: 'Интенсив: Сила комплимента: искусство располагать к себе',
    price: '11.00',
  },
  qa_master: {
    title: 'Интенсив: Искусство ответов: как не теряться на публике',
    price: '11.00',
  },
  question_architect: {
    title: 'Интенсив: Гуру вопросов: как управлять беседой',
    price: '11.00',
  }, 
}

export { COURSE_PRODUCTS, PREMIUM_PRODUCTS }
