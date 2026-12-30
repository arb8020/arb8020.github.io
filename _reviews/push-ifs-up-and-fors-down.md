---
layout: review
title: "Push Ifs Up and Fors Down"
creator: "matklad"
category: article
added: 2026-08-01
source_url: "https://matklad.github.io/2023/11/15/push-ifs-up-and-fors-down.html"
tags: [coding]
---

- centralize control flow in the parent function, push non-branchy logic to helpers
- keep leaf functions pure, let the parent hold state in locals
- tiger style says the same thing but this post explains the *why* better
