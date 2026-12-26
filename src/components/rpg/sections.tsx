import { contacts, EMAIL, gear, mainQuest, partyQuests, soloQuests } from "@/data/quests";
import QuestCard from "./QuestCard";

// Shared by the normal page and by the windows on the walking map.
export function QuestList() {
  return (
    <>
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
    </>
  );
}

export function SkillList() {
  return (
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
  );
}

export function ContactBox() {
  return (
    <div className="window contact">
      <p>Questions, ideas or just hello? Email is the fastest way to reach me.</p>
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
  );
}
