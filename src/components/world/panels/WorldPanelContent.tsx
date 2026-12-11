import type { WorldData, WorldId } from "../types";
import AboutPanel from "./AboutPanel";
import ContactPanel from "./ContactPanel";
import ExperiencePanel from "./ExperiencePanel";
import ProjectsPanel from "./ProjectsPanel";
import SkillsPanel from "./SkillsPanel";

/** The content for one building. */
export default function WorldPanelContent({ id, data }: { id: WorldId; data: WorldData }) {
  switch (id) {
    case "about":
      return <AboutPanel data={data} />;
    case "experience":
      return <ExperiencePanel data={data} />;
    case "skills":
      return <SkillsPanel data={data} />;
    case "projects":
      return <ProjectsPanel data={data} />;
    case "contact":
      return <ContactPanel data={data} />;
  }
}
