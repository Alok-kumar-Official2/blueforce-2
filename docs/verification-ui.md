# Verification UI Components

This document describes the new verification UI components that have been added to the React Native application.

## Components Overview

### 1. VerificationSection
**Location**: `src/components/profile/VerificationSection.jsx`

A compact verification section that displays verification badges in the profile. Features:
- Shows verification status with colored badges
- Add new verification button
- Delete verification functionality
- Integrates with profile data

**Usage**:
```jsx
import VerificationSection from '../../src/components/profile/VerificationSection';

<VerificationSection />
```

### 2. VerificationCard
**Location**: `src/components/profile/VerificationCard.jsx`

A full-screen verification management component. Features:
- Card-based layout for each verification
- Detailed verification information
- Add/delete functionality
- Modal integration for adding new verifications

**Usage**:
```jsx
import VerificationCard from '../../src/components/profile/VerificationCard';

<VerificationCard />
```

### 3. AddVerificationModal
**Location**: `src/components/profile/AddVerificationModal.jsx`

A modal for adding new verification documents. Features:
- Document type selection
- Document number input
- File upload functionality
- Form validation

**Usage**:
```jsx
import AddVerificationModal from '../../src/components/profile/AddVerificationModal';

<AddVerificationModal
  visible={showModal}
  onClose={() => setShowModal(false)}
  onAdd={handleAddVerification}
/>
```

## Features

### Verification Types Supported
- Aadhar Card
- PAN Card
- Passport
- Driving License
- Voter ID

### UI Features
- **Status Badges**: Green for verified, orange for pending
- **Delete Buttons**: Light red color positioned at top-right (as per user preference)
- **Attractive Modals**: Clean, intuitive design with proper spacing
- **File Upload**: Support for PDF, JPG, PNG files up to 10MB
- **Form Validation**: Required field validation

### Design Patterns
- Consistent with existing app styling
- Uses MaterialIcons for consistency
- Responsive design
- Proper error handling and user feedback

## Integration

The verification components are integrated into the Profile screen:

1. **VerificationSection**: Added to the main profile sections for quick overview
2. **VerificationCard**: Available as a dedicated verification management screen
3. **Profile Data Integration**: Uses the existing `useProfile` hook for data

## Data Structure

The verification data follows this structure:
```javascript
{
  id: 'aadhaar',
  title: 'Aadhar Card',
  status: 'Verified' | 'Pending',
  description: 'Government issued identity verification',
  backgroundColor: '#E8FCF2', // Green for verified, orange for pending
  statusColor: '#27AE60',
  documentNumber: 'XXXX-XXXX-XXXX',
  document: {
    uri: 'file://...',
    name: 'document.pdf',
    type: 'application/pdf',
    size: 1024000
  }
}
```

## API Integration

The components are designed to work with the existing API structure:
- Uses profile verification status from `profileData.verifications`
- Ready for API integration for document upload
- Handles loading states and error scenarios

## Styling

All components follow the app's design system:
- Uses consistent colors and spacing
- Follows the established component patterns
- Responsive design for different screen sizes
- Proper shadow and elevation effects

## Future Enhancements

Potential improvements:
- Real-time verification status updates
- Document preview functionality
- Verification history tracking
- Admin approval workflow integration
- Push notifications for status changes
