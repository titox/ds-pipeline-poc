// url=<FIGMA_NOTIFICATION_NOTIFICATION>
// source=https://github.com/titox/ds-pipeline-poc/blob/main/src/ui/primitives/Notification/Notification.tsx
// component=Notification

import figma from "figma";

const instance = figma.selectedInstance;
const rp = figma.helpers.react.renderProp;

const title = instance.getString("Title");
const icon = instance.getBoolean("Has Icon", {
  true: instance.getInstanceSwap("Icon")?.executeTemplate().example,
  false: undefined,
});
const isDismissible = instance.getBoolean("Dismissible");
// "Has Button" shows the action button. "Title2" is the Figma slot that holds the
// icon, the text, the action button and the close button; in code that is the
// Notification itself and its children, so it has no prop of its own.
const button = instance.getBoolean("Has Button", {
  true: figma.properties.children(["Button"]),
  false: undefined,
});
const body = instance.getString("Body");
const variant = instance.getEnum("Variant", {
  Message: "message",
  Alert: "alert",
});

export default {
  id: "Notification",
  imports: ['import { Notification, Text, TextStrong } from "primitives";'],
  example: figma.code`<Notification
    ${rp("icon", icon)}
    ${rp("isDismissible", isDismissible)}
    ${rp("variant", variant)}
    >
      <TextStrong>${title}</TextStrong>
      <Text>${body}</Text>
      ${button}
    </Notification>`,
  metadata: { nestable: true },
};
