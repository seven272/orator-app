import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    // displayName — то, что видит пользователь в интерфейсе
    displayName: { type: String, trim: true },
    firstName: { type: String, trim: true }, // Имя
    lastName: { type: String, trim: true },
    avatar: { type: String, default: '' },
    // Email + Пароль (sparse позволяет не заполнять их для VK-пользователей)
    email: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String },

    // Внешние ID (для будущего расширения)
    vkId: { type: String, unique: true, sparse: true },
    telegramId: { type: String, unique: true, sparse: true },
    googleId: { type: String, unique: true, sparse: true },
    // Способ авторизации (основной на момент регистрации)
    authProvider: {
      type: String,
      enum: ['local', 'vk', 'telegram', 'google'],
      default: 'local',
    },
    // Платформа, на которой аккаунт был создан
    registeredFrom: {
      type: String,
      enum: [
        'site',
        'vk',
        'telegram',
        'rustore',
        'google_play',
      ],
      default: 'site',
    },
    // --- СЛУЖЕБНЫЕ ДАННЫЕ СОЦСЕТЕЙ ---
    // Храним оригинальные данные, чтобы юзер мог нажать "Сбросить аватар до ВК"
    socialProfilesData: {
      vk: {
        firstName: String,
        lastName: String,
        avatar: String,
        // Карта выполненных виральных заданий
        viralBonusesClaimed: {
          favorites: { type: Boolean, default: false }, // Избранное
          homeScreen: { type: Boolean, default: false }, // Экран смартфона
          notifications: { type: Boolean, default: false }, // Пуш-уведомления
          communityJoin: { type: Boolean, default: false }, // Вступление в паблик
        },
      },
      telegram: {
        username: String,
        firstName: String,
        lastName: String,
        avatar: String,
        allowsWriteToPm: { type: Boolean, default: false }, // Разрешил ли бот писать в ЛС (важно для пушей/напоминаний о стрике!)
        viralBonusesClaimed: {
          channelJoin: { type: Boolean, default: false }, // Подписка на ТГ-канал
          homeScreen: { type: Boolean, default: false }, // Добавление на главный экран телефона
        },
      },

      google: {
        firstName: String,
        lastName: String,
        avatar: String,
      },
    },
    // Роли
    isAdmin: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
    premiumExpiresAt: { type: Date }, //для контроля подписки
    // --- ГЕЙМИФИКАЦИЯ (Прогресс) ---
    progression: {
      // уровень
      level: { type: Number, default: 1 },
      // игровой опыт текущего уроня
      xp: { type: Number, default: 0 },
      // баланс жетонов оратора
      coins: { type: Number, default: 0 },
      // Текущий ранг на Карте ораторского пути (0: Начинающий ... 4: Легенда)
      speakerRank: { type: Number, default: 0 },
      // Прогресс по специальным испытаниям для перехода на следующий ранг
      rankChallenges: [
        {
          targetRank: { type: Number, required: true }, // 1, 2, 3 или 4
          examPassed: { type: Boolean, default: false },
          examBestScore: { type: Number, default: 0 },
          realTaskCompleted: { type: Boolean, default: false },
          realTaskReport: { type: String, default: '' },
          realTaskFeedback: { type: String, default: '' },
          completedAt: { type: Date },
        },
      ],
      // Список полученных званий и наград
      achievements: [
        {
          title: { type: String }, // "Оратор 4 уровня", "Мастер споров"
          unlockedAt: { type: Date, default: Date.now },
          code: { type: String }, // "master_of_dispute" (удобно для логики иконок)
        },
      ],
    },
    // --- УДЕРЖАНИЕ (Retention) ---
    streak: {
      current: { type: Number, default: 0 },
      lastCompletedDate: { type: Date },
    },
    stats: {
      totalExercises: { type: Number, default: 0 },
      lifetimeXp: { type: Number, default: 0 }, // Глобальный счетчик опыта
      exerciseStats: [
        {
          alias: { type: String },
          title: { type: String },
          totalPoints: { type: Number, default: 0 },
          bestScore: { type: Number, default: 0 },
          completionsCount: { type: Number, default: 0 },
        },
      ],
    },
    dailyEnergy: {
      allowed: {
        type: Number,
        default: 15,
      }, // Емкость бака энергии зарегистрированного пользователя (15 единиц)
      used: {
        type: Number,
        default: 0,
      }, // Сколько энергии потрачено за сегодня
      lastAttemptDate: {
        type: String,
        default: '',
      }, // Текущая дата сервера в формате "YYYY-MM-DD" для ленивого сброса
    },
    dailyProgress: [
      {
        taskId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'DailyTask',
        },
        currentValue: { type: Number, default: 0 }, // Сколько раз уже выполнил
        isCompleted: { type: Boolean, default: false },
        date: { type: String }, // Формат "YYYY-MM-DD" для быстрой проверки
      },
    ],
    weeklyXp: { type: Number, default: 0 },
    inventory: [
      {
        itemCode: { type: String },
        quantity: { type: Number, default: 1 },
        purchasedAt: { type: Date, default: Date.now },
        deliveryAddress: { type: String, default: '' }, // Хранит ФИО, телефон и адрес
        isShipped: { type: Boolean, default: false }, // Флаг: отправлен/выполнен ли заказ
      },
    ],
    activePurchasedCourses: {
      type: [String],
      default: [],
    },
    lastWeeklyRewardDate: {
      //дата получения награды за удержание стрика в 7 дней
      type: String,
      default: '', // Будет хранить дату воскресенья выполненной недели "YYYY-MM-DD"
    },
  },
  {
    timestamps: true, // Автоматически создаст createdAt и updatedAt
  },
)

// Позволяют MongoDB мгновенно находить ТОП-10 и считать ранг текущего юзера
userSchema.index({ 'stats.lifetimeXp': -1 })
userSchema.index({ weeklyXp: -1 })

const User = mongoose.model('User', userSchema)

export default User
