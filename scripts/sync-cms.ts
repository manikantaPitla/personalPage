import fs from 'fs';
import path from 'path';

// Define the shape we expect from the CMS
interface CMSData {
  bio: any;
  experiences: any[];
  skills: any[];
  showcases: any[];
}

async function sync() {
  const CMS_API_URL = process.env.CMS_API_URL || 'http://localhost:3000';
  console.log(`Syncing portfolio data from ${CMS_API_URL}/api/public/portfolio...`);

  try {
    const res = await fetch(`${CMS_API_URL}/api/public/portfolio`);
    
    if (!res.ok) {
      console.error(`Failed to fetch CMS data: ${res.status} ${res.statusText}`);
      process.exit(1);
    }

    const data = (await res.json()) as CMSData;

    if (!data || !data.bio) {
      console.error('Invalid CMS data received. Missing bio object.');
      process.exit(1);
    }

    // Map the CMS data exactly to UnifiedPortfolioData
    const mappedData = {
      name: data.bio.name,
      shortName: data.bio.shortName || data.bio.name,
      initials: (data.bio.name || "A").split(' ').map((n: string) => n[0]).join('').substring(0, 2),
      role: data.bio.title,
      email: data.bio.email,
      location: data.bio.location,
      availability: data.bio.availability || "Open to Work",
      responseTime: data.bio.responseTime || "Replies within 24 hours",
      githubUsername: data.bio.github,
      resumeUrl: data.bio.resumeUrl || "",
      avatarUrl: data.bio.avatarUrl || data.bio.image || "https://res.cloudinary.com/jvmkdwil/image/upload/v1791807364/mani-potrait.jpg",
      socials: [
        { label: "GitHub", href: `https://github.com/${data.bio.github}` },
        { label: "LinkedIn", href: data.bio.linkedin },
        { label: "Instagram", href: data.bio.instagram },
      ].filter(s => s.href),
      hero: {
        avatarUrl: data.bio.avatarUrl || data.bio.image || "https://res.cloudinary.com/jvmkdwil/image/upload/v1791807364/mani-potrait.jpg",
        eyebrow: data.bio.title,
        headline: data.bio.headline,
        intro: data.bio.intro,
        primaryCta: { label: "View Projects", href: "#projects" },
        secondaryCta: { label: "Get in Touch", href: "#contact" },
      },
      about: {
        headingName: data.bio.shortName || data.bio.name?.split(' ')[0] || "There",
        lead: data.bio.aboutLead || data.bio.about?.substring(0, 50),
        body: data.bio.about,
        stats: data.bio.stats || [],
        infoCards: [
          { label: "Location", value: data.bio.location },
          { label: "Email", value: data.bio.email },
          { label: "GitHub", value: data.bio.github },
        ],
      },
      education: data.experiences
        .filter((exp: any) => exp.isEducation)
        .map((exp: any) => ({
          year: `${exp.startDate} – ${exp.endDate || 'Present'}`,
          title: exp.role,
          subtitle: exp.company,
          bullets: exp.description ? exp.description.split('\n').filter((b: string) => b.trim() !== '') : [],
        })),
      experience: data.experiences
        .filter((exp: any) => !exp.isEducation)
        .map((exp: any) => ({
          year: `${exp.startDate} – ${exp.endDate || 'Present'}`,
          title: exp.role,
          subtitle: exp.company,
          bullets: exp.description ? exp.description.split('\n').filter((b: string) => b.trim() !== '') : [],
          links: exp.links || [],
        })),
      skills: [],
      projects: data.showcases.map((proj: any, idx: number) => ({
        number: (idx + 1).toString().padStart(2, '0'),
        title: proj.title,
        category: proj.techStack,
        year: proj.year ? proj.year.toString() : "",
        description: proj.description,
        link: proj.liveUrl || "",
        github: proj.githubUrl || "",
        image: proj.image || "",
        color: ["from-blue-300 to-indigo-500", "from-orange-400 to-orange-600", "from-emerald-200 to-teal-400", "from-amber-200 to-amber-400"][idx % 4],
      })),
      contact: {
        headline: data.bio.contactHeadline || "Let's work together.",
        ctaLabel: "Send a message",
        footerNote: "",
      },
    };

    // Group skills
    const categories = Array.from(new Set(data.skills.map(s => s.category)));
    mappedData.skills = categories.map(cat => ({
      title: cat,
      skills: data.skills.filter(s => s.category === cat).map(s => s.name)
    })) as any;

    const outPath = path.join(process.cwd(), 'src', 'data', 'portfolio-generated.json');
    fs.writeFileSync(outPath, JSON.stringify(mappedData, null, 2));
    console.log(`Successfully wrote CMS data to ${outPath}`);

  } catch (err) {
    console.error('Failed to sync CMS data:', err);
    process.exit(1);
  }
}

sync();
