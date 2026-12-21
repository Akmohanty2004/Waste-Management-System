import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, Wind, Trees, Award } from 'lucide-react';
import { AnimatedNumber } from './MotionPrimitives';

const getEcoRank = (completedCount) => {
  if (completedCount >= 25) return { title: 'Planet Guardian', next: 50, pct: 100 };
  if (completedCount >= 10) return { title: 'Clean Champion', next: 25, pct: Math.min(100, Math.round((completedCount / 25) * 100)) };
  if (completedCount >= 3) return { title: 'Eco Steward', next: 10, pct: Math.min(100, Math.round((completedCount / 10) * 100)) };
  return { title: 'Green Rookie', next: 3, pct: Math.min(100, Math.round((completedCount / 3) * 100)) };
};

const EcoImpactCard = ({ completedCount = 0, label = 'Your Verified Eco Impact' }) => {
  const safeCount = Math.max(0, Number(completedCount) || 0);
  const wasteDivertedKg = safeCount * 4.5;
  const co2SavedKg = safeCount * 2.8;
  const treeEquivalent = safeCount * 0.14;
  const rank = getEcoRank(safeCount);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="brushed-metal-surface metal-sheen rounded-3xl border border-emerald-300/22 p-5 shadow-metal"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300/40 bg-gradient-to-br from-emerald-500 to-teal-700 text-emerald-950 shadow-metal-glow">
            <Leaf size={21} />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-emerald-50">{label}</h3>
            <p className="text-xs text-emerald-200/70">
              Live carbon estimate based on {safeCount} verified cleanup{safeCount === 1 ? '' : 's'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300">
          <Award size={14} />
          <span>{rank.title}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-400/20 bg-[#05140e]/85 p-3.5 shadow-inner">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300/80">
            <Leaf size={13} />
            <span>Waste Diverted</span>
          </div>
          <p className="text-xl font-extrabold text-emerald-50">
            <AnimatedNumber value={wasteDivertedKg} decimals={1} suffix=" kg" />
          </p>
        </div>

        <div className="rounded-2xl border border-teal-400/20 bg-[#05140e]/85 p-3.5 shadow-inner">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-300/80">
            <Wind size={13} />
            <span>CO₂ Prevented</span>
          </div>
          <p className="text-xl font-extrabold text-emerald-50">
            <AnimatedNumber value={co2SavedKg} decimals={1} suffix=" kg" />
          </p>
        </div>

        <div className="rounded-2xl border border-amber-400/20 bg-[#05140e]/85 p-3.5 shadow-inner">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300/80">
            <Trees size={13} />
            <span>Tree Offset Eq.</span>
          </div>
          <p className="text-xl font-extrabold text-emerald-50">
            <AnimatedNumber value={treeEquivalent} decimals={2} suffix=" trees" />
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
          <span className="text-emerald-200/80">Rank Progress → Next Milestone ({rank.next} jobs)</span>
          <span className="text-emerald-300">{rank.pct}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full border border-emerald-300/20 bg-[#04100b] shadow-inner">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(4, rank.pct)}%` }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-amber-300 shadow-[0_0_12px_rgba(52,211,153,0.65)]"
          />
        </div>
      </div>
    </motion.div>
  );
};

export default EcoImpactCard;
