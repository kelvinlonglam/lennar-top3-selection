export function SkeletonRow() {
  return (
    <div className="animate-pulse flex items-center border-b border-gray-200 px-4 py-3">
      <div className="w-12 h-4 bg-gray-300 rounded"></div>
      <div className="flex-1 ml-4">
        <div className="h-4 bg-gray-300 rounded w-1/3 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
      </div>
      <div className="w-20 h-6 bg-gray-300 rounded"></div>
      <div className="w-24 ml-4 h-5 bg-gray-300 rounded"></div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card animate-pulse">
      <div className="h-6 bg-gray-300 rounded w-2/3 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6 mb-4"></div>
      <div className="space-y-2">
        <div className="h-3 bg-gray-200 rounded w-full"></div>
        <div className="h-3 bg-gray-200 rounded w-full"></div>
        <div className="h-3 bg-gray-200 rounded w-4/5"></div>
      </div>
    </div>
  );
}