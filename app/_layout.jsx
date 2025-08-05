import { Stack } from "expo-router";
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import "../global.css";
import CoverLetterModal from '../src/components/job/CoverLetterModal';
import { AuthProvider } from '../src/contexts/AuthContext';
import { JobApplicationProvider, useJobApplication } from '../src/contexts/JobApplicationContext';
import { ThemeProvider } from '../src/contexts/ThemeContext';

// Component to render the global CoverLetterModal
function GlobalModals() {
  const {
    coverLetterModalVisible,
    selectedJobForApplication,
    applying,
    closeCoverLetterModal,
    submitApplication
  } = useJobApplication();

  return (
    <CoverLetterModal
      visible={coverLetterModalVisible}
      onClose={closeCoverLetterModal}
      onSubmit={submitApplication}
      job={selectedJobForApplication}
      loading={applying}
    />
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <JobApplicationProvider>
            <>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="employer" />
              </Stack>
              <GlobalModals />
              <Toast />
            </>
          </JobApplicationProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
