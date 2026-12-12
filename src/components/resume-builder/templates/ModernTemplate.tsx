import { bulletLines, formatDateRange, formatDisplayUrl, resolveFontStack, type TemplateRenderProps } from "./templateUtils";

export default function ModernTemplate({ data, accentColor, primaryColor, fontHeading, fontBody }: TemplateRenderProps) {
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
            className="resume-page text-[12.5px] leading-[1.45]"
            style={{
                fontFamily: bodyStack,
                color: primaryColor,
                background: "#ffffff",
                width: "210mm",
                minHeight: "297mm",
                padding: "13mm 15mm",
                boxSizing: "border-box",
            }}
        >
            {/* Header */}
            <header className="mb-5 pb-3.5" style={{ borderBottom: `2px solid ${accentColor}` }}>
                {personal.fullName && (
                    <h1 className="text-[23px] font-bold tracking-tight leading-tight mb-0.5" style={{ color: primaryColor, fontFamily: headingStack }}>
                        {personal.fullName}
                    </h1>
                )}
                {personal.title && (
                    <p className="text-[13px] font-semibold mb-2" style={{ color: accentColor }}>
                        {personal.title}
                    </p>
                )}
                {contactItems.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-gray-600">
                        {contactItems.map((item, idx) => (
                            <span key={idx} className="inline-flex items-center gap-2.5">
                                {idx > 0 && <span className="text-gray-300 select-none">•</span>}
                                <span>{item}</span>
                            </span>
                        ))}
                    </div>
                )}
            </header>

            {/* Summary */}
            {personal.summary && (
                <Section title="Summary" accent={accentColor} headingStack={headingStack}>
                    <p className="text-[12px] leading-relaxed text-gray-700">{personal.summary}</p>
                </Section>
            )}

            {/* Experience */}
            {experience.length > 0 && (
                <Section title="Experience" accent={accentColor} headingStack={headingStack}>
                    <div className="space-y-3">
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
                                        <div className="flex justify-between items-baseline gap-3">
                                            <span className="text-[11.5px] font-medium text-gray-600">{exp.company}</span>
                                            {exp.location && <span className="text-[10.5px] text-gray-500 shrink-0">{exp.location}</span>}
                                        </div>
                                    )}
                                    {exp.description && (
                                        <ul className="mt-1 ml-3.5 list-disc list-outside space-y-0.5">
                                            {bulletLines(exp.description).map((line, i) => (
                                                <li key={i} className="text-[11.5px] text-gray-700 leading-[1.4]">
                                                    {line}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </Section>
            )}

            {/* Projects */}
            {projects.length > 0 && (
                <Section title="Projects" accent={accentColor} headingStack={headingStack}>
                    <div className="space-y-2.5">
                        {projects.map((proj) => (
                            <div key={proj.id} className="break-inside-avoid">
                                <div className="flex justify-between items-baseline gap-3">
                                    <span className="font-semibold text-[12.5px]" style={{ color: primaryColor }}>
                                        {proj.name}
                                    </span>
                                    {proj.url && <span className="text-[10.5px] text-gray-500 shrink-0">{formatDisplayUrl(proj.url)}</span>}
                                </div>
                                {proj.techStack && <p className="text-[11px] font-medium text-gray-500 mt-0.5">{proj.techStack}</p>}
                                {proj.description && (
                                    <ul className="mt-1 ml-3.5 list-disc list-outside space-y-0.5">
                                        {bulletLines(proj.description).map((line, i) => (
                                            <li key={i} className="text-[11.5px] text-gray-700 leading-[1.4]">
                                                {line}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                </Section>
            )}

            {/* Skills */}
            {skillGroups.length > 0 && (
                <Section title="Skills" accent={accentColor} headingStack={headingStack}>
                    <div className="space-y-1">
                        {skillGroups.map((group) => (
                            <div key={group.id} className="text-[11.5px] leading-snug break-inside-avoid">
                                {group.label && (
                                    <span className="font-semibold mr-1.5" style={{ color: primaryColor }}>
                                        {group.label}:
                                    </span>
                                )}
                                <span className="text-gray-700">{group.skills}</span>
                            </div>
                        ))}
                    </div>
                </Section>
            )}

            {/* Education */}
            {education.length > 0 && (
                <Section title="Education" accent={accentColor} headingStack={headingStack}>
                    <div className="space-y-2">
                        {education.map((edu) => {
                            const range = formatDateRange(edu.startDate, edu.endDate, "");
                            const degreeLine = [edu.degree, edu.field].filter(Boolean).join(", ");
                            return (
                                <div key={edu.id} className="break-inside-avoid">
                                    <div className="flex justify-between items-baseline gap-3">
                                        <span className="font-semibold text-[12px]" style={{ color: primaryColor }}>
                                            {edu.institution}
                                        </span>
                                        {range && <span className="text-[10.5px] text-gray-500 shrink-0 tabular-nums">{range}</span>}
                                    </div>
                                    {(degreeLine || edu.gpa) && (
                                        <div className="flex items-baseline gap-2 text-[11.5px] text-gray-600">
                                            {degreeLine && <span>{degreeLine}</span>}
                                            {edu.gpa && <span className="text-gray-500">· GPA: {edu.gpa}</span>}
                                        </div>
                                    )}
                                    {edu.description && <p className="text-[11.5px] text-gray-600 mt-0.5">{edu.description}</p>}
                                </div>
                            );
                        })}
                    </div>
                </Section>
            )}
        </div>
    );
}

function Section({ title, accent, headingStack, children }: { title: string; accent: string; headingStack: string; children: React.ReactNode }) {
    return (
        <section className="mb-4 last:mb-0">
            <h2
                className="text-[10.5px] font-bold uppercase tracking-[0.12em] mb-2 pb-1 break-after-avoid"
                style={{
                    color: accent,
                    borderBottom: `1px solid ${accent}33`,
                    fontFamily: headingStack,
                }}
            >
                {title}
            </h2>
            {children}
        </section>
    );
}
