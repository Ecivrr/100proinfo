# Later

Things we decided to do later. Tick them off or delete them when done.

## Subscription page (not started)

- [ ] A dedicated page where people view and manage their subscription or selected tier:
  - see the current tier, topics, parties and payment status
  - change topics, parties and how often e-mails come
  - upgrade from Zdarma to Stovka, cancel Stovka, delete their data
  - open it from a link in every e-mail. `/predplatne` already promises "Upravit" and "Zrušit předplatné" links
  - decide: how people get in (link in the e-mail or a login), and whether cancelling Stovka means moving to Zdarma or deleting everything

## With the GoPay integration

- [ ] Replace the test payment button. It activates Stovka for any address, so it must not go live
- [ ] Save the consent to recurring payments (text and time). Now the order only requires it
- [ ] Connect `/predplatne` to the real order. Now it only checks the form and saves nothing
- [ ] Stop people who already have Stovka from paying again, before they are charged
- [ ] Cancelling must also stop the monthly charges. Now it only deletes the data
- [ ] Decide what happens when a monthly charge fails
- [ ] Change the "Platba: testovací" line in the order e-mail

## Before launch

- [ ] Database backups, stored outside the server
- [ ] New `BETTER_AUTH_SECRET` and Resend key for production
- [ ] Have the terms and the privacy page checked, mainly the part about followed parties
- [ ] Remove `/fonty`, `/demo` and the "vývojová verze" notes
- [ ] Handle bounced e-mails (Resend webhook)
- [ ] Delete unconfirmed sign-ups automatically

## Engaging people (explore further)

- [ ] Matouš **loves** the idea from the third design proposal (`/navrhy/hlasovani`): visitors vote on a real question from the Chamber first, then see how it really turned out. Explore it further, and maybe engage people even more
  - keep the idea, not the look: the "funky-tech" style (pixel font, dark plum, dots as seats) is not the favourite
  - the questions shorten the official wording, so check them before they go live

## Design

- [x] Main theme: "Razance v Gruvboxu" (proposal 5), used on the whole site and in the e-mails
- [ ] Final texts
- [ ] Delete `/navrhy` and `src/lib/styles/proposals.css` when the proposals are no longer needed
- [ ] Dark version (Gruvbox dark)
