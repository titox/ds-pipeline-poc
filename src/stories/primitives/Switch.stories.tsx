import React from "react";
import { useArgs } from "storybook/preview-api";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SwitchField, SwitchGroup } from "primitives";

const meta: Meta<typeof SwitchField> = {
  component: SwitchField,
  title: "SDS Primitives/Inputs/Switch",
  parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj<typeof SwitchField>;

/**
 * Story-only controls that mirror Figma properties with no matching prop on
 * the field. The label and the description are shown by passing their text.
 */
type FigmaControls = {
  hasLabel?: boolean;
  hasDescription?: boolean;
};
const storyControl = "Story control, not a prop. Mirrors the Figma property: ";

export const StorySwitchField: StoryObj<
  React.ComponentProps<typeof SwitchField> & FigmaControls
> = {
  name: "Switch Field",
  args: {
    hasLabel: true,
    label: "Label",
    hasDescription: true,
    description: "Description",
    isSelected: true,
    isDisabled: false,
  },
  argTypes: {
    hasLabel: {
      name: "Has Label",
      control: { type: "boolean" },
      description:
        storyControl +
        "shows the label. Without a label the switch needs an `aria-label`.",
    },
    label: { control: { type: "text" } },
    hasDescription: {
      name: "Has Description",
      control: { type: "boolean" },
      description: storyControl + "shows the description.",
    },
    description: { control: { type: "text" } },
    isSelected: { control: { type: "boolean" } },
    isDisabled: { control: { type: "boolean" } },
  },
  render: ({ hasLabel, hasDescription, label, description, ...args }) => {
    const [{ isSelected }, updateArgs] = useArgs();
    return (
      <SwitchField
        {...args}
        label={hasLabel ? label : undefined}
        aria-label={hasLabel ? undefined : label}
        description={hasDescription ? description : undefined}
        isSelected={isSelected}
        onChange={(value) => updateArgs({ isSelected: value })}
      />
    );
  },
};

const states = ["Default", "Hover", "Focus", "Disabled"] as const;
const valueTypes = ["Unchecked", "Checked"] as const;

/**
 * Mirrors the eight Figma variants: `State` in columns, `Value Type` in rows.
 * Hover and Focus are interaction states, so the play function hovers one
 * field and moves keyboard focus to another.
 */
export const StorySwitchStates: Story = {
  name: "Switch States",
  parameters: { layout: "padded" },
  render: () => (
    <div
      style={{
        display: "grid",
        gap: "var(--sds-size-space-600)",
        gridTemplateColumns: `repeat(${states.length}, 14rem)`,
        alignItems: "start",
      }}
    >
      {valueTypes.map((valueType) =>
        states.map((state) => (
          <SwitchField
            key={`${state} ${valueType}`}
            label={`${state}, ${valueType}`}
            description="Description"
            isSelected={valueType === "Checked"}
            isDisabled={state === "Disabled"}
            onChange={() => {}}
          />
        )),
      )}
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const target = canvas.getByRole("switch", { name: "Focus, Checked" });
    for (let i = 0; i < 12 && document.activeElement !== target; i++) {
      await userEvent.tab();
    }
    await userEvent.hover(
      canvas.getByRole("switch", { name: "Hover, Checked" }),
    );
  },
};

export const StorySwitchGroup: StoryObj<typeof SwitchGroup> = {
  name: "Switch Group",
  args: {},
  render: (args) => {
    return (
      <SwitchGroup {...args}>
        <SwitchField
          label="Enable"
          description="Allow others to embed your event details on their own site."
        />
        <SwitchField label="Dont you love it" description="Something magical" />
      </SwitchGroup>
    );
  },
};
