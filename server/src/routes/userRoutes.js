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
  linkEmailToVkAccount,
  linkVkToEmailAccount,
  mergeAccounts,
  uploadAvatar

} from '../controllers/userController.js'

import {
  checkAuth,
  optionalAuth,
} from '../middlewares/authMiddleware.js'
import { uploadAvatarMiddleware } from '../middlewares/upload.js'
//middleware авторизации VK
import { verifyVkSignature } from '../middlewares/vkLaunchParamsAuth.js'


const router = new Router()

router.post(
  '/upload-avatar',
  checkAuth,
  uploadAvatarMiddleware,
  uploadAvatar,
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

router.post(
  '/link-email',
  checkAuth, 
  verifyVkSignature,
  linkEmailToVkAccount,
)
router.post('/link-vk', checkAuth, linkVkToEmailAccount)
router.post('/merge-accounts', checkAuth, mergeAccounts)


export default router
