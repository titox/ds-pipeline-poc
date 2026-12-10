import { clsx } from "clsx";
import { Description, FieldError, Label, SharedFieldProps } from "primitives";
import { forwardRef } from "react";
import {
  TextArea as RACTextArea,
  TextField as RACTextField,
  type TextAreaProps as RACTextAreaProps,
  type TextFieldProps as RACTextFieldProps,
} from "react-aria-components";
import "./textarea.css";

export type SharedTextareaProps = {
  /**
   * Figma property "Is Resizable": lets people drag the box taller (the Drag
   * handle in Figma). Defaults to true; set false where the layout must not grow.
   */
  isResizable?: boolean;
};

export type TextareaFieldProps = SharedFieldProps &
  RACTextFieldProps &
  SharedTextareaProps;
export function TextareaField({
  className,
  placeholder,
  label,
  description,
  errorMessage,
  isResizable,
  ...props
}: TextareaFieldProps) {
  const classNames = clsx(className, "field", "textarea-field");
  return (
    <RACTextField className={classNames} {...props}>
      {label && <Label>{label}</Label>}
      {description && <Description>{description}</Description>}
      <Textarea placeholder={placeholder} isResizable={isResizable} />
      <FieldError>{errorMessage}</FieldError>
    </RACTextField>
  );
}

export type TextareaProps = SharedTextareaProps & RACTextAreaProps;
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ isResizable = true, ...props }, ref) {
    const classNames = clsx("text-area", isResizable && "text-area-resizable");
    return <RACTextArea ref={ref} className={classNames} {...props} />;
  },
);
