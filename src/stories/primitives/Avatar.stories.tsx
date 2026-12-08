import type { Meta, StoryObj } from "@storybook/react-vite";
import { avatarSample } from "images";
import { Flex } from "layout";
import { Avatar, AvatarBlock, AvatarButton, AvatarGroup } from "primitives";
import "react";

const meta: Meta<typeof Avatar> = {
  component: Avatar,
  title: "SDS Primitives/Avatars",
  parameters: { layout: "centered" },
};
export default meta;

export const StoryAvatar: StoryObj<typeof Avatar> = {
  name: "Avatar",
  args: { initials: "F", size: "large", square: false, src: avatarSample },
  argTypes: {
    size: { options: ["large", "medium", "small"], control: { type: "radio" } },
  },
};

const sizes = ["large", "medium", "small"] as const;

export const StoryAvatarVariants: StoryObj<typeof Avatar> = {
  name: "Avatar variants",
  render: () => (
    <Flex direction="column" gap="400">
      {[false, true].map((square) => (
        <Flex key={String(square)} gap="400" alignSecondary="center">
          {sizes.map((size) => (
            <Flex key={size} gap="200" alignSecondary="center">
              <Avatar initials="F" size={size} square={square} />
              <Avatar src={avatarSample} size={size} square={square} alt="" />
            </Flex>
          ))}
        </Flex>
      ))}
    </Flex>
  ),
};

export const StoryAvatarButton: StoryObj<typeof AvatarButton> = {
  name: "Avatar Button",
  args: {},
  render: () => (
    <Flex alignPrimary="center" gap="200" alignSecondary="center">
      <AvatarButton square size="small" src={avatarSample} />
      <AvatarButton square src={avatarSample} />
      <AvatarButton size="large" src={avatarSample} />
    </Flex>
  ),
};

export const StoryAvatarBlock: StoryObj<typeof AvatarBlock> = {
  name: "Avatar Block",
  args: {},
  render: () => (
    <AvatarBlock title="Full Name" description="@fullname420">
      <AvatarButton square size="large" src={avatarSample} />
    </AvatarBlock>
  ),
};

export const StoryAvatarGroup: StoryObj<typeof AvatarGroup> = {
  name: "Avatar Group",
  args: {
    spacing: "200",
    max: 3,
  },
  argTypes: {
    spacing: {
      options: [
        "100",
        "200",
        "300",
        "negative-100",
        "negative-200",
        "negative-300",
      ],
      control: {
        type: "select",
      },
    },
  },
  render: (args) => (
    <AvatarGroup {...args}>
      <Avatar initials="A" />
      <Avatar src={avatarSample} />
      <Avatar initials="B" />
      <Avatar src={avatarSample} />
      <Avatar initials="C" />
      <Avatar src={avatarSample} />
    </AvatarGroup>
  ),
};
