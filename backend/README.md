# Backend README

This backend uses Node.js, Express and Mongoose to connect to a local MongoDB database.

Key files:
- `src/index.js` - app entrypoint
- `src/config/db.js` - mongoose connection (reads `MONGO_URI` from `.env`)
- `src/routes/authRoutes.js` - registration/login routes

Quick start (macOS):

1. Ensure MongoDB is installed. If you use Homebrew, install and start it:

```bash
# install
brew tap mongodb/brew
brew install mongodb-community@6.0

# start as a background service
brew services start mongodb-community@6.0

# or run mongod manually
mongod --config /usr/local/etc/mongod.conf
```

2. Verify `mongod` is running and listening on port 27017:

```bash
# shows listening process
lsof -nP -iTCP:27017 -sTCP:LISTEN
```

3. Start the server in this folder:

```bash
npm install
npm start
```

If you prefer to use MongoDB Atlas, set `MONGO_URI` in `.env` to the provided connection string.
