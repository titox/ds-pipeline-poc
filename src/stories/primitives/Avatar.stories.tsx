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
  args: { title: "Title", description: "Description" },
  parameters: { controls: { include: ["title", "description"] } },
  render: (args) => (
    <AvatarBlock {...args}>
      <Avatar size="large" src={avatarSample} initials="F" />
    </AvatarBlock>
  ),
};

export const StoryAvatarBlockList: StoryObj<typeof AvatarBlock> = {
  name: "Avatar Block list",
  render: () => (
    <div style={{ display: "grid", gap: "var(--sds-size-space-400)" }}>
      <AvatarBlock title="Ana Torres" description="Product designer">
        <Avatar size="large" src={avatarSample} initials="A" />
      </AvatarBlock>
      <AvatarBlock title="Leo Martín" description="Engineer">
        <Avatar size="large" initials="L" />
      </AvatarBlock>
      <AvatarBlock title="Sara Gil" description="Researcher">
        <Avatar size="large" initials="S" />
      </AvatarBlock>
    </div>
  ),
};

export const StoryAvatarGroup: StoryObj<typeof AvatarGroup> = {
  name: "Avatar Group",
  args: {
    spacing: "spaced",
    showOverflow: true,
    max: 3,
  },
  argTypes: {
    spacing: {
      options: ["overlap", "spaced"],
      control: { type: "radio" },
    },
  },
  render: (args) => (
    <AvatarGroup {...args}>
      <Avatar src={avatarSample} />
      <Avatar src={avatarSample} />
      <Avatar src={avatarSample} />
      <Avatar src={avatarSample} />
      <Avatar src={avatarSample} />
    </AvatarGroup>
  ),
};

export const StoryAvatarGroupVariants: StoryObj<typeof AvatarGroup> = {
  name: "Avatar Group variants",
  render: () => (
    <Flex direction="column" gap="400">
      {(["overlap", "spaced"] as const).map((spacing) => (
        <AvatarGroup key={spacing} spacing={spacing} max={3}>
          <Avatar src={avatarSample} />
          <Avatar src={avatarSample} />
          <Avatar src={avatarSample} />
          <Avatar src={avatarSample} />
        </AvatarGroup>
      ))}
      <AvatarGroup spacing="spaced" max={3} showOverflow={false}>
        <Avatar src={avatarSample} />
        <Avatar src={avatarSample} />
        <Avatar src={avatarSample} />
        <Avatar src={avatarSample} />
      </AvatarGroup>
      <AvatarGroup spacing="overlap" max={3}>
        {Array.from({ length: 15 }, (_, i) => (
          <Avatar key={i} src={avatarSample} />
        ))}
      </AvatarGroup>
    </Flex>
  ),
};
