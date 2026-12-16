# Footy Quiz (Telegram mini app)

Channel administrators connect public Telegram channels, create and manually post quizzes, and manage
separate daily leaderboards and winner cards for each channel. Platform administrators can also publish
global quizzes to registered players, with a separate Global League leaderboard and winner announcements.
Daily standings reset at midnight.

**Stack:** React + TypeScript (Vite) frontend, Python FastAPI backend in `api/`, MongoDB. Frontend and
backend deploy together to Vercel as one project.

```
api/index.py        Vercel entrypoint (FastAPI app)
api/_lib/           routes, auth, grading, leaderboard, Telegram helpers, winner card (Pillow)
src/                React app: Home, channel leagues, Play, Channels, Admin analytics
tests/              backend tests (pytest, in-memory Mongo)
```

## How it behaves

- **Quizzes** hold several questions. Each question is a **poll** (options + correct one), a **text answer**
  (comma-separated accepted answers, case/accent/punctuation ignored) or an **image** question (image link,
  with options or a typed answer). You set the points per question.
- **One play per quiz.** Correct answers never reach the browser; grading and timing happen on the server.
- **Score** = sum of points for correct answers. The admin sets each quiz's time limit (1–3600 seconds,
  default 60); players see a countdown and their answers submit when it expires. **Total time** is measured
  by the server in whole seconds and only breaks ties.
- **Several quizzes a day** add up on that channel's leaderboard. The day runs 00:00-23:59 in `APP_TZ`;
  the home page also totals points across all channel quizzes for the day.
- **Global quizzes** are created from **Admin → Global quiz** and announced by private Telegram message
  to registered app users. Their scores add up on the separate **Global League** leaderboard and never
  change a channel's standings.
- Leaderboard arrows show how many places the most recent quiz moved a player (green up, red down, dash = no
  change or first quiz of the day).
- Quizzes posted today stay playable until the next leaderboard reset at midnight in `APP_TZ`, then close.
  Their one-play limit does not reset: a closed quiz cannot be replayed the next day.
- **Channel setup:** find a public channel by username, add the bot as an administrator with permission to
  post messages, then verify the connection. Each connecting Telegram user must also be a channel admin.
  Connecting the channel configured by the legacy `CHANNEL_ID` setting attaches its existing quizzes,
  attempts and saved winner cards to that channel league.
- **Draft quizzes:** save quizzes as drafts and post them manually from **Channels → your channel → Quizzes**.
- **Global winner announcements:** after a Global League day concludes, open **Admin → Global winners**
  to review the standings, edit or save the winner card, and send it to registered players.
- **Winner cards:** after a leaderboard day concludes, open **Channels → your channel → Winner card** to
  review its top three, preview the 1080x1080 winner image, edit the caption, save it as a draft, or post it.
  Leaderboard attempts remain stored by day, so previous standings are available after the daily reset.
- Telegram only allows the bot to message players who have opened a private chat with it. Global quiz and
  winner announcements report delivery totals when some registered users cannot be reached.
- Quiz and winner-card Telegram posts include a **Powered By Footy Quiz** watermark. Platform-wide analytics,
  including connected channel counts, remain restricted to `ADMIN_IDS`.

## 1. Telegram setup

1. Create a bot in @BotFather, copy the token (`BOT_TOKEN`).
2. Add the bot as an **admin of each channel** that will use the game (permission to post messages).
3. In BotFather: `/newapp`, pick the bot, set the Web App URL to your Vercel URL and choose a short name
   (for example `play`). Your direct link is `https://t.me/<bot_username>/<short_name>` and goes in `MINI_APP_LINK`.
4. Get the game owner's numeric Telegram id (for example from @userinfobot) and put it in `ADMIN_IDS`.
   Channel admins connect their channels from the app's **Channels** page; only `ADMIN_IDS` can view
   platform-wide analytics and create global quizzes.

## 2. Deploy to Vercel

1. Create a free MongoDB Atlas cluster, allow access from anywhere (`0.0.0.0/0`, Vercel IPs change) and copy the connection string.
2. Push this folder to GitHub and import it in Vercel (framework is detected as Vite; `vercel.json` handles the API rewrite).
3. Add the environment variables from `.env.example` in Vercel > Settings > Environment Variables.
4. Deploy, then put the deployed URL into BotFather (step 3 above).

## Local development

**Windows PowerShell**

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
npm install
$env:MONGODB_URI = "mongomock://"
$env:DEV_MODE = "1"
$env:ADMIN_IDS = "1001"
npm run api                     # FastAPI on :8000
```

In another terminal, run `npm run dev` for the frontend on `:5173`. Run backend tests with
`python -m pytest -q tests`.

**macOS / Linux**

```bash
pip install -r requirements-dev.txt && npm install
export MONGODB_URI=mongomock:// DEV_MODE=1 ADMIN_IDS=1001   # in-memory DB, resets on restart
npm run api                     # FastAPI on :8000
npm run dev                     # Vite on :5173 (proxies /api), acts as dev user 1001 (admin)
python -m pytest -q tests       # backend tests
```
`DEV_MODE` lets a plain browser pretend to be a Telegram user. Never set it on Vercel.

## Good to know

- Channel management routes are protected by Telegram's signed login data and the connected channel record.
  Connection fails unless Telegram confirms both the user's admin role and the bot's post permission.
- The winner card font (Poppins, OFL licence) covers Latin letters; emoji and other scripts in a name are dropped from the card.
- If a channel post fails when you publish a quiz, it still goes live in the app and the Admin page shows the reason.
