import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "Admin dashboard",
  version: packageJson.version,
  copyright: `© ${currentYear}, Admin dashboard.`,
  meta: {
    title: "Admin dashboard ",
    description: "Admin dashboard",
  },
};
