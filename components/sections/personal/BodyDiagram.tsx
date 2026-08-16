function fill(trained: Set<string>, groups: string[]): string {
  return groups.some((g) => trained.has(g)) ? "var(--color-accent)" : "var(--color-divider)";
}

function FrontView({ trained }: { trained: Set<string> }) {
  return (
    <svg viewBox="0 0 100 190" width="72" height="137" aria-hidden="true">
      <circle cx="50" cy="14" r="12" fill="var(--color-divider)" />
      <rect x="44" y="24" width="12" height="8" fill="var(--color-divider)" />
      <rect x="20" y="32" width="14" height="14" rx="4" fill={fill(trained, ["shoulders"])} />
      <rect x="66" y="32" width="14" height="14" rx="4" fill={fill(trained, ["shoulders"])} />
      <rect x="32" y="32" width="36" height="26" rx="4" fill={fill(trained, ["chest"])} />
      <rect x="32" y="58" width="36" height="28" rx="4" fill={fill(trained, ["abdominals"])} />
      <rect x="16" y="46" width="13" height="28" rx="5" fill={fill(trained, ["biceps"])} />
      <rect x="71" y="46" width="13" height="28" rx="5" fill={fill(trained, ["biceps"])} />
      <rect x="14" y="74" width="12" height="26" rx="5" fill={fill(trained, ["forearms"])} />
      <rect x="74" y="74" width="12" height="26" rx="5" fill={fill(trained, ["forearms"])} />
      <rect x="34" y="86" width="32" height="12" rx="4" fill="var(--color-divider)" />
      <rect x="33" y="98" width="15" height="40" rx="5" fill={fill(trained, ["quadriceps", "adductors", "abductors"])} />
      <rect x="52" y="98" width="15" height="40" rx="5" fill={fill(trained, ["quadriceps", "adductors", "abductors"])} />
      <rect x="34" y="138" width="13" height="36" rx="5" fill={fill(trained, ["calves"])} />
      <rect x="53" y="138" width="13" height="36" rx="5" fill={fill(trained, ["calves"])} />
    </svg>
  );
}

function BackView({ trained }: { trained: Set<string> }) {
  return (
    <svg viewBox="0 0 100 190" width="72" height="137" aria-hidden="true">
      <circle cx="50" cy="14" r="12" fill="var(--color-divider)" />
      <rect x="44" y="24" width="12" height="8" fill="var(--color-divider)" />
      <rect x="20" y="32" width="14" height="14" rx="4" fill={fill(trained, ["shoulders"])} />
      <rect x="66" y="32" width="14" height="14" rx="4" fill={fill(trained, ["shoulders"])} />
      <rect x="32" y="32" width="36" height="12" rx="4" fill={fill(trained, ["trapezius", "neck"])} />
      <rect x="40" y="44" width="20" height="20" rx="4" fill={fill(trained, ["upper_back"])} />
      <rect x="28" y="44" width="10" height="28" rx="4" fill={fill(trained, ["lats"])} />
      <rect x="62" y="44" width="10" height="28" rx="4" fill={fill(trained, ["lats"])} />
      <rect x="34" y="64" width="32" height="14" rx="4" fill={fill(trained, ["lower_back"])} />
      <rect x="16" y="46" width="13" height="28" rx="5" fill={fill(trained, ["triceps"])} />
      <rect x="71" y="46" width="13" height="28" rx="5" fill={fill(trained, ["triceps"])} />
      <rect x="14" y="74" width="12" height="26" rx="5" fill={fill(trained, ["forearms"])} />
      <rect x="74" y="74" width="12" height="26" rx="5" fill={fill(trained, ["forearms"])} />
      <rect x="34" y="86" width="32" height="12" rx="4" fill={fill(trained, ["glutes"])} />
      <rect x="33" y="98" width="15" height="40" rx="5" fill={fill(trained, ["hamstrings"])} />
      <rect x="52" y="98" width="15" height="40" rx="5" fill={fill(trained, ["hamstrings"])} />
      <rect x="34" y="138" width="13" height="36" rx="5" fill={fill(trained, ["calves"])} />
      <rect x="53" y="138" width="13" height="36" rx="5" fill={fill(trained, ["calves"])} />
    </svg>
  );
}

export function BodyDiagram({ trainedGroups }: { trainedGroups: string[] }) {
  const trained = new Set(trainedGroups);
  return (
    <div className="flex flex-shrink-0 gap-3">
      <div className="flex flex-col items-center gap-1">
        <FrontView trained={trained} />
        <span className="text-[9px] font-bold uppercase tracking-[0.06em] opacity-50">Front</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <BackView trained={trained} />
        <span className="text-[9px] font-bold uppercase tracking-[0.06em] opacity-50">Back</span>
      </div>
    </div>
  );
}
