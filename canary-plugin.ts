import type { ModuleFederationRuntimePlugin } from "@module-federation/runtime";

const FLAG = "casello:canary";

/**
 * Runtime plugin that points "pricing" at its next release. The shell and the
 * booking remote both load pricing, each from its own federation instance, so
 * both use this plugin and always agree on the price.
 */
export default function canary(): ModuleFederationRuntimePlugin {
  return {
    name: "casello-canary",
    // Runs for every remote, including those registered after the start.
    beforeRegisterRemote(args) {
      const { remote } = args;
      // The plugin prefixes names to keep them unique. The alias is the plain one.
      const isPricing = (remote.alias ?? remote.name) === "pricing";
      if (isPricing && "entry" in remote && isEnabled()) {
        remote.entry = remote.entry.replace(":5303", ":5306");
      }
      return args;
    },
  };
}

function isEnabled() {
  try {
    return localStorage.getItem(FLAG) === "on";
  } catch {
    // Without storage there is only the stable release.
    return false;
  }
}
