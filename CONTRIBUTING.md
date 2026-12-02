# Contributing to Decentralise

This guide is built from what each workshop contributes. There are two ways in, and both end at the same place: two
named people read what is offered before the guide shows it.

## On the guide itself

Open the site and add a thumbs up, a proverb, a poem or a voice note. Each becomes a star on the guide's chain as you
offer it, whether or not it is later accepted. Nothing you write is stored in the clear except what you choose to
submit for reading.

## By pull request

For a change to the guide, the reading, or the code:

1. Fork the repository and make your change on a branch.
2. Run it: `node serve.mjs`, then open `http://127.0.0.1:8788/`. No install step is needed.
3. Run the checks against your local copy: `node e2e.mjs http://127.0.0.1:8788`.
4. Open a pull request that says what you changed and why.

### Guidance for the "Request for guidance" part

That part of the guide is kept open for guidance in six places: `legal` (legal-tech, and what counts as knowing),
`knowledge` (governing what a group knows), `value` (what a record is worth), `machines` (checking the machine),
`trust` (how trust forms) and `upkeep` (keeping it running). To offer some, add an entry to `public/guidance.json`:

```json
{ "area": "trust", "title": "A short title", "text": "The guidance, in under 300 characters.", "by": "optional: how you want to be named" }
```

Accepted entries show in the place they are for. Guidance on how trust forms is also worth offering to
[The Hitchhiker's Guide to Trust](https://trust.hitchhikers.earth/), which this guide was forked from.

## What will not be merged

- Anything that sends a visitor's writing, address or identity to a third party. The site works offline and loads
  nothing from other hosts; keep it that way.
- Changes to how the chain, the Merkle root or the terms round work without a matching change to `e2e.mjs`.
- Claims about what the system proves that go beyond what `public/notes.html` says it does.

## Licence

By contributing you agree that your code is offered under the Apache License 2.0 and your writing and drawings
under Creative Commons Attribution 4.0, as set out in the README.

## Writing

Plain words, short sentences, one idea per scene. Say what is running today and what is only a direction.
