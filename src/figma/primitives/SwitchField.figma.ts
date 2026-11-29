// url=<FIGMA_INPUTS_SWITCH_FIELD>
// source=https://github.com/titox/ds-pipeline-poc/blob/main/src/ui/primitives/Switch/Switch.tsx
// component=SwitchField

import figma from "figma";

const instance = figma.selectedInstance;
const rp = figma.helpers.react.renderProp;

const label = instance.getBoolean("Has Label", {
  true: instance.getString("Label"),
  false: undefined,
});
// Without a visible label the switch still needs a name.
const ariaLabel = instance.getBoolean("Has Label", {
  true: undefined,
  false: instance.getString("Label"),
});
const description = instance.getBoolean("Has Description", {
  true: instance.getString("Description"),
  false: undefined,
});
const defaultSelected = instance.getEnum("Value Type", { Checked: true });
const isDisabled = instance.getEnum("State", { Disabled: true });

export default {
  id: "SwitchField",
  imports: ['import { SwitchField } from "primitives";'],
  example: figma.code`<SwitchField
      ${rp("label", label)}
      ${rp("aria-label", ariaLabel)}
      ${rp("description", description)}
      ${rp("defaultSelected", defaultSelected)}
      ${rp("isDisabled", isDisabled)}
    />`,
  metadata: { nestable: true },
};
