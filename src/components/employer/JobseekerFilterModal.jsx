import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const JobseekerFilterModal = ({ visible, onClose, onApply, initialFilters = {} }) => {
  const [filters, setFilters] = useState({
    name: '',
    headline: '',
    current_location: '',
    skills: '',
    min_experience: '',
    max_experience: '',
    min_salary: '',
    max_salary: '',
    max_expected_salary: '',
    preferred_work_modes: [],
    preferred_employment_types: [],
    languagesKnown: [],
    is_fluent_in_english: false,
    open_to_work: false,
    notice_period: '',
    highest_education_level: '',
    currentRole: '',
    ...initialFilters
  });

  const workModes = ['remote', 'hybrid', 'onsite'];
  const employmentTypes = ['full-time', 'part-time', 'contract', 'freelance', 'internship'];
  const languages = ['English', 'Hindi', 'Tamil', 'Telugu', 'Marathi', 'Bengali', 'Gujarati', 'Kannada', 'Malayalam', 'Punjabi'];
  const noticePeriods = ['Immediate', '15 days', '1 month', '2 months', '3 months', '6 months'];
  const educationLevels = ['High School', 'Diploma', 'Bachelor\'s', 'Master\'s', 'PhD', 'Professional Certification'];

  useEffect(() => {
    setFilters({ ...filters, ...initialFilters });
  }, [initialFilters]);

  const handleArrayFilter = (key, value) => {
    const currentArray = filters[key] || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    
    setFilters({ ...filters, [key]: newArray });
  };

  const handleApply = () => {
    // Clean up empty filters
    const cleanedFilters = Object.entries(filters).reduce((acc, [key, value]) => {
      if (value !== '' && value !== false && !(Array.isArray(value) && value.length === 0)) {
        acc[key] = value;
      }
      return acc;
    }, {});

    onApply(cleanedFilters);
    onClose();
  };

  const handleReset = () => {
    const emptyFilters = {
      name: '',
      headline: '',
      current_location: '',
      skills: '',
      min_experience: '',
      max_experience: '',
      min_salary: '',
      max_salary: '',
      max_expected_salary: '',
      preferred_work_modes: [],
      preferred_employment_types: [],
      languagesKnown: [],
      is_fluent_in_english: false,
      open_to_work: false,
      notice_period: '',
      highest_education_level: '',
      currentRole: '',
    };
    
    setFilters(emptyFilters);
    
    // Immediately apply the reset (empty filters) and close modal
    onApply({});
    onClose();
  };

  const getActiveFiltersCount = () => {
    return Object.values(filters).filter(value => {
      if (Array.isArray(value)) return value.length > 0;
      if (typeof value === 'boolean') return value;
      return value !== '';
    }).length;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Filter Jobseekers</Text>
          <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
            <Text style={styles.resetText}>Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Basic Search */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Search</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Search by name"
                value={filters.name}
                onChangeText={(text) => setFilters({ ...filters, name: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Headline/Title</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Software Engineer, Designer"
                value={filters.headline}
                onChangeText={(text) => setFilters({ ...filters, headline: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Current Role</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Current job title"
                value={filters.currentRole}
                onChangeText={(text) => setFilters({ ...filters, currentRole: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.textInput}
                placeholder="City, State"
                value={filters.current_location}
                onChangeText={(text) => setFilters({ ...filters, current_location: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Skills</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. JavaScript, React, Python"
                value={filters.skills}
                onChangeText={(text) => setFilters({ ...filters, skills: text })}
              />
            </View>
          </View>

          {/* Experience */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience</Text>
            
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Min Years</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="0"
                  keyboardType="numeric"
                  value={filters.min_experience}
                  onChangeText={(text) => setFilters({ ...filters, min_experience: text })}
                />
              </View>
              
              <View style={styles.halfInput}>
                <Text style={styles.label}>Max Years</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="20"
                  keyboardType="numeric"
                  value={filters.max_experience}
                  onChangeText={(text) => setFilters({ ...filters, max_experience: text })}
                />
              </View>
            </View>
          </View>

          {/* Salary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Salary (Monthly)</Text>
            
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Min Current (₹)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="50000"
                  keyboardType="numeric"
                  value={filters.min_salary}
                  onChangeText={(text) => setFilters({ ...filters, min_salary: text })}
                />
              </View>
              
              <View style={styles.halfInput}>
                <Text style={styles.label}>Max Current (₹)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="200000"
                  keyboardType="numeric"
                  value={filters.max_salary}
                  onChangeText={(text) => setFilters({ ...filters, max_salary: text })}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Max Expected Salary (₹)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Expected salary limit"
                keyboardType="numeric"
                value={filters.max_expected_salary}
                onChangeText={(text) => setFilters({ ...filters, max_expected_salary: text })}
              />
            </View>
          </View>

          {/* Work Preferences */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Work Preferences</Text>
            
            <Text style={styles.label}>Work Modes</Text>
            <View style={styles.checkboxGroup}>
              {workModes.map((mode) => (
                <TouchableOpacity
                  key={mode}
                  style={styles.checkboxItem}
                  onPress={() => handleArrayFilter('preferred_work_modes', mode)}
                >
                  <View style={[
                    styles.checkbox,
                    filters.preferred_work_modes?.includes(mode) && styles.checkboxActive
                  ]}>
                    {filters.preferred_work_modes?.includes(mode) && (
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>{mode.charAt(0).toUpperCase() + mode.slice(1)}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Employment Types</Text>
            <View style={styles.checkboxGroup}>
              {employmentTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={styles.checkboxItem}
                  onPress={() => handleArrayFilter('preferred_employment_types', type)}
                >
                  <View style={[
                    styles.checkbox,
                    filters.preferred_employment_types?.includes(type) && styles.checkboxActive
                  ]}>
                    {filters.preferred_employment_types?.includes(type) && (
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Languages */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Languages</Text>
            
            <View style={styles.switchRow}>
              <Text style={styles.label}>Fluent in English</Text>
              <Switch
                value={filters.is_fluent_in_english}
                onValueChange={(value) => setFilters({ ...filters, is_fluent_in_english: value })}
                trackColor={{ false: '#E0E0E0', true: '#0A66C2' }}
                thumbColor={filters.is_fluent_in_english ? '#FFFFFF' : '#FFFFFF'}
              />
            </View>

            <Text style={styles.label}>Known Languages</Text>
            <View style={styles.checkboxGroup}>
              {languages.map((language) => (
                <TouchableOpacity
                  key={language}
                  style={styles.checkboxItem}
                  onPress={() => handleArrayFilter('languagesKnown', language)}
                >
                  <View style={[
                    styles.checkbox,
                    filters.languagesKnown?.includes(language) && styles.checkboxActive
                  ]}>
                    {filters.languagesKnown?.includes(language) && (
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>{language}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Availability & Other */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Availability & Other</Text>
            
            <View style={styles.switchRow}>
              <Text style={styles.label}>Open to Work</Text>
              <Switch
                value={filters.open_to_work}
                onValueChange={(value) => setFilters({ ...filters, open_to_work: value })}
                trackColor={{ false: '#E0E0E0', true: '#0A66C2' }}
                thumbColor={filters.open_to_work ? '#FFFFFF' : '#FFFFFF'}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notice Period</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Immediate, 1 month, 2 months"
                value={filters.notice_period}
                onChangeText={(text) => setFilters({ ...filters, notice_period: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Education Level</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Bachelor's, Master's, PhD"
                value={filters.highest_education_level}
                onChangeText={(text) => setFilters({ ...filters, highest_education_level: text })}
              />
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
            <Text style={styles.applyButtonText}>
              Apply Filters {getActiveFiltersCount() > 0 && `(${getActiveFiltersCount()})`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  resetButton: {
    padding: 4,
  },
  resetText: {
    fontSize: 16,
    color: '#0A66C2',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#FAFAFA',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  checkboxGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 4,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: '#0A66C2',
    borderColor: '#0A66C2',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#333',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  applyButton: {
    backgroundColor: '#0A66C2',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default JobseekerFilterModal;
