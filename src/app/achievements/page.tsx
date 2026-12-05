import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageTitle from "@/components/ui/PageTitle";
import {
  type Achievement,
  getAchievements,
  isAchievementsDraftPreviewEnabled,
} from "@/lib/achievements";
import dateFormatter from "@/lib/dateFormater";
import styles from "./page.module.css";
import TimelineMotion from "./TimelineMotion";

export const metadata: Metadata = {
  title: "活動実績 | KCL Works",
  description: "KCLメンバーの外部大会や育成プログラムでの挑戦を紹介します。",
};
export const revalidate = 60;

function publicSourceUrl(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function AchievementTimeline({ entries }: { entries: Achievement[] }) {
  const years = new Map<string, Map<string, Achievement[]>>();
  for (const entry of entries) {
    const [year, month] = dateFormatter(entry.date).split("/");
    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year);
    if (!months) continue;
    const group = months.get(month);
    if (group) group.push(entry);
    else months.set(month, [entry]);
  }

  return (
    <TimelineMotion>
      {years.size > 1 && (
        <nav className={styles.yearNav} aria-label="年で移動">
          {[...years.keys()].map((year) => (
            <a key={year} href={`#year-${year}`}>
              {year}年
            </a>
          ))}
        </nav>
      )}
      <div className={styles.archive}>
        {[...years].map(([year, months]) => (
          <section
            key={year}
            className={styles.year}
            aria-labelledby={`year-${year}`}
          >
            <h2 className={styles.yearLabel} id={`year-${year}`} tabIndex={-1}>
              {year}
              <span>年</span>
            </h2>
            {[...months].map(([month, group]) => (
              <div key={month} className={styles.month}>
                <h3 className={styles.monthLabel} id={`month-${year}-${month}`}>
                  {Number(month)}月
                </h3>
                <ol className={styles.monthEntries}>
                  {group.map((entry) => (
                    <li key={entry.id} data-timeline-slot="">
                      <AchievementEntry entry={entry} />
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </section>
        ))}
      </div>
    </TimelineMotion>
  );
}

function AchievementEntry({ entry }: { entry: Achievement }) {
  const source = publicSourceUrl(entry.sourceUrl);
  const works = entry.relatedWorks?.filter((work) => work.id && work.title);
  const results = entry.results?.filter((result) => result.name?.trim());

  return (
    <article
      className={styles.entry}
      data-timeline-card=""
      id={`achievement-${entry.id}`}
      tabIndex={-1}
      aria-labelledby={`achievement-title-${entry.id}`}
    >
      {entry.thumbnail && entry.thumbnailAlt?.trim() && (
        <div className={styles.image}>
          <Image
            src={entry.thumbnail.url}
            alt={entry.thumbnailAlt}
            fill
            sizes="(max-width: 520px) 100vw, 280px"
          />
        </div>
      )}
      <div className={styles.meta}>
        <span className={styles.category}>{entry.category}</span>
        <time dateTime={entry.date}>{dateFormatter(entry.date)}</time>
      </div>
      <p className={styles.event}>{entry.event}</p>
      <h4 className={styles.name} id={`achievement-title-${entry.id}`}>
        {entry.displayName}
      </h4>
      {entry.description && (
        <p className={styles.description}>{entry.description}</p>
      )}
      {results?.length ? (
        <ul className={styles.results} aria-label="結果">
          {results.map(({ kind, name }) => (
            <li key={`${kind}:${name}`}>
              <span>{kind}</span> {name}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.result}>{entry.result?.trim() || "出場・発表"}</p>
      )}
      {(source || Boolean(works?.length)) && (
        <ul className={styles.links} aria-label="参考リンク">
          {source && (
            <li>
              <a href={source}>出典を見る</a>
            </li>
          )}
          {works?.map((work) => (
            <li key={work.id}>
              <Link href={`/works/${encodeURIComponent(work.id)}`}>
                関連作品：{work.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default async function AchievementsPage() {
  const preview = isAchievementsDraftPreviewEnabled();
  const data = await getAchievements().catch(() => null);

  return (
    <main className={styles.page} id="achievements-list">
      <PageTitle title="Achievements" />
      {data === null ? (
        <p className={styles.state}>
          {preview
            ? "下書きを取得できませんでした。プレビュー用キーの権限を確認してください。"
            : "活動実績を取得できませんでした。時間をおいて再読み込みしてください。"}
        </p>
      ) : data.length === 0 ? (
        <p className={styles.state}>
          現在、掲載されている活動実績はありません。
        </p>
      ) : (
        <AchievementTimeline entries={data} />
      )}
      {preview && (
        <p className={styles.preview}>ローカルプレビュー（下書きを含む）</p>
      )}
    </main>
  );
}
