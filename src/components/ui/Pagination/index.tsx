import Link from "next/link";
import styles from "./styles.module.css";

export default function Pagination({
  label,
  currentPage,
  totalPages,
  pageHref,
}: {
  label: string;
  currentPage: number;
  totalPages: number;
  pageHref: (page: number) => string;
}) {
  const start = Math.max(2, Math.min(currentPage - 1, totalPages - 3));
  const end = Math.min(totalPages - 1, start + 2);
  const pages = [
    1,
    ...Array.from({ length: end - start + 1 }, (_, i) => start + i),
    totalPages,
  ];

  return (
    <nav className={styles.pagination} aria-label={label}>
      {currentPage === 1 ? (
        <button
          type="button"
          className={styles.previous}
          aria-label="前のページ"
          disabled
        />
      ) : (
        <Link
          className={styles.previous}
          href={pageHref(currentPage - 1)}
          prefetch={false}
          aria-label="前のページ"
        />
      )}
      {pages.map((page, index) => (
        <span className={styles.pageGroup} key={page}>
          {index > 0 && page - pages[index - 1] > 1 && (
            <span aria-hidden="true">…</span>
          )}
          {page === currentPage ? (
            <span className={styles.current} aria-current="page">
              {page}
            </span>
          ) : (
            <Link
              href={pageHref(page)}
              prefetch={false}
              aria-label={`${page}ページ目`}
            >
              {page}
            </Link>
          )}
        </span>
      ))}
      {currentPage === totalPages ? (
        <button
          type="button"
          className={styles.next}
          aria-label="次のページ"
          disabled
        />
      ) : (
        <Link
          className={styles.next}
          href={pageHref(currentPage + 1)}
          prefetch={false}
          aria-label="次のページ"
        />
      )}
    </nav>
  );
}
