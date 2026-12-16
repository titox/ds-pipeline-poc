import { IconChevronRight } from "icons";
import { Flex } from "layout";
import { IconButton, Text, TextLink, TextSmall, TextStrong } from "primitives";
import { MouseEvent, ReactNode } from "react";

// Compositions of design system parts, positioning only.

/** M-1 to M-6: item name, its value, and an action at the end of the row */
export function DataRow({
  label,
  value,
  action,
  fresh = false,
}: {
  label: string;
  value?: string;
  action?: ReactNode;
  /** Motion 6: the value and the action have just changed and fade in */
  fresh?: boolean;
}) {
  const motion = fresh ? "proto-just-set" : undefined;
  return (
    <Flex alignPrimary="space-between" alignSecondary="center" gap="400">
      <Flex direction="column" gap="100" className="proto-fill">
        <TextSmall>{label}</TextSmall>
        {value && <Text className={motion}>{value}</Text>}
      </Flex>
      {action && <span className={motion}>{action}</span>}
    </Flex>
  );
}

/** M-8 to M-12: an entry that opens a detail screen. Inactive in this prototype (PRD section 8). */
export function EntryRow({ title, description }: { title: string; description: string }) {
  return (
    <Flex alignPrimary="space-between" alignSecondary="center" gap="400">
      <Flex direction="column" gap="100" className="proto-fill">
        <TextStrong>{title}</TextStrong>
        <TextSmall>{description}</TextSmall>
      </Flex>
      <IconButton variant="subtle" size="small" aria-label={`Open ${title}`} isDisabled>
        <IconChevronRight />
      </IconButton>
    </Flex>
  );
}

/**
 * A link. Without `onPress` it is present but inactive (M-15, gap 5: TextLink has no disabled state).
 */
export function ActionLink({ children, onPress }: { children: string; onPress?: () => void }) {
  const click = (event: MouseEvent) => {
    event.preventDefault();
    onPress?.();
  };
  return (
    <TextLink href="#" className="proto-link" onClick={click} aria-disabled={onPress ? undefined : true}>
      {children}
    </TextLink>
  );
}
