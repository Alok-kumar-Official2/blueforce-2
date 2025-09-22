import { Ionicons } from '@expo/vector-icons';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constant/colors';

const messages = [
  {
    id: 1,
    company: 'TechCorp Solutions',
    tag: 'Interview',
    statusColor: { bg: COLORS.background.secondary, text: COLORS.accent.success },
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
    statusColor: { bg: COLORS.background.secondary, text: COLORS.text.secondary },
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
    statusColor: { bg: COLORS.background.secondary, text: COLORS.accent.info },
    title: 'Welcome to Analytics Pro!',
    message: "Congratulations! We're excited to offer you the...",
    time: '3 days ago',
    unread: false,
    initial: 'A',
  },
];

export default function Message() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.background.secondary, paddingHorizontal: 16, paddingTop: 16 }}>
      {/* Heading */}
      <Text style={{ color: COLORS.text.primary }} className="text-lg font-semibold mb-2">Messages</Text>
      <Text 
        style={{ 
          color: COLORS.primary.black, 
          backgroundColor: COLORS.background.secondary 
        }}
        className="text-xs self-start px-2 py-1 rounded-full mb-4 border"
      >
        1 unread
      </Text>

      {/* Messages List */}
      {messages.map((msg) => (
        <TouchableOpacity
          key={msg.id}
          style={{ 
            backgroundColor: COLORS.background.card,
            borderColor: msg.unread ? COLORS.primary.black : COLORS.border.light
          }}
          className="rounded-xl p-4 mb-4 border"
        >
          <View className="flex-row items-start justify-between">
            {/* Icon */}
            <View className="flex-row">
              <View 
                style={{ backgroundColor: COLORS.primary.black }}
                className="w-10 h-10 rounded-full items-center justify-center mr-3"
              >
                <Text style={{ color: COLORS.text.inverse }} className="font-bold">{msg.initial}</Text>
              </View>

              <View className="flex-1">
                {/* Company and Tag */}
                <View className="flex-row items-center mb-1">
                  <Text style={{ color: COLORS.text.primary }} className="text-sm font-semibold mr-2">
                    {msg.company}
                  </Text>
                  <Text 
                    style={{ 
                      color: msg.statusColor.text, 
                      backgroundColor: msg.statusColor.bg 
                    }}
                    className="text-xs px-2 py-0.5 rounded-full"
                  >
                    {msg.tag}
                  </Text>
                </View>

                {/* Subject */}
                <Text style={{ color: COLORS.text.primary }} className="text-sm font-medium mb-0.5">
                  {msg.title}
                </Text>

                {/* Preview */}
                <Text style={{ color: COLORS.text.secondary }} className="text-sm" numberOfLines={1}>
                  {msg.message}
                </Text>
              </View>
            </View>

            {/* Unread dot */}
            {msg.unread && (
              <View 
                style={{ backgroundColor: COLORS.primary.black }}
                className="w-2 h-2 rounded-full mt-1 ml-2" 
              />
            )}
          </View>

          {/* Timestamp */}
          <View className="flex-row items-center mt-2">
            <Ionicons name="time-outline" size={14} color={COLORS.text.tertiary} />
            <Text style={{ color: COLORS.text.secondary }} className="text-xs ml-1">{msg.time}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
