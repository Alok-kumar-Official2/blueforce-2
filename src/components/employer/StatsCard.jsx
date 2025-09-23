import { Ionicons } from '@expo/vector-icons';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';

const StatsCard = ({ stats, onStatPress }) => {
  const getIconName = (label) => {
    switch (label) {
      case 'Active Jobs':
        return 'briefcase';
      case 'Total Applications':
        return 'people';
      case 'Draft Jobs':
        return 'document-text';
      default:
        return 'stats-chart';
    }
  };

  const getShortLabel = (label) => {
    switch (label) {
      case 'Active Jobs':
        return 'Active Jobs';
      case 'Total Applications':
        return 'Total\nApplication';
      case 'Draft Jobs':
        return 'Draft Jobs';
      default:
        return label;
    }
  };

  const getIconColor = (label) => {
    switch (label) {
      case 'Active Jobs':
        return '#10B981'; // Green
      case 'Total Applications':
        return '#3B82F6'; // Blue
      case 'Draft Jobs':
        return '#F59E0B'; // Orange
      default:
        return '#6B7280';
    }
  };

  return (
    <View style={styles.container}>
      {stats.map((stat, index) => {
        const isClickable = stat.label === 'Total Applications' && onStatPress;
        const CardComponent = isClickable ? TouchableOpacity : View;

        return (
          <CardComponent
            key={index}
            style={styles.statCard}
            onPress={isClickable ? () => onStatPress(stat.label) : undefined}
            activeOpacity={isClickable ? 0.7 : 1}
          >
            <View style={[styles.iconContainer, { backgroundColor: getIconColor(stat.label) }]}>
              <Ionicons
                name={getIconName(stat.label)}
                size={14}
                color="#fff"
              />
            </View>
            <View style={styles.statContent}>
              <Text style={[styles.statNumber, { color: getIconColor(stat.label) }]}>
                {stat.value}
              </Text>
              <Text style={styles.statLabel}>
                {getShortLabel(stat.label)}
              </Text>
            </View>
          </CardComponent>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(12),
    gap: scale(8),
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: scale(12),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(8),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    alignItems: 'center',
    gap: scale(6),
  },
  iconContainer: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
    minWidth: 0,
  },
  statNumber: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    marginBottom: verticalScale(1),
  },
  statLabel: {
    fontSize: moderateScale(10),
    color: '#6B7280',
    fontWeight: '500',
    flexWrap: 'wrap',
  },
});

export default StatsCard;
