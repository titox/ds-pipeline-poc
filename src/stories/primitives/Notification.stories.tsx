import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconInfo } from "icons";
import { Flex } from "layout";
import {
  Button,
  ButtonDanger,
  Notification,
  Text,
  TextStrong,
} from "primitives";

const meta: Meta<typeof Notification> = {
  component: Notification,
  title: "SDS Primitives/Notification",
  parameters: { layout: "centered" },
};
export default meta;

type NotificationStoryArgs = {
  variant: "message" | "alert";
  isDismissible: boolean;
  hasIcon: boolean;
  hasButton: boolean;
  title: string;
  body: string;
  onDismiss?: () => void;
};

// Figma defaults (Notification 124:8256): Message, Dismissible, Has Icon and
// Has Button on, Title "Title", Body "Body text.". In Alert the action button is
// the Danger Subtle button; in Message it is the Primary button.
const renderNotification = ({
  variant,
  isDismissible,
  hasIcon,
  hasButton,
  title,
  body,
  onDismiss,
}: NotificationStoryArgs) => (
  <div style={{ width: 300 }}>
    <Notification
      variant={variant}
      isDismissible={isDismissible}
      onDismiss={onDismiss}
      icon={hasIcon ? <IconInfo size="20" /> : undefined}
    >
      <TextStrong>{title}</TextStrong>
      <Text>{body}</Text>
      {hasButton &&
        (variant === "alert" ? (
          <ButtonDanger size="small" variant="danger-subtle">
            Button
          </ButtonDanger>
        ) : (
          <Button size="small">Button</Button>
        ))}
    </Notification>
  </div>
);

const defaults: NotificationStoryArgs = {
  variant: "message",
  isDismissible: true,
  hasIcon: true,
  hasButton: true,
  title: "Title",
  body: "Body text.",
};

export const StoryNotification: StoryObj<NotificationStoryArgs> = {
  name: "Notification",
  args: defaults,
  argTypes: {
    variant: { control: { type: "select" }, options: ["message", "alert"] },
    onDismiss: { action: "dismissed" },
  },
  render: renderNotification,
};

export const StoryNotificationVariants: StoryObj<NotificationStoryArgs> = {
  name: "Notification variants",
  render: () => (
    <Flex direction="column" gap="600">
      {(["message", "alert"] as const).map((variant) => (
        <Flex key={variant} direction="column" gap="400">
          {renderNotification({ ...defaults, variant })}
          {renderNotification({ ...defaults, variant, hasIcon: false })}
          {renderNotification({ ...defaults, variant, hasButton: false })}
          {renderNotification({ ...defaults, variant, isDismissible: false })}
        </Flex>
      ))}
    </Flex>
  ),
};
