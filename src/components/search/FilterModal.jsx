import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const FilterOption = ({ title, options, selectedValues, onSelect, multiSelect = false }) => {
  const [expanded, setExpanded] = useState(false);

  const handleSelect = (value) => {
    if (multiSelect) {
      const newValues = selectedValues.includes(value)
        ? selectedValues.filter(v => v !== value)
        : [...selectedValues, value];
      onSelect(newValues);
    } else {
      onSelect(selectedValues === value ? '' : value);
    }
  };

  return (
    <View style={styles.filterSection}>
      <TouchableOpacity
        style={styles.filterHeader}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <Text style={styles.filterTitle}>{title}</Text>
        <MaterialIcons
          name={expanded ? "keyboard-arrow-up" : "keyboard-arrow-down"}
          size={24}
          color="#666"
        />
      </TouchableOpacity>

      {expanded && (
        <View style={styles.optionsContainer}>
          {options.map((option) => {
            const isSelected = multiSelect
              ? selectedValues.includes(option.value)
              : selectedValues === option.value;

            return (
              <TouchableOpacity
                key={option.value}
                style={[styles.optionItem, isSelected && styles.selectedOption]}
                onPress={() => handleSelect(option.value)}
                activeOpacity={0.7}
              >
                <Text style={[styles.optionText, isSelected && styles.selectedOptionText]}>
                  {option.label}
                </Text>
                {isSelected && (
                  <MaterialIcons name="check" size={20} color="#0A66C2" />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

export default function FilterModal({ visible, onClose, onApply }) {
  const [filters, setFilters] = useState({
    datePosted: '',
    experienceLevel: [],
    jobType: [],
    workMode: [],
    salary: '',
    industry: [],
    companySize: '',
  });

  const filterOptions = {
    datePosted: [
      { label: 'Past 24 hours', value: '1' },
      { label: 'Past week', value: '7' },
      { label: 'Past month', value: '30' },
      { label: 'Any time', value: '' },
    ],
    experienceLevel: [
      { label: 'Internship', value: 'internship' },
      { label: 'Entry level', value: 'entry' },
      { label: 'Associate', value: 'associate' },
      { label: 'Mid-senior level', value: 'mid' },
      { label: 'Director', value: 'director' },
      { label: 'Executive', value: 'executive' },
    ],
    jobType: [
      { label: 'Full-time', value: 'full-time' },
      { label: 'Part-time', value: 'part-time' },
      { label: 'Contract', value: 'contract' },
      { label: 'Temporary', value: 'temporary' },
      { label: 'Volunteer', value: 'volunteer' },
      { label: 'Internship', value: 'internship' },
    ],
    workMode: [
      { label: 'On-site', value: 'onsite' },
      { label: 'Remote', value: 'remote' },
      { label: 'Hybrid', value: 'hybrid' },
    ],
    salary: [
      { label: '$40,000+', value: '40000' },
      { label: '$60,000+', value: '60000' },
      { label: '$80,000+', value: '80000' },
      { label: '$100,000+', value: '100000' },
      { label: '$120,000+', value: '120000' },
      { label: '$140,000+', value: '140000' },
      { label: '$160,000+', value: '160000' },
      { label: '$180,000+', value: '180000' },
      { label: '$200,000+', value: '200000' },
    ],
    industry: [
      { label: 'Technology', value: 'technology' },
      { label: 'Healthcare', value: 'healthcare' },
      { label: 'Finance', value: 'finance' },
      { label: 'Education', value: 'education' },
      { label: 'Manufacturing', value: 'manufacturing' },
      { label: 'Retail', value: 'retail' },
      { label: 'Consulting', value: 'consulting' },
      { label: 'Media & Communications', value: 'media' },
      { label: 'Non-profit', value: 'nonprofit' },
      { label: 'Government', value: 'government' },
    ],
    companySize: [
      { label: '1-10 employees', value: '1-10' },
      { label: '11-50 employees', value: '11-50' },
      { label: '51-200 employees', value: '51-200' },
      { label: '201-500 employees', value: '201-500' },
      { label: '501-1000 employees', value: '501-1000' },
      { label: '1001-5000 employees', value: '1001-5000' },
      { label: '5001-10000 employees', value: '5001-10000' },
      { label: '10000+ employees', value: '10000+' },
    ],
  };

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearAllFilters = () => {
    const clearedFilters = {
      datePosted: '',
      experienceLevel: [],
      jobType: [],
      workMode: [],
      salary: '',
      industry: [],
      companySize: '',
    };
    setFilters(clearedFilters);
    // Apply cleared filters and close modal immediately
    onApply(clearedFilters);
    onClose();
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    Object.entries(filters).forEach(([, value]) => {
      if (Array.isArray(value) && value.length > 0) count++;
      else if (typeof value === 'string' && value !== '') count++;
    });
    return count;
  };

  const applyFilters = () => {
    onApply(filters);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>All filters</Text>
          <TouchableOpacity onPress={clearAllFilters}>
            <Text style={styles.clearText}>Clear all</Text>
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <FilterOption
            title="Date posted"
            options={filterOptions.datePosted}
            selectedValues={filters.datePosted}
            onSelect={(value) => updateFilter('datePosted', value)}
          />

          <FilterOption
            title="Experience level"
            options={filterOptions.experienceLevel}
            selectedValues={filters.experienceLevel}
            onSelect={(value) => updateFilter('experienceLevel', value)}
            multiSelect
          />

          <FilterOption
            title="Job type"
            options={filterOptions.jobType}
            selectedValues={filters.jobType}
            onSelect={(value) => updateFilter('jobType', value)}
            multiSelect
          />

          <FilterOption
            title="On-site/remote"
            options={filterOptions.workMode}
            selectedValues={filters.workMode}
            onSelect={(value) => updateFilter('workMode', value)}
            multiSelect
          />

          <FilterOption
            title="Salary"
            options={filterOptions.salary}
            selectedValues={filters.salary}
            onSelect={(value) => updateFilter('salary', value)}
          />

          <FilterOption
            title="Industry"
            options={filterOptions.industry}
            selectedValues={filters.industry}
            onSelect={(value) => updateFilter('industry', value)}
            multiSelect
          />

          <FilterOption
            title="Company size"
            options={filterOptions.companySize}
            selectedValues={filters.companySize}
            onSelect={(value) => updateFilter('companySize', value)}
          />
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.resultsText}>
            Show results ({getActiveFiltersCount()} filter{getActiveFiltersCount() !== 1 ? 's' : ''})
          </Text>
          <TouchableOpacity
            style={styles.applyButton}
            onPress={applyFilters}
            activeOpacity={0.8}
          >
            <Text style={styles.applyButtonText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  clearText: {
    fontSize: 16,
    color: '#0A66C2',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  filterSection: {
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 16,
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  optionsContainer: {
    marginTop: 12,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  selectedOption: {
    backgroundColor: '#E7F3FF',
  },
  optionText: {
    fontSize: 15,
    color: '#333',
  },
  selectedOptionText: {
    color: '#0A66C2',
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  resultsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
  },
  applyButton: {
    backgroundColor: '#0A66C2',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
