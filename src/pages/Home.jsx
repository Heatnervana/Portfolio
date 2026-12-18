import { useEffect, useState } from "react";
import { ContactStop } from "../components/ContactStop";
import { IntroStop } from "../components/IntroStop";
import { MethodStop } from "../components/MethodStop";
import { ProjectPanel } from "../components/ProjectPanel";
import { ProjectsStop } from "../components/ProjectsStop";
import { Rail } from "../components/Rail";
import { ToolkitStop } from "../components/ToolkitStop";
import { TopBar } from "../components/TopBar";
import { projects } from "../data/site";
import { startJourney } from "../library/journey";
import { startSmoothScroll } from "../library/motion";
import { BoardScene } from "../scene/BoardScene";

export const Home = () => {
  const [opened, setOpened] = useState(null);

  useEffect(() => {
    const stopScroll = startSmoothScroll();
    const stopJourney = startJourney();
    return () => {
      stopScroll();
      stopJourney();
    };
  }, []);

  return (
    <>
      <BoardScene />
      <TopBar />
      <main className="relative">
        <IntroStop />
        <ProjectsStop onOpen={setOpened} />
        <MethodStop />
        <ToolkitStop />
        <ContactStop />
      </main>
      <Rail />
      <ProjectPanel
        project={opened === null ? null : projects[opened]}
        index={opened ?? 0}
        onClose={() => setOpened(null)}
      />
    </>
  );
};
