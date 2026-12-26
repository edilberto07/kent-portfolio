import CoinGame from "@/components/rpg/CoinGame";
import Meadow from "@/components/rpg/Meadow";
import { ContactBox, QuestList, SkillList } from "@/components/rpg/sections";
import TitleScreen from "@/components/rpg/TitleScreen";

export default function Home() {
  return (
    <>
      <a href="#quests" className="skip-link">
        Skip to projects
      </a>
      <TitleScreen />
      <main>
        <section id="quests" className="land land-grass">
          <div className="inner">
            <h2>Quests</h2>
            <QuestList />
          </div>
        </section>
        <section id="skills" className="land land-forest">
          <div className="inner">
            <h2>Skills</h2>
            <SkillList />
          </div>
        </section>
        <section id="game" className="land land-sky">
          <div className="inner">
            <h2>Mini game</h2>
            <CoinGame />
          </div>
        </section>
        <section id="contact" className="land land-grass">
          <div className="inner">
            <h2>Send a raven</h2>
            <ContactBox />
          </div>
        </section>
      </main>
      <footer className="foot">Kent Edilbert T. Tasic, Bohol, Philippines</footer>
      <Meadow />
    </>
  );
}
