import React from "react";
import PageHero from "@/components/layout/PageHero";

type MissionHeroProps = React.ComponentProps<typeof PageHero> & {
  /** Kept for API compatibility; every variant renders the shared dark hero. */
  variant?: "warm" | "dark" | "sunrise" | "ember";
};

/** Thin wrapper over PageHero (badge defaults to "Misión"); accepts all PageHero props, e.g. `crumbs`. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const MissionHero: React.FC<MissionHeroProps> = ({ badge = "Misión", variant, ...rest }) => <PageHero badge={badge} {...rest} />;

export default MissionHero;
