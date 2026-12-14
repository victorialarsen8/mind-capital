import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: "#2a2420", tabBarInactiveTintColor: "#7a6e64", tabBarStyle: { backgroundColor: "#f7f3ec", borderTopColor: "rgba(42,36,32,0.12)" } }}>
      <Tabs.Screen name="today" options={{ title: "Today", tabBarIcon: ({ color }) => <Ionicons name="book-outline" color={String(color)} size={18} /> }} />
      <Tabs.Screen name="library" options={{ title: "Library", tabBarIcon: ({ color }) => <Ionicons name="library-outline" color={String(color)} size={18} /> }} />
      <Tabs.Screen name="journal" options={{ title: "Journal", tabBarIcon: ({ color }) => <Ionicons name="pencil-outline" color={String(color)} size={18} /> }} />
      <Tabs.Screen name="mentor" options={{ title: "Mentor", tabBarIcon: ({ color }) => <Ionicons name="chatbubble-ellipses-outline" color={String(color)} size={18} /> }} />
      <Tabs.Screen name="member" options={{ title: "Member", tabBarIcon: ({ color }) => <Ionicons name="person-outline" color={String(color)} size={18} /> }} />
    </Tabs>
  );
}
