import Event from '../models/Event.js'
import Order from '../models/Order.js'



// 1. Получить список мероприятий (витрина Афиши с optionalAuth)
const getEventsList = async (req, res) => {
  try {
    const { format, city, onlyMy, includeDrafts } = req.query

    const filter = {}

    // Для админки можно передать includeDrafts=true, для всех остальных — только опубликованные
    if (!(includeDrafts === 'true' && req.user?.isAdmin)) {
      filter.isPublished = true
    }

    if (format && ['online', 'offline'].includes(format)) {
      filter.format = format
    }

    if (city && city.trim() !== '') {
      filter.city = city.trim()
    }

    // Фильтр "Мои билеты"
    if (onlyMy === 'true') {
      if (!req.userId) {
        return res.json({ success: true, events: [] })
      }
      filter['participants.userId'] = req.userId
    }

    const events = await Event.find(filter)
      .select('-secretLocationOrLink')
      .sort({ startDate: 1 })

    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000)
    const formattedEvents = []

    for (const event of events) {
      // Считаем активные неоплаченные заказы в вашей модели Order за последние 15 минут
      const activePendingCount = await Order.countDocuments({
        typeOrder: 'event_ticket',
        itemCode: event._id.toString(),
        status: 'created',
        createdAt: { $gt: fifteenMinutesAgo },
      })

      const takenSeats =
        event.participants.length + activePendingCount
      const availableSeats = Math.max(0, event.maxSeats - takenSeats)

      const isRegistered = req.userId
        ? event.participants.some(
            (p) => p.userId.toString() === req.userId.toString(),
          )
        : false

      formattedEvents.push({
        _id: event._id,
        title: event.title,
        description: event.description,
        coverImage: event.coverImage,
        format: event.format,
        city: event.city,
        startDate: event.startDate,
        durationMinutes: event.durationMinutes,
        maxSeats: event.maxSeats,
        availableSeats,
        priceRub: event.priceRub,
        isPublished: event.isPublished,
        isRegistered,
      })
    }

    return res.json({ success: true, events: formattedEvents })
  } catch (error) {
    console.error('Ошибка при получении списка мероприятий:', error)
    return res
      .status(500)
      .json({ success: false, message: 'Не удалось загрузить афишу' })
  }
}

// 2. Получить детальную карточку мероприятия (с optionalAuth)
const getEventById = async (req, res) => {
  try {
    const { id } = req.params

    const event = await Event.findById(id)
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: 'Мероприятие не найдено' })
    }

    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000)
    const pendingQuery = {
      typeOrder: 'event_ticket',
      itemCode: event._id.toString(),
      status: 'created',
      createdAt: { $gt: fifteenMinutesAgo },
    }

    // Исключаем собственный зависший заказ пользователя из счетчика занятых мест
    if (req.userId) {
      pendingQuery.userId = { $ne: req.userId }
    }

    const activePendingCount = await Order.countDocuments(pendingQuery)

    const takenSeats = event.participants.length + activePendingCount
    const availableSeats = Math.max(0, event.maxSeats - takenSeats)

    const isRegistered = req.userId
      ? event.participants.some(
          (p) => p.userId.toString() === req.userId.toString(),
        )
      : false

    const isAdmin = Boolean(req.user && req.user.isAdmin)

    // Закрытую ссылку или адрес отдаем только купившим билет или админу
    const secretLocationOrLink =
      isRegistered || isAdmin ? event.secretLocationOrLink : null

    return res.json({
      success: true,
      event: {
        _id: event._id,
        title: event.title,
        description: event.description,
        coverImage: event.coverImage,
        format: event.format,
        city: event.city,
        startDate: event.startDate,
        durationMinutes: event.durationMinutes,
        maxSeats: event.maxSeats,
        availableSeats,
        priceRub: event.priceRub,
        isPublished: event.isPublished,
        isRegistered,
        secretLocationOrLink,
      },
    })
  } catch (error) {
    console.error('Ошибка при получении мероприятия:', error)
    return res.status(500).json({
      success: false,
      message: 'Не удалось загрузить мероприятие',
    })
  }
}

// Запись только на БЕСПЛАТНЫЕ мероприятия (платные идут через /api/pay/create-payment)
const registerOrCreateEventPayment = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.userId

    const event = await Event.findById(id)
    if (!event || !event.isPublished) {
      return res
        .status(404)
        .json({ success: false, message: 'Мероприятие не найдено' })
    }

    if (event.priceRub > 0) {
      return res.status(400).json({
        success: false,
        message: 'Для платных мероприятий используйте оплату через ЮKassa',
      })
    }

    // 1. Проверяем, не записан ли пользователь уже
    const alreadyRegistered = event.participants.some(
      (p) => p.userId.toString() === userId.toString(),
    )
    if (alreadyRegistered) {
      return res.status(400).json({
        success: false,
        message: 'Вы уже записаны на это мероприятие',
      })
    }

    // 2. Проверяем свободные места
    if (event.participants.length >= event.maxSeats) {
      return res.status(400).json({
        success: false,
        message: 'К сожалению, свободных мест больше нет',
      })
    }

    // 3. Записываем на бесплатное мероприятие
    event.participants.push({
      userId,
      registeredAt: new Date(),
      attended: false,
    })
    await event.save()

    return res.json({
      success: true,
      isFree: true,
      message: 'Вы успешно записаны на мероприятие!',
    })
  } catch (error) {
    console.error('Event Free Registration Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Ошибка при записи на мероприятие',
    })
  }
}


const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      coverImage,
      format,
      city,
      secretLocationOrLink,
      startDate,
      durationMinutes,
      maxSeats,
      priceRub,
      isPublished,
    } = req.body

    if (
      !title ||
      !description ||
      !format ||
      !secretLocationOrLink ||
      !startDate ||
      !maxSeats
    ) {
      return res.status(400).json({
        success: false,
        message: 'Заполните все обязательные поля мероприятия',
      })
    }

    if (format === 'offline' && (!city || !city.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Для офлайн-встречи необходимо указать город',
      })
    }

    const newEvent = await Event.create({
      title: title.trim(),
      description,
      coverImage: coverImage || '',
      format,
      city: format === 'offline' ? city.trim() : '',
      secretLocationOrLink: secretLocationOrLink.trim(),
      startDate: new Date(startDate),
      durationMinutes: Number(durationMinutes) || 90,
      maxSeats: Number(maxSeats),
      priceRub: Number(priceRub) || 0,
      isPublished: isPublished !== undefined ? isPublished : true,
    })

    return res.status(201).json({
      success: true,
      event: newEvent,
    })
  } catch (error) {
    console.error('Ошибка при создании мероприятия:', error)
    return res.status(500).json({
      success: false,
      message: 'Не удалось создать мероприятие',
    })
  }
}

// 5. [ADMIN] Обновить мероприятие (с checkAuth + checkAdmin)
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params
    const {
      title,
      description,
      coverImage,
      format,
      city,
      secretLocationOrLink,
      startDate,
      durationMinutes,
      maxSeats,
      priceRub,
      isPublished,
    } = req.body

    const event = await Event.findById(id)
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: 'Мероприятие не найдено' })
    }

    if (title !== undefined) event.title = title.trim()
    if (description !== undefined) event.description = description
    if (coverImage !== undefined) event.coverImage = coverImage
    if (format !== undefined) event.format = format
    if (city !== undefined) {
      event.city = event.format === 'offline' ? city.trim() : ''
    }
    if (secretLocationOrLink !== undefined) {
      event.secretLocationOrLink = secretLocationOrLink.trim()
    }
    if (startDate !== undefined) event.startDate = new Date(startDate)
    if (durationMinutes !== undefined) {
      event.durationMinutes = Number(durationMinutes)
    }
    if (maxSeats !== undefined) event.maxSeats = Number(maxSeats)
    if (priceRub !== undefined) event.priceRub = Number(priceRub)
    if (isPublished !== undefined) event.isPublished = isPublished

    await event.save()
    return res.json({ success: true, event })
  } catch (error) {
    console.error('Ошибка при обновлении мероприятия:', error)
    return res
      .status(500)
      .json({
        success: false,
        message: 'Не удалось обновить мероприятие',
      })
  }
}

// 6. [ADMIN] Удалить мероприятие (с checkAuth + checkAdmin)
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params

    const event = await Event.findById(id)
    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: 'Мероприятие не найдено' })
    }

    if (event.participants.length > 0) {
      return res.status(400).json({
        success: false,
        message:
          'На мероприятие уже есть записавшиеся участники. Скройте его (isPublished: false) вместо удаления.',
      })
    }

    await event.deleteOne()
    return res.json({
      success: true,
      message: 'Мероприятие удалено',
      id,
    })
  } catch (error) {
    console.error('Ошибка при удалении мероприятия:', error)
    return res
      .status(500)
      .json({
        success: false,
        message: 'Не удалось удалить мероприятие',
      })
  }
}

// 7. [ADMIN] Получить список участников мероприятия (с checkAuth + checkAdmin)
const getEventParticipants = async (req, res) => {
  try {
    const { id } = req.params

    const event = await Event.findById(id).populate(
      'participants.userId',
      'displayName firstName lastName email vkId avatar progression.speakerRank',
    )

    if (!event) {
      return res
        .status(404)
        .json({ success: false, message: 'Мероприятие не найдено' })
    }

    return res.json({
      success: true,
      eventTitle: event.title,
      secretLocationOrLink: event.secretLocationOrLink,
      participants: event.participants,
    })
  } catch (error) {
    console.error('Ошибка при получении списка участников:', error)
    return res
      .status(500)
      .json({
        success: false,
        message: 'Не удалось загрузить участников',
      })
  }
}

export {
  getEventParticipants,
  createEvent,
  deleteEvent,
  updateEvent,
  registerOrCreateEventPayment,
  getEventById,
  getEventsList,
}
