import mongoose from 'mongoose'

const PaymentPolicySchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global_config',
      unique: true,
    },
    // Правила оплаты цифровых товаров (Premium, Курсы) по платформам:
    // 'yookassa' — оплата рублями через ЮKassa
    // 'info_only' — скрыть оплату и цены, показать информационную заглушку
    paymentRules: {
      web: {
        type: String,
        enum: ['yookassa', 'info_only'],
        default: 'yookassa',
      },
      vk_web: {
        type: String,
        enum: ['yookassa', 'info_only'],
        default: 'yookassa',
      },
      vk_native_mobile: {
        type: String,
        enum: ['info_only', 'yookassa'],
        default: 'info_only',
      },
      telegram: {
        type: String,
        enum: ['info_only', 'yookassa'],
        default: 'info_only',
      },
      rustore: {
        type: String,
        enum: ['info_only', 'yookassa'],
        default: 'info_only',
      },
    },
  },
  { timestamps: true },
)

const PaymentPolicy = mongoose.model('PaymentPolicy', PaymentPolicySchema)
export default PaymentPolicy
