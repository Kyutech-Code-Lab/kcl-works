import {
  createClient,
  type MicroCMSImage,
  type MicroCMSListContent,
} from "microcms-js-sdk";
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

function getDraftPreviewKey() {
  return process.env.NODE_ENV === "development"
    ? process.env.MICROCMS_ACHIEVEMENTS_DRAFT_API_KEY?.trim()
    : undefined;
}

export function isAchievementsDraftPreviewEnabled() {
  return Boolean(getDraftPreviewKey());
}

export function getAchievementsPage(page: number) {
  const draftKey = getDraftPreviewKey();
  const serviceDomain = process.env.MICROCMS_SERVICE_DOMAIN;
  const listClient =
    draftKey && serviceDomain
      ? createClient({
          serviceDomain,
          apiKey: draftKey,
        })
      : client;
  const offset = (page - 1) * achievementsPageSize;
  return listClient.getList<Achievement>({
    endpoint: "achievements",
    customRequestInit: draftKey ? { cache: "no-store" } : undefined,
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
