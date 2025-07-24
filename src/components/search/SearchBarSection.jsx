import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function SearchBarSection({
  jobTitle,
  location,
  onChangeJobTitle,
  onChangeLocation,
  onFilterPress,
  onSearch,
  isCollapsed = false,
  activeFiltersCount = 0,
}) {
  const [isExpanded, setIsExpanded] = useState(!isCollapsed);

  const handleSearch = () => {
    Keyboard.dismiss();
    setIsExpanded(false);
    onSearch?.();
  };

  const handleInputFocus = () => {
    setIsExpanded(true);
  };

  return (
    <View style={[styles.container, !isExpanded && styles.collapsedContainer]}>
      {/* Search Input Row */}
      <View style={styles.searchContainer}>
        {/* Search Input */}
        <View style={[styles.searchInputContainer, !isExpanded && styles.fullWidthInput]}>
          <MaterialIcons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            placeholder="Search for jobs"
            style={styles.searchInput}
            value={jobTitle}
            onChangeText={onChangeJobTitle}
            onFocus={handleInputFocus}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            placeholderTextColor="#666"
          />
          {jobTitle.length > 0 && (
            <TouchableOpacity
              onPress={() => onChangeJobTitle('')}
              style={styles.clearButton}
              activeOpacity={0.7}
            >
              <MaterialIcons name="close" size={18} color="#666" />
            </TouchableOpacity>
          )}
        </View>

        {/* Location Input - Always show when expanded */}
        {isExpanded && (
          <View style={styles.locationInputContainer}>
            <MaterialIcons name="location-on" size={20} color="#666" style={styles.locationIcon} />
            <TextInput
              placeholder="Location"
              style={styles.locationInput}
              value={location}
              onChangeText={onChangeLocation}
              onFocus={handleInputFocus}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              placeholderTextColor="#666"
            />
            {location.length > 0 && (
              <TouchableOpacity
                onPress={() => onChangeLocation('')}
                style={styles.clearButton}
                activeOpacity={0.7}
              >
                <MaterialIcons name="close" size={18} color="#666" />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Filter Button */}
        <TouchableOpacity
          style={[styles.filterButton, activeFiltersCount > 0 && styles.activeFilterButton]}
          onPress={onFilterPress}
          activeOpacity={0.7}
        >
          <MaterialIcons
            name="tune"
            size={20}
            color={activeFiltersCount > 0 ? "#0A66C2" : "#666"}
          />
          {activeFiltersCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  collapsedContainer: {
    paddingVertical: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F2EF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  fullWidthInput: {
    flex: 2,
  },
  locationInputContainer: {
    flex: 0.8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F2EF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  focusedInput: {
    borderColor: '#0A66C2',
    backgroundColor: '#fff',
    shadowColor: '#0A66C2',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 8,
  },
  locationIcon: {
    marginRight: 8,
  },
  clearButton: {
    padding: 4,
    marginLeft: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    padding: 0,
  },
  locationInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    padding: 0,
  },
  filterButton: {
    backgroundColor: '#F3F2EF',
    borderRadius: 8,
    padding: 10,
    position: 'relative',
  },
  activeFilterButton: {
    backgroundColor: '#E7F3FF',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#0A66C2',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },

});
