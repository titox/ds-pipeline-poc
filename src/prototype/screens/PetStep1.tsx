import { useMediaQuery } from "hooks";
import { IconX } from "icons";
import { placeholder } from "images";
import { Flex } from "layout";
import {
  Button,
  ButtonGroup,
  CheckboxField,
  CheckboxGroup,
  IconButton,
  Image,
  InputField,
} from "primitives";
import { canContinue, nextTypes, PET_TYPES, PetType, Step1Values } from "../data";
import { FlowHeader } from "../FlowHeader";

/** 5.2 Pet Mode, step 1: Name and type */
export function PetStep1({
  values,
  onChange,
  onClose,
  onContinue,
}: {
  values: Step1Values;
  onChange: (values: Step1Values) => void;
  /** P-2: leaves without saving and without asking */
  onClose: () => void;
  /** P-9 */
  onContinue: () => void;
}) {
  // On desktop the image keeps the design system's small height, so the form stays in view
  const { isDesktop } = useMediaQuery();
  return (
    <>
      <main className="proto-scroll" tabIndex={0}>
        <Flex direction="column" gap="600">
          <FlowHeader
            title="Name and type"
            step={1}
            steps={2}
            control={
              <IconButton variant="subtle" aria-label="Close" onPress={onClose}>
                <IconX />
              </IconButton>
            }
          />
          {/* P-3: the design system has no illustration; its placeholder image stands in (gap 6) */}
          <Image
            src={placeholder}
            alt="Pets at home"
            aspectRatio="16-9"
            size={isDesktop ? "small" : "fill"}
          />
          <InputField
            label="Your pet's name"
            value={values.name}
            onChange={(name) => onChange({ ...values, name })}
          />
          <CheckboxGroup
            label="What type of pet do you have?"
            description="You can select more than one."
            value={values.types}
            onChange={(after) =>
              onChange({ ...values, types: nextTypes(values.types, after as PetType[]) })
            }
          >
            {PET_TYPES.map((type) => (
              <CheckboxField key={type} value={type}>
                {type}
              </CheckboxField>
            ))}
          </CheckboxGroup>
        </Flex>
      </main>
      {/* P-8: "Continue" stays reachable without scrolling */}
      <div className="proto-footer">
        <ButtonGroup align="justify">
          <Button variant="primary" isDisabled={!canContinue(values)} onPress={onContinue}>
            Continue
          </Button>
        </ButtonGroup>
      </div>
    </>
  );
}
