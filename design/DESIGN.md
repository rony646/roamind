# Roamind

Dark chat for long reading. One green accent. Everything else stays quiet.

The values below are the theme. `apps/mobile/tailwind.config.js` copies them. A Stitch print that disagrees loses.

## Color

| Token      | Value     | Use                                                                      |
| ---------- | --------- | ------------------------------------------------------------------------ |
| background | `#0C0D0F` | Screen                                                                   |
| surface    | `#16171A` | Assistant bubble, bars, fields                                           |
| text       | `#F4F4F2` | Primary text                                                             |
| muted      | `#9B9B96` | Secondary text, placeholders                                             |
| line       | `#2A2B30` | Hairline dividers                                                        |
| accent     | `#3D6E5D` | Send, the active list row, the streaming indicator, the focused composer |
| danger     | `#93000A` | Swipe-to-delete and the sign-out button                                  |
| error      | `#FFB4AB` | Error messages and an over-limit counter                                 |

The accent appears only in those four places. User bubbles, body text, borders, and icons do not use it.

The Stitch HTML uses background `#121316` and several greens (`#3d6e5d`, `#486e5e`, `#688f7f`). The background token stays `#0C0D0F`. The accent is the single green `#3D6E5D`, the fill of the stop control in the chat print, for every accent use.

Not pure black. Not a second highlight color. Danger is not a highlight: it marks only destructive actions, the swipe-to-delete action and the sign-out button.

## Type

The system font. No custom font.

| Token | Size |
| ----- | ---- |
| title | 25   |
| body  | 16   |
| meta  | 13   |
| field | 16   |

Body line height is loose enough for a long reply. Meta is for time, title, and secondary labels. Field is body size with no line height, for one-line inputs: iOS pushes the text down in a one-line input that has a line height.

## Space

Base unit is 4. Screen padding is 16. Gap between messages is 12. Bubbles use 12 inside.

## Motion

One duration: 240ms. Ease-out. No bounce, no spring.

Use it for the streaming indicator and for showing or hiding Stop. Nothing else moves.

## Shape

Radius 12 on bubbles, fields, and buttons. Code blocks use 8.

## Components

- **Button.** Accent fill only for the primary action (Send, Stop, Log in, Save, Nova conversa on the list). It may carry one leading icon. Other actions are quiet, on `surface`.
- **TextInput.** `surface` fill, `line` border, `muted` placeholder.
- **MessageBubble.** User: `surface` is wrong here; the user bubble is `line` on `background`, text in `text`. Assistant: no bubble fill, text on `background`.
- **ConversationListItem.** Full width. A round `surface` icon, the title, and the time in `meta` on the right. The open one shows a 3px accent bar on the left. No accent anywhere else on the row. Swipe left to reveal a `danger` Delete action.
- **CodeBlock.** `surface` fill, mono, a small copy control in `muted`.
- **StreamingIndicator.** Accent. The only looping motion.

## Screens

Chat, list, empty chat, login, settings. One column, iPhone width. No hover, no cursor, no breakpoints.

Stitch PNGs live in `design/screens`. HTML is exported only for the chat and the list, and nothing in the app imports it.

## Copy

Portuguese. Send is "Enviar", Stop is "Parar", the field label is "Mensagem".
