import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Hero from "@/features/portfolio/components/public/Hero";
import About from "@/features/portfolio/components/public/About";
import Education from "@/features/portfolio/components/public/Education";
import Experience from "@/features/portfolio/components/public/Experience";
import Skills from "@/features/portfolio/components/public/Skills";
import Projects from "@/features/portfolio/components/public/Projects";
import GitHub from "@/features/portfolio/components/public/GitHub";
import Contact from "@/features/portfolio/components/public/Contact";
import { getPortfolioData } from "@/features/portfolio/queries/portfolio.queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
    const data = await getPortfolioData();
    const { name, preferredName, config, about, experience, education, skills, projects, contact, socials, githubUsername } = data;

    const sections = config.sections;
    const githubSocial = socials.find((s) => s.label === "GitHub")?.url || `https://github.com/${githubUsername}`;

    return (
        <SmoothScroll>
            <Navbar name={name} logoText={data.logoText} navCtaLabel={config.navCtaLabel} sections={sections} />
            <main>
                <Hero data={data} />
                {sections.about !== false && <About data={about} name={name} preferredName={preferredName} />}
                {sections.experience !== false && <Experience data={experience} />}
                {sections.education !== false && <Education data={education} />}
                {sections.skills !== false && <Skills data={skills} />}
                {sections.projects !== false && <Projects data={projects} githubUrl={githubSocial} />}
                {sections.github !== false && <GitHub username={githubUsername} />}
                {sections.contact !== false && <Contact data={contact} socials={socials} githubUsername={githubUsername} />}
            </main>
            <Footer name={name} logoText={data.logoText} footerNote={contact.footerNote} />
        </SmoothScroll>
    );
}
