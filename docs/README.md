# Blueforce Mobile App

A React Native job search application built with Expo Router.

## Project Structure

```
blueforce/
├── app/                          # Expo Router pages
│   ├── (auth)/                   # Authentication screens
│   ├── (tabs)/                   # Tab navigation screens
│   └── _layout.jsx               # Root layout
├── src/                          # Main source directory
│   ├── components/               # Reusable components
│   │   ├── common/               # Common UI components
│   │   ├── job/                  # Job-related components
│   │   ├── search/               # Search components
│   │   └── layout/               # Layout components
│   ├── contexts/                 # React contexts
│   ├── hooks/                    # Custom hooks
│   ├── services/                 # API and business logic
│   │   ├── api/                  # API layer
│   │   ├── auth/                 # Authentication services
│   │   └── job/                  # Job services
│   ├── utils/                    # Utility functions
│   ├── types/                    # TypeScript types (future)
│   └── styles/                   # Global styles
├── assets/                       # Static assets
├── config/                       # Configuration files
└── docs/                         # Documentation
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- React Native development environment

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd blueforce
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npx expo start
```

### Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
EXPO_PUBLIC_API_BASE_URL=https://devapi.blueforce.app
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your_google_android_client_id
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your_google_ios_client_id
```

## Features

- User authentication (login/register)
- Job search and filtering
- Job application management
- User profile management
- Google Sign-In integration
- Dark/Light theme support
- Offline support
- Push notifications

## Development Guidelines

### Code Style

- Use ESLint and Prettier for code formatting
- Follow React Native best practices
- Use TypeScript for type safety (future migration)
- Write meaningful commit messages

### Component Structure

- Keep components small and focused
- Use custom hooks for complex logic
- Implement proper error boundaries
- Follow the established folder structure

### State Management

- Use React Context for global state
- Use local state for component-specific data
- Implement proper loading and error states

## Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## Building

### Development Build
```bash
npx expo build:android
npx expo build:ios
```

### Production Build
```bash
npx expo build:android --release-channel production
npx expo build:ios --release-channel production
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests for new features
5. Submit a pull request

## License

This project is licensed under the MIT License.
