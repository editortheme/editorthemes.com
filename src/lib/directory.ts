import { getFamilies } from "../data";

export const DIRECTORY_PAGE_SIZE = 96;
export const directoryFamilies = [...getFamilies()].sort((a, b) => a.name.localeCompare(b.name, "en") || a.slug.localeCompare(b.slug, "en"));
export const directoryPageCount = Math.ceil(directoryFamilies.length / DIRECTORY_PAGE_SIZE);
export const directoryUrl = (page: number): string => page === 1 ? "/themes" : `/themes/page/${page}`;
