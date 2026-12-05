import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageTitle from "@/components/ui/PageTitle";
import {
  type Achievement,
  achievementsPageSize,
  getAchievementsPage,
  isAchievementsDraftPreviewEnabled,
} from "@/lib/achievements";
import dateFormatter from "@/lib/dateFormater";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "活動実績 | KCL Works",
  description: "KCLメンバーの外部大会や育成プログラムでの挑戦を紹介します。",
};
export const revalidate = 60;

const pageHref = (page: number) =>
  page === 1 ? "/achievements" : `/achievements?page=${page}`;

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

function AchievementCard({ entry }: { entry: Achievement }) {
  const source = publicSourceUrl(entry.sourceUrl);
  const works = entry.relatedWorks?.filter((work) => work.id && work.title);
  const results = entry.results?.filter((result) => result.name?.trim());

  return (
    <article
      className={styles.card}
      aria-labelledby={`achievement-${entry.id}`}
    >
      {entry.thumbnail && entry.thumbnailAlt?.trim() && (
        <div className={styles.image}>
          <Image
            src={entry.thumbnail.url}
            alt={entry.thumbnailAlt}
            fill
            sizes="(max-width: 720px) 100vw, 520px"
          />
        </div>
      )}
      <div className={styles.meta}>
        <span className={styles.category}>{entry.category}</span>
        <time dateTime={entry.date}>{dateFormatter(entry.date)}</time>
      </div>
      <p className={styles.event}>{entry.event}</p>
      <h2 className={styles.name} id={`achievement-${entry.id}`}>
        {entry.displayName}
      </h2>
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

export default async function AchievementsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { page: requested } = await searchParams;
  if (
    requested !== undefined &&
    (typeof requested !== "string" || !/^[1-9][0-9]*$/.test(requested))
  ) {
    redirect(pageHref(1));
  }
  const current = Number(requested ?? 1);
  const preview = isAchievementsDraftPreviewEnabled();
  const data = await getAchievementsPage(current).catch(() => null);
  const pages = data
    ? Math.max(1, Math.ceil(data.totalCount / achievementsPageSize))
    : 1;
  if (data && current > pages) redirect(pageHref(pages));

  return (
    <main className={styles.page}>
      <PageTitle title="活動実績" />
      <p className={styles.lead}>
        KCLメンバーの外部コンテストやハッカソン、育成プログラムでの挑戦を紹介します。
      </p>
      {preview && (
        <p className={styles.preview}>ローカルプレビュー（下書きを含む）</p>
      )}
      {data === null ? (
        <p className={styles.state}>
          {preview
            ? "下書きを取得できませんでした。プレビュー用キーの権限を確認してください。"
            : "活動実績を取得できませんでした。時間をおいて再読み込みしてください。"}
        </p>
      ) : data.contents.length === 0 ? (
        <p className={styles.state}>
          現在、掲載されている活動実績はありません。
        </p>
      ) : (
        <div className={styles.grid}>
          {data.contents.map((entry) => (
            <AchievementCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
      {pages > 1 && (
        <nav className={styles.pagination} aria-label="活動実績のページ送り">
          {current > 1 ? (
            <Link href={pageHref(current - 1)} prefetch={false}>
              前のページ
            </Link>
          ) : (
            <span className={styles.unavailable}>前のページ</span>
          )}
          <span aria-current="page">
            {current} / {pages}
          </span>
          {current < pages ? (
            <Link href={pageHref(current + 1)} prefetch={false}>
              次のページ
            </Link>
          ) : (
            <span className={styles.unavailable}>次のページ</span>
          )}
        </nav>
      )}
    </main>
  );
}
