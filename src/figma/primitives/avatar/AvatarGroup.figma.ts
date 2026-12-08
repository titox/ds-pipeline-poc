// url=<FIGMA_AVATARS_AVATAR_GROUP>
// source=https://github.com/titox/ds-pipeline-poc/blob/main/src/ui/primitives/Avatar/Avatar.tsx
// component=AvatarGroup

import figma from "figma"

const instance = figma.selectedInstance
const spacing = instance.getEnum("Spacing", {
  Overlap: "overlap",
  Spaced: "spaced",
})
const showOverflow = instance.getBoolean("Show Overflow")
// Figma "Max" is a text property, because Figma has no number property type.
const max = parseInt(instance.getString("Max"), 10) || 3
// Figma "Number" is not mapped: the code works out the count ("+N") from the
// avatars passed as children and max.
const children = figma.properties.children(["Avatar"])

export default {
  id: "AvatarGroup",
  imports: ['import { AvatarGroup } from "primitives";'],
  example: figma.code`<AvatarGroup
      ${spacing ? figma.code`spacing="${spacing}"` : ""}
      ${showOverflow ? "" : figma.code`showOverflow={false}`}
      max={${max}}
    >
      ${children}
    </AvatarGroup>`,
  metadata: { nestable: true },
}
