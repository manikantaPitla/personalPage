import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Education from "@/components/sections/Education";
import Experience from "@/components/sections/Experience";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import GitHub from "@/components/sections/GitHub";
import Contact from "@/components/sections/Contact";
import { getPortfolioData } from "@/lib/portfolio";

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
