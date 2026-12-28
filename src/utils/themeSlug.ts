// `https://github.com/Owner/Repo?tab=readme-ov-file` → `Owner/Repo`, on any host
function repoPath(link: string): string {
  return repoUrl(link).replace(/^https:\/\/[^/]+\//i, "");
}

// `https://github.com/Owner/Repo` → `owner--repo`
export function themeSlug(link: string): string {
  return repoPath(link).replace(/\//g, "--").toLowerCase();
}

// Repo name, used as the install folder name
export function repoName(link: string): string {
  return repoPath(link).split("/").pop() || "theme-name";
}

// Repo URL without query or fragment, for clone commands
export function repoUrl(link: string): string {
  return link.trim().split(/[?#]/)[0].replace(/\/+$/, "");
}
