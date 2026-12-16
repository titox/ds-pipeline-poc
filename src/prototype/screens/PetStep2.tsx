import { IconChevronLeft, IconInfo } from "icons";
import { Flex } from "layout";
import {
  Button,
  ButtonGroup,
  IconButton,
  Notification,
  SwitchField,
  SwitchGroup,
  Text,
  TextStrong,
} from "primitives";
import { DETECTORS } from "../data";
import { FlowHeader } from "../FlowHeader";

/** 5.3 Pet Mode, step 2: Photo detectors */
export function PetStep2({
  detectors,
  onChange,
  onBack,
  onContinue,
}: {
  /** The detectors switched on (D-6: none the first time) */
  detectors: string[];
  onChange: (detectors: string[]) => void;
  /** D-2: back to step 1 */
  onBack: () => void;
  /** D-7, D-8: ends the flow with any combination, including none */
  onContinue: () => void;
}) {
  const toggle = (room: string, on: boolean) =>
    onChange(on ? [...detectors, room] : detectors.filter((d) => d !== room));
  return (
    <>
      <main className="proto-scroll" tabIndex={0}>
        <Flex direction="column" gap="600">
          <FlowHeader
            title="Photo detectors"
            step={2}
            steps={2}
            control={
              <IconButton variant="subtle" aria-label="Back" onPress={onBack}>
                <IconChevronLeft />
              </IconButton>
            }
          />
          <Text>Choose which photo detectors should allow your pet to move freely.</Text>
          <Notification icon={<IconInfo size="24" />} role="note">
            <TextStrong>Note</TextStrong>
            <Text>
              Pet Mode will not monitor areas covered by excluded photo detectors. You can still
              request photos from those detectors.
            </Text>
          </Notification>
          <SwitchGroup>
            {DETECTORS.map((room) => (
              <SwitchField
                key={room}
                label={room}
                description="Photo detector"
                isSelected={detectors.includes(room)}
                onChange={(on) => toggle(room, on)}
              />
            ))}
          </SwitchGroup>
        </Flex>
      </main>
      {/* D-7: "Continue" stays reachable without scrolling */}
      <div className="proto-footer">
        <ButtonGroup align="justify">
          <Button variant="primary" onPress={onContinue}>
            Continue
          </Button>
        </ButtonGroup>
      </div>
    </>
  );
}
