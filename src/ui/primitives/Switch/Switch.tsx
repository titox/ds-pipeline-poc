import { clsx } from "clsx";
import { Description, SharedFieldProps } from "primitives";
import type React from "react";
import { useId } from "react";
import {
  Switch as RACSwitch,
  type SwitchProps as RACSwitchProps,
} from "react-aria-components";
import "./switch.css";

export type SwitchGroupProps = React.ComponentPropsWithoutRef<"div">;
export function SwitchGroup({ className, ...props }: SwitchGroupProps) {
  const classNames = clsx(className, "switch-group");
  return <div {...props} className={classNames} />;
}

export type SwitchFieldProps = RACSwitchProps &
  Pick<SharedFieldProps, "label" | "description">;
export function SwitchField({
  children,
  className,
  label,
  description,
  ...props
}: SwitchFieldProps) {
  const classNames = clsx(className, "switch-field");
  const labelText: string | undefined =
    label || (typeof children === "string" ? children : undefined);
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  return (
    <RACSwitch
      aria-labelledby={labelText ? labelId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      className={classNames}
      {...props}
    >
      <>
        {/* A span, not a label: RACSwitch already renders the label element. */}
        {labelText && (
          <span className="label" id={labelId}>
            {labelText}
          </span>
        )}
        <Switch />
        {description && (
          <Description id={descriptionId}>{description}</Description>
        )}
        {labelText !== children && children}
      </>
    </RACSwitch>
  );
}

export type SwitchProps = React.ComponentPropsWithoutRef<"div">;
export function Switch({ className, ...props }: SwitchProps) {
  const classNames = clsx(className, "switch");
  return (
    <div className={classNames} {...props}>
      <span aria-hidden="true" className="switch-icon" />
    </div>
  );
}
