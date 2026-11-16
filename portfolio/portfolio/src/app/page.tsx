import { MODAL_UI, PROJECTS, SECTIONS, SITE, THEME_UI } from "@/data/portfolio";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { ProjectModal } from "@/components/ProjectModal";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ContactSection } from "@/components/sections/ContactSection";

export default function Home() {
  return (
    <>
      {/* Data is passed as props so client components don't bundle the whole data module. */}
      <Header handle={SITE.handle} sections={SECTIONS} themeLabels={THEME_UI} />
      <main className="relative z-10">
        <HeroSection />
        <AboutSection />
        <ProjectsSection />
        <ExperienceSection />
        <SkillsSection />
        <ContactSection />
      </main>
      <SiteFooter />
      <ProjectModal projects={PROJECTS} copy={MODAL_UI} />
    </>
  );
}
