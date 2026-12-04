import type { MicroCMSImage, MicroCMSListContent } from "microcms-js-sdk";
import { client } from "./microcms";

export interface Achievement extends MicroCMSListContent {
  date: string;
  category: string;
  event: string;
  displayName: string;
  result?: string;
  results?: {
    fieldId: "achievementResult";
    kind: "賞" | "順位" | "認定";
    name: string;
  }[];
  description?: string;
  sourceUrl?: string;
  thumbnail?: MicroCMSImage;
  thumbnailAlt?: string;
  relatedWorks?: { id: string; title: string }[];
}

export const achievementsPageSize = 12;

export function getAchievementsPage(page: number) {
  const offset = (page - 1) * achievementsPageSize;
  return client.getList<Achievement>({
    endpoint: "achievements",
    queries: {
      limit: achievementsPageSize,
      offset: offset <= 2_147_483_647 ? offset : 0,
      orders: "-date,-createdAt",
      depth: 1,
      fields:
        "id,date,category,event,displayName,result,results,description,sourceUrl,thumbnail,thumbnailAlt,relatedWorks",
    },
  });
}
