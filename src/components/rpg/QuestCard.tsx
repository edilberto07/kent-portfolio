import type { Quest } from "@/data/quests";

export default function QuestCard({
  quest,
  main = false,
}: {
  quest: Quest;
  main?: boolean;
}) {
  return (
    <article className={main ? "window quest quest-main" : "window quest"}>
      <h4>{quest.title}</h4>
      <p>{quest.about}</p>
      <dl>
        <div>
          <dt>Role</dt>
          <dd>{quest.role}</dd>
        </div>
        <div>
          <dt>Made with</dt>
          <dd>{quest.stack}</dd>
        </div>
      </dl>
      {quest.links && (
        <p className="quest-links">
          {quest.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          ))}
        </p>
      )}
    </article>
  );
}
