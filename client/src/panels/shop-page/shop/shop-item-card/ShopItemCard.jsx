/* eslint-disable react/prop-types */
import React from 'react'
import {
  FaSnowflake,
  FaGlobe,
  FaCrown,
  FaLightbulb,
  FaMagic,
  FaBolt,
  FaCity,
  FaMicrophone,
  FaHandshake,
  FaLandmark,
  FaMedal,
  FaScroll,
  FaBoxOpen,
  FaCoins,
} from 'react-icons/fa'
import styles from './ShopItemCard.module.css'

const ICON_MAP = {
  freeze: <FaSnowflake color="#38bdf8" />,
  'theme-cyber': <FaGlobe color="#0284c7" />,
  'crown-title': <FaCrown color="#f59e0b" />,
  'ai-prompt': <FaLightbulb color="#eab308" />,
  'color-glow': <FaMagic color="#a855f7" />,
  'premium-1h': <FaBolt color="#f59e0b" />,
  'title-neon': <FaCity color="#6366f1" />,
  'ticket-rap': <FaMicrophone color="#ec4899" />,
  'ticket-bargain': <FaHandshake color="#10b981" />,
  'ticket-history': <FaLandmark color="#8b5cf6" />,
  'physical-badge': <FaMedal color="#d97706" />,
  'physical-diploma': <FaScroll color="#b45309" />,
}

const ShopItemCard = ({
  item,
  userInventory,
  isThisItemBuying,
  onBuyClick,
}) => {
  const isOwned = userInventory.some(
    (inv) => inv.itemCode === item.code,
  )
  const isUnique =
    item.category !== 'utility' && item.category !== 'merch'

  return (
    <div className={styles.card}>
      <div className={styles.cardContent}>
        <div className={styles.iconBox}>
          {ICON_MAP[item.icon] || <FaBoxOpen color="#64748b" />}
        </div>

        <div className={styles.info}>
          <span className={styles.itemTitle}>{item.title}</span>
          <span className={styles.description}>
            {item.description}
          </span>
        </div>
      </div>

      <button
        className={styles.buyButton}
        disabled={(isUnique && isOwned) || isThisItemBuying}
        onClick={() => onBuyClick(item)}
      >
        {isUnique && isOwned ? (
          'Куплено'
        ) : isThisItemBuying ? (
          '...'
        ) : (
          <span className={styles.priceContent}>
            <FaCoins className={styles.coinIcon} />
            <span>{item.price}</span>
          </span>
        )}
      </button>
    </div>
  )
}

export default ShopItemCard
