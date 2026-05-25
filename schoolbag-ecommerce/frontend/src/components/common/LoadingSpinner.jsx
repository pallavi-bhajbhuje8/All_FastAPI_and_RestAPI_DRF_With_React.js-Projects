import { motion } from 'framer-motion'
import { ShoppingBag } from 'lucide-react'

const LoadingSpinner = ({ fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        <ShoppingBag className="w-12 h-12 text-primary" />
      </motion.div>
      <p className="font-medium text-charcoal">Loading...</p>
    </div>
  )

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        {content}
      </div>
    )
  }

  return content
}

export default LoadingSpinner