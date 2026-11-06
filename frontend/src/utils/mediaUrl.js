import { backend_url } from "../server";

export const getMediaUrl = (media) => {
  if (typeof media !== "string" || !media) return "";
  if (/^(https?:|data:|blob:)/i.test(media)) return media;
  return `${backend_url}${media.replace(/^\/+/, "")}`;
};
