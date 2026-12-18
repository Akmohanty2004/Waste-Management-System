import React from 'react';
import { motion } from 'framer-motion';

const ShimmerSweep = () => (
  <motion.div
    aria-hidden="true"
    className="pointer-events-none absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent skew-x-[-18deg]"
    animate={{ x: ['0%', '380%'] }}
    transition={{ duration: 1.85, repeat: Infinity, ease: 'easeInOut' }}
  />
);

export const SkeletonLine = ({ className = 'h-4 w-full rounded-full' }) => (
  <div
    className={`animate-pulse bg-gradient-to-r from-sky-200/70 via-white/90 to-cyan-200/65 ${className}`}
  />
);

export const DashboardSkeleton = ({ showSidebar = false }) => {
  const kpiTones = [
    'from-sky-50/90 to-white/75 border-b-4 border-b-blue-500/70',
    'from-emerald-50/90 to-white/75 border-b-4 border-b-emerald-500/70',
    'from-violet-50/90 to-white/75 border-b-4 border-b-violet-500/70',
    'from-amber-50/90 to-white/75 border-b-4 border-b-amber-500/70',
  ];

  const mainSkeleton = (
    <div className="flex flex-col gap-5 w-full" aria-busy="true" aria-label="Loading dashboard">
      {/* Hero Banner Skeleton */}
      <div className="relative overflow-hidden rounded-3xl border border-white/95 bg-white/75 p-5 sm:p-6 backdrop-blur-2xl shadow-glass">
        <ShimmerSweep />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl animate-pulse bg-gradient-to-br from-blue-300/75 to-emerald-300/75" />
            <div className="flex flex-col gap-2.5">
              <SkeletonLine className="h-5 w-52 sm:w-72 rounded-xl" />
              <SkeletonLine className="h-3.5 w-40 sm:w-60 rounded-lg" />
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <SkeletonLine className="h-10 w-28 rounded-full" />
            <SkeletonLine className="h-10 w-24 rounded-full" />
          </div>
        </div>
      </div>

      {/* 4 KPI Glass Cards Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiTones.map((tone, idx) => (
          <div
            key={idx}
            className={`relative overflow-hidden rounded-2xl border border-white/95 bg-gradient-to-br ${tone} p-5 backdrop-blur-xl shadow-glass`}
          >
            <ShimmerSweep />
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 shrink-0 rounded-2xl animate-pulse bg-sky-200/80" />
              <div className="flex flex-1 flex-col gap-2">
                <SkeletonLine className="h-3 w-24 rounded-md" />
                <SkeletonLine className="h-7 w-20 rounded-lg" />
                <SkeletonLine className="h-2.5 w-28 rounded-md" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Funnel Pipeline Skeleton */}
      <div className="relative overflow-hidden rounded-3xl border border-white/95 bg-white/75 p-5 sm:p-6 backdrop-blur-2xl shadow-glass">
        <ShimmerSweep />
        <SkeletonLine className="h-4 w-56 rounded-lg mb-5" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[0, 1, 2, 3, 4, 5].map((step) => (
            <div key={step} className="flex flex-col items-center gap-2.5 rounded-2xl bg-white/60 p-3">
              <div className="h-12 w-12 rounded-full animate-pulse bg-gradient-to-br from-sky-200 to-emerald-200" />
              <SkeletonLine className="h-5 w-10 rounded-md" />
              <SkeletonLine className="h-3 w-20 rounded-md" />
            </div>
          ))}
        </div>
      </div>

      {/* Analytics + Table Split Skeleton */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-3xl border border-white/95 bg-white/75 p-5 backdrop-blur-2xl shadow-glass lg:col-span-7">
          <ShimmerSweep />
          <SkeletonLine className="h-4 w-48 rounded-lg mb-4" />
          <div className="h-56 w-full rounded-2xl animate-pulse bg-gradient-to-tr from-sky-100/80 via-white/70 to-emerald-100/80" />
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-white/95 bg-white/75 p-5 backdrop-blur-2xl shadow-glass lg:col-span-5">
          <ShimmerSweep />
          <SkeletonLine className="h-4 w-40 rounded-lg mb-4" />
          <div className="flex flex-col gap-3">
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="flex items-center justify-between gap-3 rounded-xl bg-white/60 px-3 py-2.5">
                <SkeletonLine className="h-3.5 w-28 rounded-md" />
                <SkeletonLine className="h-3.5 w-16 rounded-md" />
                <SkeletonLine className="h-5 w-14 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (!showSidebar) {
    return mainSkeleton;
  }

  return (
    <div className="portal-shell">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between rounded-3xl border border-white/95 bg-white/75 p-5 backdrop-blur-2xl shadow-glass relative overflow-hidden">
        <ShimmerSweep />
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl animate-pulse bg-sky-300/75" />
            <div className="flex flex-col gap-2">
              <SkeletonLine className="h-4 w-24 rounded-md" />
              <SkeletonLine className="h-2.5 w-20 rounded-md" />
            </div>
          </div>
          <SkeletonLine className="h-14 w-full rounded-2xl" />
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2, 3].map((item) => (
              <SkeletonLine key={item} className="h-10 w-full rounded-xl" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <SkeletonLine className="h-28 w-full rounded-2xl" />
          <SkeletonLine className="h-10 w-full rounded-xl" />
        </div>
      </aside>
      <main className="portal-main">{mainSkeleton}</main>
    </div>
  );
};

export const ReportsListSkeleton = () => (
  <div className="flex flex-col gap-5 w-full" aria-busy="true" aria-label="Loading reports">
    <div className="relative overflow-hidden rounded-3xl border border-white/95 bg-white/75 p-5 sm:p-6 backdrop-blur-2xl shadow-glass">
      <ShimmerSweep />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <SkeletonLine className="h-6 w-52 rounded-lg" />
          <SkeletonLine className="h-3.5 w-72 rounded-md" />
        </div>
        <SkeletonLine className="h-10 w-56 rounded-full" />
      </div>
    </div>

    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {[0, 1, 2].map((card) => (
        <div
          key={card}
          className="relative overflow-hidden rounded-3xl border border-white/95 bg-white/80 p-4 backdrop-blur-2xl shadow-glass"
        >
          <ShimmerSweep />
          <div className="h-44 w-full rounded-2xl animate-pulse bg-gradient-to-br from-sky-100 via-white to-emerald-100 mb-4" />
          <div className="flex items-center justify-between mb-3">
            <SkeletonLine className="h-4 w-24 rounded-md" />
            <SkeletonLine className="h-6 w-16 rounded-full" />
          </div>
          <SkeletonLine className="h-3 w-full rounded-md mb-2" />
          <SkeletonLine className="h-3 w-4/5 rounded-md mb-4" />
          <SkeletonLine className="h-10 w-full rounded-xl" />
        </div>
      ))}
    </div>
  </div>
);

export const MapSkeleton = () => (
  <div
    className="relative overflow-hidden flex flex-col justify-between rounded-2xl border border-white/95 bg-gradient-to-br from-sky-100/90 via-white/80 to-emerald-100/80 p-5 backdrop-blur-xl shadow-glass min-h-[380px] w-full"
    aria-busy="true"
    aria-label="Loading map"
  >
    <ShimmerSweep />
    <div className="flex flex-wrap items-center gap-2.5">
      <SkeletonLine className="h-9 w-44 rounded-xl" />
      <SkeletonLine className="h-9 w-36 rounded-xl" />
    </div>
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className="h-14 w-14 rounded-full animate-pulse bg-sky-300/75" />
      <SkeletonLine className="h-4 w-48 rounded-lg" />
      <SkeletonLine className="h-3 w-36 rounded-md" />
    </div>
    <div className="flex items-center gap-2">
      <SkeletonLine className="h-7 w-24 rounded-full" />
      <SkeletonLine className="h-7 w-24 rounded-full" />
      <SkeletonLine className="h-7 w-24 rounded-full" />
    </div>
  </div>
);

export const AuthSkeleton = () => (
  <div
    className="relative min-h-screen flex items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-sky-100 via-cyan-50 to-emerald-100"
    aria-busy="true"
    aria-label="Loading authentication"
  >
    <div className="relative overflow-hidden w-full max-w-5xl rounded-[32px] border border-white/95 bg-white/75 backdrop-blur-2xl shadow-glass-lg grid grid-cols-1 lg:grid-cols-12">
      <ShimmerSweep />
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-8 bg-gradient-to-br from-sky-500/15 to-emerald-400/15">
        <div className="h-72 w-full rounded-2xl animate-pulse bg-white/70" />
        <div className="flex flex-col gap-3 mt-6">
          <SkeletonLine className="h-6 w-52 rounded-lg" />
          <SkeletonLine className="h-3.5 w-72 rounded-md" />
          <div className="flex gap-2 mt-2">
            <SkeletonLine className="h-7 w-28 rounded-full" />
            <SkeletonLine className="h-7 w-28 rounded-full" />
          </div>
        </div>
      </div>
      <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center gap-4">
        <SkeletonLine className="h-7 w-40 rounded-lg mx-auto" />
        <SkeletonLine className="h-4 w-56 rounded-md mx-auto mb-2" />
        <SkeletonLine className="h-12 w-full rounded-2xl" />
        <SkeletonLine className="h-12 w-full rounded-2xl" />
        <div className="grid grid-cols-3 gap-2.5 my-2">
          <SkeletonLine className="h-16 w-full rounded-2xl" />
          <SkeletonLine className="h-16 w-full rounded-2xl" />
          <SkeletonLine className="h-16 w-full rounded-2xl" />
        </div>
        <SkeletonLine className="h-12 w-full rounded-2xl" />
      </div>
    </div>
  </div>
);
