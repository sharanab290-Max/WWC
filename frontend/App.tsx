import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { AppProvider, useApp } from './src/context/AppContext';

// Modals
import { QuickNavigatorModal } from './src/modals/QuickNavigatorModal';
import { BookCoachModal } from './src/modals/BookCoachModal';
import { BookFamilyModal } from './src/modals/BookFamilyModal';
import { ScheduleFollowupModal } from './src/modals/ScheduleFollowupModal';
import { LogActivityModal } from './src/modals/LogActivityModal';
import { PhotoVerificationModal } from './src/modals/PhotoVerificationModal';
import { OnlineMeetingsModal } from './src/modals/OnlineMeetingsModal';

// Screens
import { Screen01Splash } from './src/screens/Screen01Splash';
import { Screen02Welcome } from './src/screens/Screen02Welcome';
import { Screen03Login } from './src/screens/Screen03Login';
import { Screen04CreateAccount } from './src/screens/Screen04CreateAccount';
import { Screen05WellnessGoals } from './src/screens/Screen05WellnessGoals';
import { ScreenWellnessAssessment } from './src/screens/ScreenWellnessAssessment';
import { Screen06FreeTrial } from './src/screens/Screen06FreeTrial';
import { ScreenFreeTrialFeedback } from './src/screens/ScreenFreeTrialFeedback';
import { ScreenPaymentCheckout } from './src/screens/ScreenPaymentCheckout';
import { Screen07MembershipPlan } from './src/screens/Screen07MembershipPlan';
import { Screen08MembershipBenefits } from './src/screens/Screen08MembershipBenefits';
import { Screen09Programme } from './src/screens/Screen09Programme';
import { Screen10DailyChecklist } from './src/screens/Screen10DailyChecklist';
import { Screen11ChatCoach } from './src/screens/Screen11ChatCoach';
import { Screen12CoachSupport } from './src/screens/Screen12CoachSupport';
import { Screen13Analytics } from './src/screens/Screen13Analytics';
import { Screen14FollowUpPlan } from './src/screens/Screen14FollowUpPlan';
import { Screen15FamilyWellness } from './src/screens/Screen15FamilyWellness';
import { Screen16HomeDashboard } from './src/screens/Screen16HomeDashboard';
import { Screen17UploadMeals } from './src/screens/Screen17UploadMeals';
import { Screen18ReferEarn } from './src/screens/Screen18ReferEarn';
import { Screen19ProgrammeCompletion } from './src/screens/Screen19ProgrammeCompletion';
import { Screen20Profile } from './src/screens/Screen20Profile';
import { Screen21DailyTrackingAnalytics } from './src/screens/Screen21DailyTrackingAnalytics';
import { ScreenAdminLogin } from './src/screens/ScreenAdminLogin';
import { ScreenAdminDashboard } from './src/screens/ScreenAdminDashboard';

function MainRouter() {
  const { currentScreen } = useApp();

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Screen01Splash':
        return <Screen01Splash />;
      case 'Screen02Welcome':
        return <Screen02Welcome />;
      case 'Screen03Login':
        return <Screen03Login />;
      case 'Screen04CreateAccount':
        return <Screen04CreateAccount />;
      case 'Screen05WellnessGoals':
        return <Screen05WellnessGoals />;
      case 'ScreenWellnessAssessment':
        return <ScreenWellnessAssessment />;
      case 'Screen06FreeTrial':
        return <Screen06FreeTrial />;
      case 'ScreenFreeTrialFeedback':
        return <ScreenFreeTrialFeedback />;
      case 'ScreenPaymentCheckout':
        return <ScreenPaymentCheckout />;
      case 'Screen07MembershipPlan':
        return <Screen07MembershipPlan />;
      case 'Screen08MembershipBenefits':
        return <Screen08MembershipBenefits />;
      case 'Screen09Programme':
        return <Screen09Programme />;
      case 'Screen10DailyChecklist':
        return <Screen10DailyChecklist />;
      case 'Screen11ChatCoach':
        return <Screen11ChatCoach />;
      case 'Screen12CoachSupport':
        return <Screen12CoachSupport />;
      case 'Screen13Analytics':
        return <Screen13Analytics />;
      case 'Screen14FollowUpPlan':
        return <Screen14FollowUpPlan />;
      case 'Screen15FamilyWellness':
        return <Screen15FamilyWellness />;
      case 'Screen16HomeDashboard':
        return <Screen16HomeDashboard />;
      case 'Screen17UploadMeals':
        return <Screen17UploadMeals />;
      case 'Screen18ReferEarn':
        return <Screen18ReferEarn />;
      case 'Screen19ProgrammeCompletion':
        return <Screen19ProgrammeCompletion />;
      case 'Screen20Profile':
        return <Screen20Profile />;
      case 'Screen21DailyTrackingAnalytics':
        return <Screen21DailyTrackingAnalytics />;
      case 'ScreenAdminLogin':
        return <ScreenAdminLogin />;
      case 'ScreenAdminDashboard':
        return <ScreenAdminDashboard />;
      default:
        return <Screen01Splash />;
    }
  };

  return (
    <View style={styles.container}>
      {renderScreen()}

      {/* Global Modals */}
      <QuickNavigatorModal />
      <BookCoachModal />
      <BookFamilyModal />
      <ScheduleFollowupModal />
      <LogActivityModal />
      <PhotoVerificationModal />
      <OnlineMeetingsModal />
    </View>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FBF6',
    ...(Platform.OS === 'web' ? { height: '100dvh', minHeight: '100%', width: '100%', overflow: 'hidden' } : {}),
  } as any,
});
