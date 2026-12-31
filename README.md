# TaskSync: Team Project & Task Manager (MERN-06)

A MERN web app where a team shares workspaces, assigns tasks and tracks progress. Built for the Zynvex Solutions internship, Batch 7.

## Features

- Register and log in, with hashed passwords and JWT-protected routes
- Create workspaces, rename them, and add or remove members (owner only)
- Create, edit, assign and delete tasks with a priority and due date
- Board with To Do, Doing and Done columns, search and filters
- Overview page with totals, overdue tasks, progress and tasks due soon
- Private workspaces: only members can see a workspace or its tasks
- Every page has its own link, so refresh, back and shared links work
- The last workspace you used opens first
- Works on phones, tablets and desktops

Planned next: profile page, automated tests and live deployment.

## Stack

| Part | Tools |
| --- | --- |
| Client | React 19, Vite 8, Tailwind CSS 4, React Router 7, Axios |
| Server | Node.js, Express 5, Mongoose 9, JSON Web Tokens, bcryptjs |
| Database | MongoDB Atlas |

## Run it locally

You need Node.js 22 and a MongoDB connection string.

1. Clone the repository.

       git clone https://github.com/kami0923/tasksync.git
       cd tasksync

2. Copy `server/.env.example` to `server/.env` and fill in your own values.
3. Start the server in one terminal.

       cd server
       npm install
       npm run dev

4. Start the client in a second terminal.

       cd client
       npm install
       npm run dev

5. Open http://localhost:5173

## Environment variables

Server, in `server/.env`:

| Name | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | API port. The default is 5000. |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Long random string used to sign login tokens |
| `CLIENT_URL` | No | Address of the React app that may call the API. The default is `http://localhost:5173`. Separate several addresses with commas. |

Client, in `client/.env`:

| Name | Required | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | No | API address. The default is `http://localhost:5000/api`. It is visible in the browser, so never put a secret here. |

## Documentation

- [API documentation](docs/API.md)
- [Project structure](docs/STRUCTURE.md)

## Known limitation

The login token is stored in localStorage, which a cross-site scripting attack could read. An HttpOnly cookie would be safer in production.
