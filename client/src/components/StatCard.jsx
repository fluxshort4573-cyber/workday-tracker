import { motion } from 'framer-motion';

export default function StatCard({ label, value, suffix = '', accent, delay = 0 }) {
  return (
    <motion.div
      className={`card stat-card ${accent ? 'accent' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
    >
      <div className="stat-value">
        {typeof value === 'number' ? value.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) : value}
        {suffix}
      </div>
      <div className="stat-label">{label}</div>
    </motion.div>
  );
}
