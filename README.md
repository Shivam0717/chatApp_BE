# Test task - Chat Backend

I've built a chat backend with Node.js, Express, and Socket.IO.

## Tech Stack
*   **Node.js & Express**: Core API server.
*   **Socket.IO**: Real-time communication.
*   **MongoDB (Mongoose)**: Primary persistence.
*   **Redis**: SCaling and caching user data.

## How to Run

1.  **Environment**: Copy `.env.example` to `.env` and fill in your secrets and connection strings.
2.  **Install**: `npm install`
3.  **Run**: `npm run dev`

For Testing  - 
- Could try to spin up a docker image of redis and mongo and do portmapping (or else need to setup these locally and run them)
