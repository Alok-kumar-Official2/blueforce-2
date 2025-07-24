import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const messages = [
  {
    id: 1,
    company: 'TechCorp Solutions',
    tag: 'Interview',
    statusColor: 'bg-green-100 text-green-800',
    title: 'Interview Invitation - Senior Software Engineer',
    message: "We're impressed with your application and would like to...",
    time: '2 hours ago',
    unread: true,
    initial: 'T',
  },
  {
    id: 2,
    company: 'Design Studio',
    tag: 'Update',
    statusColor: 'bg-gray-100 text-gray-800',
    title: 'Application Update',
    message: 'Thank you for your interest in the UX Designer role...',
    time: '1 day ago',
    unread: false,
    initial: 'D',
  },
  {
    id: 3,
    company: 'Analytics Pro',
    tag: 'Offer',
    statusColor: 'bg-blue-100 text-blue-800',
    title: 'Welcome to Analytics Pro!',
    message: "Congratulations! We're excited to offer you the...",
    time: '3 days ago',
    unread: false,
    initial: 'A',
  },
];

export default function Message() {
  return (
    <ScrollView className="flex-1 bg-gray-100 px-4 pt-4">
      {/* Heading */}
      <Text className="text-lg font-semibold text-gray-800 mb-2">Messages</Text>
      <Text className="text-xs text-blue-600 bg-blue-100 self-start px-2 py-1 rounded-full mb-4">1 unread</Text>

      {/* Messages List */}
      {messages.map((msg) => (
        <TouchableOpacity
          key={msg.id}
          className={`bg-white rounded-xl p-4 mb-4 border ${
            msg.unread ? 'border-blue-200' : 'border-gray-200'
          }`}
        >
          <View className="flex-row items-start justify-between">
            {/* Icon */}
            <View className="flex-row">
              <View className="w-10 h-10 rounded-full bg-blue-200 items-center justify-center mr-3">
                <Text className="text-white font-bold">{msg.initial}</Text>
              </View>

              <View className="flex-1">
                {/* Company and Tag */}
                <View className="flex-row items-center mb-1">
                  <Text className="text-sm font-semibold text-gray-800 mr-2">{msg.company}</Text>
                  <Text className={`text-xs px-2 py-0.5 rounded-full ${msg.statusColor}`}>
                    {msg.tag}
                  </Text>
                </View>

                {/* Subject */}
                <Text className="text-sm font-medium text-gray-700 mb-0.5">{msg.title}</Text>

                {/* Preview */}
                <Text className="text-sm text-gray-500" numberOfLines={1}>
                  {msg.message}
                </Text>
              </View>
            </View>

            {/* Unread dot */}
            {msg.unread && <View className="w-2 h-2 rounded-full bg-blue-600 mt-1 ml-2" />}
          </View>

          {/* Timestamp */}
          <View className="flex-row items-center mt-2">
            <Ionicons name="time-outline" size={14} color="#9ca3af" />
            <Text className="text-xs text-gray-500 ml-1">{msg.time}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
