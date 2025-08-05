import { Ionicons } from '@expo/vector-icons';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
} from 'react-native';
import { Colors } from '../../../assets/Colors';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';

const PostJobButton = ({ onPress }) => {
  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Ionicons name="add-circle" size={20} color="#fff" />
      <Text style={styles.text}>Post New Job</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.PRIMARY,
    marginHorizontal: scale(16),
    marginBottom: verticalScale(12),
    paddingVertical: verticalScale(12),
    borderRadius: scale(12),
    shadowColor: Colors.PRIMARY,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    gap: scale(6),
  },
  text: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#fff',
  },
});

export default PostJobButton;
