import type { ConfigContext, ExpoConfig } from "expo/config";

export default ({ config }: ConfigContext): ExpoConfig => {
  const domain = process.env.SYNKUP_APP_DOMAIN?.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const baseConfig = config as ExpoConfig;

  if (!domain) return baseConfig;

  return {
    ...baseConfig,
    ios: {
      ...baseConfig.ios,
      associatedDomains: [`applinks:${domain}`],
    },
    android: {
      ...baseConfig.android,
      intentFilters: [
        ...(baseConfig.android?.intentFilters ?? []),
        {
          action: "VIEW",
          autoVerify: true,
          category: ["BROWSABLE", "DEFAULT"],
          data: [
            { scheme: "https", host: domain, pathPrefix: "/invite" },
            { scheme: "https", host: domain, pathPrefix: "/reset-password" },
          ],
        },
      ],
    },
  };
};
