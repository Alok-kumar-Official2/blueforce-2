import { StyleSheet } from 'react-native';

const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fc',
  },
  header: {
    backgroundColor: '#2563eb',
    padding: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#dbeafe',
    fontSize: 14,
  },
  updateButton: {
    backgroundColor: '#fff',
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 10,
  },
  updateButtonText: {
    color: '#2563eb',
    textAlign: 'center',
    fontWeight: '600',
  },
  statCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: '45%',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#666',
  },
  jobCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  jobTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#2563eb',
  },
  jobRow: {
    flexDirection: 'row',
    marginTop: 6,
    alignItems: 'center',
  },
  jobRowText: {
    marginLeft: 6,
  },
  applyButton: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  applyButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    marginLeft: 12,
  },
});

export default globalStyles;
