import clsx from "clsx";
import { Text, TextStrong } from "primitives";
import React from "react";
import { AnchorOrButton, type AnchorOrButtonProps } from "utils";
import "./avatar.css";

type SharedAvatarProps = {
  src?: string | null;
  square?: boolean;
  initials?: string;
  alt?: string;
  size?: "small" | "medium" | "large";
};

function renderInitialsAndImage({
  initials,
  src,
  alt,
}: {
  initials: AvatarProps["initials"];
  src: AvatarProps["src"];
  alt: AvatarProps["alt"];
}) {
  return (
    <>
      {initials && !src && (
        <span
          className="avatar-initials-text"
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : "true"}
        >
          {initials}
        </span>
      )}
      {src && <img src={src} alt={alt} />}
    </>
  );
}

export type AvatarProps = SharedAvatarProps &
  React.ComponentPropsWithoutRef<"span">;
export function Avatar({
  className,
  src = null,
  square = false,
  initials,
  alt = "",
  size = "large",
  ...props
}: AvatarProps) {
  const classNames = clsx(
    className,
    "avatar",
    `avatar-size-${size}`,
    `avatar-shape-${square ? "square" : "circle"}`,
    src ? `avatar-image` : "avatar-initials",
  );

  return (
    <span className={classNames} {...props}>
      {renderInitialsAndImage({ initials, src, alt })}
    </span>
  );
}

export type AvatarButtonProps = SharedAvatarProps & AnchorOrButtonProps;
export const AvatarButton = React.forwardRef(function AvatarButton(
  {
    className,
    src = null,
    square = false,
    initials,
    alt = "",
    size = "large",
    ...props
  }: AvatarButtonProps,
  ref: React.ForwardedRef<HTMLElement>,
) {
  const classNames = clsx(
    className,
    "avatar",
    "avatar-button",
    `avatar-size-${size}`,
    `avatar-shape-${square ? "square" : "circle"}`,
    src ? `avatar-image` : "avatar-initials",
  );
  return (
    <AnchorOrButton {...props} className={classNames} ref={ref}>
      {renderInitialsAndImage({ initials, src, alt })}
    </AnchorOrButton>
  );
});

export type AvatarBlockProps = React.ComponentPropsWithoutRef<"div"> & {
  /** Figma "Title": the person's name. */
  title: string;
  /** Figma "Description": one short line about the person, such as their role. */
  description?: string;
};
export const AvatarBlock = ({
  className,
  children,
  title,
  description,
  ...props
}: AvatarBlockProps) => {
  const classNames = clsx(className, "avatar-block");
  return (
    <div className={classNames} {...props}>
      {children}
      <TextStrong slot="label">{title}</TextStrong>
      {description && <Text slot="description">{description}</Text>}
    </div>
  );
};

export type AvatarGroupProps = React.ComponentPropsWithoutRef<"div"> & {
  /** Figma "Max": how many avatars are shown; the rest are counted in the overflow. */
  max?: number;
  /** Figma "Show Overflow": shows the count of people who are not shown. */
  showOverflow?: boolean;
  /** Figma "Spacing": Overlap keeps the row short, Spaced keeps each person easy to tell apart. */
  spacing?: "overlap" | "spaced";
};
export const AvatarGroup = ({
  className,
  children,
  max = 3,
  showOverflow = true,
  spacing = "spaced",
  ...props
}: AvatarGroupProps) => {
  const classNames = clsx(
    className,
    "avatar-group",
    `avatar-group-spacing-${spacing}`,
  );
  const childArray = React.Children.toArray(children);
  const overflow = Math.max(0, childArray.length - max);
  const shown = childArray.slice(0, max);
  return (
    <div className={classNames} {...props}>
      <div className="avatar-group-avatars">{shown}</div>
      {showOverflow && overflow > 0 && (
        <span className="avatar-group-overflow">+{overflow}</span>
      )}
    </div>
  );
};
