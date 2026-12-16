import { Flex } from "layout";
import { TextHeading, TextSmall, TextSmallStrong } from "primitives";
import { ReactNode } from "react";

/**
 * G-8, P-1, D-1: the control of the step (close or back), the flow name, the step title and the
 * progress. Composition, positioning only. The progress is text: the design system has no
 * progress or step indicator (gap 2).
 */
export function FlowHeader({
  control,
  title,
  step,
  steps,
}: {
  control: ReactNode;
  title: string;
  step: number;
  steps: number;
}) {
  return (
    <Flex direction="column" gap="200">
      {control}
      <Flex direction="column" gap="100">
        <TextSmallStrong>Pet Mode</TextSmallStrong>
        <TextHeading elementType="h1">{title}</TextHeading>
        <TextSmall>
          Step {step} of {steps}
        </TextSmall>
      </Flex>
    </Flex>
  );
}
