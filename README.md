# Employee Data API Explorer

A small web application built for the Finch Developer Success Engineering technical challenge.

The app connects to Finch Sandbox, allows a user to select an HR provider, and displays:

- Company information
- Employee directory
- Individual employee information
- Employment information

## Tech Stack

- Node.js
- Express
- Vanilla JavaScript
- HTML/CSS
- Finch Sandbox API

## Setup

Prerequisite: A Finch Sandbox application with a valid Client ID and Client Secret is required to complete the Finch Connect flow.

### 1. Clone the repository

```bash
git clone https://github.com/Code-rina/finch-tech-challenge.git
cd finch-tech-challenge
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root of the project:

```env
FINCH_CLIENT_ID=your_finch_client_id
FINCH_CLIENT_SECRET=your_finch_client_secret
PORT=3000
```

Replace the placeholder values with your Finch Sandbox application credentials.

The `.env` file is excluded from Git and should not be committed to the repository.

### 4. Start the server

```bash
node server.js
```

The server should start at:

```text
http://localhost:3000
```

### 5. Run the application

Open the following URL in your browser:
```text
http://localhost:3000
```

Click **Connect HR Provider** and follow the Finch Connect flow to select and authorize a Sandbox HR provider.

Once connected, the application will display company information and the employee directory. Select an employee from the directory to view their Individual and Employment information.

## Finch Products

The application requests only the following Finch products:

- Company
- Directory
- Individual
- Employment

Payment and Pay Statement are intentionally not requested.

## Error Handling

The application handles missing or `null` data by displaying **Not provided** rather than hiding the field.

If a provider does not support a requested endpoint, the application handles Finch's unsupported endpoint response and displays a clear message for the affected section without preventing supported employee data from being displayed.

## Access Token Storage

For the purposes of this local technical challenge, the Finch access token is stored in server memory and is never exposed to the frontend.

In a production application, the access token should instead be stored using secure, encrypted persistent server-side storage associated with the appropriate customer or connection.
