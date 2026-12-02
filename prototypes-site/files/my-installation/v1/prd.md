# PRD: My installation and Pet Mode set-up prototype

| | |
|---|---|
| Date | 2026-12-01 |
| Status | Draft for review |

## 1. Purpose

Build a prototype of the "My installation" screen of the customer app and of the Pet Mode set-up flow that starts from it. The prototype works in two viewports: mobile and desktop. This document defines the screens, their content and order, the English wording and the behaviour. It does not define the visual design (section 9).

Technology is not decided. This document names no framework. Every requirement can be met by a coded prototype or by a Figma prototype; section 9 lists what a Figma prototype cannot do.

## 2. Goals and non-goals

**Goals**

1. A person can see the data of their installation and their role on "My installation".
2. A person can start the Pet Mode set-up from "My installation" and complete the two steps defined in section 5.
3. The same content and behaviour are available on mobile and on desktop; only the navigation around them differs (section 4).
4. All data is mock data. Nothing connects to a company service.

**Non-goals**

- Changing how the real alarm or the photo detectors behave.
- Editing installation name, address, account owner or contact language.
- The destinations of the navigation items and of the "Your role" entries (section 8).
- Login, onboarding, billing.
- Tablet-specific layout, other languages.

**Would count as failure**

- Wording, order or hierarchy that differs from this document without an agreed change.
- Content that exists in one viewport and is missing in the other.
- Real names, addresses or installation numbers in the mock data (see section 7).

## 3. Users and use

The prototype is for the design team and stakeholders, to demonstrate the concept, compare alternatives and run usability sessions. The persona inside the prototype is the account owner of one installation, with two photo detectors and at least one pet, who has not set up Pet Mode yet.

## 4. Global requirements

| ID | Requirement |
|---|---|
| G-1 | Two viewports: mobile (phone, portrait) and desktop. Content scrolls vertically when it does not fit. |
| G-2 | Interface language is English. Use the exact strings in this document. |
| G-3 | Mobile navigation: a tab bar is always visible on "My installation", with five items in this order: Home, Cameras, History, Support, More. "More" is the active item. The screen also has a back control. |
| G-4 | Desktop navigation, top bar: company logo, installation selector (mock: "Main home"), help, notifications, and a user menu with the user's initials and name (mock: "AG", "Ana García"). |
| G-5 | Desktop navigation, side menu, in this order: Home, Cameras, History, Users, Devices and Features (expandable), System Settings, Do-it-yourself (expandable), Automation, Account and Subscription (expandable), Help and Support (expandable), Webshop (expandable), News. "System Settings" is the active item. |
| G-6 | Navigation items other than the active one are present but inactive (section 8). |
| G-7 | The Pet Mode set-up is a focused flow. On mobile it has no tab bar. On desktop it has no side menu, and the top bar keeps only the logo, help and the user menu. |
| G-8 | Each step of the flow shows the flow name ("Pet Mode"), the step title, and a progress indicator that advances with each step. |

## 5. Screen requirements

### 5.1 My installation

Title: "My installation".

**Installation data**, in this order:

| ID | Item | Content | Action |
|---|---|---|---|
| M-1 | Installation ID | The ID (mock: "123344324"). | None. Read only. |
| M-2 | Installation name | The name (mock: "Main home"). | Edit. |
| M-3 | Installation address | The address (mock: "Calle Ejemplo 1, 2º A"). | Link "Alarm system move". |
| M-4 | Account owner | Full name of the owner (mock: "Ana García López"). | Link "Change account owner". |
| M-5 | Pet Mode | Not set up: no value. Set up: the pet name. | Not set up: link "Set up now". Set up: edit. |
| M-6 | Contact language | The language (mock: "English"). | Edit. |

**Your role**, after the installation data:

| ID | Item | Content |
|---|---|---|
| M-7 | Section title | "Your role". A label that names the role may be added later; it is hidden until its content is defined. |
| M-8 | Role | "Account owner". Opens a detail screen. |
| M-9 | Emergency contacts | Description "Who we call when your alarm is triggered". Opens a detail screen. |
| M-10 | Keywords | Description "Your verification phrases for phone calls". Opens a detail screen. |
| M-11 | User management | Description "Add or edit people who can access your system". Opens a detail screen. |
| M-12 | System notifications | Description "Choose when and how you get alerts". Opens a detail screen. |

Behaviour:

- M-13: "Set up now" (M-5) opens step 1 of the Pet Mode set-up (5.2).
- M-14: Once Pet Mode is set up, the edit action on M-5 opens step 1 with the saved values.
- M-15: All other actions on this screen are present but inactive (section 8).
- M-16: On mobile the two groups follow each other in the order above. On desktop both groups are part of the same screen.

### 5.2 Pet Mode, step 1: Name and type

| ID | Requirement |
|---|---|
| P-1 | Flow name "Pet Mode", step title "Name and type". The progress indicator shows the first step. |
| P-2 | A close control leaves the flow and returns to "My installation" without saving and without asking for confirmation. There is no back control on this step. |
| P-3 | An illustration of pets at home. |
| P-4 | A text field "Pet name". One name only, also when several pet types are selected. |
| P-5 | A question "What type of pet do you have?" with the hint "You can select more than one." |
| P-6 | Five options, each can be selected or not, in this order: Dog, Cat, Bird, Other, No pets. Mock initial state: "Dog" selected. |
| P-7 | "No pets" cannot be combined with the other options: selecting it clears the others, and selecting another option clears it. |
| P-8 | An action "Continue" stays reachable without scrolling to the end of the content. It is available only when a pet name is entered and at least one pet type is selected, or when "No pets" is selected (no name needed). |
| P-9 | With a pet type selected, "Continue" opens step 2 (5.3). With "No pets" selected, "Continue" ends the flow and returns to "My installation" with Pet Mode not set up. |
| P-10 | What was entered in this step is kept when the person returns from step 2. |

### 5.3 Pet Mode, step 2: Photo detectors

| ID | Requirement |
|---|---|
| D-1 | Flow name "Pet Mode", step title "Photo detectors". The progress indicator shows the second step. |
| D-2 | A back control returns to step 1. There is no close control on this step. |
| D-3 | Instruction: "Choose which photo detectors should allow your pet to move freely." |
| D-4 | An informative note, title "Note", text: "Pet Mode will not monitor areas covered by excluded photo detectors. You can still request photos from those detectors." |
| D-5 | A list of the photo detectors of the installation. Each shows its room name and its type ("Photo detector") and can be switched on or off. Mock data: "Living room" and "Kitchen". |
| D-6 | All detectors are off when the step opens for the first time. |
| D-7 | An action "Continue" ends the flow and returns to "My installation" with Pet Mode shown as set up (M-5). It stays reachable without scrolling to the end of the content. |
| D-8 | "Continue" is available with any combination of detectors, including none. |

## 6. Main flow

The prototype must allow this path from start to end, in both viewports:

1. Open "My installation". Read the installation data and the "Your role" entries.
2. Choose "Set up now" under Pet Mode.
3. Step 1: type a pet name, select one or more pet types, choose "Continue".
4. Step 2: switch on one or more photo detectors.
5. Go back to step 1 and check that the name and types are still there. Continue again.
6. Choose "Continue" on step 2. "My installation" shows Pet Mode as set up, with the pet name.
7. Separately: on step 1, close the flow and return to "My installation".
8. Separately: on step 1, select "No pets" and choose "Continue". The flow ends and Pet Mode stays not set up.

## 7. Mock data and privacy

- The names, address, installation name and ID in this document are invented sample data. Keep them or replace them with other invented data.
- Never use data of a real customer or a real installation.
- Photo detectors: "Living room" and "Kitchen".

## 8. Open points

1. **Inactive actions.** These are present with no action: edit name, edit contact language, "Alarm system move", "Change account owner", the five "Your role" entries, and every navigation item except the active one.
2. **Language.** This section is specified in English; other sections of the app are specified in Spanish. To be aligned.
3. **Mobile tab names.** "History" and "Support" here; "Actividad" and "Ayuda" in the Spanish specification. To be aligned with point 2.
4. **Further steps.** The flow has two steps in this version. If a third step is added, D-7 and the progress indicator change.

## 9. Constraints and assumptions

- Visual design is outside this document: layout, colour, theme, typography, icons, shapes, spacing and the breakpoint between mobile and desktop come from the design system or are decided during design.
- The illustration in P-3 is an existing asset or a placeholder.
- If the prototype is built in Figma: the two viewports are two separate prototypes; typing a pet name (P-4) and keeping the state between steps (P-10) are limited, so the main flow would use fixed values.

## 10. Acceptance criteria

1. The path in section 6 can be completed without a dead end, on mobile and on desktop.
2. Every string in sections 4 and 5 appears exactly as written.
3. The order of items on each screen matches section 5.
4. "My installation" shows the six installation data items and the five "Your role" entries in both viewports.
5. Mobile shows the tab bar with "More" active; desktop shows the top bar and the side menu with "System Settings" active.
6. Inside the Pet Mode flow there is no tab bar and no side menu, and the progress indicator advances from step 1 to step 2.
7. Step 1 keeps its values after returning from step 2.
8. "Continue" on step 1 is unavailable until the conditions in P-8 are met, and "No pets" clears the other options.
9. After step 2, "My installation" shows Pet Mode as set up with the pet name.
10. No real customer data appears anywhere in the prototype.
