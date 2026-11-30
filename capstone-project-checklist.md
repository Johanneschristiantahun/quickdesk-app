# Capstone Project Checklist
### Check your own progress — and know what your lecturer will ask

Use this checklist from Week 13 until the final demo in Week 16. It lists what a finished capstone looks like: a **web app** (admin + client) and a **mobile app** (client, on iPhone **and** Android) that share **one deployed backend**, plus an AI feature.

**How to use it**

- **Your team ticks the boxes.** Go through the list together at the start of each project session and pick the next unchecked items as your tasks.
- **Your lecturer asks the questions.** Each item has a question in *italics*. At the checkpoint (S56) and the rehearsal (S60), your lecturer picks some of them and asks **any team member** — not only the person who built that part. If you can answer the question, the item is really done.
- **"Done" means it works on the deployed system,** not only on your laptop.

This checklist is a self-check and a guide for questions. It is not the grading rubric.

---

## A. The backend is deployed and keeps its data

- [x] **The API answers at a public URL.** Opening the base URL (for example `https://quickdesk-api.onrender.com/` atau local `http://localhost:3000/api/health`) in a browser returns a response.
  *Open your API's URL on your phone, using mobile data. What does it show?*
- [x] **Data survives a restart.** The production database is a hosted database (Turso, or the hosted database your team chose), not a local file on the server.
  *Where does your production data live? What happens to it when Render restarts your server?*
- [x] **Every route in Design Document §5 works with a real request.** Each one was tested against the deployed API, not only on localhost.
  *Pick one route from your §5 table and call it now. What did it return?*
- [x] **Protected routes are really protected.** Without a token they return `401`; with the wrong role they return `403`.
  *What happens if a client calls an admin route? Show me where your server checks this.*
- [x] **Secrets are only in the server's environment variables.** `JWT_SECRET`, database tokens and the LLM API key are set on Render and are **not** in GitHub, the web app or the mobile app.
  *Where is your JWT secret stored? Search your repository for it — is it there?*
- [x] **Schema changes are applied without wiping production data.** New columns are added with `ALTER TABLE`; the seed script is never run against the production database.
  *You need a new column in production. What exactly do you run, and what must you never run?*

## B. Files and images are stored in the right place

*Skip this section if your project stores only text and numbers.*

- [x] **Files live in a storage service; the database keeps only their URLs.** Images, PDFs and other uploads are not stored in the database and not on the server's own disk.
  *Where is this picture actually stored? What is saved in your database for it?*
- [x] **Uploaded files survive a server restart.** After Render restarts or wakes up, every uploaded image still shows.
  *What would happen to your uploads if they were saved in a folder on the Render server?*
- [x] **Private files are only visible to their owner** (if your project has any). The server checks who is asking before it returns a file link.
  *Can another user open this file if they know its link? How do you stop them?*

## C. The web app works against the deployed API

- [x] **The web app is deployed and reads the deployed API.** No `localhost` address is left in the deployed version; the API address comes from `VITE_API_URL`.
  *Open the deployed web app. How do you know it talks to the deployed API and not to your laptop?*
- [x] **The server allows the web app's address (CORS).** The deployed web app can call the deployed API without CORS errors.
  *Your web app moved to a new address. What do you have to change on the server, and why?*
- [x] **Login works for both roles, and each role sees only its own pages.** An admin and a client log in with different accounts and see different screens.
  *Log in as a client and try to open an admin page by typing its address. What happens?*
- [x] **The main list, a detail view and at least one create or edit form work.**
  *Create a new record on the web app now. Where does it appear afterwards?*
- [x] **Every screen that loads data shows loading, empty and error states.** No screen is ever just blank.
  *What does this page show while it is loading? And when the server is unreachable?*

## D. The mobile app works on iPhone AND Android

- [x] **The app reads the deployed API.** The address comes from `EXPO_PUBLIC_API_URL` in `.env`, and no address is written inside a screen.
  *Where does your app get the API address? What would you change to point it at a different server?*
- [x] **Login stores the token securely, and logout removes it.** The JWT is saved with `expo-secure-store`; plain settings (if any) use ordinary storage.
  *Show me where the token is stored. Why not in ordinary storage? What happens to it when the user logs out?*
- [x] **Every request that needs login sends the token, and a `401` sends the user back to login.**
  *What does the app do when the token has expired?*
- [x] **The main flow works: list → detail → action screen** (book, order, enroll, post…).
  *Walk me through the main flow on your phone. Which route does each screen call?*
- [x] **Users see only their own data.** Two different client accounts see different "my …" lists.
  *Where is it decided that this user sees only their own records — in the app or on the server? Why there?*
- [x] **The screens are comfortable on a phone.** Touch targets are about 44 points; nothing is hidden under the notch, the home bar or the keyboard; a button cannot be pressed twice while a request is running.
  *Tap the input at the bottom of this form. Is it still visible above the keyboard?*
- [x] **The app has been tested on both an iPhone and an Android phone.** Back navigation, the keyboard and the safe areas work on both.
  *Show me the same screen on both phones. Did anything look or behave differently? What did you change?*
- [x] **The app works on mobile data, not only on Wi-Fi.**
  *Turn off Wi-Fi on this phone. Does the app still load?*

## E. Web and mobile share one backend

- [x] **An action on one side appears on the other.** Something a client does on the phone is visible on the web app after a refresh, and something an admin changes on the web is visible on the phone.
  *Make a change on the phone now. Show me where it appears on the web app — and which table it was saved in.*

## F. The AI feature works in production

- [x] **The AI feature works on the deployed backend.** The AI route runs on the server; the app only calls your own API.
  *Where does the request to the LLM actually happen? Why not directly from the phone?*
- [x] **The LLM API key is only on the server.**
  *Where is the API key stored? Could a user find it inside the app?*
- [x] **A failed AI call shows a sensible message.** The app does not freeze or crash when the AI service is slow or down.
  *What does the user see if the AI call fails?*
- [x] **AI-generated content is labelled as AI-generated in the interface.**
  *How does the user know this text was written by AI?*

## G. The team works together through Git

- [x] **Every member works on their own computer and commits from their own GitHub account.** No shared laptop for the whole team, no folders sent around.
  *Show me your commits in the repository history.*
- [x] **Every member owns a clear part of the system** — a layer (backend / web / mobile) or a feature — written in Design Document §8.
  *Which part is yours? Explain one full flow from the phone or web app to the database and back, even the parts you did not write.*
- [x] **The API contract is written before the code.** Design Document §5 lists each route with its request fields and an example response, and the team changes it only together.
  *What does this route return? Where is that written down?*
- [x] **Work happens on branches, and every pull request is reviewed by another member before merging.**
  *Open your last merged pull request. Who reviewed it, and what did they check?*
- [x] **`main` always runs.** Anyone can pull `main` and start the project with the steps in the README.
  *If I clone your repository right now, what are the steps to run it?*
- [x] **Tasks are GitHub Issues with an owner.**
  *Open your Issues. Who is working on what right now?*
- [x] **No secrets are in the repository.** `.env` is in `.gitignore`; a `.env.example` shows which variables are needed.
  *How does a new teammate get the values for `.env`?*

## H. AI coding agents are used with shared context and checked by people

- [x] **`AGENTS.md` holds the project's rules** — stack, folder layout, and what agents must not do.
  *What does your AGENTS.md tell an agent? Which rule has saved you from a mistake?*
- [x] **`PROGRESS.md` is the hand-over note** — what is done, what is next, known bugs, and decisions — and it is kept up to date.
  *You switch to a different agent tomorrow. What does it read first, and what will it learn there?*
- [x] **Each pull request says what an agent wrote and how it was checked.**
  *Which part of this feature did an agent write? How did you verify that it is correct?*
- [x] **Every member can explain the code they submitted,** including code an agent wrote.
  *Explain this function line by line. What happens if this line is removed?*

## I. The Design Document is complete

- [x] **All 8 sections are up to date**, including §3 architecture with the deployment platforms, §4 the data model (and where files are stored), §5 every route including the AI route, and §8 the final task list.
- [x] **§7 shows real screenshots** of both the web app and the mobile app.
- [x] **The first page lists the team, the GitHub link and every deployment link.**
  *Open your Design Document. Does §5 match the routes your server really has?*

## J. The team is ready to demo

- [x] **A five-minute demo script is written and rehearsed:** the problem → a live demo (web, iPhone and Android) → one hard bug and how you solved it → what AI wrote and how you verified it.
  *Who says what, and how long does each part take?*
- [x] **A backup is ready.** A screen recording of the full demo and screenshots are saved in case the live demo fails.
  *If the deployed API is asleep or down during your demo, what will you do?*
- [x] **The server is awake before the demo.** Someone opens the API a few minutes earlier so the free server has time to wake up.
  *You know how to roll back.* You know which version last worked and how to redeploy it.
  *A change you deployed this morning broke the app. How do you get back to the last working version?*
