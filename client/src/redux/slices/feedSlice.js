import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../utils/axiosInstance'

const FEED_CACHE_TTL = 60 * 1000 // 60 секунд кэша

// 1. Thunk для получения последних событий сообщества («Пульс»)
const fetchFeedEvents = createAsyncThunk(
  'feed/fetchFeedEvents',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get('/feed/all')
      return Array.isArray(res.data?.data) ? res.data.data : []
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          'Не удалось загрузить ленту событий',
      )
    }
  },
  {
    condition: (options, { getState }) => {
      const { feed } = getState()
      if (feed.status === 'loading') return false
      if (options?.force) return true

      if (
        feed.status === 'succeeded' &&
        feed.lastFetchedAt &&
        Date.now() - feed.lastFetchedAt < FEED_CACHE_TTL
      ) {
        return false
      }
      return true
    },
  },
)

// 2. Thunk для отправки реакции (огонька/поздравления) событию
const fetchSendCongratulation = createAsyncThunk(
  'feed/fetchSendCongratulation',
  async (eventId, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        `/feed/congratulate/${eventId}`,
      )
      return {
        eventId,
        congratulationsCount: res.data.congratulationsCount,
        isCongratulatedByMe: res.data.isCongratulatedByMe,
      }
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Не удалось отправить реакцию',
      )
    }
  },
)

const feedSlice = createSlice({
  name: 'feed',
  initialState: {
    events: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    lastFetchedAt: null,
  },
  reducers: {
    resetFeedState: (state) => {
      state.events = []
      state.status = 'idle'
      state.error = null
      state.lastFetchedAt = null
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Загрузка ленты событий ---
      .addCase(fetchFeedEvents.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchFeedEvents.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.events = action.payload
        state.lastFetchedAt = Date.now()
      })
      .addCase(fetchFeedEvents.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })

      // --- Отправка поздравления/реакции ---
      .addCase(fetchSendCongratulation.fulfilled, (state, action) => {
        const {
          eventId,
          congratulationsCount,
          isCongratulatedByMe,
        } = action.payload
        const targetEvent = state.events.find(
          (ev) => ev.id === eventId,
        )
        if (targetEvent) {
          targetEvent.congratulationsCount = congratulationsCount
          targetEvent.isCongratulatedByMe = isCongratulatedByMe
        }
      })
  },
})

export const { resetFeedState } = feedSlice.actions
export { fetchFeedEvents, fetchSendCongratulation }
export default feedSlice.reducer
