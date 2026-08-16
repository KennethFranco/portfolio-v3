import { getProfile } from "@/lib/profile";

export function StatsRow() {
  const { personal } = getProfile();
  return (
    <div className="grid grid-cols-12 gap-3 sm:gap-6">
      {personal.stats.map((stat, i) => (
        <div
          key={stat.label}
          className={`col-span-4 ${i !== personal.stats.length - 1 ? "border-r border-divider" : ""}`}
        >
          <div className="text-2xl font-black sm:text-[40px]">{stat.value}</div>
          <div className="text-[10px] font-bold uppercase tracking-[0.06em] opacity-60 sm:text-xs">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Stats() {
  return (
    <div className="hidden border-b-2 border-divider px-6 py-8 sm:px-10 sm:py-10 md:block">
      <StatsRow />
    </div>
  );
}
