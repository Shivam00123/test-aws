# Microservices Demo

Simple Next.js app that talks to three Node microservices: **main**, **user**, and **jira**.

## Structure

```
├── app/
│   ├── page.tsx          # Home
│   ├── main/page.tsx     # Calls main + buttons for user/jira
│   ├── user/page.tsx     # Calls user + buttons for main/jira
│   └── jira/page.tsx     # Calls jira + buttons for main/user
└── servers/
    ├── main.js           # Port 3001
    ├── user.js           # Port 3002
    └── jira.js           # Port 3003
```

## Run

Install dependencies (if needed):

```bash
npm install
```

Start all three services + Next.js:

```bash
npm run start:all
```

Or start them separately:

```bash
npm run server:main   # http://localhost:3001
npm run server:user   # http://localhost:3002
npm run server:jira   # http://localhost:3003
npm run dev           # http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000), pick a page, and use the buttons to call the other services.
