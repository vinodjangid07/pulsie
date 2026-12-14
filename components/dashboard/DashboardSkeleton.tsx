export function DashboardSkeleton() {
  return (
    <div
      className="w-full space-y-5 min-h-[75vh]"
      aria-busy="true"
      aria-label="Loading emergency profile workspace"
    >
      <div className="rounded-xl bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 animate-pulse">
        <div className="flex items-center gap-4">
          <div className="h-6 w-28 rounded-full bg-[#ECECE8]" />
          <div className="h-4 w-44 rounded bg-[#F2F2EE]" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-24 rounded-full bg-[#F2F2EE]" />
          <div className="h-9 w-24 rounded-full bg-[#F2F2EE]" />
          <div className="h-9 w-28 rounded-full bg-[#ECECE8]" />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12 items-start">
        <div className="xl:col-span-7 2xl:col-span-8 bg-white rounded-2xl p-6 sm:p-8 space-y-6 animate-pulse">
          {[1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              className="grid gap-3 sm:grid-cols-[176px_1fr] items-center"
            >
              <div className="h-4 w-28 rounded bg-[#ECECE8]" />
              <div className="h-10 rounded-xl bg-[#F2F2EE]" />
            </div>
          ))}
        </div>

        <div className="xl:col-span-5 2xl:col-span-4 bg-white rounded-2xl p-6 space-y-5 animate-pulse">
          <div className="flex justify-between items-center">
            <div className="h-7 w-32 rounded bg-[#ECECE8]" />
            <div className="h-12 w-16 rounded-xl bg-[#ECECE8]" />
          </div>
          <div className="flex gap-2">
            <div className="h-7 w-20 rounded-full bg-[#F2F2EE]" />
            <div className="h-7 w-24 rounded-full bg-[#F2F2EE]" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <div className="h-10 rounded-full bg-[#ECECE8]" />
            <div className="h-10 rounded-full bg-[#F2F2EE]" />
          </div>
        </div>
      </div>
    </div>
  );
}
