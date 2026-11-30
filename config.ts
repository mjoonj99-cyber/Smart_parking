// Repository link shown in the navbar and on the Dataset page.
// In GitHub Actions it is filled in automatically from GITHUB_REPOSITORY
// (see .github/workflows/deploy.yml). For local builds you can set it here,
// e.g. "https://github.com/<user>/<repo>". Leave empty to hide the links.
export const GITHUB_REPO_URL: string = (import.meta.env.VITE_REPO_URL as string | undefined) || "";
