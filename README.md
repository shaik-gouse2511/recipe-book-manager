# Recipe Book & Pantry Manager

A beginner-friendly MERN application for creating, browsing, searching, editing, and deleting recipes. The app also supports categories and ingredient-based search.

## Project report

### Abstract

Recipe Book & Pantry Manager is a web application that helps users keep recipes organized in one place. Users can save recipe details, browse their collection, search by recipe name or ingredient, and update or remove entries. It demonstrates full-stack CRUD operations using MongoDB, Express, React, and Node.js.

### Problem statement

Recipes saved across notes, websites, and messages can be difficult to organize and find. This application provides a single searchable collection with consistent recipe details.

### Objectives

- Implement create, read, update, and delete operations for recipes.
- Store recipe data in MongoDB through a REST API.
- Provide a responsive React interface for managing recipes.
- Support search by recipe name, category, and ingredient.

### Main modules

1. **Recipe management:** add and edit recipe details, including ingredients and instructions.
2. **Recipe browsing:** view recipe cards and open a recipe's full details.
3. **Search and filtering:** search by name or ingredient and filter by category.
4. **API and database:** validate requests and persist recipes in MongoDB.

### Technology stack

- Frontend: React and Vite
- Backend: Node.js and Express
- Database: MongoDB with Mongoose
- API: REST over JSON

### Data model

Each recipe contains a name, description, category, preparation time, servings, ingredient list, instruction steps, and optional image URL. MongoDB also stores its identifier and creation/update timestamps.

### API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/recipes` | List recipes; optional `q` and `category` query parameters |
| GET | `/api/recipes/categories` | List available recipe categories |
| GET | `/api/recipes/:id` | Get one recipe |
| POST | `/api/recipes` | Create a recipe |
| PUT | `/api/recipes/:id` | Update a recipe |
| DELETE | `/api/recipes/:id` | Delete a recipe |
| GET | `/api/health` | Check whether the API is running |

### Run locally

Requirements: Node.js 20 or newer and a running MongoDB instance (local or hosted).

1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI`.
2. In one terminal:

   ```bash
   cd server
   npm install
   npm run dev
   ```

3. In a second terminal:

   ```bash
   cd client
   npm install
   npm run dev
   ```

4. Open the Vite URL shown in the client terminal (usually `http://localhost:5173`).

The API listens on port `5000` by default. To use a different API URL in the client, set `VITE_API_URL` (for example, `http://localhost:5000/api`) in `client/.env`.

### Screenshots

Full-page screenshots of the app and its create, read, update, delete, search, and category-filter flows are in [`output/`](output/README.md).

### Scope and future enhancements

This learning project has no user accounts or authorization; do not expose it publicly with private data. Possible extensions include authentication, pantry inventory, meal planning, recipe ratings, and image uploads.
