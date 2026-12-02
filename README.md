# Decentralise

**A guide to decentralising, built from what each workshop contributes.**

Live at [decentralise.mages.city](https://decentralise.mages.city). Its workshop is *Governance by
decentralisation, AI and human*, the final session of a course at IViR, University of Amsterdam, on 9 December 2026
(Mitchell Travers and David Bovill).

The thesis it argues: govern at the size where people can know each other, and give every person, and every agent,
their own keys, their own terms, and a record of what they did.

This is a fork of [The Hitchhiker's Guide to Trust](https://github.com/mitchuski/hitchhikers-guide-to-trust), with its
own chain.

## What is here

| path | what |
|---|---|
| `/` | home: the live star, what happens to a contribution, the seven ways the thesis is told |
| `/references/` | the guide set out as a paper: abstract, structure, every reference numbered, an index of authors |
| `/guide/` | the guide. One scene at a time; arrows move, `R` opens "read more", `O` shows every scene, `F` goes fullscreen |
| `/scroll/` | the class record, read two ways: by week (what the class made, words shown or kept private, and who endorses what) and in order (every star, hashes only) |
| `/workspace/` | each student's own workspace, kept in their browser: the course week by week, a proverb, poem or thumbs up for each, public or private |
| `/reading/` | a further text: *From Privacy is Value to Proof of Agentic Work* (the focused reading is Freeman, linked from the guide) |
| `/prepare/`, `/prepare.md` | the week before: one line a person gives their own AI, and seven stops it walks them through |
| `/ceremony/` | make a key on your own machine, sign one note, set your terms |
| `/chain/`, `/scroll/`, `/towel/` | the star, every star in order, and your own page |
| `/evidence/` | the guide's Merkle root, worked out again in your browser, and a proof for each of your stars |
| `/record/`, `/over-to-you/` | a one-button voice note, and the question for a table |
| `/keeper` | the gate desk: two people read what is offered before the guide shows it |
| `/notes` | how it works: what the node sees, how the root is built, what is not built |

## Run it

```
node serve.mjs          # http://127.0.0.1:8788, the chain is kept in data/store.json
```

Node 20 or later. There is no install step and nothing is fetched from other hosts: fonts and scripts are in
`public/`, so it runs on a laptop or a Raspberry Pi with no internet. The gate desk key is written once to
`data/keeper-key.txt`.

To check a running copy: `node e2e.mjs http://127.0.0.1:8788`. It covers the terms round, signature checks, the
Merkle root and proofs, tamper cases and the order of the chain. It adds stars, so run it against a copy, not a guide
people are using.

To host it on a Pi behind a Cloudflare tunnel, see [`pi/README.md`](pi/README.md).

## How it works, briefly

- **A mark.** Your device keeps a random secret. The node only ever sees its hash.
- **A star.** Each thing you do is recorded as a hash of what was done. The content is sealed on your device with a
  key derived from your secret; the node holds a box it cannot open.
- **A chain and a root.** Each star names the one before it. A Merkle tree over every star gives one root, and a
  proof a few hashes long for any one star. The browser recomputes both (`public/merkle.js`).
- **A key.** The ceremony makes an ECDSA P-256 key in the browser whose private half cannot be exported
  (`public/key.js`). The node checks the signature on a first note before it adds the star.
- **Terms.** Five switches, all off until the person turns one on. The node refuses a voice note from anyone who has
  not chosen.
- **A gate desk.** Proverbs, poems and guides wait for one of two people to accept them. A contribution they decline
  is still a star in the record.

`public/notes.html` says the same at more length, including what is not built: stars are records, not credentials,
and a single node witnesses the order of the chain.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The quickest way in is the "Request for guidance" scene of the guide,
which is kept open for guidance on legal-tech and epistemic governance: add an entry to `public/guidance.json` and
open a pull request.

## Licence

- **The site** (the code: `src/`, `serve.mjs`, `pi/`, `e2e.mjs`, and the scripts and pages under `public/`) is under
  the [Apache License 2.0](LICENSE).
- **The writing and drawings** (the guide's text and pictures, the reading, the preparation guide and the work
  notes) are under [Creative Commons Attribution 4.0](LICENSE-CC-BY-4.0.txt). Credit "Decentralise, Mitchell Travers
  and contributors" and link to this repository.
- **Third-party files keep their own licences:** the fonts in `public/fonts` (SIL Open Font License) and the QR
  library in `public/vendor` (MIT).

Contributions are accepted under the same terms.

## Thanks

To the Hitchhikers, whose guide and vocabulary this borrows, and to the h2g2 community behind them.
