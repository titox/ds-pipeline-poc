import { IconEdit2 } from "icons";
import { Flex, FlexItem } from "layout";
import { IconButton, TextHeading } from "primitives";
import { INSTALLATION, PetMode } from "../data";
import { ActionLink, DataRow, EntryRow } from "../Rows";

/** An edit action that is present but inactive (M-15) unless it is given `onPress` */
function Edit({ what, onPress }: { what: string; onPress?: () => void }) {
  return (
    <IconButton
      variant="subtle"
      size="small"
      aria-label={`Edit ${what}`}
      isDisabled={!onPress}
      onPress={onPress}
    >
      <IconEdit2 />
    </IconButton>
  );
}

/** 5.1 My installation: installation data, then "Your role" (M-16: same order on both viewports) */
export function MyInstallation({
  petMode,
  onPetMode,
  columns = false,
  justSetUp = false,
}: {
  petMode: PetMode;
  /** Motion 6: Pet Mode was set up a moment ago */
  justSetUp?: boolean;
  /** Desktop: the two groups side by side, on the same screen (M-16) */
  columns?: boolean;
  /** M-13 and M-14: opens step 1 of the Pet Mode set-up */
  onPetMode: () => void;
}) {
  const data = (
    <div className="proto-rows">
      <DataRow label="Installation ID" value={INSTALLATION.id} />
      <DataRow
        label="Installation name"
        value={INSTALLATION.name}
        action={<Edit what="installation name" />}
      />
      <DataRow
        label="Installation address"
        value={INSTALLATION.address}
        action={<ActionLink>Alarm system move</ActionLink>}
      />
      <DataRow
        label="Account owner"
        value={INSTALLATION.owner}
        action={<ActionLink>Change account owner</ActionLink>}
      />
      <DataRow
        label="Pet Mode"
        value={petMode?.name}
        fresh={justSetUp}
        action={
          petMode ? (
            <Edit what="Pet Mode" onPress={onPetMode} />
          ) : (
            <ActionLink onPress={onPetMode}>Set up now</ActionLink>
          )
        }
      />
      <DataRow
        label="Contact language"
        value={INSTALLATION.language}
        action={<Edit what="contact language" />}
      />
    </div>
  );
  const role = (
    <Flex direction="column" gap="200" className="proto-block">
      {/* M-7: a label naming the role may come later; hidden until its content is defined */}
      <TextHeading elementType="h2">Your role</TextHeading>
      <div className="proto-rows">
        <EntryRow title="Role" description="Account owner" />
        <EntryRow
          title="Emergency contacts"
          description="Who we call when your alarm is triggered"
        />
        <EntryRow title="Keywords" description="Your verification phrases for phone calls" />
        <EntryRow
          title="User management"
          description="Add or edit people who can access your system"
        />
        <EntryRow
          title="System notifications"
          description="Choose when and how you get alerts"
        />
      </div>
    </Flex>
  );
  return columns ? (
    <Flex type="half" gap="1200">
      <FlexItem size="half">{data}</FlexItem>
      <FlexItem size="half">{role}</FlexItem>
    </Flex>
  ) : (
    <Flex direction="column" gap="600" className="proto-block">
      {data}
      {role}
    </Flex>
  );
}
