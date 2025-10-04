import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { COLORS } from '../../../constant/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getEmployerSettings, updateEmployerSettings } from '../../services/api/employerSettingsApi';
import { getJobseekerSettings, updateJobseekerSettings } from '../../services/api/jobseekerSettingsApi';
import Dropdown from './Dropdown';

const { width } = Dimensions.get('window');

const SettingsModal = ({ visible, onClose }) => {
  const { userType } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    is_visible: 'employer_only',
    is_salary_exp_visible: false,
    is_contact_visible: true
  });
  const [initialSettings, setInitialSettings] = useState({});
  const [hasChanges, setHasChanges] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const slideAnim = useRef(new Animated.Value(width)).current;
  const insets = useSafeAreaInsets();

  const isEmployer = userType === 'employer';

  // Visibility options for dropdown
  const visibilityOptions = [
    { label: 'Everyone', value: 'public' },
    { 
      label: isEmployer ? 'Job Seekers Only' : 'Employers Only', 
      value: 'employer_only' 
    },
    { label: 'Private', value: 'private' }
  ];

  // Pre-load settings when component mounts
  useEffect(() => {
    if (!settingsLoaded) {
      loadSettings();
    }
  }, [userType, settingsLoaded]);

  useEffect(() => {
    if (visible) {
      // Show modal immediately, no need to load settings again
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: width,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [visible, slideAnim]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = isEmployer 
        ? await getEmployerSettings()
        : await getJobseekerSettings();
      
      if (response.success && response.data?.settings) {
        setSettings(response.data.settings);
        setInitialSettings(response.data.settings);
        setHasChanges(false);
      } else {
        const defaultSettings = {
          is_visible: 'employer_only',
          is_salary_exp_visible: false,
          is_contact_visible: true
        };
        setSettings(defaultSettings);
        setInitialSettings(defaultSettings);
        setHasChanges(false);
      }
      setSettingsLoaded(true);
    } catch (error) {
      console.error('Failed to load settings:', error);
      // Still mark as loaded to prevent infinite loading
      setSettingsLoaded(true);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load privacy settings'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      const response = isEmployer 
        ? await updateEmployerSettings(settings)
        : await updateJobseekerSettings(settings);
        
      if (response.success) {
        setInitialSettings(settings);
        setHasChanges(false);
        Toast.show({
          type: 'success',
          text1: 'Settings Saved',
          text2: 'Your privacy settings have been updated successfully!'
        });
        setTimeout(() => {
          onClose();
        },500);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to save privacy settings'
        });
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to save privacy settings'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (hasChanges) {
      setSettings(initialSettings);
      setHasChanges(false);
    }
    
    Animated.timing(slideAnim, {
      toValue: width,
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      onClose();
    });
  };

  const updateSetting = (key, value) => {
    setSettings(prev => {
      const newSettings = {
        ...prev,
        [key]: value
      };
      
      // Check if settings have changed
      const hasChanged = JSON.stringify(newSettings) !== JSON.stringify(initialSettings);
      setHasChanges(hasChanged);
      
      return newSettings;
    });
  };



  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <Animated.View 
          style={[
            styles.container,
            {
              transform: [{ translateX: slideAnim }],
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
            }
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color={COLORS.text.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {isEmployer ? 'Company Privacy Settings' : 'Privacy Settings'}
            </Text>
            <TouchableOpacity 
              onPress={handleSaveSettings}
              style={styles.saveButton}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          {!settingsLoaded && loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary.black} />
              <Text style={styles.loadingText}>Loading settings...</Text>
            </View>
          ) : (
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {/* Profile Visibility Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {isEmployer ? 'Company Profile Visibility' : 'Profile Visibility'}
                </Text>
                
                <Dropdown
                  value={settings.is_visible}
                  options={visibilityOptions}
                  onSelect={(value) => updateSetting('is_visible', value)}
                  placeholder="Select visibility"
                />
              </View>

              {/* Searchable Profile - Auto controlled by visibility setting */}
              <View style={styles.section}>
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>
                      {isEmployer ? 'Searchable Company Profile' : 'Searchable Profile'}
                    </Text>
                    <Text style={styles.settingSubtitle}>
                      {isEmployer ? 'Allow job seekers to find your company' : 'Allow employers to find your profile'}
                      {settings.is_visible === 'private' ? ' (Disabled when profile is private)' : ''}
                    </Text>
                  </View>
                  <Switch
                    value={settings.is_visible !== 'private'}
                    onValueChange={(value) => {
                      updateSetting('is_visible', value ? 'employer_only' : 'private');
                    }}
                    trackColor={{ false: '#E5E5E5', true: '#4CAF50' }}
                    thumbColor={settings.is_visible !== 'private' ? '#fff' : '#fff'}
                    disabled={false}
                  />
                </View>
              </View>

              {/* Show Salary Expectations */}
              <View style={styles.section}>
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>
                      {isEmployer ? 'Show Salary Information' : 'Show Salary Expectations'}
                    </Text>
                    <Text style={styles.settingSubtitle}>
                      {isEmployer ? 'Display salary ranges in job posts' : 'Display salary range on profile'}
                    </Text>
                  </View>
                  <Switch
                    value={settings.is_salary_exp_visible}
                    onValueChange={(value) => updateSetting('is_salary_exp_visible', value)}
                    trackColor={{ false: '#E5E5E5', true: '#4CAF50' }}
                    thumbColor={settings.is_salary_exp_visible ? '#fff' : '#fff'}
                  />
                </View>
              </View>

              {/* Show Contact Information */}
              <View style={styles.section}>
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Show Contact Information</Text>
                    <Text style={styles.settingSubtitle}>
                      {isEmployer ? 'Allow job seekers to see company contact details' : 'Allow employers to see contact details'}
                    </Text>
                  </View>
                  <Switch
                    value={settings.is_contact_visible}
                    onValueChange={(value) => updateSetting('is_contact_visible', value)}
                    trackColor={{ false: '#E5E5E5', true: '#4CAF50' }}
                    thumbColor={settings.is_contact_visible ? '#fff' : '#fff'}
                  />
                </View>
              </View>

              {/* Privacy Notice */}
              <View style={styles.privacyNotice}>
                <MaterialIcons name="info-outline" size={20} color={COLORS.text.secondary} />
                <Text style={styles.privacyText}>
                  {isEmployer 
                    ? 'These settings control how your company profile appears to job seekers. Changes take effect immediately.'
                    : 'These settings control how your profile appears to employers and recruiters. Changes take effect immediately.'
                  }
                </Text>
              </View>
            </ScrollView>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    width: width,
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
    backgroundColor: '#fff',
    minHeight: 60,
  },
  closeButton: {
    padding: 4,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  changesIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  changesText: {
    fontSize: 12,
    color: '#FF6B35',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.text.secondary,
  },
  content: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 0,
    marginBottom: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 8,
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingInfo: {
    flex: 1,
    marginRight: 12,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text.primary,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 13,
    color: COLORS.text.secondary,
    lineHeight: 18,
  },
  privacyNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8F9FA',
    margin: 12,
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  privacyText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text.secondary,
    lineHeight: 18,
  },
});

export default SettingsModal;