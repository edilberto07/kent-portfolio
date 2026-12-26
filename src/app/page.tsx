import CoinGame from "@/components/rpg/CoinGame";
import Meadow from "@/components/rpg/Meadow";
import QuestCard from "@/components/rpg/QuestCard";
import TitleScreen from "@/components/rpg/TitleScreen";
import {
  contacts,
  EMAIL,
  gear,
  mainQuest,
  partyQuests,
  soloQuests,
} from "@/data/quests";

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
            <h3>Main quest</h3>
            <QuestCard quest={mainQuest} main />
            <h3>Party quests</h3>
            <p className="hint">Projects I helped with.</p>
            <div className="grid">
              {partyQuests.map((quest) => (
                <QuestCard key={quest.title} quest={quest} />
              ))}
            </div>
            <h3>Solo quests</h3>
            <p className="hint">My own projects.</p>
            <div className="grid">
              {soloQuests.map((quest) => (
                <QuestCard key={quest.title} quest={quest} />
              ))}
            </div>
          </div>
        </section>

        <section id="skills" className="land land-forest">
          <div className="inner">
            <h2>Skills</h2>
            <div className="grid">
              {gear.map((group) => (
                <div key={group.title} className="window">
                  <h3>{group.title}</h3>
                  <div className="bar" aria-hidden>
                    {[1, 2, 3].map((n) => (
                      <i key={n} className={n <= group.level ? "on" : undefined} />
                    ))}
                  </div>
                  <p>{group.note}</p>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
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
            <div className="window contact">
              <p>
                Questions, ideas or just hello? Email is the fastest way to reach
                me.
              </p>
              <p className="contact-mail">
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </p>
              <p className="buttons">
                {contacts.map((contact) => (
                  <a
                    key={contact.label}
                    className="button"
                    href={contact.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {contact.label}
                  </a>
                ))}
                <a className="button button-gold" href="/Kent-Tasic-CV.pdf" download>
                  Download CV
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="foot">Kent Edilbert T. Tasic, Bohol, Philippines</footer>
      <Meadow />
    </>
  );
}
