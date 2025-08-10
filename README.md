# URL Shortener

A simple and elegant URL shortener service built with Node.js, Express, and MongoDB.

## Features

- ✨ Shorten long URLs into compact, shareable links
- 📊 Track click analytics for each shortened URL
- 🎨 Clean and responsive web interface
- 🔄 Real-time statistics updates
- 📱 Mobile-friendly design
- 🚀 Fast and reliable redirects

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **URL Generation**: ShortID library
- **Validation**: Valid-URL library

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)

### Installation

1. Clone or download the project
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Copy `.env` file and update with your settings
   - Update `MONGODB_URI` if using a different MongoDB connection
   - Update `BASE_URL` for production deployment

4. Start MongoDB (if running locally)

5. Run the application:
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

6. Open your browser and visit `http://localhost:5000`

## API Endpoints

### Shorten URL
- **POST** `/api/shorten`
- Body: `{ "longUrl": "https://example.com" }`
- Returns: Shortened URL object

### Get URL Statistics
- **GET** `/api/stats/:code`
- Returns: URL statistics including click count

### Get All URLs
- **GET** `/api/all`
- Returns: List of all shortened URLs

### Redirect
- **GET** `/:code`
- Redirects to the original URL and increments click count

## Project Structure

```
url-shortener/
├── models/
│   └── Url.js          # MongoDB schema
├── routes/
│   └── url.js          # API routes
├── public/
│   ├── index.html      # Frontend interface
│   ├── style.css       # Styling
│   └── script.js       # Client-side logic
├── server.js           # Main server file
├── package.json        # Dependencies
└── .env               # Environment variables
```

## Usage

1. **Shortening URLs**: Enter a long URL in the input field and click "Shorten"
2. **Copying Links**: Use the copy button to copy shortened URLs to clipboard
3. **Viewing Stats**: Check the "Recent URLs" section to see click statistics
4. **Redirecting**: Visit any shortened URL to be redirected to the original

## Configuration

### Environment Variables

- `MONGODB_URI`: MongoDB connection string
- `PORT`: Server port (default: 5000)
- `BASE_URL`: Base URL for shortened links

### Database

The application automatically creates a MongoDB database called `urlshortener` with a `urls` collection.

## Deployment

For production deployment:

1. Set up a MongoDB instance (MongoDB Atlas recommended)
2. Update environment variables for production
3. Deploy to your preferred hosting service (Heroku, Vercel, etc.)
4. Update `BASE_URL` to your production domain

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Contributing

Feel free to submit issues and enhancement requests!
