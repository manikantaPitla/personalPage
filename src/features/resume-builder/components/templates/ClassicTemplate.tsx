import { bulletLines, formatDateRange, formatDisplayUrl, resolveFontStack, type TemplateRenderProps } from "./templateUtils";

function SideSection({ title, accent, headingStack, children }: { title: string; accent: string; headingStack: string; children: React.ReactNode }) {
    return (
        <section className="mb-4 last:mb-0">
            <h2
                className="text-[9.5px] font-bold uppercase tracking-[0.14em] mb-1.5 pb-0.5 border-b border-gray-200 break-after-avoid"
                style={{ color: accent, fontFamily: headingStack }}
            >
                {title}
            </h2>
            {children}
        </section>
    );
}

function MainSection({
    title,
    primaryColor,
    headingStack,
    children,
}: {
    title: string;
    primaryColor: string;
    headingStack: string;
    children: React.ReactNode;
}) {
    return (
        <section className="mb-4 last:mb-0">
            <h2
                className="text-[10.5px] font-bold uppercase tracking-[0.13em] mb-2 pb-1 border-b border-gray-200 break-after-avoid"
                style={{ color: primaryColor, fontFamily: headingStack }}
            >
                {title}
            </h2>
            {children}
        </section>
    );
}

export default function ClassicTemplate({ data, accentColor, primaryColor, fontHeading, fontBody }: TemplateRenderProps) {
    const { personal, experience, education, skillGroups, projects } = data;
    const headingStack = resolveFontStack(fontHeading, true);
    const bodyStack = resolveFontStack(fontBody, true);

    const contactLines = [
        personal.email,
        personal.phone,
        personal.location,
        personal.website ? formatDisplayUrl(personal.website) : "",
        personal.linkedin ? formatDisplayUrl(personal.linkedin) : "",
        personal.github ? formatDisplayUrl(personal.github) : "",
    ].filter(Boolean);

    return (
        <div
            className="resume-page text-[12.5px] leading-[1.45] flex"
            style={{
                fontFamily: bodyStack,
                color: primaryColor,
                background: "#ffffff",
                width: "210mm",
                minHeight: "297mm",
                boxSizing: "border-box",
            }}
        >
            {/* Left sidebar */}
            <aside
                className="shrink-0 flex flex-col"
                style={{
                    width: "66mm",
                    background: "#f8fafc",
                    padding: "13mm 8mm",
                    borderRight: `2.5px solid ${accentColor}`,
                }}
            >
                {(personal.fullName || personal.title) && (
                    <div className="mb-5">
                        {personal.fullName && (
                            <h1 className="text-[18px] font-bold leading-tight mb-1" style={{ color: primaryColor, fontFamily: headingStack }}>
                                {personal.fullName}
                            </h1>
                        )}
                        {personal.title && (
                            <p className="text-[11.5px] font-semibold" style={{ color: accentColor }}>
                                {personal.title}
                            </p>
                        )}
                    </div>
                )}

                {contactLines.length > 0 && (
                    <SideSection title="Contact" accent={accentColor} headingStack={headingStack}>
                        <div className="space-y-1 text-[10.5px] text-gray-600 break-words">
                            {contactLines.map((line, i) => (
                                <p key={i}>{line}</p>
                            ))}
                        </div>
                    </SideSection>
                )}

                {skillGroups.length > 0 && (
                    <SideSection title="Skills" accent={accentColor} headingStack={headingStack}>
                        <div className="space-y-2">
                            {skillGroups.map((group) => (
                                <div key={group.id} className="break-inside-avoid">
                                    {group.label && <p className="text-[10.5px] font-bold text-gray-800 mb-0.5">{group.label}</p>}
                                    <p className="text-[10.5px] text-gray-600 leading-snug">{group.skills}</p>
                                </div>
                            ))}
                        </div>
                    </SideSection>
                )}

                {education.length > 0 && (
                    <SideSection title="Education" accent={accentColor} headingStack={headingStack}>
                        <div className="space-y-2.5">
                            {education.map((edu) => {
                                const range = formatDateRange(edu.startDate, edu.endDate, "");
                                const degreeLine = [edu.degree, edu.field].filter(Boolean).join(", ");
                                return (
                                    <div key={edu.id} className="break-inside-avoid">
                                        <p className="text-[11px] font-bold text-gray-800 leading-snug">{edu.institution}</p>
                                        {degreeLine && <p className="text-[10.5px] text-gray-600">{degreeLine}</p>}
                                        {(range || edu.gpa) && (
                                            <p className="text-[10px] text-gray-500 mt-0.5 tabular-nums">
                                                {[range, edu.gpa ? `GPA ${edu.gpa}` : ""].filter(Boolean).join(" · ")}
                                            </p>
                                        )}
                                        {edu.description && <p className="text-[10px] text-gray-500 mt-0.5">{edu.description}</p>}
                                    </div>
                                );
                            })}
                        </div>
                    </SideSection>
                )}
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col" style={{ padding: "13mm 11mm" }}>
                {personal.summary && (
                    <MainSection title="Profile" primaryColor={primaryColor} headingStack={headingStack}>
                        <p className="text-[12px] leading-relaxed text-gray-700">{personal.summary}</p>
                    </MainSection>
                )}

                {experience.length > 0 && (
                    <MainSection title="Experience" primaryColor={primaryColor} headingStack={headingStack}>
                        <div className="space-y-3.5">
                            {experience.map((exp) => {
                                const range = formatDateRange(exp.startDate, exp.endDate);
                                return (
                                    <div key={exp.id} className="break-inside-avoid">
                                        <div className="flex justify-between items-baseline gap-2">
                                            <span className="font-bold text-[12.5px]" style={{ color: primaryColor }}>
                                                {exp.role}
                                            </span>
                                            {range && <span className="text-[10.5px] text-gray-500 shrink-0 tabular-nums">{range}</span>}
                                        </div>
                                        {(exp.company || exp.location) && (
                                            <div className="flex justify-between items-baseline gap-2">
                                                <span className="text-[11.5px] font-semibold" style={{ color: accentColor }}>
                                                    {exp.company}
                                                </span>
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
                    </MainSection>
                )}

                {projects.length > 0 && (
                    <MainSection title="Projects" primaryColor={primaryColor} headingStack={headingStack}>
                        <div className="space-y-3">
                            {projects.map((proj) => (
                                <div key={proj.id} className="break-inside-avoid">
                                    <div className="flex justify-between items-baseline gap-2">
                                        <span className="font-bold text-[12.5px]" style={{ color: primaryColor }}>
                                            {proj.name}
                                        </span>
                                        {proj.url && <span className="text-[10.5px] text-gray-500 shrink-0">{formatDisplayUrl(proj.url)}</span>}
                                    </div>
                                    {proj.techStack && <p className="text-[11px] italic text-gray-500 mt-0.5">{proj.techStack}</p>}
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
                    </MainSection>
                )}
            </div>
        </div>
    );
}
