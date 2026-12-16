import {
  IconActivity,
  IconChevronLeft,
  IconHelpCircle,
  IconHome,
  IconMoreHorizontal,
  IconVideo,
} from "icons";
import { Flex } from "layout";
import { IconButton, Navigation, NavigationButton, TextHeading } from "primitives";
import { useMediaQuery } from "hooks";
import { ReactNode, useState } from "react";
import { PetMode, Step1Values } from "./data";
import { DesktopShell } from "./DesktopShell";
import { MyInstallation } from "./screens/MyInstallation";
import { PetStep1 } from "./screens/PetStep1";
import { PetStep2 } from "./screens/PetStep2";

type Screen = "installation" | "pet-1" | "pet-2";

/** P-6: mock initial state, "Dog" selected */
const FIRST_VISIT: Step1Values = { name: "", types: ["Dog"] };

/** G-3: mobile tab bar, "More" active, the other items present but inactive (G-6) */
function TabBar() {
  const items = [
    { label: "Home", icon: <IconHome size="24" /> },
    { label: "Cameras", icon: <IconVideo size="24" /> },
    { label: "History", icon: <IconActivity size="24" /> },
    { label: "Support", icon: <IconHelpCircle size="24" /> },
  ];
  return (
    <div className="proto-tabbar">
      <Navigation aria-label="Main">
        {items.map((item) => (
          <NavigationButton key={item.label} size="small" icon={item.icon} isDisabled>
            {item.label}
          </NavigationButton>
        ))}
        <NavigationButton size="small" icon={<IconMoreHorizontal size="24" />} isSelected>
          More
        </NavigationButton>
      </Navigation>
    </div>
  );
}

export function PrototypeApp() {
  // The design system's own breakpoint: desktop from 1024 px, mobile layout below
  const { isDesktop } = useMediaQuery();
  const [screen, setScreen] = useState<Screen>("installation");
  const [petMode, setPetMode] = useState<PetMode>(null);
  const [step1, setStep1] = useState<Step1Values>(FIRST_VISIT);
  const [detectors, setDetectors] = useState<string[]>([]);
  // Motion: how the next screen enters (none on the first load), and whether Pet Mode was just set up
  const [enter, setEnter] = useState<"up" | "forward" | "back" | "return" | undefined>();
  const [justSetUp, setJustSetUp] = useState(false);
  const go = (next: Screen, how: "up" | "forward" | "back" | "return") => {
    setEnter(how);
    setJustSetUp(false);
    setScreen(next);
  };

  // M-13, M-14: the flow opens with the saved values once Pet Mode is set up
  const openPetMode = () => {
    setStep1(petMode ? { name: petMode.name, types: petMode.types } : FIRST_VISIT);
    setDetectors(petMode?.detectors ?? []);
    go("pet-1", "up");
  };

  // G-7: the Pet Mode steps are a focused flow: no tab bar on mobile, no side menu on desktop
  const flow = (step: Screen, content: ReactNode) =>
    isDesktop ? (
      <div data-screen={step} data-enter={enter}>
        <DesktopShell focused>{content}</DesktopShell>
      </div>
    ) : (
      <div className="proto-app" data-screen={step} data-enter={enter}>
        {content}
      </div>
    );

  if (screen === "pet-1") {
    return flow(
      "pet-1",
      <PetStep1
        values={step1}
        onChange={setStep1}
        onClose={() => go("installation", "return")}
        onContinue={() => {
          // P-9: "No pets" ends the flow with Pet Mode not set up; a pet type opens step 2
          if (step1.types.includes("No pets")) {
            setPetMode(null);
            go("installation", "return");
          } else {
            go("pet-2", "forward");
          }
        }}
      />,
    );
  }

  if (screen === "pet-2") {
    return flow(
      "pet-2",
      <PetStep2
        detectors={detectors}
        onChange={setDetectors}
        // P-10: step 1 keeps what was entered
        onBack={() => go("pet-1", "back")}
        onContinue={() => {
          // D-7: Pet Mode is set up, with the pet name on "My installation"
          setPetMode({ name: step1.name.trim(), types: step1.types, detectors });
          go("installation", "return");
          setJustSetUp(true);
        }}
      />,
    );
  }

  if (isDesktop) {
    // G-4, G-5: top bar and side menu; M-16: both groups on the same screen
    return (
      <div data-screen="installation" data-enter={enter}>
        <DesktopShell>
          <main className="proto-scroll" tabIndex={0}>
            <Flex direction="column" gap="600">
              <TextHeading elementType="h1">My installation</TextHeading>
              <MyInstallation
                petMode={petMode}
                onPetMode={openPetMode}
                justSetUp={justSetUp}
                columns
              />
            </Flex>
          </main>
        </DesktopShell>
      </div>
    );
  }

  return (
    <div className="proto-app" data-screen="installation" data-enter={enter}>
      {/* tabIndex: a keyboard user can scroll the area even where it holds no control */}
      <main className="proto-scroll" tabIndex={0}>
        <Flex direction="column" gap="400">
          <Flex gap="200" alignSecondary="center">
            {/* G-3: the back control has no destination in this prototype (PRD section 8) */}
            <IconButton variant="subtle" aria-label="Back" isDisabled>
              <IconChevronLeft />
            </IconButton>
            <TextHeading elementType="h1">My installation</TextHeading>
          </Flex>
          <MyInstallation petMode={petMode} onPetMode={openPetMode} justSetUp={justSetUp} />
        </Flex>
      </main>
      <TabBar />
    </div>
  );
}
