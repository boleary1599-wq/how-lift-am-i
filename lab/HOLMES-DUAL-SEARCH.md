# H0lmes dual-provider local pilot

Zero-cost documentary text retrieval only. From a dedicated clone of this public repository on the owner's Mac, with the existing SearXNG pilot on 127.0.0.1:8888 running:

```sh
python3 lab/holmes-local-bridge.py
```

Open http://127.0.0.1:8890/ in Chrome. Both providers start in parallel. The public Pages version remains Wikipedia-only unless explicitly opened with `?localSearch=1` (browser local-network permission may be required; never disable browser security). The local view avoids cross-origin access to the bridge entirely. Do not expose either loopback service to the LAN or internet. The bridge accepts only bounded search text, targets the existing local SearXNG instance, excludes previously denied Google and avoids query logs. No keys/cards, third-party paid APIs or automatic music acquisition.

Sources are deduplicated by canonical URL (including tracking parameters and Wikipedia title aliases); the original Wikipedia result and provider provenance are retained. Independent failures and upstream engine failures are displayed separately. Search snippets remain unverified comparison leads and must pass the existing validator; neither service proves musical borrowing or legal status.

Run deterministic controls:
```sh
node lab/holmes-article-context-controls.cjs
node lab/test-candidate-report.cjs
node lab/holmes-parallel-controls.cjs
```
Live documentary tests must use target-only queries, with expectations assessed afterwards against lab/discovery-benchmark-v1.json. Provider transport and discovery quality are separate acceptance gates. No benchmark answers in production.
