import { JumpNav } from "@/components/ui/jump-nav";
import { featureGroups } from "@/data/features";

type FeaturesJumpNavProps = {
  labels: Record<string, string>;
  ariaLabel: string;
};

/** Features-page wrapper around the shared JumpNav. */
export function FeaturesJumpNav({ labels, ariaLabel }: FeaturesJumpNavProps) {
  return (
    <JumpNav
      items={featureGroups.map(({ id, anchor }) => ({ id, anchor }))}
      labels={labels}
      ariaLabel={ariaLabel}
    />
  );
}
