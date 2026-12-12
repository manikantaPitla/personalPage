// Resume builder types — all data is session-only, never persisted to DB

export interface ResumePersonal {
    fullName: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    linkedin: string;
    github: string;
    summary: string;
}

export interface ResumeExperience {
    id: string;
    company: string;
    role: string;
    startDate: string;
    endDate: string; // empty string means "Present"
    location: string;
    description: string; // newline-separated bullet points
}

export interface ResumeEducation {
    id: string;
    institution: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
    gpa: string;
    description: string;
}

export interface ResumeSkillGroup {
    id: string;
    label: string;
    skills: string; // comma-separated
}

export interface ResumeProject {
    id: string;
    name: string;
    url: string;
    techStack: string; // comma-separated
    description: string;
}

export interface ResumeData {
    personal: ResumePersonal;
    experience: ResumeExperience[];
    education: ResumeEducation[];
    skillGroups: ResumeSkillGroup[];
    projects: ResumeProject[];
    selectedTemplateSlug: string;
    accentOverride?: string;
}

export interface ResumeTemplate {
    id: number;
    name: string;
    slug: string;
    description: string;
    layout: "single-column" | "two-column";
    fontHeading: string;
    fontBody: string;
    primaryColor: string;
    accentColor: string;
    isDefault: boolean;
    isPublished: boolean;
    sortOrder: number;
}
