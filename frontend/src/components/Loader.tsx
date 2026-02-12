import { motion } from 'framer-motion';

export const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12" data-testid="loader">
      <div className="relative w-32 h-32">
        <motion.div
          className="absolute inset-0 border-4 border-slate-200 rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-0 border-4 border-transparent border-t-slate-900 rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
      </div>
      <motion.p
        className="mt-6 text-slate-600 font-medium"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        Analyzing content...
      </motion.p>
      <div className="relative w-full max-w-md h-1 bg-slate-100 rounded-full mt-4 overflow-hidden">
        <motion.div
          className="absolute inset-y-0 left-0 bg-slate-900 rounded-full"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>
  );
};
