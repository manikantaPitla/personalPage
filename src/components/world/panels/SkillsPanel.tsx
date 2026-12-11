import type { WorldData } from "../types";

export default function SkillsPanel({ data }: { data: WorldData }) {
  return (
    <div className="flex flex-col gap-5">
      {data.skills.map((group) => (
        <div key={group.title}>
          <h3 className="font-mono text-[11px] font-semibold tracking-widest uppercase text-text-muted mb-2.5">
            {group.title}
          </h3>
          <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
            {group.skills.map((skill) => (
              <li
                key={skill}
                className="font-mono text-[12px] text-text-muted px-3 py-1.5 rounded-full border border-border-custom"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
