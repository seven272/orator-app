import multer from 'multer'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

const UPLOADS_ROOT = path.resolve(import.meta.dirname, '../uploads')

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
  'audio/wav': '.wav',
  'audio/mp3': '.mp3',
  'audio/mpeg': '.mp3',
  'audio/webm': '.webm',
  'audio/ogg': '.ogg',
  'audio/opus': '.opus',
}

const AVATAR_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]

const GENERAL_MIME_TYPES = [
  ...AVATAR_MIME_TYPES,
  'application/pdf',
  'audio/wav',
  'audio/mp3',
  'audio/mpeg',
  'audio/webm',
  'audio/ogg',
  'audio/opus',
]

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureDir(UPLOADS_ROOT)

    if (file.fieldname === 'avatar') {
      const avatarDir = path.join(UPLOADS_ROOT, 'avatars')
      ensureDir(avatarDir)
      cb(null, avatarDir)
    } else if (file.fieldname === 'audio') {
      const audioDir = path.join(UPLOADS_ROOT, 'audio')
      ensureDir(audioDir)
      cb(null, audioDir)
    } else if (file.fieldname === 'other') {
      const otherDir = path.join(UPLOADS_ROOT, 'other')
      ensureDir(otherDir)
      cb(null, otherDir)
    } else {
      cb(null, UPLOADS_ROOT)
    }
  },
  filename: (req, file, cb) => {
    const ext =
      MIME_TO_EXT[file.mimetype] ||
      path.extname(file.originalname).toLowerCase()
    cb(null, `${crypto.randomUUID()}${ext}`)
  },
})

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'avatar') {
    if (AVATAR_MIME_TYPES.includes(file.mimetype)) {
      return cb(null, true)
    }
    return cb(
      new Error(
        'Неверный формат изображения. Разрешены только JPEG, PNG, WebP и GIF',
      ),
      false,
    )
  }

  if (GENERAL_MIME_TYPES.includes(file.mimetype)) {
    return cb(null, true)
  }

  return cb(
    new Error(
      'Неверный формат файла. Разрешены только JPEG, PNG, WebP, GIF, PDF, MP3, MPEG, WAV, OGG, WEBM',
    ),
    false,
  )
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5,
  },
})

const avatarMulter = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 МБ
    files: 1,
  },
}).single('avatar')

export const uploadAvatarMiddleware = (req, res, next) => {
  avatarMulter(req, res, (err) => {
    if (!err) return next()

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          message: 'Размер изображения не должен превышать 5 МБ',
        })
      }
      return res.status(400).json({
        message: 'Ошибка при загрузке файла',
      })
    }

    return res.status(400).json({
      message: err.message || 'Недопустимый формат изображения',
    })
  })
}

export default upload
