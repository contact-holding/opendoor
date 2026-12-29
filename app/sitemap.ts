import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://opendoors.app";
  const routes = [
    "",
    "/recherche",
    "/louer-un-logement",
    "/acheter-une-maison",
    "/a-propos",
    "/contact",
  ];

  return ["fr", "en"].flatMap((locale) =>
    routes.map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      lastModified: new Date(),
    }))
  );
}

