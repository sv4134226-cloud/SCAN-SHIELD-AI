import { useState } from "react";
import { REGIONS, THREAT_CATEGORIES } from "../../data/workspaceData";

export function GlobalThreatMap() {
  const [selectedId, setSelectedId] = useState<string>("North America");
  const activeRegion =
    REGIONS.find((region) => region.id === selectedId) ?? REGIONS[0];

  return (
    <section className="space-y-6">
      <header className="space-y-1.5">
        <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
          Threat Intelligence
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#edf5ff]">
          Global Threat Map
        </h1>
        <p className="text-sm text-[#9bb0cc] max-w-2xl leading-relaxed">
          Select a region to explore illustrative threat categories. Sample values are not live cybercrime statistics.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-5 items-stretch">
        <div className="bg-[#0b182c] border border-[#223654] rounded-xl p-5 flex flex-col justify-between">
          <svg
            viewBox="0 0 800 390"
            className="w-full max-h-[320px] select-none"
            role="img"
            aria-label="Interactive regional threat illustration map"
          >
            {REGIONS.map((region) => {
              const isSelected = region.id === activeRegion.id;
              return (
                <g key={region.id}>
                  <path
                    d={region.path}
                    role="button"
                    tabIndex={0}
                    aria-label={`${region.name}, ${region.alerts} demo alerts`}
                    onClick={() => setSelectedId(region.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(region.id);
                      }
                    }}
                    className="cursor-pointer transition-colors duration-150 focus:outline-none"
                    fill={isSelected ? "#169aca" : "#1d4e6b"}
                    stroke={isSelected ? "#b1f5ff" : "#5cc4d8"}
                    strokeWidth={isSelected ? 2.5 : 1.2}
                  />
                  <text
                    x={region.labelX}
                    y={region.labelY}
                    fill="#d7f6ff"
                    fontSize="11"
                    fontWeight="600"
                    className="pointer-events-none"
                  >
                    {region.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="mt-3 text-xs text-[#8ba4c4]">
            Select a highlighted region · Demo visualisation
          </div>
        </div>

        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
              Region Overview · Illustrative Sample
            </div>
            <h2 className="text-2xl font-bold text-[#edf5ff] mt-2">
              {activeRegion.name}
            </h2>
            <p className="text-sm text-[#9bb0cc] mt-2 leading-relaxed">
              {activeRegion.description}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[#223654]">
            <div className="text-xs font-medium text-[#8ba4c4]">
              Demo alerts
            </div>
            <div className="font-mono text-4xl font-bold tabular-nums text-[#edf5ff] mt-1">
              {activeRegion.alerts}
            </div>
            <div className="mt-2 text-sm text-[#c5d4e9]">
              Top pattern:{" "}
              <span className="font-semibold text-[#55d9ec]">
                {activeRegion.topPattern}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {THREAT_CATEGORIES.map((category) => (
          <div
            key={category.title}
            className="bg-[#101d32] border border-[#223654] rounded-xl p-5"
          >
            <div className="text-xs font-semibold text-[#55d9ec]">
              Category
            </div>
            <h3 className="text-lg font-bold text-[#edf5ff] mt-1.5">
              {category.title}
            </h3>
            <p className="text-sm text-[#9bb0cc] mt-1.5 leading-relaxed">
              {category.summary}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
