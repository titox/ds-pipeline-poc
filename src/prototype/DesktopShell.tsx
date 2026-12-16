import {
  IconActivity,
  IconBell,

  IconChevronDown,
  IconCpu,
  IconCreditCard,
  IconFileText,
  IconHelpCircle,
  IconHome,
  IconSettings,
  IconShoppingBag,
  IconTool,
  IconUsers,
  IconVideo,
  IconZap,
} from "icons";
import {
  Avatar,
  AvatarBlock,
  IconButton,
  Logo,
  MenuButton,
  MenuItem,
  Navigation,
  NavigationButton,
} from "primitives";
import { ReactNode } from "react";
import { INSTALLATION, USER } from "./data";

// Desktop app shell (G-4, G-5, G-7). Composition of design system parts, positioning only.

/** G-5: side menu items in order; "System Settings" is active, the others are inactive (G-6) */
const MENU: { label: string; icon: ReactNode; expandable?: boolean; active?: boolean }[] = [
  { label: "Home", icon: <IconHome /> },
  { label: "Cameras", icon: <IconVideo /> },
  { label: "History", icon: <IconActivity /> },
  { label: "Users", icon: <IconUsers /> },
  { label: "Devices and Features", icon: <IconCpu />, expandable: true },
  { label: "System Settings", icon: <IconSettings />, active: true },
  { label: "Do-it-yourself", icon: <IconTool />, expandable: true },
  { label: "Automation", icon: <IconZap /> },
  { label: "Account and Subscription", icon: <IconCreditCard />, expandable: true },
  { label: "Help and Support", icon: <IconHelpCircle />, expandable: true },
  { label: "Webshop", icon: <IconShoppingBag />, expandable: true },
  { label: "News", icon: <IconFileText /> },
];

function TopBar({ focused }: { focused: boolean }) {
  return (
    <div className="proto-topbar" role="banner">
      {/* Gap 1: the design system logo stands in for the brand logo */}
      <Logo />
      {!focused && (
        // G-4: mock installation selector; the installation is the only one
        <MenuButton label={INSTALLATION.name} variant="subtle" aria-label="Installation">
          <MenuItem id="current">{INSTALLATION.name}</MenuItem>
        </MenuButton>
      )}
      <span className="proto-fill" />
      <IconButton variant="subtle" aria-label="Help" isDisabled>
        <IconHelpCircle />
      </IconButton>
      {!focused && (
        <IconButton variant="subtle" aria-label="Notifications" isDisabled>
          <IconBell />
        </IconButton>
      )}
      <AvatarBlock title={USER.name}>
        <Avatar initials={USER.initials} size="small" />
      </AvatarBlock>
    </div>
  );
}

/**
 * The page around the content on desktop. `focused` is the Pet Mode flow (G-7): no side menu,
 * and the top bar keeps only the logo, help and the user menu.
 */
export function DesktopShell({
  focused = false,
  children,
}: {
  focused?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="proto-desktop">
      <TopBar focused={focused} />
      <div className="proto-desktop-body">
        {!focused && (
          <div className="proto-sidemenu">
            <Navigation direction="column" aria-label="Main">
              {MENU.map((item) => (
                <NavigationButton
                  key={item.label}
                  direction="row"
                  icon={item.icon}
                  isSelected={item.active}
                  isDisabled={!item.active}
                >
                  {item.label}
                  {/* Gap 3: no expandable item in the design system; nothing expands */}
                  {item.expandable && <IconChevronDown />}
                </NavigationButton>
              ))}
            </Navigation>
          </div>
        )}
        <div className={`proto-desktop-content${focused ? " proto-desktop-flow" : ""}`}>{children}</div>
      </div>
    </div>
  );
}
