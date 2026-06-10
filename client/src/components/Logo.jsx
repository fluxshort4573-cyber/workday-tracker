import { motion } from 'framer-motion';

export default function Logo({ size = 'large' }) {
  const dim = size === 'large' ? 64 : 36;

  return (
    <motion.div
      className="logo"
      style={{ width: dim, height: dim }}
      whileHover={{ rotate: [0, -5, 5, 0] }}
      transition={{ duration: 0.4 }}
    >
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="30" fill="#007BFF" opacity="0.15" />
        <circle cx="32" cy="32" r="24" fill="#007BFF" />
        <path
          d="M20 38c0-6.627 5.373-12 12-12s12 5.373 12 12"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="26" cy="28" r="3" fill="white" />
        <circle cx="38" cy="28" r="3" fill="white" />
        <path d="M32 8v8M32 48v8M8 32h8M48 32h8" stroke="#FFA500" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M16 16l5.5 5.5M42.5 42.5L48 48M48 16l-5.5 5.5M16 48l5.5-5.5" stroke="#FFA500" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}
