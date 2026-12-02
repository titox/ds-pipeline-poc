# PRD: Customer app prototype

| | |
|---|---|
| Date | 2026-11-30 |
| Status | Draft for review |

## 1. Purpose

Build a prototype of a customer app with four tabs and a live camera flow. This document defines the screens, their content and order, the Spanish wording and the behaviour. It does not define the visual design (section 9).

Technology is not decided. This document names no framework. Every requirement can be met by a coded prototype (web or native) or by a Figma prototype; section 9 lists what a Figma prototype cannot do.

## 2. Goals and non-goals

**Goals**

1. A person can move between Inicio, Cámaras, Actividad and Ayuda with the tab bar.
2. A person can open the live view of a camera and see the loading sequence and controls defined in section 5.3.
3. Each screen shows the sections, order and Spanish text defined in section 5.
4. All data is mock data. Nothing connects to a company service.

**Non-goals**

- The "Más" tab.
- Arming or disarming the alarm for real, real video, real chat, real weather.
- Login, onboarding, notifications, billing.
- Destinations of the controls listed in section 8.
- Tablet layout, other languages.

**Would count as failure**

- Wording, order or hierarchy that differs from this document without an agreed change.
- Real names, a real location or real camera images in the mock data (see section 7).

## 3. Users and use

The prototype is for the design team and stakeholders, to demonstrate the concept, compare alternatives and run usability sessions. The persona inside the prototype is a household account holder with an alarm, an entry keypad and two indoor cameras.

## 4. Global requirements

| ID | Requirement |
|---|---|
| G-1 | Phone, portrait orientation. Content scrolls vertically inside each tab. |
| G-2 | Interface language is Spanish (Spain). Use the exact strings in this document. |
| G-3 | A tab bar is always visible on tab screens, with five items in this order: Inicio, Cámaras, Actividad, Ayuda, Más. The active tab is indicated. |
| G-4 | "Más" is present but inactive (no action, or a placeholder screen). |
| G-5 | A system notice banner is shown on every tab screen and stays visible while the content scrolls. It cannot be closed. Mock message: "Estamos realizando tareas de mantenimiento y no puedes consultar tus facturas en este momento. Disculpa las molestias." It is not shown on the live view screen. |
| G-6 | Cámaras, Actividad and Ayuda show a screen title ("Cámaras", "Actividad", "Centro de ayuda") and a back control that returns to Inicio. Inicio has neither. |
| G-7 | Switching tabs is immediate. Each tab opens at the top. |
| G-8 | A section that leads to a detail screen shows its title and a control to open it. |

## 5. Screen requirements

### 5.1 Inicio

Sections in this order:

| ID | Section | Content |
|---|---|---|
| H-1 | Alarm state | Title "Estado alarma" and the current state: "Desconectado". |
| H-2 | Mode actions | Two actions: "CONECTAR TOTAL INTERIOR" and "OTROS MODOS". |
| H-3 | MI ALARMA AL DÍA | Opens a detail screen. Message "Tu sistema funciona correctamente", an illustration, and the overall status "TODO CORRECTO". |
| H-4 | Promo | A promotional card with a product image and the text "AMPLIAR TU ALARMA". |
| H-5 | SOS PERSONAL | Opens a detail screen. An "SOS" button, the text "Activa ahora el servicio SOS para tener siempre a mano tu botón SOS." and the action "ACTIVAR SERVICIO". |
| H-6 | AYUDA | Opens the Ayuda tab. Text "Si tienes alguna duda, ponte en contacto con nosotros:", a "Chat" action and its hours "Lun–dom, de 8 a 22 h". |
| H-7 | CLIMA EN CASA | Opens a detail screen. Town name, weather condition, temperature and humidity (mock: "13°C", "58%"). |
| H-8 | Customise | Action "Personaliza la pantalla de inicio". Last element of the screen. |
| H-9 | SOS service banner | A dismissible banner: title "Servicio SOS", text "El servicio SOS te sigue protegiendo, descubre sus nuevas funcionalidades", and a close control. It stays visible while the content scrolls, and disappears when the end of the content is reached or when it is closed. It is shown only on Inicio. |

Behaviour:

- H-10: The screen scrolls vertically; the system notice banner (G-5), the SOS service banner (H-9) and the tab bar stay visible.
- H-11: The AYUDA section and its Chat action open the Ayuda tab. Other actions: see section 8.

### 5.2 Cámaras

| ID | Requirement |
|---|---|
| C-1 | A list of camera cards. Mock data: two cameras, "Pasillo" and "Comedor". |
| C-2 | Each card shows the camera name, a placeholder image (not a home image), the label "Imagen no disponible", and four actions: play live view, take snapshot, expand, camera settings. |
| C-3 | When the tab opens, each card shows a loading state with its actions disabled for about one second, then the normal state. |
| C-4 | After the cards, a cross-sell card that links out: "¿Necesitas proteger alguna zona adicional?" and "Pulsa aquí y descubre nuestras cámaras". |
| C-5 | An action "GALERÍA DE IMÁGENES" stays visible while the list scrolls. |
| C-6 | The play action on a card opens the live view (5.3) for that camera. |

### 5.3 Live view

| ID | Requirement |
|---|---|
| L-1 | A full screen without the system notice banner and without the tab bar. It shows the camera name ("Pasillo") and a back control. |
| L-2 | Loading sequence: a progress indicator with one message at a time, in this order: (1) "Conectando con el servidor", about 2 s; (2) "Estableciendo una conexión segura con tu fotodetector.", about 4 s; (3) "Preparando la transmisión de vídeo.", about 2 s. Total close to 8 s. |
| L-3 | When loading ends, the stream is shown in landscape format (16:9). Mock content: a looping wide-angle clip or still of a neutral room. |
| L-4 | While streaming, the screen shows the status "En directo" and four actions: mute, rotate or switch view, stop, take snapshot. None of them is available during loading. |
| L-5 | Stop and back both end the stream and return to the Cámaras list. |
| L-6 | Starting a stream adds an Actividad event "Vídeo en directo iniciado"; ending it adds "Fin de la transmisión en directo" (see A-5). |
| L-7 | Mute, rotate and snapshot may give feedback only (see section 8). |

### 5.4 Actividad

| ID | Requirement |
|---|---|
| A-1 | The date of the events shown (mock: "vie. 27 nov.") and an action "Filtrar eventos" stay visible while the list scrolls. |
| A-2 | A timeline of events, newest first. Each event shows its time (HH:MM) and a marker for its type. |
| A-3 | Each event has three lines: title, status, and a detail line saying who and from which device. |
| A-4 | Event types as in the table below. Each type can be told apart at a glance. |
| A-5 | Events created by the live view (L-6) appear at the top with the current time. |
| A-6 | "Filtrar eventos" is present but inactive (section 8). |

Event types:

| Type | Title | Status line | Detail line pattern |
|---|---|---|---|
| Live stream ended | Transmisión en directo | Fin de la transmisión en directo | Por {persona} desde Fotodetector ({cámara}) |
| Live stream started | Transmisión en directo | Vídeo en directo iniciado | Por {persona} desde Fotodetector ({cámara}) |
| Disarm | Entrada principal | Desconectado | Por {persona} con Llave desde Lector de Entrada (Teclado), or "con Código PIN desde Lector de Entrada (Teclado)" |
| Partial arm | Salida principal parcial | Parcial conectado | Desde Lector de Entrada (Teclado) |
| Total arm | Salida principal total | Total conectado | Desde Lector de Entrada (Teclado) |

Mock day, newest first:

| Time | Type | Detail |
|---|---|---|
| 20:44 | Live stream ended | Persona 1, Pasillo |
| 20:44 | Live stream started | Persona 1, Pasillo |
| 18:06 | Disarm | Persona 2, Llave |
| 17:25 | Partial arm | |
| 13:29 | Disarm | Persona 1, Llave |
| 12:50 | Total arm | |
| 10:02 | Disarm | Persona 1, Llave |
| 09:27 | Total arm | |
| 09:26 | Disarm | Persona 1, Llave |
| 09:23 | Total arm | |
| 07:52 | Disarm | Persona 1, Código PIN |

### 5.5 Ayuda (Centro de ayuda)

| ID | Requirement |
|---|---|
| Y-1 | Title "Centro de ayuda". |
| Y-2 | First, a "Chat" action with its hours: "Lun–dom, de 8 a 22 h". |
| Y-3 | Then six help topics, each with a title and a description, in the order of the table below. |
| Y-4 | Last, an action "Contacta con nosotros" with the text "¿No has encontrado lo que necesitaba?" |
| Y-5 | The screen scrolls vertically. |

Help topics, in order:

| Title | Description |
|---|---|
| Funcionamiento de mi alarma | Tipo de conexión y uso de dispositivos |
| Cómo editar datos de mi alarma | Datos personales, Usuarios y plan de acción |
| Cómo configurar mi alarma | Personalizar el Sistema de seguridad |
| Mantenimientos de mi alarma | Gestión de citas y mantenimientos incluidos |
| Estado de mis dispositivos | Mi Alarma al día y cambio de pilas |
| Facturación y contratos | Dónde consultar documentos económicos |

## 6. Main flow

The prototype must allow this path from start to end:

1. Inicio: scroll from the top to "Personaliza la pantalla de inicio".
2. Open Cámaras. Cards load.
3. Play Pasillo. Loading sequence, then the stream.
4. Stop or back. Return to Cámaras; scroll to the cross-sell card.
5. Open Actividad. The two live stream events are at the top. Scroll down to 07:52.
6. Open Ayuda. Scroll to "Contacta con nosotros".

## 7. Mock data and privacy

- Use "Persona 1" and "Persona 2" (or invented names) for the people in Actividad.
- Use a neutral town in CLIMA EN CASA, for example "Madrid".
- Use a neutral room clip or still for the live stream, never a real home.

## 8. Open points

The destination or result of these controls is not specified. For the first version, each is present with no action, unless decided otherwise.

1. "CONECTAR TOTAL INTERIOR" and "OTROS MODOS": arming flow and the states after "Desconectado".
2. Detail screens of MI ALARMA AL DÍA, SOS PERSONAL and CLIMA EN CASA.
3. "AMPLIAR TU ALARMA", "ACTIVAR SERVICIO", "Personaliza la pantalla de inicio".
4. Camera card: expand, snapshot, camera settings, "GALERÍA DE IMÁGENES", cross-sell link.
5. Live view: results of mute, rotate and snapshot.
6. "Filtrar eventos" and earlier days in Actividad.
7. Chat, the six help topics and "Contacta con nosotros".
8. The "Más" tab.
9. Any app header on Inicio before "Estado alarma".

## 9. Constraints and assumptions

- Visual design is outside this document: layout, colour, theme, typography, icons, shapes and spacing come from the design system or are decided during design.
- Durations in L-2 and C-3 are targets and can be tuned.
- If the prototype is built in Figma: elements that stay visible over scrolling content (G-5, H-9, C-5) and the timed loading sequence (L-2) are possible; adding Actividad events at run time (L-6, A-5) is not, so the two live stream events would be present from the start.

## 10. Acceptance criteria

1. The path in section 6 can be completed without a dead end.
2. Every string in sections 4 and 5 appears exactly as written.
3. Section order on each screen matches section 5.
4. The system notice banner is on all four tab screens and absent from the live view.
5. The live view shows the three loading messages in order before the stream, then "En directo" and the mute, rotate, stop and snapshot actions.
6. Actividad shows the five event types, each with its three lines and a marker that tells the types apart.
7. No real name, town or camera image appears anywhere in the prototype.
