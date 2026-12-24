import type { ProjectMeta } from "@/content/lib";

export function splitTitle(title: string): [string, string] {
  const trimmed = title.trim();
  const camelMatch = trimmed.match(/^(\w+?)([A-Z]\w*)$/);
  if (camelMatch) return [camelMatch[1], camelMatch[2]];

  const lastSpace = trimmed.lastIndexOf(" ");
  if (lastSpace > 0) {
    return [trimmed.slice(0, lastSpace + 1), trimmed.slice(lastSpace + 1)];
  }

  const midpoint = Math.ceil(trimmed.length / 2);
  return [trimmed.slice(0, midpoint), trimmed.slice(midpoint)];
}

export function getProjectStatus(
  project: Pick<ProjectMeta, "slug" | "projectUrl" | "repoUrl">,
) {
  if (project.projectUrl) {
    return { label: "Live", cls: "li-status--live" };
  }
  if (project.repoUrl) {
    return { label: "Open source", cls: "li-status--code" };
  }
  return { label: "Private", cls: "li-status--archive" };
}
