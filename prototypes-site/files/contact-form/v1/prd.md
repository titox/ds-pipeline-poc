# PRD: Contact form

**Status:** Draft · **Date:** 1 December 2026 · **Owner:** _tbc_

## 1. Problem

Visitors who want to ask a question have no simple way to reach the team from the website. They leave, or they send emails that arrive without the details the team needs to reply.

## 2. Goal

Let a visitor send a message in under a minute, and give the team everything they need to answer it first time.

**Success measures**

- At least 80% of people who start the form submit it.
- Fewer than 5% of messages need a follow-up to ask for missing details.
- Every message gets a reply within 2 working days.

## 3. Users

- **Visitor:** wants to ask a question or report a problem, often on a phone.
- **Support team:** reads and answers the messages.

## 4. Scope

### In scope

| Field | Type | Required | Rules |
|---|---|---|---|
| Name | Text | Yes | 2 to 80 characters |
| Email | Email | Yes | Valid email format |
| Subject | Dropdown | Yes | General question, Support, Billing, Other |
| Phone | Prefix select + number | Only when Subject is Support | Shown only for Support. International prefix select (searchable, flag and code, for example 🇪🇸 +34), defaulting to the visitor's country; number 4 to 14 digits, spaces allowed; stored as E.164 (for example +34600123456) |
| Message | Text area | Yes | 10 to 2,000 characters, with a character counter |
| Consent | Checkbox | Yes | "I agree to the privacy policy", linked |

### Out of scope

- File attachments
- Live chat
- Accounts or sign-in
- Languages other than the default

## 5. Requirements

### Functional

1. Each field checks its value when the visitor leaves it, and again on submit.
2. Errors appear under the field in plain words, for example "Enter an email address like name@example.com".
3. The submit button shows a loading state and cannot be pressed twice.
4. On success, the form is replaced by a confirmation: "Thanks, we've got your message. We'll reply within 2 working days."
5. On failure, the visitor's text is kept and a message offers to try again.
6. The visitor receives a confirmation email with a copy of their message.
7. The team receives each message at **support@example.com**, with the subject in the email title, for example "[Support] Message from Ana López".
8. When Subject changes to Support, the Phone field appears below it; when it changes away, the field hides and its value is cleared.
9. The confirmation email text is written and approved by the PRD owner before launch.

### Non-functional

- **Accessibility:** WCAG 2.2 AA. Every field has a visible label, errors are announced to screen readers, and the whole form works with a keyboard.
- **Responsive:** works from 320 px wide upwards.
- **Spam:** an invisible honeypot field and rate limiting (5 messages per hour per IP). No visible CAPTCHA.
- **Privacy:** messages are kept for 12 months, then deleted. Data is used only to reply.
- **Performance:** the form loads in under 1 second on a 4G connection.

## 6. Design

- Built only from design system components: Input Field, Select, Text Area, Checkbox, Button. The phone field is a Select (prefix) and an Input Field side by side; if the design system has no phone field, that is a gap to raise with the design system team.
- One column, labels above fields.
- Required fields are the default; nothing is marked optional because nothing is.

## 7. Decisions (1 December 2026)

1. **Inbox:** messages go to support@example.com.
2. **Phone field:** yes, for the Support subject only, with an international prefix select.
3. **Confirmation email text:** written and approved by the PRD owner.

No open questions.

## 8. Milestones

| Step | Estimate |
|---|---|
| Design in Figma | 2 days |
| Build and test | 3 days |
| Accessibility check | 1 day |
| Launch | Day 7 |
