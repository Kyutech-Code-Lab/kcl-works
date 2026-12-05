import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import CardList from "@/components/CardList";
import Pagination from "@/components/ui/Pagination";
import { getWorksPage, worksPageSize } from "@/lib/microcms";
import styles from "./styles.module.css";

interface PaginatedWorksProps {
  heading: ReactNode;
  pathname: string;
  requestedPage?: string | string[];
  eventId?: string;
  eventTitle?: string;
  draftKey?: string;
}

export default async function PaginatedWorks({
  heading,
  pathname,
  requestedPage,
  eventId,
  eventTitle,
  draftKey,
}: PaginatedWorksProps) {
  const pageHref = (page: number) => {
    const query = new URLSearchParams({ page: String(page) });
    if (draftKey) query.set("draftKey", draftKey);
    return `${pathname}?${query}#works-list`;
  };

  if (
    requestedPage !== undefined &&
    (typeof requestedPage !== "string" || !/^[1-9][0-9]*$/.test(requestedPage))
  ) {
    redirect(pageHref(1));
  }

  const currentPage = Number(requestedPage ?? 1);
  const data = await getWorksPage(currentPage, eventId).catch((error) => {
    console.error("作品一覧の取得に失敗しました。", error);
    return null;
  });
  const totalPages = data ? Math.ceil(data.totalCount / worksPageSize) : 0;
  const lastPage = Math.max(1, totalPages);

  if (data && currentPage > lastPage) {
    redirect(pageHref(lastPage));
  }

  return (
    <section id="works-list" className={styles.section}>
      {heading}
      {data === null ? (
        <p className={styles.message}>
          作品一覧を取得できませんでした。時間をおいて再読み込みしてください。
        </p>
      ) : data.contents.length === 0 ? (
        <p className={styles.message}>掲載されている作品はありません。</p>
      ) : (
        <CardList
          contents={data.contents}
          isEvent={false}
          eventId={eventId}
          eventTitle={eventTitle}
        />
      )}
      {totalPages > 1 && (
        <Pagination
          label="作品一覧のページ送り"
          currentPage={currentPage}
          totalPages={totalPages}
          pageHref={pageHref}
        />
      )}
    </section>
  );
}
