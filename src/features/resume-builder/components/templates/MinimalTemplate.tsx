import { bulletLines, formatDateRange, formatDisplayUrl, resolveFontStack, type TemplateRenderProps } from "./templateUtils";

export default function MinimalTemplate({ data, accentColor, primaryColor, fontHeading, fontBody }: TemplateRenderProps) {
    const { personal, experience, education, skillGroups, projects } = data;
    const headingStack = resolveFontStack(fontHeading);
    const bodyStack = resolveFontStack(fontBody);

    const contactItems = [
        personal.email,
        personal.phone,
        personal.location,
        personal.website ? formatDisplayUrl(personal.website) : "",
        personal.linkedin ? formatDisplayUrl(personal.linkedin) : "",
        personal.github ? formatDisplayUrl(personal.github) : "",
    ].filter(Boolean);

    return (
        <div
            className="resume-page text-[12.5px] leading-[1.5]"
            style={{
                fontFamily: bodyStack,
                color: primaryColor,
                background: "#ffffff",
                width: "210mm",
                minHeight: "297mm",
                padding: "16mm 18mm",
                boxSizing: "border-box",
            }}
        >
            {/* Header */}
            <header className="mb-6">
                {personal.fullName && (
                    <h1 className="text-[26px] font-light tracking-tight leading-tight mb-1" style={{ color: primaryColor, fontFamily: headingStack }}>
                        {personal.fullName}
                    </h1>
                )}
                {personal.title && (
                    <p className="text-[11.5px] font-semibold tracking-[0.12em] uppercase" style={{ color: accentColor }}>
                        {personal.title}
                    </p>
                )}
                {contactItems.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] text-gray-500">
                        {contactItems.map((item, i) => (
                            <span key={i}>{item}</span>
                        ))}
                    </div>
                )}
            </header>

            {/* Summary */}
            {personal.summary && (
                <div className="mb-5">
                    <p className="text-[12px] leading-relaxed text-gray-600">{personal.summary}</p>
                </div>
            )}

            {/* Experience */}
            {experience.length > 0 && (
                <MinSection title="Experience" accent={accentColor} headingStack={headingStack}>
                    <div className="space-y-4">
                        {experience.map((exp) => {
                            const range = formatDateRange(exp.startDate, exp.endDate);
                            return (
                                <div key={exp.id} className="break-inside-avoid">
                                    <div className="flex justify-between items-baseline gap-3">
                                        <span className="font-semibold text-[12.5px]" style={{ color: primaryColor }}>
                                            {exp.role}
                                        </span>
                                        {range && <span className="text-[10.5px] text-gray-500 shrink-0 tabular-nums">{range}</span>}
                                    </div>
                                    {(exp.company || exp.location) && (
                                        <div className="text-[11.5px] text-gray-500 mb-1">{[exp.company, exp.location].filter(Boolean).join(" · ")}</div>
                                    )}
                                    {exp.description && (
                                        <ul className="ml-3.5 list-disc list-outside space-y-0.5">
                                            {bulletLines(exp.description).map((line, i) => (
                                                <li key={i} className="text-[11.5px] text-gray-700 leading-[1.42]">
                                                    {line}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </MinSection>
            )}

            {/* Projects */}
            {projects.length > 0 && (
                <MinSection title="Projects" accent={accentColor} headingStack={headingStack}>
                    <div className="space-y-3">
                        {projects.map((proj) => (
                            <div key={proj.id} className="break-inside-avoid">
                                <div className="flex justify-between items-baseline gap-3">
                                    <span className="font-semibold text-[12.5px]">{proj.name}</span>
                                    {proj.url && <span className="text-[10.5px] text-gray-500 shrink-0">{formatDisplayUrl(proj.url)}</span>}
                                </div>
                                {proj.techStack && <p className="text-[11px] text-gray-500 mb-1">{proj.techStack}</p>}
                                {proj.description && (
                                    <ul className="ml-3.5 list-disc list-outside space-y-0.5">
                                        {bulletLines(proj.description).map((line, i) => (
                                            <li key={i} className="text-[11.5px] text-gray-700 leading-[1.42]">
                                                {line}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                </MinSection>
            )}

            {/* Education */}
            {education.length > 0 && (
                <MinSection title="Education" accent={accentColor} headingStack={headingStack}>
                    <div className="space-y-2.5">
                        {education.map((edu) => {
                            const range = formatDateRange(edu.startDate, edu.endDate, "");
                            const degreeLine = [edu.degree, edu.field].filter(Boolean).join(", ");
                            return (
                                <div key={edu.id} className="break-inside-avoid">
                                    <div className="flex justify-between items-baseline gap-3">
                                        <span className="font-semibold text-[12.5px]">{edu.institution}</span>
                                        {range && <span className="text-[10.5px] text-gray-500 shrink-0 tabular-nums">{range}</span>}
                                    </div>
                                    {(degreeLine || edu.gpa) && (
                                        <div className="text-[11.5px] text-gray-600">
                                            {degreeLine}
                                            {edu.gpa ? ` · GPA ${edu.gpa}` : ""}
                                        </div>
                                    )}
                                    {edu.description && <p className="text-[11.5px] text-gray-500 mt-0.5">{edu.description}</p>}
                                </div>
                            );
                        })}
                    </div>
                </MinSection>
            )}

            {/* Skills */}
            {skillGroups.length > 0 && (
                <MinSection title="Skills" accent={accentColor} headingStack={headingStack}>
                    <div className="space-y-1">
                        {skillGroups.map((group) => (
                            <div key={group.id} className="text-[11.5px] break-inside-avoid">
                                {group.label && <span className="font-medium mr-1.5">{group.label}:</span>}
                                <span className="text-gray-600">{group.skills}</span>
                            </div>
                        ))}
                    </div>
                </MinSection>
            )}
        </div>
    );
}

function MinSection({ title, accent, headingStack, children }: { title: string; accent: string; headingStack: string; children: React.ReactNode }) {
    return (
        <section className="mb-5 last:mb-0">
            <div className="flex items-center gap-3 mb-2 break-after-avoid">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: accent, fontFamily: headingStack }}>
                    {title}
                </span>
                <div className="flex-1 h-px bg-gray-200" />
            </div>
            {children}
        </section>
    );
}
