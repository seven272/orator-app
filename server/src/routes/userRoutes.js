import { Router } from 'express'
import {
  login,
  register,
  logout,
  getMe,
  getUserProfile,
  updateProfile,
  vkWebsiteAuth,
  vkAuth,
  vkRegister,
  tgAuth,
    tgRegister,
  linkEmailToVkAccount,
  linkVkToEmailAccount,
  mergeAccounts,

} from '../controllers/userController.js'
import upload from '../middlewares/upload.js'
import {
  checkAuth,
  optionalAuth,
} from '../middlewares/authMiddleware.js'
//middleware авторизации VK
import { verifyVkSignature } from '../middlewares/vkLaunchParamsAuth.js'
import {verifyTelegramSignature} from '../middlewares/verifyTelegramSignature.js'

const router = new Router()

router.post(
  '/upload-avatar',
  checkAuth,
  upload.single('avatar'),
  (req, res) => {
    try {
      res.status(201).json({
        message: 'Изображение аватара успешно загружено',
        url: `static/avatars/${req.file.filename}`,
      })
    } catch (error) {
      console.log('Ошибка сервера при загрузке аватара', error)
    }
  },
)

router.post('/register', register)
router.post('/login', login)
router.post('/logout', logout)
router.get('/me', optionalAuth, getMe)
router.get('/get-data-profile', checkAuth, getUserProfile)
router.put('/update-profile', checkAuth, updateProfile)
router.post('/vk-website-auth', vkWebsiteAuth)
router.post('/vk-auth', verifyVkSignature, vkAuth)
router.post('/vk-register', verifyVkSignature, vkRegister)
router.post('/tg-auth', verifyTelegramSignature, tgAuth)
router.post('/tg-register', verifyTelegramSignature, tgRegister)
router.post(
  '/link-email',
  checkAuth,
  verifyVkSignature,
  linkEmailToVkAccount,
)
router.post('/link-vk', checkAuth, linkVkToEmailAccount)
router.post('/merge-accounts', checkAuth, mergeAccounts)


export default router
