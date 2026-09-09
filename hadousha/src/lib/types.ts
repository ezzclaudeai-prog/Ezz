export type Who = "ezz" | "hadousha";

export const NAMES: Record<Who, string> = {
  ezz: "عز ❤️",
  hadousha: "هدوووشه ❤️",
};

export const other = (w: Who): Who => (w === "ezz" ? "hadousha" : "ezz");

export interface Message {
  id: string;
  sender: Who;
  type: "text" | "image";
  content: string;
  image_url?: string | null;
  hearted: boolean;
  read_at: string | null;
  created_at: string;
  pending?: boolean;
  failed?: boolean;
}
