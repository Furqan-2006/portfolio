---
title: Mashq
pitch: Turns maths textbook pages into practice worksheets and quizzes, checks the answers, and leaves the final say to a teacher.
status: running
featured: false
order: 5
tags: [ai, education, api]
stack: [Python, FastAPI, SymPy, PyMuPDF, SQLite, KaTeX, Playwright]
summary:
  problem: "AI-written maths worksheets can contain wrong answers that look right."
  built: "A web app that varies the book's own exercises and checks each answer before a teacher approves it."
  status: "Version 1 works end to end on a real Grade 9 textbook. It runs on one computer and isn't hosted yet."
used:
  - { area: "Python", note: "FastAPI, SymPy" }
  - { area: "Security", note: "model-written maths is parsed by a whitelist in a limited process" }
  - { area: "Databases", note: "SQLite" }
context: Personal project
role: Sole developer, working with Claude Code
period: { start: 2026-12 }
metrics:
  - { value: "163", label: Automated tests passing, note: "Run on 22 Dec 2026, with fake models" }
  - { value: "10–25 s", label: To read one textbook page, note: "Typical, when the free cloud model isn't busy" }
  - { value: "≈3k", label: Lines of Python in the app }
links:
  repo: https://github.com/Furqan-2006/Mashq
  repoVisibility: public
updated: 2026-12-22
---

## Problem

A teacher who wants a fresh worksheet has to write new questions and work out every answer. A language model does this in seconds, but some of its answers are wrong, and a wrong answer key is worse than none. Mashq has to be quick without hiding which answers it isn't sure about.

## Design

The teacher uploads a PDF or photos and picks the pages. A vision model reads them, and the teacher confirms the topics. Mashq then writes questions, checks them, and shows them for review. It makes a worksheet or quiz as a PDF, with a separate answer key.

Three rules shape it:

- **Questions come only from the book.** Mashq takes an exercise and changes its values. If the wording of the instruction changed, the question is rejected.
- **Models don't mark their own work.** A second model solves each question without seeing the proposed answer. For factorising, expanding and simplifying, SymPy checks that the answer equals the original expression. If a factorisation is wrong, SymPy's own replaces it.
- **The teacher decides.** Each question is marked as verified, wrong or needing a check, and only approved questions go into the final PDF. Proofs and questions with figures always need a person.

It runs on free model services, which are often busy. When one fails, Mashq moves to the next, waits and retries, and keeps the pages it has already read.

Uploads and model replies are both treated as untrusted. Maths written by a model goes through a whitelist parser in a separate process with time and memory limits, because SymPy's own parser can run code.

## Evidence

I tested the whole flow on a real Sindh Grade 9 textbook: reading pages, writing sheets of 10 to 30 questions, making a second sheet from the same settings, checking answers and producing the PDFs. These are typical times:

| Job | Time |
| --- | --- |
| Reading a page, cloud model | 10 to 25 seconds |
| Reading a page, services busy | 1 to 3 minutes, sometimes more |
| Reading a page, local model on a 4 GB GPU | 4 to 7 minutes |
| Writing 10 questions | about 6 to 30 seconds |
| Checking 10 answers | about 5 to 30 seconds |

The local model was also unreliable. It skipped the whole exercise section on both pages I tried and gave no warning, so it is off by default. Another model misread `t` as `f`, so it no longer reads pages.

## Limits and next steps

"Verified" means the checks agree, not that the answer is certainly right. Outside factorising, expanding and simplifying, checking leans on the second model, and two models can make the same mistake. I have tested it on one textbook.

It covers maths in English for grades 1 to 12, for one user on one computer. The free services may keep what they are sent, so no student data should go in. A hosted version and an Android app are next.
