import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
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

  // Check if any option is selected for this filter
  const hasSelection = multiSelect
    ? selectedValues && selectedValues.length > 0
    : selectedValues && selectedValues !== '';

  // Get selected option label for display
  const getSelectedLabel = () => {
    if (multiSelect) {
      return selectedValues && selectedValues.length > 0
        ? `${selectedValues.length} selected`
        : '';
    } else {
      const selectedOption = options.find(opt => opt.value === selectedValues);
      return selectedOption ? selectedOption.label : '';
    }
  };

  return (
    <View style={styles.filterSection}>
      <TouchableOpacity
        style={styles.filterHeader}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <View style={styles.filterTitleContainer}>
          <Text style={styles.filterTitle}>{title}</Text>
          {hasSelection && (
            <Text style={styles.selectedIndicator}>{getSelectedLabel()}</Text>
          )}
        </View>
        <View style={styles.filterHeaderRight}>
          {hasSelection && (
            <View style={styles.selectedBadge}>
              <Text style={styles.selectedBadgeText}>
                {multiSelect ? selectedValues.length : '1'}
              </Text>
            </View>
          )}
          <MaterialIcons
            name={expanded ? "keyboard-arrow-up" : "keyboard-arrow-down"}
            size={24}
            color="#666"
          />
        </View>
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

const ToggleFilter = ({ title, value, onToggle }) => {
  return (
    <View style={styles.filterSection}>
      <TouchableOpacity
        style={styles.toggleHeader}
        onPress={() => onToggle(!value)}
        activeOpacity={0.7}
      >
        <Text style={styles.filterTitle}>{title}</Text>
        <View style={[styles.toggle, value && styles.toggleActive]}>
          <View style={[styles.toggleThumb, value && styles.toggleThumbActive]} />
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default function FilterModal({ visible, onClose, onApply, initialFilters = {} }) {
  const [filters, setFilters] = useState({
    datePosted: '',
    experienceLevel: [], // Changed to array for multiple selection
    jobType: [], // Changed to array for multiple selection
    workMode: [], // Changed to array for multiple selection
    minSalary: '',
    maxSalary: '',
    category: [], // Changed to array for multiple selection
    gender: '',
    isPartTime: false,
    isFlexible: false,
    hasIncentives: false,
    // Legacy filters for backward compatibility
    industry: [],
    companySize: '',
  });

  // Update filters when modal opens with current active filters
  useEffect(() => {
    if (visible && initialFilters) {
      setFilters(prevFilters => ({
        ...prevFilters,
        ...initialFilters
      }));
    }
  }, [visible, initialFilters]);

  const filterOptions = {
    datePosted: [
      { label: 'Past 24 hours', value: '1' },
      { label: 'Past week', value: '7' },
      { label: 'Past month', value: '30' },
      { label: 'Any time', value: '' },
    ],
    experienceLevel: [
      { label: 'Entry Level', value: 'entry' },
      { label: 'Mid Level', value: 'mid' },
      { label: 'Senior Level', value: 'senior' },
      { label: 'Executive', value: 'executive' },
    ],
    jobType: [
      { label: 'Full-time', value: 'full-time' },
      { label: 'Part-time', value: 'part-time' },
      { label: 'Contract', value: 'contract' },
      { label: 'Temporary', value: 'temporary' },
      { label: 'Internship', value: 'internship' },
    ],
    workMode: [
      { label: 'Office', value: 'office' },
      { label: 'Remote', value: 'remote' },
      { label: 'Hybrid', value: 'hybrid' },
    ],
    minSalary: [
      { label: '₹20,000+', value: '20000' },
      { label: '₹30,000+', value: '30000' },
      { label: '₹40,000+', value: '40000' },
      { label: '₹50,000+', value: '50000' },
      { label: '₹75,000+', value: '75000' },
      { label: '₹1,00,000+', value: '100000' },
      { label: '₹1,50,000+', value: '150000' },
      { label: '₹2,00,000+', value: '200000' },
    ],
    maxSalary: [
      { label: '₹50,000', value: '50000' },
      { label: '₹75,000', value: '75000' },
      { label: '₹1,00,000', value: '100000' },
      { label: '₹1,50,000', value: '150000' },
      { label: '₹2,00,000', value: '200000' },
      { label: '₹3,00,000', value: '300000' },
      { label: '₹5,00,000', value: '500000' },
      { label: '₹10,00,000+', value: '1000000' },
    ],
    category: [
      { label: 'Construction', value: 'construction' },
      { label: 'Technology', value: 'technology' },
      { label: 'Healthcare', value: 'healthcare' },
      { label: 'Finance', value: 'finance' },
      { label: 'Education', value: 'education' },
      { label: 'Manufacturing', value: 'manufacturing' },
      { label: 'Retail', value: 'retail' },
      { label: 'Hospitality', value: 'hospitality' },
      { label: 'Transportation', value: 'transportation' },
      { label: 'Agriculture', value: 'agriculture' },
    ],
    gender: [
      { label: 'Any', value: 'any' },
      { label: 'Male', value: 'male' },
      { label: 'Female', value: 'female' },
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
      minSalary: '',
      maxSalary: '',
      category: [],
      gender: '',
      isPartTime: false,
      isFlexible: false,
      hasIncentives: false,
      // Legacy filters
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
            title="Experience Level"
            options={filterOptions.experienceLevel}
            selectedValues={filters.experienceLevel}
            onSelect={(value) => updateFilter('experienceLevel', value)}
            multiSelect={true}
          />

          <FilterOption
            title="Employment Type"
            options={filterOptions.jobType}
            selectedValues={filters.jobType}
            onSelect={(value) => updateFilter('jobType', value)}
            multiSelect={true}
          />

          <FilterOption
            title="Work Mode"
            options={filterOptions.workMode}
            selectedValues={filters.workMode}
            onSelect={(value) => updateFilter('workMode', value)}
            multiSelect={true}
          />

          <FilterOption
            title="Category"
            options={filterOptions.category}
            selectedValues={filters.category}
            onSelect={(value) => updateFilter('category', value)}
            multiSelect={true}
          />

          <FilterOption
            title="Minimum Salary"
            options={filterOptions.minSalary}
            selectedValues={filters.minSalary}
            onSelect={(value) => updateFilter('minSalary', value)}
          />

          <FilterOption
            title="Maximum Salary"
            options={filterOptions.maxSalary}
            selectedValues={filters.maxSalary}
            onSelect={(value) => updateFilter('maxSalary', value)}
          />

          <FilterOption
            title="Gender Preference"
            options={filterOptions.gender}
            selectedValues={filters.gender}
            onSelect={(value) => updateFilter('gender', value)}
          />

          <FilterOption
            title="Date Posted"
            options={filterOptions.datePosted}
            selectedValues={filters.datePosted}
            onSelect={(value) => updateFilter('datePosted', value)}
          />

          {/* Boolean Toggles */}
          <ToggleFilter
            title="Part-time Available"
            value={filters.isPartTime}
            onToggle={(value) => updateFilter('isPartTime', value)}
          />

          <ToggleFilter
            title="Flexible Schedule"
            value={filters.isFlexible}
            onToggle={(value) => updateFilter('isFlexible', value)}
          />

          <ToggleFilter
            title="Has Incentives"
            value={filters.hasIncentives}
            onToggle={(value) => updateFilter('hasIncentives', value)}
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
  filterTitleContainer: {
    flex: 1,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  selectedIndicator: {
    fontSize: 12,
    color: '#0A66C2',
    marginTop: 2,
    fontWeight: '500',
  },
  filterHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  selectedBadge: {
    backgroundColor: '#0A66C2',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  selectedBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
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
  toggleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E0E0E0',
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: '#0A66C2',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbActive: {
    transform: [{ translateX: 22 }],
  },
});
