import React from "react";

export default function CollectionsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-4 w-32 bg-surface" />
      <div className="mt-3 h-9 w-72 bg-surface" />
      <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div key={idx} className="space-y-3">
            <div className="aspect-[3/4] w-full bg-surface" />
            <div className="h-3 w-20 bg-surface" />
            <div className="h-4 w-44 bg-surface" />
            <div className="h-3 w-24 bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
