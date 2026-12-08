import { createHashRouter } from 'react-router-dom'
import { Navigate } from 'react-router-dom' 
// 📌 Импортируем архитектурные макеты из папки layouts
import AppLayout from '../layouts/AppLayout'
import MainBaseLayout from '../layouts/main-base-layout/MainBaseLayout'
import ExercisesLayout from '../layouts/exercises-layout/ExercisesLayout'
import SecondaryLayout from '../layouts/secondary-layout/SecondaryLayout'
import EducationHubLayout from '../layouts/education-hub-layout/EducationHubLayout'

// 📌 Импортируем  страницы (панели)
import MainPage from '../panels/main-page/MainPage'
import AuthPage from '../panels/auth-page/AuthPage'
import ProfilePage from '../panels/profile-page/ProfilePage'
import ExercisesDailyPage from '../panels/exercises-daily-page/ExercisesDailyPage'
import ExercisesAllPage from '../panels/exercises-all-page/ExercisesAllPage'
import ExercisesLevelPage from '../panels/exercises-level-page/ExercisesLevelPage'
import ExercisePage from '../panels/exercise-page/ExercisePage'
import DashboardPage from '../panels/dashboard-page/DashboardPage'
import CommunityPage from '../panels/community-page/CommunityPage'
import ShopPage from '../panels/shop-page/ShopPage'
import ChallengesPage from '../panels/challenges-page/ChallengesPage'
import AdminPage from '../panels/admin-page/AdminPage'
import LiveDuelPage from '../panels/live-duel-page/LiveDuelPage'
import LiveDuelJoinPage from '../panels/live-duel-join-page/LiveDuelJoinPage'
import CoursesPage from '../panels/courses-page/CoursesPage'
import SelectedCoursePage from '../panels/selected-course-page/SelectedCoursePage'
import NotFoundPage from '../panels/not-found-page/NotFoundPage'
import ForbiddenPage from '../panels/forbidden-page/ForbiddenPage'
import ProtectedRoute from '../components/protected-route/ProtectedRoute'
import OfferPage from '../panels/offer-page/OfferPage'
import ExercisePremiumPreviewPage from '../panels/exercise-premium-preview-page/ExercisePremiumPreviewPage'
import RankExamPage from '../panels/rank-exam-page/RankExamPage'
import KnowledgePage from '../panels/knowledge-page/KnowledgePage'
import KnowledgeDetailPage from '../panels/knowledge-detail-page/KnowledgeDetailPage'
import EventsPage from '../panels/events-page/EventsPage'
import EventDetailPage from '../panels/event-detail-page/EventDetailPage'

// Перехватываем стартовый хэш Telegram (#tgWebAppData=...), чтобы не показывать 404
const NotFoundOrTelegramRedirect = () => {
  const isTgLaunch =
    window.location.hash.includes('tgWebApp') ||
    Boolean(window.Telegram?.WebApp?.initData)

  if (isTgLaunch) {
    return <Navigate to="/" replace />
  }

  return <NotFoundPage />
}

const router = createHashRouter([
  {
    path: '/',
    element: <AppLayout />, // Корневой технический макет (Redux-запросы, модалка, max-width 600px)
    children: [
      {
        path: '',
        element: <MainBaseLayout />, // Интерфейсный макет (Header и Footer всегда на экране)
        children: [
          // 🏠 Главная страница, авторизация и админка (уникальный фон настраивается в самих компонентах)
          { index: true, element: <MainPage /> },

          // 🤖 Группа страниц упражнений и тренажеров со своим общим фоном практики
          {
            path: '',
            element: <ExercisesLayout />,
            children: [
              
              { path: 'exercise/:alias', element: <ExercisePage /> },
              {
                path: 'exercise/preview/:alias',
                element: <ExercisePremiumPreviewPage />,
              },
            ],
          },

          // 📊 Группа остальных страниц (курсы, магазин, статистика) со своим фоном
          {
            path: '',
            element: <SecondaryLayout />,
            children: [
              { path: 'auth', element: <AuthPage /> },
              { path: 'profile', element: <ProfilePage /> },
              {
                path: 'exercises-daily',
                element: <ExercisesDailyPage />,
              },
              {
                path: 'exercises-all',
                element: <ExercisesAllPage />,
              },
              {
                path: 'exercises/:level',
                element: <ExercisesLevelPage />,
              },
              { path: 'dashboard', element: <DashboardPage /> },
              { path: 'community', element: <CommunityPage /> },
              { path: 'shop', element: <ShopPage /> },
              { path: 'challenges', element: <ChallengesPage /> },
              { path: 'live-duel', element: <LiveDuelPage /> },
              {
                path: 'live-duel/join/:token',
                element: <LiveDuelJoinPage />,
              },
              { path: 'courses', element: <CoursesPage /> },
              { path: 'offer', element: <OfferPage /> },
              {
                path: 'course/:courseCode',
                element: <SelectedCoursePage />,
              },
              { path: 'rank-exam/:alias', element: <RankExamPage /> },
              // 🔒 ЗАЩИЩЕННАЯ АДМИНКА
              // Оборачиваем AdminPage в ProtectedRoute с флагом onlyAdmin
              {
                element: <ProtectedRoute onlyAdmin={true} />,
                children: [{ path: 'admin', element: <AdminPage /> }],
              },
            ],
          },
           { 
            path: 'hub',
            element: <EducationHubLayout />,
            children: [
              { index: true, element: <Navigate to="knowledge" replace /> },
              { path: 'knowledge', element: <KnowledgePage /> },
              { path: 'knowledge/:slug', element: <KnowledgeDetailPage /> },
              { path: 'events', element: <EventsPage /> },
              { path: 'events/:id', element: <EventDetailPage /> },
            ],
          },
          // СТРАНИЦА ОШИБКИ 403: Явный роут
          {
            path: 'forbidden',
            element: <ForbiddenPage />,
          },
          //  ТАКТИЧЕСКИЙ ПЕРЕХВАТ 404:
          {
            path: '*',
            element: <NotFoundOrTelegramRedirect />,
          },
        ],
      },
    ],
  },
])

export default router
