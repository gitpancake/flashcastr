# Flashcastr 👾

A Farcaster Frame application for broadcasting and viewing Space Invaders flash photos, with a real-time global feed.

![Flashcastr](https://img.shields.io/badge/Built%20with-Next.js-000000?style=for-the-badge&logo=next.js) 
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)

## ✨ Features

- **Global Flash Feed**: Browse Space Invaders flash photos from players worldwide
- **Personal Feed**: View your own flash history with Farcaster integration
- **API-Hosted Images**: Flash images resolved via the Flashcastr API's `image_url` field
- **City Filtering**: Filter flashes by location with trending cities
- **Real-time Updates**: Live feed updates with infinite scroll
- **Farcaster Integration**: Seamless authentication and social features
- **Responsive Design**: Mobile-first design with retro terminal aesthetics

## 🏗️ Architecture

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **TailwindCSS** - Utility-first styling with retro theme
- **React Query** - Data fetching and caching
- **NextAuth** - Authentication with Farcaster
- **Farcaster Frame SDKs** - @farcaster/frame-node, frame-sdk, frame-wagmi-connector
- **Leaflet + React Leaflet** - Interactive invader maps
- **date-fns** - Date formatting
- **viem + wagmi** - Web3/wallet integration

### Image Storage
- **Flashcastr API**: Resolves each flash's `image_url` server-side (Backblaze B2 for migrated flashes, a
  legacy origin fallback for older ones, `null` when neither is available)

### APIs
- **Flashcastr API**: All flash data, user management, and global feed
- **Neynar API**: Farcaster protocol integration and authentication

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Neynar API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/gitpancake/flashcastr.git
cd flashcastr
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your `.env` file with your actual values:
   - Get a **Neynar API key** from [neynar.com](https://neynar.com)
   - Generate a **NextAuth secret**: `openssl rand -base64 32`
   - Set your **Flashcastr API key** (contact the team)
   - Configure your deployment URL for production

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── api/               # API routes
│   ├── flash/[id]/        # Individual flash page
│   ├── profile/           # User profile pages
│   └── page.tsx           # Homepage
├── components/            # React components
│   ├── atom/              # Atomic components
│   ├── molecule/          # Molecular components
│   ├── organism/          # Organism components
│   └── ui/                # shadcn/ui components
├── hooks/                 # Custom React hooks
├── lib/                   # Utility libraries
│   ├── api.flashcastr.app/   # Flashcastr API client (unified API)
│   ├── neynar/            # Neynar/Farcaster API client
│   ├── help/              # Helper utilities
│   └── constants.ts       # App constants
└── auth.ts               # NextAuth configuration
```

## 🖼️ Image Storage System

Flash images are resolved server-side by the Flashcastr API, not constructed by the client:

### API-Resolved Images
- Migrated flashes resolve to a stable Flashcastr API URL that redirects to a short-lived signed Backblaze
  B2 URL
- Older, unmigrated flashes fall back to a legacy origin URL
- Flashes with neither resolve to `null`, and the client renders a placeholder instead of a broken image

### Image URL Resolution
The `getImageUrl()` utility is a pass-through of the API's `image_url` field:

```typescript
const imageUrl = getImageUrl(flash);
// Returns flash.image_url, or "" if the API has no resolvable image for this flash
```

## 🔌 API Integration

### GraphQL Queries

**Flash Data Structure:**
```typescript
interface FlashData {
  flash_id: number;
  player: string;
  city: string;
  timestamp: number;
  img: string;             // Legacy field for backwards compatibility
  ipfs_cid?: string;       // IPFS content identifier (legacy)
  image_url: string | null; // Resolved image URL from the API
}
```

**Global Flash Structure:**
```typescript
interface GlobalFlash {
  flash_id: number;
  player: string;
  city: string;
  text: string;
  timestamp: number;
  img: string;
  ipfs_cid?: string;         // Legacy IPFS content identifier
  image_url: string | null;  // Resolved image URL from the API
}
```

## 🎨 Styling & Design

- **Theme**: Retro terminal/hacker aesthetic
- **Colors**: Green terminal text, dark backgrounds
- **Typography**: Monospace fonts (Visitor)
- **Layout**: Mobile-first responsive grid
- **Components**: Custom styled with TailwindCSS

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Environment Setup

The app uses multiple environment files:
- `.env` - Your local configuration (gitignored for security)
- `.env.example` - Template showing all required variables
- Environment variables are automatically loaded by Next.js

### Code Quality

- **TypeScript**: Strict type checking enabled
- **ESLint**: Custom rules for Next.js and React
- **Prettier**: Code formatting (via ESLint integration)

## 🚢 Deployment

### Vercel (Recommended)

Connect the repo to Vercel. `vercel.json` runs `next build`, and every push to `main` deploys.

### Manual Deployment

1. Build the application:
```bash
npm run build
```

2. Set environment variables on your hosting platform

3. Start the production server:
```bash
npm start
```

## 🔐 Environment Variables

All required environment variables are documented in `.env.example`. Copy it to `.env` and configure with your values.

### Core Configuration (Required)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEYNAR_API_KEY` | Neynar API key for Farcaster integration | Get from [neynar.com](https://neynar.com) |
| `NEYNAR_CLIENT_ID` | Neynar client ID from dashboard | `ca507e6f-5287-...` |
| `NEXTAUTH_URL` | Your app's public URL | `https://your-app.vercel.app` |
| `NEXTAUTH_SECRET` | JWT signing secret | Generate with `openssl rand -base64 32` |
| `NEXT_PUBLIC_URL` | Public URL for the app | Same as NEXTAUTH_URL |
| `FLASHCASTR_API_KEY` | API key for Flashcastr backend | Contact team for access |
| `NEXT_PUBLIC_FLASHCASTR_API_URL` | Flashcastr API endpoint | `http://localhost:4000` (dev) |

### Frame Configuration (Required)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_FRAME_NAME` | App name displayed in frame | `Flashcastr` |
| `NEXT_PUBLIC_FRAME_DESCRIPTION` | Frame description | `Broadcast your Space Invader flashes.` |
| `NEXT_PUBLIC_FRAME_BUTTON_TEXT` | Frame button text | `Enter` |

### Telemetry (Optional)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN. Unset means no errors are sent. | From the Sentry project `henry-7d/flashcastr` |
| `SENTRY_AUTH_TOKEN` | Uploads source maps at build time so production stack traces are readable. The build passes without it. | Sentry auth token with `project:releases` |

Errors go to Sentry (kept 30 days on the free plan). Web vitals go to Vercel Speed Insights, which must be enabled on the Vercel project.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Style

- Follow TypeScript best practices
- Use functional components with hooks
- Maintain consistent naming conventions
- Add proper TypeScript types for all data structures

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Neynar** - Farcaster protocol integration
- **Space Invaders Community** - Game and flash photo inspiration
- **Vercel** - Hosting and deployment platform

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/gitpancake/flashcastr/issues)
- **Discord**: Join the Space Invaders community
- **Twitter**: Follow [@flashcastr](https://twitter.com/flashcastr) for updates

---

Built with ❤️ for the Space Invaders community