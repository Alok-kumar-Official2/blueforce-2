import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';

const JobActionsModal = ({ visible, onClose, onAction }) => {
  const actions = [
    {
      id: 'view',
      label: 'View Job',
      icon: 'eye-outline',
      color: '#3B82F6',
    },
    {
      id: 'edit',
      label: 'Edit Job',
      icon: 'create-outline',
      color: '#10B981',
    },
    {
      id: 'applications',
      label: 'View Applications',
      icon: 'people-outline',
      color: '#8B5CF6',
    },
    {
      id: 'duplicate',
      label: 'Duplicate Job',
      icon: 'copy-outline',
      color: '#F59E0B',
    },
    {
      id: 'delete',
      label: 'Delete Job',
      icon: 'trash-outline',
      color: '#EF4444',
      isDestructive: true,
    },
  ];

  const handleAction = (actionId) => {
    onAction(actionId);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Job Actions</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.actionsList}>
            {actions.map((action, index) => (
              <TouchableOpacity
                key={action.id}
                style={[
                  styles.actionItem,
                  action.isDestructive && styles.destructiveAction,
                  index === actions.length - 1 && styles.lastAction,
                ]}
                onPress={() => handleAction(action.id)}
              >
                <View style={[styles.actionIcon, { backgroundColor: `${action.color}15` }]}>
                  <Ionicons name={action.icon} size={18} color={action.color} />
                </View>
                <Text style={[
                  styles.actionText,
                  action.isDestructive && styles.destructiveText
                ]}>
                  {action.label}
                </Text>
                <Ionicons name="chevron-forward" size={16} color="#D1D5DB" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    paddingBottom: verticalScale(20),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  title: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#111827',
  },
  closeButton: {
    padding: scale(4),
  },
  actionsList: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(8),
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lastAction: {
    borderBottomWidth: 0,
  },
  destructiveAction: {
    borderTopWidth: 1,
    borderTopColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
    marginHorizontal: scale(-20),
    paddingHorizontal: scale(20),
    marginTop: verticalScale(8),
  },
  actionIcon: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(10),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  actionText: {
    flex: 1,
    fontSize: moderateScale(16),
    color: '#374151',
    fontWeight: '500',
  },
  destructiveText: {
    color: '#EF4444',
  },
});

export default JobActionsModal;
