import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import bridge from '@vkontakte/vk-bridge'

import axiosInstance from '../../utils/axiosInstance'

const fetchRegisterUser = createAsyncThunk(
  'auth/fetchRegisterUser',
  async (regData, { rejectWithValue }) => {
    console.log(regData)
    try {
      const res = await axiosInstance.post('/user/register', regData)
      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Ошибка при регистрации'
      return rejectWithValue(errorMsg)
    }
  },
)

const fetchLoginUser = createAsyncThunk(
  'auth/fetchLoginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post('/user/login', {
        email,
        password,
      })
      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Ошибка при входе'
      return rejectWithValue(errorMsg)
    }
  },
)

const fetchLogoutUser = createAsyncThunk(
  'auth/fetchLogoutUser',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post('/user/logout')
      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Ошибка при выходе'
      return rejectWithValue(errorMsg)
    }
  },
)

const fetchGetMe = createAsyncThunk(
  'auth/fetchGetMe',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get('/user/me')
      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        'Ошибка при получении данных об авторизации'
      return rejectWithValue(errorMsg)
    }
  },
)

const fetchVkAuth = createAsyncThunk(
  'auth/fetchVkAuth',
  async (vkData, { rejectWithValue }) => {
    try {
      // Передаем launchParams и данные профиля (firstName, lastName, avatar)
      const res = await axiosInstance.post('/user/vk-auth', vkData)
      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Ошибка входа через VK'
      return rejectWithValue(errorMsg)
    }
  },
)

const fetchVkRegister = createAsyncThunk(
  'auth/fetchVkRegister',
  async ({ launchParams }, { rejectWithValue }) => {
    try {
      let firstName = ''
      let lastName = ''
      let avatar = ''

      // 1. Запрашиваем у ВК реальные данные профиля текущего пользователя, только если находимся в среде вонтакте
      if (bridge.isEmbedded()) {
        // Проверка на среду ВК
        try {
          const vkUserData = await bridge.send('VKWebAppGetUserInfo')

          // Наполняем переменные настоящими данными из соцсети!
          firstName = vkUserData.first_name || ''
          lastName = vkUserData.last_name || ''
          avatar = vkUserData.photo_200 || '' // Квадратная аватарка 200х200
        } catch (bridgeError) {
          console.warn(
            'ВК запретил доступ к данным профиля или bridge не инициализирован:',
            bridgeError,
          )
        }
      }

      // 2. Отправляем на бэкенд полный, чистый и готовый набор данных
      const res = await axiosInstance.post('/user/vk-register', {
        launchParams, // Строка из URL (Источник 1)
        firstName, // Реальное имя (Источник 2)
        lastName, // Реальная фамилия (Источник 2)
        avatar, // Реальный аватар (Источник 2)
      })

      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        'Ошибка при сохранении прогресса'
      return rejectWithValue(errorMsg)
    }
  },
)

// Вход через Telegram Mini App
const fetchTgAuth = createAsyncThunk(
  'auth/fetchTgAuth',
  async ({ initData }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post('/user/tg-auth', {
        initData,
      })
      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Ошибка входа через Telegram'
      return rejectWithValue(errorMsg)
    }
  },
)

// Регистрация (создание профиля в БД) через Telegram Mini App
const fetchTgRegister = createAsyncThunk(
  'auth/fetchTgRegister',
  async ({ initData }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post('/user/tg-register', {
        initData,
      })
      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        'Ошибка при сохранении профиля Telegram'
      return rejectWithValue(errorMsg)
    }
  },
)

// Редактирование профиля (имя, фамилия, никнейм, аватар)
const fetchUpdateProfile = createAsyncThunk(
  'auth/fetchUpdateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(
        '/user/update-profile',
        profileData,
      )
      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Ошибка обновления профиля'
      return rejectWithValue(errorMsg)
    }
  },
)

// Привязка Email к VK-аккаунту
const fetchLinkEmail = createAsyncThunk(
  'auth/fetchLinkEmail',
  async (emailData, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        '/user/link-email',
        emailData,
      )
      return res.data
    } catch (error) {
      // Если поймали конфликт 409 (Email занят) — возвращаем объект ошибки целиком
      if (error.response?.status === 409) {
        return rejectWithValue(error.response.data)
      }
      const errorMsg =
        error.response?.data?.message || 'Ошибка привязке Email'
      return rejectWithValue({ message: errorMsg })
    }
  },
)

// Обратная привязка VK к Email-аккаунту сайта
const fetchLinkVk = createAsyncThunk(
  'auth/fetchLinkVk',
  async (vkLinkData, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        '/user/link-vk',
        vkLinkData,
      )
      return res.data
    } catch (error) {
      // Если поймали конфликт 409 (VK уже привязан к другому аккаунту)
      if (error.response?.status === 409) {
        return rejectWithValue(error.response.data)
      }
      const errorMsg =
        error.response?.data?.message || 'Ошибка привязке VK'
      return rejectWithValue({ message: errorMsg })
    }
  },
)

// Финальное слияние аккаунтов по выбору пользователя
const fetchMergeAccounts = createAsyncThunk(
  'auth/fetchMergeAccounts',
  async (mergeData, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        '/user/merge-accounts',
        mergeData,
      )
      return res.data
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        'Ошибка при объединении аккаунтов'
      return rejectWithValue(errorMsg)
    }
  },
)

// Авторизация на сайте через ВК
const fetchVkWebsiteAuth = createAsyncThunk(
  'auth/fetchVkWebsiteAuth',
  async (oauthData, { rejectWithValue }) => {
    try {
      // oauthData содержит { accessToken, vkUserId, email }
      const res = await axiosInstance.post(
        '/user/vk-website-auth',
        oauthData,
      )
      return res.data // Бэкенд вернет { success, isGuest: false, user }
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        'Ошибка OAuth авторизации через ВК'
      return rejectWithValue(errorMsg)
    }
  },
)

const initialState = {
  isLoading: true,
  isAdmin: false,
  isVkGuest: false,
  isTgGuest: false,
  user: null,
  error: null,
  mergeConflict: null, // Сюда запишем { code: 'EMAIL_ALREADY_TAKEN' или 'VK_ALREADY_TAKEN', targetUserId: '...' }
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearMergeConflict: (state) => {
      state.mergeConflict = null
    },
    // 📌 Метод для синхронизации стейта при "Ленивой регистрации" из компонентов
    updateGuestToUser: (state, action) => {
      state.user = action.payload.user
      state.isVkGuest = false
    },
  },
  extraReducers: (builder) => {
    builder
      // ==========================================
      // 1. РЕГИСТРАЦИЯ (Email / Пароль)
      // ==========================================
      .addCase(fetchRegisterUser.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchRegisterUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.isAdmin = action.payload?.user?.isAdmin || false
        state.isVkGuest = false
        state.isTgGuest = false
        state.error = null
      })
      .addCase(fetchRegisterUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })

      // ==========================================
      // 2. ВХОД (Email / Пароль)
      // ==========================================
      .addCase(fetchLoginUser.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchLoginUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.isAdmin = action.payload?.user?.isAdmin || false
        state.isVkGuest = false
        state.error = null
        const todayStr = new Date().toISOString().split('T')[0]
        localStorage.setItem('govorix_guest_date', todayStr)
      })
      .addCase(fetchLoginUser.rejected, (state, action) => {
        state.isLoading = false
        state.user = null
        state.error = action.payload
      })

      // ==========================================
      // 3. ВЫХОД ИЗ СИСТЕМЫ
      // ==========================================
      .addCase(fetchLogoutUser.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchLogoutUser.fulfilled, (state) => {
        state.isLoading = false
        state.user = null
        state.isAdmin = false
        state.isVkGuest = false
        state.isTgGuest = false
        state.error = null
        state.mergeConflict = null
      })
      .addCase(fetchLogoutUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })

      // ==========================================
      // 4. ПРОВЕРКА АВТОРИЗАЦИИ (Get Me)
      // ==========================================
      .addCase(fetchGetMe.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchGetMe.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.isAdmin = action.payload?.user?.isAdmin || false
        state.isVkGuest = false
        state.isTgGuest = false
        state.error = null
      })
      .addCase(fetchGetMe.rejected, (state, action) => {
        state.isLoading = false
        state.user = null
        state.isAdmin = false
        state.isVkGuest = false
        state.isTgGuest = false
        state.error = action.payload
      })

      // ==========================================
      // 5. ВХОД ЧЕРЕЗ ВКОНТАКТЕ
      // ==========================================
      .addCase(fetchVkAuth.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchVkAuth.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.isAdmin = action.payload?.user?.isAdmin || false
        // 📌 2. ИЗМЕНЕНО: Записываем флаг гостя напрямую из ответа бэкенда!
        state.isVkGuest = action.payload?.isVkGuest || false
        state.error = null
      })
      .addCase(fetchVkAuth.rejected, (state, action) => {
        state.isLoading = false
        state.isVkGuest = false
        state.error = action.payload
      })
      // ==========================================
      // 6. РЕГИСТРАЦИЯ ЧЕРЕЗ ВКОНТАКТЕ
      // ==========================================
      .addCase(fetchVkRegister.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchVkRegister.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.isAdmin = action.payload?.user?.isAdmin || false
        state.isVkGuest = false
        state.error = null
        const todayStr = new Date().toISOString().split('T')[0]
        localStorage.setItem('govorix_guest_date', todayStr)
      })
      .addCase(fetchVkRegister.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })

      // ==========================================
      // ВХОД ЧЕРЕЗ TELEGRAM
      // ==========================================
      .addCase(fetchTgAuth.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchTgAuth.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.isAdmin = action.payload?.user?.isAdmin || false
        state.isTgGuest = action.payload?.isTgGuest || false
        state.error = null
      })
      .addCase(fetchTgAuth.rejected, (state, action) => {
        state.isLoading = false
        state.isTgGuest = false
        state.error = action.payload
      })

      // ==========================================
      // РЕГИСТРАЦИЯ ЧЕРЕЗ TELEGRAM
      // ==========================================
      .addCase(fetchTgRegister.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchTgRegister.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.isAdmin = action.payload?.user?.isAdmin || false
        state.isTgGuest = false
        state.error = null
        const todayStr = new Date().toISOString().split('T')[0]
        localStorage.setItem('govorix_guest_date', todayStr)
      })
      .addCase(fetchTgRegister.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })

      // ==========================================
      //  РЕДАКТИРОВАНИЕ ДАННЫХ ПРОФИЛЯ
      // ==========================================
      .addCase(fetchUpdateProfile.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchUpdateProfile.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.error = null
      })
      .addCase(fetchUpdateProfile.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })

      // ==========================================
      // 8. ПРИВЯЗКА EMAIL К VK-АККАУНТУ
      // ==========================================
      .addCase(fetchLinkEmail.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchLinkEmail.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.error = null
      })
      .addCase(fetchLinkEmail.rejected, (state, action) => {
        state.isLoading = false
        if (action.payload?.code) {
          state.mergeConflict = {
            code: action.payload.code,
            targetUserId: action.payload.targetUserId || null,
          }
        } else {
          state.error =
            action.payload?.message || 'Ошибка при привязке Email'
        }
      })
      // ==========================================
      // 9. ПРИВЯЗКА VK К EMAIL-АККАУНТУ (Конфликт 409)
      // ==========================================
      .addCase(fetchLinkVk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchLinkVk.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user // VK успешно привязан
        state.error = null
      })
      .addCase(fetchLinkVk.rejected, (state, action) => {
        state.isLoading = false
        // Если поймали структурированный конфликт 409
        if (action.payload?.code) {
          state.mergeConflict = {
            code: action.payload.code,
            targetUserId: action.payload.vkOwnerId || null, // Запоминаем ID аккаунта ВК для слияния
          }
        } else {
          state.error =
            action.payload?.message || 'Ошибка при привязке ВКонтакте'
        }
      })

      // ==========================================
      // 10. ФИНАЛЬНОЕ СЛИЯНИЕ АККАУНТОВ (ПОГЛОЩЕНИЕ)
      // ==========================================
      .addCase(fetchMergeAccounts.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchMergeAccounts.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user // Записываем итоговый выбранный профиль
        state.isAdmin = action.payload?.user?.isAdmin || false
        state.isVkGuest = false // После слияния аккаунт точно постоянный
        state.isTgGuest = false
        state.error = null
        state.mergeConflict = null // Закрываем окно слияния
      })
      .addCase(fetchMergeAccounts.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })

      // ==========================================
      // 11. АВТОРИЗАЦИЯ НА САЙТЕ ЧЕРЕЗ ВК
      // ==========================================
      .addCase(fetchVkWebsiteAuth.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchVkWebsiteAuth.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload?.user
        state.isAdmin = action.payload?.user?.isAdmin || false
        state.isVkGuest = false
        state.error = null
        const todayStr = new Date().toISOString().split('T')[0]
        localStorage.setItem('govorix_guest_date', todayStr)
      })
      .addCase(fetchVkWebsiteAuth.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
  },
})
const checkIsAuth = (state) => Boolean(state.auth.user)
// Проверяет, находится ли пользователь в гостевом режиме ВК
const checkIsVkGuest = (state) => Boolean(state.auth.isVkGuest)
const checkIsTgGuest = (state) => state.auth.isTgGuest
export const { clearMergeConflict } = authSlice.actions
export {
  fetchRegisterUser,
  fetchLoginUser,
  fetchGetMe,
  fetchLogoutUser,
  fetchVkAuth,
  fetchVkRegister,
  fetchLinkVk,
  fetchTgAuth,
  fetchTgRegister,
  fetchLinkEmail,
  fetchMergeAccounts,
  fetchUpdateProfile,
  fetchVkWebsiteAuth,
  checkIsAuth,
  checkIsVkGuest,
  checkIsTgGuest,
}
export default authSlice.reducer
