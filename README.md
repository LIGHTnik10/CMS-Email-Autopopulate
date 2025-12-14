# CMS Email Autopopulate

Advertisement CMS with AI-powered email parsing using OpenAI GPT-4 or Claude.

## Features
- Full CRUD for advertisements
- AI email parsing with smart field extraction
- Confidence indicators (explicit/inferred)
- Support for both OpenAI and Claude APIs

## Setup

### Backend
```bash
cd backend
npm install
npm run dev  # Runs on http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
npm run dev  # Runs on http://localhost:3000
```

## Usage
1. Go to Settings and configure your OpenAI or Claude API key
2. Navigate to Email Parser and paste an advertisement email
3. Click "Extract with AI" to auto-populate fields
4. Review and save the extracted data

## Tech Stack
- **Backend**: Node.js, Express, TypeScript, SQLite
- **Frontend**: React, TypeScript, Tailwind CSS
- **AI**: OpenAI GPT-4, Anthropic Claude
